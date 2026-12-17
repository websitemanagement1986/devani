require('dotenv').config();

const express = require('express');
const path = require('path');
const createOrder = require('./api/create-order');
const verifyPayment = require('./api/verify-payment');
const contact = require('./api/contact');
const paymateCreateOrder = require('./api/paymate/create-order');
const paymateCallback = require('./api/paymate/callback');
const paymateStatus = require('./api/paymate/status');
const paymateDebug = require('./api/paymate/debug');
const paymateDebugIp = require('./api/paymate/debug-ip');
const paymateTlsCheck = require('./api/paymate/tls-check');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '1mb' }));

// HTML is injected by JS — avoid long-lived browser cache on page shells.
app.use((req, res, next) => {
  const p = req.path.toLowerCase();
  if (p === '/' || p.endsWith('.html')) {
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  }
  next();
});

app.use(express.static(path.join(__dirname)));

function apiRoute(handler) {
  return (req, res) => handler(req, res);
}

app.post('/api/create-order', apiRoute(createOrder));
app.post('/api/verify-payment', apiRoute(verifyPayment));
app.post('/api/contact', apiRoute(contact));

app.post('/api/paymate/create-order', apiRoute(paymateCreateOrder));
app.post('/api/paymate/callback', apiRoute(paymateCallback));
app.get('/api/paymate/status', apiRoute(paymateStatus));
app.post('/api/paymate/status', apiRoute(paymateStatus));
app.get('/api/paymate/debug', apiRoute(paymateDebug));
app.get('/api/paymate/debug-ip', apiRoute(paymateDebugIp));
app.get('/api/paymate/tls-check', apiRoute(paymateTlsCheck));

app.options('/api/create-order', apiRoute(createOrder));
app.options('/api/verify-payment', apiRoute(verifyPayment));
app.options('/api/contact', apiRoute(contact));
app.options('/api/paymate/create-order', apiRoute(paymateCreateOrder));
app.options('/api/paymate/callback', apiRoute(paymateCallback));
app.options('/api/paymate/status', apiRoute(paymateStatus));
app.options('/api/paymate/debug', apiRoute(paymateDebug));
app.options('/api/paymate/debug-ip', apiRoute(paymateDebugIp));

app.listen(PORT, () => {
  console.log(`Devani server running on port ${PORT}`);
});
