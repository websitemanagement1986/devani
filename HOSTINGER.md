# Devani Hostinger — PayMate setup

## Partner private key (Devani-specific)

Devani's **`partner_private.pem`** comes from **PayMate onboarding for
devanimultitrading.com** (secure email/zip/portal). It is **not** in the
integration kit, not in git, and must **not** be reused from
Anidev / WarePro / Treviqo (each merchant has its own RSA key pair —
check 2048 vs 4096 size with PayMate: decoded `EncryptedRandomKey`
length is 256 bytes for 2048-bit, 512 bytes for 4096-bit).

Place it locally in **`ssl-pg-partner/partner_private.pem`** (gitignored),
then generate the Hostinger-safe env value:

```bash
cd c:\Repositiries\devani
node scripts/print-paymate-private-key-env.js
```

Paste the output as **`PAYMATE_PARTNER_PRIVATE_KEY_B64`** in Hostinger
(one line, no breaks).

## Environment variables

Use `hostinger.env` locally (gitignored) or paste from `.env.example`
+ real secrets:

```
PAYMATE_MERCHANT_ID=<from PayMate onboarding>
PAYMATE_TERMINAL_ID=<from PayMate onboarding>
PAYMATE_BUSINESS_XPRESS_ID=<from PayMate onboarding>
PAYMATE_IV=54327CD65487ECAB
PAYMATE_ENDPOINT=https://paymate.in/PaymatePartnerStack/api/v2/CollectPayments
PAYMATE_API_VERSION=v2
PAYMATE_TARGET_APP=GPAY
PAYMATE_DEVICE_OS=ANDROID
SITE_URL=https://devanimultitrading.com
PAYMATE_COMPANY_NAME=Devani Multitrading Pvt Ltd
PAYMATE_REFERENCE_CODE=Devani001
PAYMATE_PUBLIC_CERT_PATH=certs/paymate-public.cer
PAYMATE_CERT_PATH=certs/paymate.in.crt
PAYMATE_PARTNER_PRIVATE_KEY_B64=<from print-paymate-private-key-env.js>
RESEND_API_KEY=<your key>
FROM_EMAIL=orders@devanimultitrading.com
ADMIN_EMAIL=<your email>
PORT=3000
```

## PayMate portal URLs

| | URL |
|--|-----|
| Callback | `https://devanimultitrading.com/api/paymate/callback` |
| Return | `https://devanimultitrading.com/paymate-return.html` |

Whitelist outbound IP: `GET https://devanimultitrading.com/api/paymate/debug-ip`

## Deploy (Node.js Web App)

1. Push repo to GitHub (`websitemanagement1986/devani` suggested).
2. hPanel → **Add Website** → **Node.js Web App** → connect GitHub repo, branch `main`.
3. Install: `npm install` · Build: `npm run build` · Start: `npm start`
4. Set env vars above; **Redeploy**.

## Verify after deploy

- `GET /api/paymate/tls-check` → `ok: true`
- `GET /api/paymate/debug` → Collect smoke test (UPI intent URL)
- `GET /paymate-debug.html` → debug UI
- Real checkout: add jewellery to cart → pay via UPI → callback + return page + email
