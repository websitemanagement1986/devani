# PayMate — Devani

Checkout uses **PayMate UPI Intent** (same flow as Anidev / WarePro / Treviqo).
Razorpay API routes remain for legacy use only.

## Portal URLs (register with PayMate)

| | URL |
|--|-----|
| Callback | `https://devanimultitrading.com/api/paymate/callback` |
| Return | `https://devanimultitrading.com/paymate-return.html` |

Merchant: **Devani Multitrading Pvt Ltd**, reference **`PAYMATE_REFERENCE_CODE`**
(default `Devani001` — **confirm in PayMate portal**).

> Unlike Anidev/WarePro/Treviqo (already onboarded), Devani merchant IDs
> are not yet in the repo. Fill `.env.example` / Hostinger env from
> PayMate onboarding and deploy `partner_private.pem` (see `HOSTINGER.md`).
> Order IDs use prefix **`DVA…`** (max 24 chars).

## Hostinger environment

Copy from `.env.example`. Required:

- `PAYMATE_MERCHANT_ID`, `PAYMATE_TERMINAL_ID`, `PAYMATE_BUSINESS_XPRESS_ID`, `PAYMATE_IV`
- `PAYMATE_PARTNER_PRIVATE_KEY_B64` (recommended) or `ssl-pg-partner/partner_private.pem` on server — **use Devani's own PEM**, not Anidev/WarePro/Treviqo keys
- `PAYMATE_PUBLIC_CERT_PATH=certs/paymate-public.cer`
- `PAYMATE_CERT_PATH=certs/paymate.in.crt`
- `SITE_URL=https://devanimultitrading.com`
- `RESEND_API_KEY`, `FROM_EMAIL`, `ADMIN_EMAIL` for order emails

## Verify after deploy

| Check | URL |
|-------|-----|
| TLS + cert | `GET /api/paymate/tls-check` |
| Debug UI (full JSON) | https://devanimultitrading.com/paymate-debug.html |
| Collect smoke (₹1) | `GET /api/paymate/debug` |
| Status inquiry (read-only) | `GET /api/paymate/debug?orderId=DVA...` |
| Outbound IP whitelist | `GET /api/paymate/debug-ip` |
| Order status | `GET /api/paymate/status?orderId=DVA...` |

Optional: set `PAYMATE_DEBUG_KEY` and call debug with `?key=...`.

## Docs

- [PayMate Checkout Integration](https://paymate.in/paymateapi/PayMate_Checkout_Integration.html) (Section 7 — Collect Payment)
- Merchant kit: `docs/Devani.md`
