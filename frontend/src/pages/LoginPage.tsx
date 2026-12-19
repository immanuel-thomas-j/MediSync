import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowLeftRight,
  Barcode,
  Clock,
  Cloud,
  ExternalLink,
  GitBranch,
  Linkedin,
  Sliders,
  ThermometerSnowflake,
} from "lucide-react";
import { SupplySnapshotCard } from "../components/landing/SupplySnapshotCard";
import { AuthPortalCard } from "../components/landing/AuthPortalCard";
import { useAuth } from "../contexts/AuthContext";

/** 4-point Gemini star mark */
const GeminiMark: React.FC<{ className?: string }> = ({ className = "w-3.5 h-3.5" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 1.5C12.45 7.15 16.85 11.55 22.5 12C16.85 12.45 12.45 16.85 12 22.5C11.55 16.85 7.15 12.45 1.5 12C7.15 11.55 11.55 7.15 12 1.5Z" />
  </svg>
);

const HERO_STATS = [
  { value: "4", label: "Care Hubs" },
  { value: "20", label: "NLEM SKUs" },
  { value: "180d", label: "History" },
  { value: "2–8°C", label: "Cold-Chain" },
];

const CAPABILITIES = [
  {
    tag: "Forecasting",
    title: "Depletion & Safety-Stock Radar",
    description:
      "Blended exponential smoothing and moving-average curves flag low-cover medicines days before shelves run empty.",
    icon: Activity,
  },
  {
    tag: "FEFO Triage",
    title: "Expiry Risk Separation",
    description:
      "Distinguishes expected local consumption from true at-risk batches so surplus is rescued before expiry.",
    icon: Clock,
  },
  {
    tag: "Redistribution",
    title: "Buffer-Safe Stock Routing",
    description:
      "Matches surplus depots with deficit clinics while strictly protecting every donor facility's safety buffer.",
    icon: ArrowLeftRight,
  },
  {
    tag: "Cold-Chain",
    title: "Excursion Auto-Quarantine",
    description:
      "Monitors insulin & vaccine storage telemetry and isolates compromised batches automatically.",
    icon: ThermometerSnowflake,
  },
  {
    tag: "Dock Receiving",
    title: "GS1-128 & EAN-13 Scan",
    description:
      "Validates lot numbers, GTINs, and expiry dates at the receiving dock via camera or manual entry.",
    icon: Barcode,
  },
  {
    tag: "Simulation",
    title: "Surge Stress-Testing",
    description:
      "Run non-mutating demand spikes and lead-time shocks with concise, data-grounded action briefs.",
    icon: Sliders,
  },
];

export const LoginPage: React.FC = () => {
  const { session } = useAuth();
  const [apiStatus, setApiStatus] = useState<{
    state: "checking" | "online" | "offline";
    latencyMs?: number;
    dbConnected?: boolean;
  }>({ state: "checking" });

  useEffect(() => {
    const controller = new AbortController();
    const apiBase =
      (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") ||
      "http://127.0.0.1:8000";
    const started = performance.now();

    fetch(`${apiBase}/api/v1/health`, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as { supabase_connected?: boolean };
        setApiStatus({
          state: "online",
          latencyMs: Math.round(performance.now() - started),
          dbConnected: Boolean(data.supabase_connected),
        });
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setApiStatus({ state: "offline" });
        }
      });

    return () => controller.abort();
  }, []);

  return (
    <div className="min-h-screen bg-white text-[#0F172A] flex flex-col">
      {/* Minimalist Sticky White SaaS Navbar */}
      <header className="bg-white/95 backdrop-blur-xs border-b border-[#E2E8F0] px-6 py-3.5 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <Link
              to={session ? "/home" : "/"}
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="flex items-center gap-2.5 group"
            >
              <img
                src="/favicon.svg"
                alt="MediSync"
                className="w-8 h-8 rounded-lg shrink-0"
              />
              <span className="text-base font-bold tracking-tight text-[#153B63] group-hover:text-[#2878B5] transition-colors">
                MediSync
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[#64748B]">
              <a
                href="#preview"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById("preview")?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className="hover:text-[#153B63] transition-colors"
              >
                Live Telemetry
              </a>
              <a
                href="#capabilities"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById("capabilities")?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className="hover:text-[#153B63] transition-colors"
              >
                Capabilities
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <span
              title="Live Render backend status"
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-medium ${
                apiStatus.state === "online"
                  ? "bg-[#EBF3FA] border-[#C4DCF0] text-[#153B63]"
                  : "bg-[#F8FAFC] border-[#E2E8F0] text-[#153B63]"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  apiStatus.state === "online"
                    ? "bg-[#2878B5]"
                    : "bg-[#2878B5] animate-pulse"
                }`}
              />
              {apiStatus.state === "online"
                ? `API Online · ${apiStatus.latencyMs ?? 0}ms${apiStatus.dbConnected ? " · DB Ready" : ""}`
                : apiStatus.state === "checking"
                  ? "Waking Render..."
                  : "Render Cold Start · Starting in 1–2 min"}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] text-[#153B63] text-[11px] font-semibold">
              <GeminiMark className="w-3 h-3 text-[#2878B5]" />
              Gemini Grind · Chennai 2.0
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Band 1: Above-the-Fold Split Hero (Headline Left + Login Card Right) */}
        <section className="bg-white border-b border-[#E2E8F0] px-6 py-10 lg:py-14">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] text-[#153B63] text-[11px] font-semibold">
                  <GeminiMark className="w-3 h-3 text-[#2878B5]" />
                  <span>Gemini Grind — Chennai 2.0 · Organized by TrishulX</span>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EBF3FA] border border-[#C4DCF0] text-[#153B63] text-[11px] font-semibold">
                  <Cloud className="w-3 h-3 text-[#2878B5]" />
                  Cloudflare Workers AI
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EBF3FA] border border-[#C4DCF0] text-[#153B63] text-[11px] font-semibold">
                  <GeminiMark className="w-3 h-3 text-[#2878B5]" />
                  Gemini 3.5
                </span>
              </div>

              <h1 className="text-3xl sm:text-[44px] font-bold tracking-tight text-[#0F172A] leading-[1.1]">
                Intelligent Medicine Supply Coordination for Connected Clinics.
              </h1>

              <p className="text-base text-[#475569] leading-relaxed max-w-xl">
                Unify hospital stock ledgers into one synchronized command layer—catching depletion
                early, rescuing near-expiry batches, and routing surplus safely without creating
                secondary shortages.
              </p>

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href="https://github.com/immanuel-thomas-j/MediSync"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#153B63] hover:bg-[#0B1F3A] text-white text-xs font-semibold transition-colors"
                >
                  <GitBranch className="w-3.5 h-3.5" />
                  View Repo
                  <ExternalLink className="w-3 h-3 opacity-80" />
                </a>
                <a
                  href="https://www.linkedin.com/in/immanuel-thomas-j/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#F8FAFC] hover:bg-[#EBF3FA] border border-[#E2E8F0] hover:border-[#C4DCF0] text-[#153B63] text-xs font-semibold transition-colors"
                >
                  <Linkedin className="w-3.5 h-3.5 text-[#2878B5]" />
                  Immanuel Thomas J
                  <ExternalLink className="w-3 h-3 opacity-60" />
                </a>
              </div>

              {/* Clean Borderless Stat Strip */}
              <div className="pt-2 grid grid-cols-4 gap-4 border-t border-[#E2E8F0]">
                {HERO_STATS.map((stat) => (
                  <div key={stat.label} className="pt-4">
                    <div className="text-xl sm:text-2xl font-bold text-[#153B63] tracking-tight">
                      {stat.value}
                    </div>
                    <div className="text-[11px] font-medium text-[#64748B] mt-0.5">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 w-full max-w-[440px] lg:ml-auto mx-auto">
              <AuthPortalCard />
            </div>
          </div>
        </section>

        {/* Band 2: Full-Width Live Telemetry Showcase */}
        <section id="preview" className="scroll-mt-20 bg-[#F8FAFC] border-b border-[#E2E8F0] px-6 py-12">
          <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1.5">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-white border border-[#E2E8F0] text-[#2878B5] text-[11px] font-semibold">
                  Live Telemetry Preview
                </span>
                <h2 className="text-2xl font-bold text-[#0F172A] tracking-tight">
                  See Depletion &amp; Redistribution Before Stockouts Hit
                </h2>
              </div>
              <p className="text-xs text-[#64748B] max-w-sm">
                Compare baseline depletion against post-transfer recovery and inspect facility
                readiness across the network.
              </p>
            </div>

            <SupplySnapshotCard />
          </div>
        </section>

        {/* Band 3: Clean 3x2 Capabilities Grid */}
        <section id="capabilities" className="scroll-mt-20 bg-white px-6 py-12">
          <div className="max-w-6xl mx-auto space-y-8">
            <div className="space-y-1.5 max-w-2xl">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] text-[#153B63] text-[11px] font-semibold">
                Platform Capabilities
              </span>
              <h2 className="text-2xl font-bold text-[#0F172A] tracking-tight">
                Built for Last-Mile Clinical Supply Resilience
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {CAPABILITIES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-5 hover:bg-white hover:border-[#2878B5]/50 hover:shadow-[0_4px_14px_rgba(21,59,99,0.06)] transition-all space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-9 h-9 rounded-lg bg-[#153B63] text-white flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#E2E8F0] text-[#2878B5] text-[10px] font-semibold">
                        {item.tag}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-[#0F172A]">{item.title}</h3>
                      <p className="text-xs text-[#475569] leading-relaxed">{item.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Clean, Airy Light SaaS Footer */}
      <footer className="bg-[#F8FAFC] border-t border-[#E2E8F0] px-6 py-10">
        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-[#E2E8F0]">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <img src="/favicon.svg" alt="MediSync" className="w-6 h-6 rounded-md" />
              <span className="text-sm font-bold text-[#153B63]">MediSync</span>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Synchronized clinical supply intelligence for hospitals, PHCs, and regional depots.
            </p>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-[#0F172A]">Modules</div>
            <ul className="space-y-1.5 text-xs text-[#64748B]">
              <li>Depletion Forecasting</li>
              <li>Contextual FEFO Triage</li>
              <li>Atomic Redistribution</li>
              <li>Netted Procurement</li>
            </ul>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-[#0F172A]">Standards</div>
            <ul className="space-y-1.5 text-xs text-[#64748B]">
              <li>Indian NLEM 2022 Formulary</li>
              <li>WHO 2°C – 8°C Cold-Chain</li>
              <li>GS1-128 &amp; EAN-13 Receiving</li>
              <li>13-Language Decision AI</li>
            </ul>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-[#0F172A]">Hackathon &amp; Links</div>
            <ul className="space-y-1.5 text-xs text-[#64748B]">
              <li>Gemini Grind — Chennai 2.0 · TrishulX</li>
              <li>Cloudflare Workers AI · Gemini 3.5</li>
              <li>
                <a
                  href="https://github.com/immanuel-thomas-j/MediSync"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#2878B5] hover:text-[#153B63] font-medium inline-flex items-center gap-1"
                >
                  View GitHub Repo
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.linkedin.com/in/immanuel-thomas-j/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#2878B5] hover:text-[#153B63] font-medium inline-flex items-center gap-1"
                >
                  LinkedIn · Immanuel Thomas J
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-6xl mx-auto pt-5 flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#64748B]">
          <div>© 2026 MediSync · Clinical Supply Cloud</div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white border border-[#E2E8F0] text-[#153B63] font-medium">
            <GeminiMark className="w-3 h-3 text-[#2878B5]" />
            Gemini Grind — Chennai 2.0 · TrishulX
          </span>
        </div>
      </footer>
    </div>
  );
};
