interface AiBinding {
  run(
    model: string,
    inputs: {
      messages?: { role: "system" | "user" | "assistant"; content: string }[];
      max_tokens?: number;
      temperature?: number;
    }
  ): Promise<{ response?: string }>;
}

interface FetcherBinding {
  fetch(request: Request | string): Promise<Response>;
}

export interface Env {
  AI?: AiBinding;
  ASSETS: FetcherBinding;
}

const EDGE_MODEL = "@cf/meta/llama-3.1-8b-instruct";

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  hi: "Hindi",
  ta: "Tamil",
  te: "Telugu",
  kn: "Kannada",
  ml: "Malayalam",
  bn: "Bengali",
  mr: "Marathi",
  gu: "Gujarati",
  pa: "Punjabi",
  or: "Odia",
  ur: "Urdu",
  as: "Assamese",
};

const DEFAULT_SUPPLY_CONTEXT = {
  facilities: [
    "Central Regional Medical Depot (Surplus Ready: Amoxicillin 500mg 1,180 usable units)",
    "North District General Hospital (Near-Expiry FEFO: 2 batches <35d)",
    "Kolar Community Health Centre (At Risk: ORS low cover)",
    "Ramanagara Rural PHC (Critical: 2.4d Amoxicillin cover; +140u transfer proposed Day 7)",
  ],
  recommended_transfers: [
    "Transfer 140 units of Amoxicillin 500mg from Central Regional Medical Depot to Ramanagara Rural PHC (~2.5h transit, donor stays above 760u safety stock).",
  ],
};

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json",
      "X-Powered-By": "MediSync-Cloudflare-Workers-AI",
    },
  });
}

async function handleAssistant(request: Request, env: Env): Promise<Response> {
  let body: { question?: string; language?: string; context?: unknown } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonResponse({ detail: "Invalid JSON body" }, 400);
  }

  const question = (body.question ?? "").trim();
  if (!question) {
    return jsonResponse({ detail: "Question is required" }, 400);
  }

  const langCode = body.language ?? "en";
  const langName = LANGUAGE_NAMES[langCode] ?? "English";
  const contextJson = JSON.stringify(body.context ?? DEFAULT_SUPPLY_CONTEXT);

  const systemPrompt = [
    "You are MediSync Edge Decision Assistant running on Cloudflare Workers AI.",
    "Answer concisely using ONLY the verified supply-chain facts below. Never invent quantities or batch IDs.",
    `Respond in ${langName}. Use short markdown bullet points or a compact table where helpful.`,
    `Verified facts: ${contextJson}`,
  ].join("\n");

  if (!env.AI) {
    return jsonResponse({
      answer:
        "**MediSync Edge Briefing (Fallback):** Ramanagara Rural PHC has 2.4 days of Amoxicillin 500mg cover. Recommended action: dispatch **140 units** from Central Regional Medical Depot (~2.5h transit) while preserving donor safety stock.",
      mode: "edge-deterministic",
      model: "fallback",
      language: langCode,
    });
  }

  const aiResult = await env.AI.run(EDGE_MODEL, {
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: question },
    ],
    max_tokens: 420,
    temperature: 0.2,
  });

  return jsonResponse({
    answer:
      aiResult?.response?.trim() ||
      "Unable to generate a Workers AI briefing at this moment. Please retry.",
    mode: "cloudflare-workers-ai",
    model: EDGE_MODEL,
    language: langCode,
  });
}

async function handleTriage(request: Request, env: Env): Promise<Response> {
  let body: { text?: string; headers?: string[] } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonResponse({ detail: "Invalid JSON body" }, 400);
  }

  const input = body.text?.trim() || (body.headers?.length ? `CSV headers: ${body.headers.join(", ")}` : "");
  if (!input) {
    return jsonResponse({ detail: "Provide text or headers to classify" }, 400);
  }

  if (!env.AI) {
    return jsonResponse({
      urgency: "HIGH",
      category: body.headers?.length ? "csv_mapping" : "supply_alert",
      summary: "Edge triage ready (Workers AI binding inactive in current local mode).",
      mode: "edge-deterministic",
    });
  }

  const aiResult = await env.AI.run(EDGE_MODEL, {
    messages: [
      {
        role: "system",
        content:
          "You are a clinical supply triage classifier. Reply with a short 1-sentence urgency assessment (CRITICAL, HIGH, or NORMAL) and recommended action.",
      },
      { role: "user", content: input },
    ],
    max_tokens: 160,
    temperature: 0.1,
  });

  return jsonResponse({
    assessment: aiResult?.response?.trim() || "HIGH — Review stock coverage and transfer feasibility.",
    mode: "cloudflare-workers-ai",
    model: EDGE_MODEL,
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/edge/health" && request.method === "GET") {
      return jsonResponse({
        status: "ok",
        service: "MediSync Edge Worker",
        runtime: "cloudflare-workers",
        ai_enabled: Boolean(env.AI),
        model: EDGE_MODEL,
      });
    }

    if (url.pathname === "/api/edge/assistant" && request.method === "POST") {
      return handleAssistant(request, env);
    }

    if (url.pathname === "/api/edge/triage" && request.method === "POST") {
      return handleTriage(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};
