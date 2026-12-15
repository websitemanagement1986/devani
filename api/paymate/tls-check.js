const { getPaymateCertPath, readPaymateCaCert, paymateHttpsProbe } = require('../lib/paymate-tls');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const certPath = getPaymateCertPath();
    const pem = readPaymateCaCert();
    const probeUrl = process.env.PAYMATE_TLS_PROBE_URL || 'https://www.paymate.in/';
    const probe = await paymateHttpsProbe(probeUrl, 'HEAD');
    return res.json({
      ok: true,
      certPath,
      certBytes: Buffer.byteLength(pem, 'utf8'),
      probeUrl,
      probeStatus: probe.statusCode,
      message: 'PayMate certificate loaded; TLS probe succeeded.',
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
};
