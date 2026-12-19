<div align="center">

<img src="https://img.shields.io/badge/MediSync-Synchronize.%20Safeguard.%20Deliver.-153B63?style=for-the-badge&logo=heart-pulse&logoColor=FFFFFF" alt="MediSync" />

# MediSync
### Synchronized Clinical Supply Cloud · Built for GEMINI GRIND — CHENNAI 2.0 (Organized by TrishulX)

[![Cloudflare Workers](https://img.shields.io/badge/Edge-Cloudflare%20Workers%20+%20AI-F38020?style=flat-square&logo=cloudflare&logoColor=white)](https://medisync.immanuel-thomas-j.workers.dev)
[![Gemini](https://img.shields.io/badge/AI-Gemini%203.5%20Flash%20Lite-4285F4?style=flat-square&logo=google&logoColor=white)](https://ai.google.dev)
[![React](https://img.shields.io/badge/Frontend-React%2018%20+%20TypeScript-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI%20(Python%203.12)-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Supabase](https://img.shields.io/badge/Database-Supabase%20PostgreSQL%20+%20RLS-3ECF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com)
[![Vite](https://img.shields.io/badge/Build%20Tool-Vite%205-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/UI-Tailwind%20CSS%20v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Tests](https://img.shields.io/badge/Tests-Pytest%20+%20Vitest-2878B5?style=flat-square)](#testing)

**Synchronized Clinical Supply. Zero Blind Spots.**  
Cloudflare Workers AI · Gemini 3.5 · Network Intelligence Engine · Cascading Shortage Prevention · Counterfactual Decision Comparison · FEFO Expiry · Cold-Chain Telemetry

[Live App](https://medisync.immanuel-thomas-j.workers.dev) · [Backend Health](https://medisync-api-4smr.onrender.com/api/v1/health) · [Edge AI Health](https://medisync.immanuel-thomas-j.workers.dev/api/edge/health) · [llms.txt](https://medisync.immanuel-thomas-j.workers.dev/llms.txt) · [LinkedIn (Immanuel Thomas J)](https://www.linkedin.com/in/immanuel-thomas-j/)

</div>

---

## Live Access & QR Codes

| Live Cloudflare App | GitHub Repository |
|---|---|
| <img src="https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=https://medisync.immanuel-thomas-j.workers.dev" alt="MediSync Live App QR" width="140" /> | <img src="https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=https://github.com/immanuel-thomas-j/MediSync" alt="MediSync GitHub Repo QR" width="140" /> |
| **[medisync.immanuel-thomas-j.workers.dev](https://medisync.immanuel-thomas-j.workers.dev)** | **[github.com/immanuel-thomas-j/MediSync](https://github.com/immanuel-thomas-j/MediSync)** |

- **Author:** [Immanuel Thomas J](https://www.linkedin.com/in/immanuel-thomas-j/)
- **AI Agent Discovery:** [`/llms.txt`](https://medisync.immanuel-thomas-j.workers.dev/llms.txt) · [`/robots.txt`](https://medisync.immanuel-thomas-j.workers.dev/robots.txt) · [`/sitemap.xml`](https://medisync.immanuel-thomas-j.workers.dev/sitemap.xml)

---

## Cloudflare Workers + Workers AI & Gemini Architecture

- **Unified Edge Hosting ([`wrangler.jsonc`](wrangler.jsonc), [`worker/index.ts`](worker/index.ts)):** Serves the React SPA via **Workers Static Assets** (`not_found_handling: "single-page-application"`) alongside edge API routes (`run_worker_first: ["/api/edge/*"]`) with Workers observability logs and traces enabled.
- **Serverless Workers AI (`env.AI`):**
  - `POST /api/edge/assistant` — Runs `@cf/meta/llama-3.1-8b-instruct` at the edge for 13-language clinical briefings, automatically engaged during Render cold starts or mock-up mode.
  - `POST /api/edge/triage` — Edge urgency & CSV header classifier.
  - `GET /api/edge/health` — Zero-cold-start edge runtime & AI binding check.
- **Gemini 3.5 Flash Lite ([`backend/app/engines/assistant.py`](backend/app/engines/assistant.py)):** Grounded decision assistant on the FastAPI backend (`https://medisync-api-4smr.onrender.com`) using `gemini-3.5-flash-lite` over Google's OpenAI-compatible API.
- **Cold-Start Resilience:** Detects Render free-tier cold starts calmly and provides an instant **Mock-Up Data** mode so judges can explore every module without waiting.

---

## Screenshots

### Homepage & Judge Quick Access
![Homepage Hero & Login](screenshots/01-homepage-hero.png)

### Live Network Telemetry Preview
![Live Telemetry Preview](screenshots/02-homepage-telemetry.png)

### Platform Capabilities
![Platform Capabilities](screenshots/03-homepage-capabilities.png)

### Operations Command Centre (Authenticated)
![Command Centre Dashboard](screenshots/04-command-centre.png)

### Expiry & FEFO Intelligence
![Expiry & FEFO Intelligence](screenshots/05-expiry-fefo.png)

---

## The Problem

Last-mile healthcare facilities frequently run out of essential medicines (antibiotics, ORS, insulin, oxytocin) even while nearby clinics or regional depots hold surplus or near-expiry stock. Without cross-facility visibility, demand forecasting, and safe redistribution workflows, hospitals suffer preventable stockouts alongside avoidable expiry wastage.

**MediSync** connects multi-facility inventories into a unified decision-intelligence network that predicts shortages, prevents cascading disruptions, rescues near-expiry batches, and coordinates atomic inter-facility transfers.

---

## Core Modules & Capabilities

| Module | What it does |
|---|---|
| **Network Intelligence Engine** (`/network-intelligence`) | Evaluates the entire facility network per medicine, ranks multi-objective interventions, rejects surge-vulnerable donors to prevent **cascading shortages**, compares **Scenario A (Do Nothing) vs Scenario B (Redistribute) vs Scenario C (Procure Only)**, and outputs explainable evidence |
| **Operations Command Centre** (`/`) | Live KPIs calculated from Supabase PostgreSQL, **Expected Network Impact** strip (Units Redistributable, PO Spend Avoided, Wastage Prevented), facility health comparison, and Supabase Realtime updates |
| **Multi-Facility Inventory** (`/inventory`) | Facility-wise and batch-level inventory, search/filters, manufacturing & expiry dates, atomic adjustments (`adjust_batch_inventory` RPC), CSV export, and immutable movement history |
| **Predictive Stockout Intelligence** (`/predictions`) | Blended Simple Exponential Smoothing ($\alpha = 0.30$) + 14-day Moving Average, demand variability ($\sigma_d$, $CV$), statistical safety stock, dynamic Reorder Point, Days of Stock, and 30d historical / 14d projected Recharts curves |
| **Expiry & FEFO Intelligence** (`/expiry`) | Batch-level FEFO ranking separating expected local consumption before expiry from true wastage risk and safely redistributable units |
| **Smart Redistribution** (`/redistribution`) | Constraint-based transfer proposals (`PROPOSED -> APPROVED -> IN_TRANSIT -> COMPLETED`) executed atomically via `execute_stock_transfer` RPC without breaching donor safety stock |
| **Intelligent Procurement** (`/procurement`) | Net supplier order recommendations accounting for usable stock, open POs, pending incoming transfers, and feasible redistribution to avoid duplicate spend |
| **Cold-Chain Excursion Monitor** (`/cold-chain`) | Ingests IoT fridge temperature readings (`2.0–8.0°C` WHO range), auto-quarantines affected cold-chain batches (`Insulin`, `Oxytocin`, `Tetanus Toxoid`) on excursion, and proposes emergency replacements |
| **GS1 / EAN-13 Dock Receiving** (`/receiving`) | Camera-based (`BarcodeDetector`) and manual GS1-128 (`(01)` GTIN, `(17)` Expiry, `(10)` Lot) & EAN-13 checksum batch receiving into facility inventory |
| **What-If Simulator** (`/simulator`) | Non-mutating scenario stress-testing for demand surges, stock shocks, supplier lead-time deltas, and transport delays (supports SKU-scoped deep links) |
| **Decision Briefing Assistant** (Floating Corner Chatbot & `/assistant`) | Grounded supply-chain explanations in 13 major Indian languages with Markdown tables, voice input, and Web Speech API read-aloud |
| **Sustainability & Waste Prevention** (`/sustainability`) | Quantifies expiry waste avoided, stockout risk reduction, inventory redistributed, and procurement savings in INR (`₹`) with CSV/print export |
| **Facility Import & NLEM 2022 Master** (`/import`) | CSV/XLSX facility stock importer with validation, provenance tracking, and 34 official Indian NLEM 2022 essential medicine records |
| **Facility Network Map** (`/map`) | Interactive Leaflet.js map displaying facility stockout risks, surplus hubs, and recommended transfer routes |
| **Multilingual & Accessibility** | Supports 13 Indian languages, text scaling (`100%`–`125%`), high-contrast mode, reduced motion, and readable line spacing |

---

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite 5 (`React.lazy` code-split), Tailwind CSS v4, React Router v6, Recharts, Leaflet.js, Lucide React
- **Backend**: Python 3.12, FastAPI, Pydantic, NumPy, Pandas, PyJWT, HTTPX
- **Database, Auth & Realtime**: Supabase (13 PostgreSQL tables, Supabase Auth, Row Level Security, PL/pgSQL `SELECT ... FOR UPDATE` atomic RPCs, `postgres_changes` Realtime)
- **Testing**: Pytest + Vitest & React Testing Library

---

## Database Schema & Security (Supabase)

Defined across the SQL migrations in `supabase/migrations/`:
1. [20261208000001_initial_schema.sql](supabase/migrations/20261208000001_initial_schema.sql) — 13 normalized tables (`suppliers`, `facilities`, `profiles`, `medicines`, `inventory`, `medicine_batches`, `consumption_records`, `purchase_orders`, `stock_transfers`, `transfer_items`, `inventory_movements`, `alerts`, `audit_logs`) with PKs, FKs, unique/check constraints, and indexes.
2. [20261208000002_rpc_and_triggers.sql](supabase/migrations/20261208000002_rpc_and_triggers.sql) — Auto-profile signup trigger, batch-to-inventory sync trigger, and atomic `adjust_batch_inventory` & `execute_stock_transfer` RPCs.
3. [20261208000003_rls_policies.sql](supabase/migrations/20261208000003_rls_policies.sql) — Row Level Security across all 13 tables (scoping `facility_manager` writes strictly to their assigned `facility_id`) and Realtime publication.
4. [20261217000001_data_provenance_and_nlem.sql](supabase/migrations/20261217000001_data_provenance_and_nlem.sql) — Data provenance tracking and NLEM 2022 reference alignment.
5. [20261218000001_supply_chain_upgrades.sql](supabase/migrations/20261218000001_supply_chain_upgrades.sql) — Warehouse bins, batch recall status, and supply-chain audit enhancements.
6. [20261218000002_transfer_safety_enforcement.sql](supabase/migrations/20261218000002_transfer_safety_enforcement.sql) — PostgreSQL row-locked safety validation preventing transfer of recalled, quarantined, or expired batches.
7. [20261218000003_atomic_po_receiving.sql](supabase/migrations/20261218000003_atomic_po_receiving.sql) — Atomic `receive_purchase_order_atomic` RPC with `FOR UPDATE` locking and idempotency.

---

## Running Locally

### 1. Clone & Apply Supabase Migrations
```bash
git clone https://github.com/immanuel-thomas-j/MediSync.git
cd MediSync
```
Run the three SQL files in `supabase/migrations/` inside your Supabase SQL Editor.

### 2. Configure & Start Backend (FastAPI)
```bash
cd backend
cp .env.example .env   # Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
python -m venv .venv
# Activate .venv, then:
python -m pip install -r requirements.txt
python scripts/seed_supabase.py
uvicorn app.main:app --reload --port 8000
```

### 3. Configure & Start Frontend (React + Vite)
```bash
cd frontend
cp .env.example .env   # Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm install
npm run dev
```

### Demo Persona Accounts (seeded by `seed_supabase.py`)
- **Regional Healthcare Coordinator:** `coordinator@MediSync.demo`
- **Hospital Inventory Manager:** `manager@MediSync.demo`
- **Healthcare Supply Administrator:** `admin@MediSync.demo`
*(Set `SEED_DEMO_PASSWORD` in your backend `.env` before running `seed_supabase.py`; demo passwords are not stored in source code.)*

---

## Testing

```bash
# Backend unit & security tests
cd backend && python -m pytest -v

# Frontend unit tests & production build
cd frontend && npm test && npm run build
```

---

## Documentation
- [docs/REPOSITORY_ANALYSIS.md](docs/REPOSITORY_ANALYSIS.md)
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- [docs/ALGORITHMS.md](docs/ALGORITHMS.md)
- [docs/TESTING.md](docs/TESTING.md)

## Assumptions & Limitations
- Seeded facility coordinates, batch histories, and 180-day consumption time-series use **baseline regional reference profiles** for demonstration.
- Road transit times are estimated from Haversine great-circle distance when an external routing API is not attached.
