# PayMate Integration Kit — Devani Multitrading

UPI Intent (**v2 CollectPayments**) for **https://devanimultitrading.com**
Spec: [PayMate Checkout Integration](https://paymate.in/paymateapi/PayMate_Checkout_Integration.html) (Section 7).

---

## Merchant details

| | |
|--|--|
| **BusinessXpressID** | _TBD — from PayMate onboarding_ |
| **MerchantId** | _TBD_ |
| **TerminalId** | _TBD_ |
| **ReferenceCode** | `Devani001` _(confirm with PayMate)_ |
| **Order ID prefix** | `DVA…` (max 24 chars) |
| **IV** | `54327CD65487ECAB` |
| **Callback** | `https://devanimultitrading.com/api/paymate/callback` |
| **Return URL** | `https://devanimultitrading.com/paymate-return.html?orderId={OrderID}` |

---

## Pay-in (UPI Intent)

**Pay-in URL:** `https://paymate.in/PaymatePartnerStack/api/v2/CollectPayments`
**Method:** `POST`

**Request header:**

```http
Content-Type: application/json
MerchantId: <from PayMate onboarding>
TerminalId: <from PayMate onboarding>
BusinessXpressID: <from PayMate onboarding>
```

**Body (plain JSON before encrypt) — UPI Intent:**

```json
{
  "CollectionDetails": [{
    "TransactionDetails": {
      "OrderID": "DVA231026120000000000001",
      "CompanyName": "Devani Multitrading Pvt Ltd",
      "ReferenceCode": "Devani001",
      "ContactXpressID": "",
      "ReceipentMobileNo": "9876543210",
      "RecipentEmailAddress": "orders@devanimultitrading.com",
      "UDF1": [], "UDF2": [], "UDF3": [],
      "Remarks": "Payments",
      "ReturnURL": "https://devanimultitrading.com/paymate-return.html?orderId=DVA231026120000000000001"
    },
    "INVOICE": {
      "InvoiceNumber": "INVDVA231026120000000000001",
      "InvoiceStartDate": "2026-10-23",
      "InvoiceTerm": "",
      "InvoiceAmount": "1.00",
      "GSTType": "",
      "GST": ""
    },
    "PaymentMethod": {
      "PaymentMode": "UPI",
      "PaymentType": "Intent",
      "TargetApp": "GPAY",
      "DeviceOS": "ANDROID"
    },
    "SplitMDR": { "BuyerCharges": "0", "SupplierCharges": "100" }
  }]
}
```

**Wire body (after encryption):**

```json
{
  "EncryptedRandomKey": "<base64>",
  "EncryptedData": "<hex uppercase>"
}
```

Encrypt with PayMate public cert (`certs/paymate-public.cer`); decrypt responses/callbacks with Devani partner private key. TLS: `certs/paymate.in.crt`.
AES-256-CBC, IV `54327CD65487ECAB` (UTF-8, 16 bytes), RSA PKCS#1 v1.5, `EncryptedData` uppercase hex.

**Sample curl (UPI Intent):**

```bash
curl -X POST "https://paymate.in/PaymatePartnerStack/api/v2/CollectPayments" \
  -H "Content-Type: application/json" \
  -H "MerchantId: <MerchantId>" \
  -H "TerminalId: <TerminalId>" \
  -H "BusinessXpressID: <BusinessXpressID>" \
  -d '{"EncryptedRandomKey":"<encrypted>","EncryptedData":"<encrypted>"}'
```

**Sample pay-in transaction status check (plain body before encrypt):**

```json
{
  "OrderId": "DVA231026120000000000001",
  "TransactionRefNo": "",
  "FromDate": "",
  "ToDate": ""
}
```

**Hosted helpers (encrypted call done by server):**

| Purpose | URL |
|---------|-----|
| Collect smoke test | `GET https://devanimultitrading.com/api/paymate/debug` |
| Debug UI | `GET https://devanimultitrading.com/paymate-debug.html` |
| Status (read-only) | `GET https://devanimultitrading.com/api/paymate/debug?orderId=DVA…` |
| Status (production) | `GET https://devanimultitrading.com/api/paymate/status?orderId=DVA…` |
| TLS check | `GET https://devanimultitrading.com/api/paymate/tls-check` |
| Outbound IP | `GET https://devanimultitrading.com/api/paymate/debug-ip` |

---

## Security note

Partner **private key** is issued by PayMate at onboarding and deployed only
on the server (`ssl-pg-partner/partner_private.pem` or
`PAYMATE_PARTNER_PRIVATE_KEY_B64` — see `HOSTINGER.md`). It is **not** in this
document, git, or email. Share this kit, callback/return URLs and live debug
links with PayMate only.
