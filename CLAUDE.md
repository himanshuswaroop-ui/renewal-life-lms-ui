# Life LMS UI

The web app for the **Life insurance renewal LMS**. Advisors see Life customers whose premium is due, call them, and record the outcome. Built as a copy of the Health renewal LMS UI (`girnarsoftware/renewal-health-lms-ui`, commit 86a2d69). The API is the sibling repo `renewal-life-lms-api`, and its CLAUDE.md explains the Life rules (stages: Due, Overdue, Completed, all worked out from the PTD, the paid-till date).

Stack: React 19, Vite, MUI 7, Redux Toolkit, react-router 7, socket.io-client, and a fetch wrapper in `src/utils/api.ts`.

## Run it

```bash
cp .env.example .env.development.local
# then set VITE_DEV_LOGIN=true in .env.development.local
npm install
npm run dev        # http://localhost:4063
```

The UI needs the API running on http://localhost:3000. To set that up, run `bash scripts/cloud-setup.sh --start` in `renewal-life-lms-api`.

On the login page, use "Local test login" with `advisor@life-lms.local`. The box shows only in `npm run dev` with `VITE_DEV_LOGIN=true`. The Google button shows only when `VITE_GOOGLE_CLIENT_ID` is set.

Check: `npx tsc -b` must pass. For a real look without a person, run a headless browser (for example `playwright-core` with Chromium): log in, open the listing, then click a request ID to open the lead.

## What exists

- **Routes:** `/login`, `/customer-listing-b2c` and `/customer-details-b2c` only. Partner and B2B pages are intentionally not wired: do not build them until the owner asks.
- **Listing** (`src/components/customer-listing/`): columns are stage chip, due date, premium with frequency, call outcome, insurer/product, follow-up and attempts. The default due-date window is 365 days back to 60 days ahead (`src/utils/lifeFormat.ts`), so Overdue leads stay visible.
- **Details:**
  - `LeadDetailsModal` shows the premium stage and status text.
  - `LifePolicyDetails` shows the premium and policy cards. The premium card shows the due date (PTD) and "Due from", the day the premium starts showing as Due.
  - Life call outcomes come from `src/constants/dispositionConstants.ts`, with ids 12 to 18.
  - The Health-only tools (EMI, portability, PYP doc) were removed.
  - "Mark Outcome" is enabled only in dev test mode, because real outcomes come from the dialer.
- **Labels and formatting:** Life labels and rupee formatting live in `src/utils/lifeFormat.ts`. Reuse them.

## Rules for working here

- Never commit `.env*` files except `.env.example`.
- Pushes go to GitHub (`github` remote, `main`). Work on a branch and open a PR; do not merge it yourself. Do not add Bitbucket remotes.
- Explain progress to the owner in plain English. They are not an engineer.

## Known issues to pick up

- Clicking a listing row does not open the lead; only the request ID link does.
- The activity panel on the details page renders unstyled (plain serif text).
- `GET /voicebot/bot-details` returns 400 and logs console errors on the details page (an API-side fix).
- Message sending ("Premium Due Notice") still uses Health templates (an API-side fix).
