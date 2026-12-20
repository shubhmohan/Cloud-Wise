# CloudWise — Service-Model and Cost Advisor

## 1. Project overview

- **Project name:** CloudWise
- **Team / student:** [YOUR NAME] — Roll no. [YOUR ROLL NUMBER]
- **Problem chosen:** Problem 2 — CloudWise, a service-model and cost advisor
- **Summary (15 words or fewer):** CloudWise recommends a cloud model and compares monthly costs with a 24-hour scaling simulator.

## 2. System parameters

All values live in one file: **`lib/config.ts`**.

| Parameter | Value |
|---|---|
| Target utilisation | 70% per instance |
| Minimum instances | 1 at every hour |
| Scale-up delay | 1 hour (new instance serves from the next hour) |
| Hours per month | 30 days = 720 hours |

**ABES Cloud rate card (fictional)**

| Option | Price | Capacity |
|---|---|---|
| IaaS VM Small (2 vCPU, 4 GB) | ₹4 per hour | 100 req/s |
| IaaS VM Medium (4 vCPU, 8 GB) | ₹8 per hour | 200 req/s |
| IaaS VM Large (8 vCPU, 16 GB) | ₹16 per hour | 400 req/s |
| Reserved IaaS (any size) | 40% off, charged for all 720 hours | same as on-demand |
| PaaS app instance | ₹6 per hour, scales one instance at a time | 150 req/s |
| SaaS subscription | ₹150 per user per month | unlimited |
| On-premise server (= VM Large) | ₹2,40,000 one-time over 36 months + ₹3,000 per month power and upkeep | 400 req/s |
| Storage | ₹2 per GB-month | – |
| Data transfer out | ₹5 per GB | – |

Change a value in `lib/config.ts` and redeploy to change the whole app (useful for the viva live change).

## 3. Technical architecture

Architecture diagram: **`docs/architecture.svg`**.

```
Browser
   │ HTTPS
   ▼
Vercel Hobby (PaaS) — one Next.js 16 app
   ├── Frontend: React pages (Advisor, How we decide, Saved scenarios, /scenario/:id)
   │     React 19, recharts, jsPDF for the PDF report
   └── Backend: Next.js API route handlers (serverless functions, stateless)
         GET  /api/health
         POST /api/estimate
         GET  /api/scenarios
         POST /api/scenarios
         GET  /api/scenarios/{id}
         POST /api/parse-workload
   │ SQL over TLS
   ▼
Neon Postgres (managed database, free plan)
   └── table scenarios (id, name, workload jsonb, created_at)

Optional: Groq / Hugging Face free AI API (HTTPS) for the plain-English form fill.
Storage: not needed — no file uploads.
```

| Layer | Service and where it runs | Service model | Why |
|---|---|---|---|
| Frontend | React UI built with Next.js, hosted on Vercel Hobby | PaaS | Vercel gives managed hosting, TLS, CDN and zero-config deploys. No VM or OS to manage. |
| Backend API | Next.js API route handlers (Vercel serverless functions) | PaaS | Serverless functions scale on demand and scale to zero when idle. The app keeps no state in function memory. |
| Database | Neon Postgres (free plan), managed cloud database | PaaS | Managed, persistent SQL storage with a free tier and no card. Scenarios survive a restart or redeploy. |
| AI helper (optional) | Groq or Hugging Face free inference API | SaaS | Ready-made AI model reached over HTTPS. No model hosting or GPU management. |
| Code hosting | GitHub public repository | SaaS | Source control and deploy hook for Vercel. |

**Deployment model:** public cloud. Vercel and Neon are shared multi-tenant public cloud services. A startup that must keep data on campus would choose private or hybrid — CloudWise recommends that from the workload inputs.

**Stateless design:** nothing important lives in server memory or on the server disk. Saved scenarios live in Neon Postgres. Local development without `DATABASE_URL` uses a `.data/scenarios.json` file only as a convenience fallback; production requires `DATABASE_URL`.

**Secrets:** all keys are stored in Vercel environment variables. `.env.example` lists the names only. No secret is in the repository.

## 4. Proof of zero cost

| Service | Plan | Card needed? |
|---|---|---|
| Vercel | Hobby (personal, non-commercial) | No |
| Neon Postgres | Free (1 GB storage, scales to zero) | No |
| Supabase Postgres (alternative) | Free (500 MB) | No |
| GitHub | Free public repository | No |
| Groq / Hugging Face API (optional) | Free tier | No |

No card was entered and no paid plan was started.

## 5. Scaling to 800 users

