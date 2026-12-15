const fs = require('fs');
const path = require('path');
const https = require('https');
const tls = require('tls');

const DEFAULT_CERT = 'certs/paymate.in.crt';

function getPaymateCertPath() {
  const fromEnv = process.env.PAYMATE_CERT_PATH?.trim();
  if (fromEnv) {
    return path.isAbsolute(fromEnv) ? fromEnv : path.join(process.cwd(), fromEnv);
  }
  return path.join(process.cwd(), DEFAULT_CERT);
}

function readPaymateCaCert() {
  const certPath = getPaymateCertPath();
  if (!fs.existsSync(certPath)) {
    throw new Error(`PayMate certificate not found at ${certPath}`);
  }
  return fs.readFileSync(certPath, 'utf8');
}

function paymateHttpsProbe(probeUrl, method = 'HEAD') {
  const ca = [...tls.rootCertificates, readPaymateCaCert()];
  const agent = new https.Agent({ ca, keepAlive: true });
  return new Promise((resolve, reject) => {
    const url = new URL(probeUrl);
    const req = https.request(
      {
        protocol: url.protocol,
        hostname: url.hostname,
        port: url.port || 443,
        path: `${url.pathname}${url.search}`,
        method,
        agent,
      },
      (res) => {
        res.resume();
        resolve({ statusCode: res.statusCode ?? 0 });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

module.exports = { getPaymateCertPath, readPaymateCaCert, paymateHttpsProbe };
