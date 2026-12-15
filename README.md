# Devani — Artificial Jewellery Store

Shop artificial jewellery online in India — necklaces, earrings, bracelets,
rings, jewellery sets and mangalsutras. Guest checkout with **PayMate UPI**
payments (same pattern as Anidev / WarePro / Treviqo). No login, no database.

Layout inspired by [Imani Jewelry](https://shopimanijewelry.com/) (women's
fashion jewellery storefront); codebase cloned from the WarePro Express
template and rebranded.

**Live site:** https://devanimultitrading.com (deploy on Hostinger Node.js)

## Features

- Fashion-jewellery homepage: categories, bestsellers, deals, trending
- Guest checkout (no login), cart with free shipping over ₹999
- PayMate UPI Intent checkout (`docs/PAYMATE.md`), order emails via Resend
- Legal pages: Terms, Privacy, Refund, Cancellation, Shipping
- About Us & Contact Us

## Before launch — MUST update

1. **Contact details:** phone + registered address in `js/products.js`
   (`DEVANI` object — currently placeholders) and legal pages.
2. **PayMate merchant:** fill MerchantId / TerminalId / BusinessXpressID
   from PayMate onboarding for devanimultitrading.com, confirm
   `ReferenceCode` (`Devani001` is a placeholder), deploy Devani's own
   `partner_private.pem` (see `HOSTINGER.md`). **Do not reuse** another
   shop's merchant IDs or private key.
3. **Product photos:** real jewellery photos are downloaded from Pexels
   (free licence) into `assets/products/*.jpg`, `assets/categories/*.jpg`,
   `assets/hero.jpg` via `node scripts/download-jewellery-photos.js`.
   They are stand-ins — replace with Devani's own product photography
   (same filenames) before launch.
4. **Website SSL for gateway:** `node scripts/export-ssl-cert.js
   devanimultitrading.com` (after DNS/SSL is live on Hostinger).
5. **Portal:** register callback/return URLs with PayMate; whitelist
   outbound IP via `/api/paymate/debug-ip`.

## Local Development

```bash
cd C:\Repositiries\devani
npm install
npm start          # http://localhost:3000  (needs PayMate env for payments)
```

Static preview only: `npx serve .` (payment/contact API routes need Node server).

## Deploy on Hostinger (Node.js + GitHub)

1. Push this repo to GitHub (suggested: `websitemanagement1986/devani`)
2. hPanel → **Add Website** → **Node.js Web App** → connect GitHub repo, branch `main`
3. Install: `npm install` · Build: `npm run build` · Start: `npm start`
4. Add environment variables from `.env.example` (PayMate + Resend)
5. Connect domain `devanimultitrading.com`, enable SSL, then redeploy

## PayMate

See `docs/PAYMATE.md`, `docs/Devani.md` and `HOSTINGER.md`. Debug UI: `/paymate-debug.html`.

Order IDs use prefix **`DVA…`** (max 24 chars).

## Project Structure

```
devani/
├── index.html          # Homepage
├── categories.html     # All categories
├── category.html       # Products by category
├── product.html        # Product detail
├── cart.html           # Shopping cart
├── checkout.html       # Guest checkout + PayMate UPI
├── paymate-return.html # PayMate return page
├── success.html        # Order confirmation
├── terms.html          # Terms & Conditions
├── privacy.html        # Privacy Policy
├── refund.html         # Refund Policy
├── cancellation.html   # Cancellation Policy
├── shipping.html       # Shipping Policy
├── about.html          # About Us
├── contact.html        # Contact Us
├── css/styles.css
├── js/products.js      # Jewellery catalog (24 products, 6 categories)
├── js/                 # Frontend logic
├── api/paymate/        # PayMate create-order / callback / status / debug
├── api/lib/            # PayMate crypto/config/client + server price list
├── certs/              # paymate-public.cer + paymate.in.crt
└── server.js           # Express server
```

## License

Proprietary — Devani Multitrading Pvt Ltd