- 800 students using the app at once mostly send `POST /api/estimate`. This is a pure function: a few hundred arithmetic steps per request, no database call. Vercel serverless functions run many copies in parallel and scale to zero when idle. Neon is not touched by cost calculations.
- The first thing that fails on the free plan is **Vercel Hobby function limits** (about 100 GB-hours and 100,000 function calls per month). At 800 users, normal use is far below this. If it were exceeded, Vercel pauses the project — it never bills.
- Saving scenarios writes a small row to Neon. Neon scales to zero after 5 minutes idle, so the first query after idle is slower (about a second); later queries are fast. Reads and writes are small JSON rows, well inside the free 1 GB.
- The AI helper depends on the external free API rate limit. If the key is missing or the limit is hit, the form still works manually and the app shows a clear message.
- For more elasticity, deploy the same repo with Vercel automatic scaling; no code change is needed because the app is stateless.

## 6. Setup and API

### Run locally

```bash
cd cloudwise
npm install
cp .env.example .env.local   # fill ROLL_NO, and DATABASE_URL if you have one
npm run dev                  # http://localhost:3000
```

Without `DATABASE_URL`, saved scenarios are stored in `.data/scenarios.json` for local testing only.

### Build

```bash
npm run build
npm start
```

### Environment variables (`.env.example`)

| Name | Required | Purpose |
|---|---|---|
| `ROLL_NO` | Yes | Returned by `GET /api/health` |
| `DATABASE_URL` | Yes on cloud | Postgres connection string (Neon or Supabase) |
| `GROQ_API_KEY` | No | Free Groq key for the AI form fill |
| `GROQ_MODEL` | No | Default `llama-3.3-70b-versatile` |
| `HUGGINGFACE_API_KEY` | No | Alternative free Hugging Face key |
| `HF_MODEL` | No | Default `meta-llama/Llama-3.1-8B-Instruct` |

`VERCEL_GIT_COMMIT_SHA` is set by Vercel automatically and returned as the short `commit` in `/health`.

### Database

The app creates the table on first use:

```sql
CREATE TABLE IF NOT EXISTS scenarios (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  workload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### API endpoints

**`GET /api/health`**

```json
{ "roll_no": "YOUR_ROLL_NO", "problem": 2, "commit": "a1b2c3d" }
```

**`POST /api/estimate`**

Request body (workload as JSON):

```json
{
  "users": 800,
  "traffic": [5, 3, 3, 3, 5, 15, 80, 220, 500, 650, 700, 720, 600, 550, 620, 700, 650, 480, 200, 80, 40, 20, 10, 5],
  "storageGb": 200,
  "dataOutGb": 300,
  "needsOsControl": false,
  "dataOnCampus": true
}
```

Optional field: `"vmSize": "small" | "medium" | "large"` (default `large`).

Response: `workload`, `recommendation` (service model, deployment model, reasons), `costs` (storage, transfer, 5 option breakdowns, cheapest), `elasticity` (24 hourly rows, peak instances, waste %, money saved, breach hours), `mixedPlan`, `breakEven`, `assumptions`. Invalid input returns HTTP 400 with an `error` and a `details` list.

**`GET /api/scenarios`** — returns `{ scenarios: [...], storage: "postgres" | "local-file" }`.

**`POST /api/scenarios`** — body `{ "name": "College ERP 800 users", "workload": { ...same as estimate... } }`. Returns HTTP 201 with `{ scenario: { id, name, workload, createdAt } }`. Shareable page: `/scenario/{id}`.

**`GET /api/scenarios/{id}`** — returns `{ scenario }` or HTTP 404.

**`POST /api/parse-workload`** — body `{ "description": "A college ERP for 800 students..." }`. Returns `{ workload, summary }`, or HTTP 503 if no AI key is set, or HTTP 502 if the AI reply is not valid.

### Features and bonuses

Must-have: workload form with 24-hour curve and templates, recommendation engine, 5-option cost comparison (compute, storage, transfer separate), 24-hour elasticity simulator with waste %, savings and SLA breach hours, saved scenarios with `/scenario/{id}`, side-by-side comparison of two saved scenarios, REST API, persistent Postgres storage.

The 24-hour traffic curve repeats every day for the 30-day month. On-demand IaaS and PaaS multiply daily instance-hours by 30. Reserved IaaS is billed for all 720 hours.

Bonus: break-even chart (36 months), mixed plan (reserved baseline + on-demand, cheapest baseline found automatically), PDF report export, AI plain-English form fill.

## 7. Important links

- Live demo: [ADD VERCEL URL]
- Health URL: [ADD VERCEL URL]/api/health
- GitHub repository: [ADD GITHUB URL]
- Architecture diagram: `docs/architecture.svg`
- Demo video (2–3 min): [ADD VIDEO LINK]

## 8. Declaration

I declare that this work is my own, done in the 48 hours, and I can explain every part of it.

AI tools used: [LIST AI TOOLS, e.g. coding assistant used for scaffolding and code review; AI API used only for the optional plain-English form fill]. All code was reviewed and tested by me.
