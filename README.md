# MN Carpentry — Fence Quoting App

Self-service fence quoting for MN Carpentry. Customers get an **instant indicative
estimate** from a few inputs (length, type, height, gates), then can book a
**"real quote"** — an on-site measure — by paying a **$200 fee**. Booking triggers,
server-side:

1. **Stripe** — charges the $200 quote fee.
2. **Xero** — creates a draft Quote from the estimate.
3. **Microsoft 365 (Graph)** — creates the on-site measure calendar event and
   emails the customer an invite.

## Stack

| Part      | Tech                                                  |
| --------- | ----------------------------------------------------- |
| `client/` | React 19 + Vite + TypeScript + Bootstrap (react-bootstrap) |
| `server/` | Node + Express 5 + TypeScript, Zod validation         |

## Quick start

```bash
# from the repo root
npm install                 # installs root dev tooling (npm-run-all)
npm run install:all         # installs client + server deps

cp server/.env.example server/.env   # optional — runs in STUB mode without it

npm run dev                 # starts API (:4000) and client (:5173) together
```

Open http://localhost:5173. The Vite dev server proxies `/api/*` to the Express
server on `:4000`.

> **Stub mode:** With no credentials in `server/.env`, all three integrations
> return realistic **mock** results so you can click through the entire flow
> immediately. `GET /api/health` reports which integrations are `live` vs `stub`.

## API

| Method | Path                   | Purpose                                   |
| ------ | ---------------------- | ----------------------------------------- |
| `GET`  | `/api/health`          | Liveness + integration mode               |
| `POST` | `/api/quote/estimate`  | Instant indicative estimate (no payment)  |
| `POST` | `/api/bookings`        | Charge fee → create Xero quote → O365 invite |

## Pricing

Placeholder per-metre rates live in `server/src/domain/pricing.ts`
(`RATE_PER_METRE_CENTS`, `HEIGHT_MULTIPLIER`, `GATE_PRICE_CENTS`,
`REMOVAL_PER_METRE_CENTS`). **Replace these with MN Carpentry's real supply +
labour costs before go-live.** All amounts are AUD cents, GST-exclusive; GST is
added at 10%.

## Going live — credentials

Fill in `server/.env` (see `.env.example`). Each integration flips from stub to
live automatically once its keys are present.

### Stripe (the $200 fee)

- `STRIPE_SECRET_KEY` — from the Stripe dashboard.
- The server confirms a PaymentIntent in `server/src/integrations/stripe.ts`.
- **Front end:** wire up Stripe Elements / Payment Element to collect the card
  and pass the resulting payment-method id as `paymentToken` in the booking
  request (see the `NOTE` in `client/src/components/BookingForm.tsx`).
- **Re: "Stripe if that's integrated in Xero":** Xero *can* take card payments on
  invoices via a Stripe connection, but that flow is tied to Xero's *online
  invoice* payment links, not a standalone $200 pre-payment. Charging with
  Stripe directly (as scaffolded here) gives you the up-front fee cleanly, and
  the funds still land in the same Stripe account. Reconcile the payout against
  the Xero quote/invoice as usual.

### Xero (the quote)

- OAuth2 **custom connection** (client-credentials — no interactive login):
  `XERO_CLIENT_ID`, `XERO_CLIENT_SECRET`, `XERO_TENANT_ID`.
- Set `XERO_QUOTE_FEE_ACCOUNT_CODE` to the revenue account for line items.
- Docs: https://developer.xero.com/documentation/guides/oauth2/custom-connections

### Microsoft 365 (the calendar invite)

- Azure AD app registration with **application** permission
  `Calendars.ReadWrite` (admin consent), client-credentials flow:
  `O365_TENANT_ID`, `O365_CLIENT_ID`, `O365_CLIENT_SECRET`.
- `O365_ORGANISER_UPN` — the mailbox events are created on.
- Docs: https://learn.microsoft.com/graph/api/user-post-events

## Notes / next steps

- Bookings are **not yet persisted** — add a database (Postgres/Prisma) to store
  bookings, and a Stripe **webhook** (`/api/stripe/webhook`) to reconcile
  payments authoritatively.
- Add auth for any admin views.
- The integration modules are deliberately dependency-light (native `fetch`).
  Swap in the official `stripe` / `xero-node` SDKs if you prefer.
