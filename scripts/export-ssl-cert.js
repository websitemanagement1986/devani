/**
 * Export live SSL certificate + public key for payment gateway authorization.
 * Run: node scripts/export-ssl-cert.js [domain]
 *
 * Default domain: devanimultitrading.com
 * Also writes a gateway-ready *.cer (certificate PEM only).
 *
 * If Node reports "unable to get local issuer certificate" (incomplete chain on server):
 *   set SSL_EXPORT_INSECURE=1   (PowerShell: $env:SSL_EXPORT_INSECURE='1')
 */
const tls = require("tls");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const domain = process.argv[2] || "devanimultitrading.com";
const rejectUnauthorized = process.env.SSL_EXPORT_INSECURE !== "1";

function pemWrap(label, base64Body) {
  const lines = base64Body.match(/.{1,64}/g) || [];
  return `-----BEGIN ${label}-----\n${lines.join("\n")}\n-----END ${label}-----\n`;
}

const socket = tls.connect(
  443,
  domain,
  { servername: domain, rejectUnauthorized },
  () => {
    const cert = socket.getPeerCertificate(true);
    const validFrom = new Date(cert.valid_from).toISOString().slice(0, 10);
    const validUntil = new Date(cert.valid_to).toISOString().slice(0, 10);
    const certPem = pemWrap("CERTIFICATE", cert.raw.toString("base64"));
    const x509 = new crypto.X509Certificate(cert.raw);
    const pubkeyPem = x509.publicKey.export({ type: "spki", format: "pem" }).trim();

    const body = [
      "SSL CERTIFICATE AND PUBLIC KEY DETAILS",
      "======================================",
      "",
      `Merchant / Website: ${domain}`,
      `Covered domains: ${domain}, www.${domain}`,
      "SSL Provider: Hostinger Lifetime SSL",
      `Certificate Issuer: ${cert.issuer.O || "Let's Encrypt"} (${cert.issuer.CN})`,
      `Certificate Subject: ${cert.subject.CN}`,
      `Valid From: ${validFrom}`,
      `Valid Until: ${validUntil}`,
      `Serial Number: ${cert.serialNumber}`,
      `Fingerprint (SHA-256): ${cert.fingerprint256}`,
      `Signature Algorithm: ${x509.signatureAlgorithm || "See certificate"}`,
      "HTTPS Force Redirect: Enabled",
      "",
      "PUBLIC KEY (PEM FORMAT)",
      "-----------------------",
      pubkeyPem,
      "",
      "FULL CERTIFICATE (PEM FORMAT)",
      "-----------------------------",
      certPem.trim(),
      "",
      "VALIDITY NOTE",
      "-------------",
      "This certificate is issued by Let's Encrypt and is valid for approximately 90 days.",
      "Hostinger automatically renews the certificate before expiry (Lifetime SSL).",
      `Current certificate expiry date: ${validUntil}.`,
      "For payment gateway upload, use the companion .cer file (certificate PEM only).",
      "",
      "Generated on: " + new Date().toISOString(),
    ].join("\n");

    const root = path.join(__dirname, "..");
    const baseName = domain.replace(/\./g, "-");
    const txtPath = path.join(root, `ssl-certificate-public-key-${baseName}.txt`);
    const cerPath = path.join(root, `${domain}.cer`);

    fs.writeFileSync(txtPath, body, "utf8");
    fs.writeFileSync(cerPath, certPem, "utf8");
    console.log(`Saved: ${txtPath}`);
    console.log(`Saved: ${cerPath}`);
    console.log(`Valid: ${validFrom} to ${validUntil}`);
    if (!rejectUnauthorized) {
      console.log("Note: SSL_EXPORT_INSECURE=1 was used (chain verify skipped; leaf cert unchanged).");
    }
    socket.end();
  }
);

socket.on("error", (err) => {
  console.error(err.message);
  if (rejectUnauthorized && /unable to get local issuer certificate/i.test(err.message)) {
    console.error("Retry: $env:SSL_EXPORT_INSECURE='1'; node scripts/export-ssl-cert.js", domain);
  }
  process.exit(1);
});
