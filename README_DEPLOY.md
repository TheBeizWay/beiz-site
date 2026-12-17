# Beiz Data & Accounting — 6-Page Boutique Platform (beiz.com.au)

## Pages & Features Included
- `index.html` — Quiet Editorial Boutique Homepage (no public fees)
- `services/index.html` — Practice Areas + Interactive 4-Stage Managed Pod Control Blueprint + Executive Benchmark Modeller
- `lab/index.html` — Private Controls Lab: 60-second client-side APP 1.7–1.9 & Controls Diagnostic + Printable 1-Page Board Risk Brief + links to `/bill-check/` and `/leave-cover/`
- `workshops/index.html` — Executive AI, Controls & Cyber Hygiene Briefings
- `about/index.html` — Principal Profile (Purav Mehta CA, GAICD), Chubb PI/Cyber cover & Scope Boundaries
- `contact/index.html` — Confidential Scoping Desk with `n8n` webhook support + graceful email fallback
- `n8n_lead_intake_workflow.json` — Ready-to-import n8n workflow for automated lead intake and executive briefing alerts

## Deploy to GitHub Pages (`TheBeizWay/beiz-site`)
1. Unzip into your local `TheBeizWay/beiz-site` repo (keep `CNAME`, `_config.yml`, `bill-check/`, and `leave-cover/` untouched).
2. Optional: Import `n8n_lead_intake_workflow.json` into n8n and paste your production Webhook URL into `window.BEIZ_WEBHOOK_URL` at line 4 of `assets/site.js`.
3. Commit and push to `main` — `beiz.com.au` updates within 1–2 minutes.
