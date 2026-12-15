/**
 * Lean PayMate connectivity check.
 * Production path: v2 CollectPayments + PAYMATE_REFERENCE_CODE + UPI Intent.
 *
 * Query params:
 *   reference=blank     — force ReferenceCode "" (UPI Intent test)
 *   reference=Anidev001 — force a specific reference
 *   compare=blank       — run env reference + blank side by side
 */
const {
  callPayMate,
  extractPaymateMessage,
  extractPaymentUrl,
  isSuccessPayload,
} = require('../lib/paymate-client');
const { getPaymateConfig } = require('../lib/paymate-config');
const { buildCollectPaymentsPayload, buildPaymateOrderId } = require('../lib/paymate-payload');
const { runPaymateStatusDebug } = require('../lib/paymate-debug-status');

function maskId(value) {
  if (!value || value.length < 8) return value;
  return `${value.slice(0, 8)}...${value.slice(-4)}`;
}

function resolveDebugReferenceCodes(query, configReference) {
  const refParam = query.reference ?? query.referenceCode;
  const compareBlank = query.compare === 'blank' || query.compare === '1';

  if (compareBlank) {
    return [
      { id: 'env_reference', referenceCode: configReference },
      { id: 'blank_reference', referenceCode: '' },
    ];
  }

  if (refParam === 'blank') {
    return [{ id: 'blank_reference', referenceCode: '' }];
  }

  if (refParam !== undefined) {
    return [{ id: 'custom_reference', referenceCode: String(refParam) }];
  }

  return [{ id: 'env_reference', referenceCode: configReference }];
}

async function runCollectTest(config, referenceCode, testId) {
  const orderId = buildPaymateOrderId();
  const payload = buildCollectPaymentsPayload({
    orderId,
    referenceCode,
    invoiceAmount: 1,
    paymentMode: 'UPI',
    paymentType: 'Intent',
    targetApp: config.targetApp,
    deviceOS: config.deviceOS,
  });

  const t0 = Date.now();
  try {
    const { decrypted } = await callPayMate(payload);
    const paymentUrl = extractPaymentUrl(decrypted);
    return {
      id: testId,
      reference_code: referenceCode,
      reference_is_blank: referenceCode === '',
      duration_ms: Date.now() - t0,
      order_id: orderId,
      plain_text_payload: payload,
      status_code: decrypted?.StatusCode ?? null,
      description: decrypted?.Description ?? null,
      message: extractPaymateMessage(decrypted),
      payment_url: paymentUrl,
      payment_url_scheme: paymentUrl ? paymentUrl.split(':')[0] : null,
      success: isSuccessPayload(decrypted),
      response: decrypted,
    };
  } catch (err) {
    const details = err.paymateDetails || {};
    return {
      id: testId,
      reference_code: referenceCode,
      reference_is_blank: referenceCode === '',
      duration_ms: Date.now() - t0,
      order_id: orderId,
      plain_text_payload: payload,
      status_code: details.StatusCode ?? null,
      description: details.Description ?? null,
      message: err.message,
      payment_url: extractPaymentUrl(details),
      success: false,
      response: details,
    };
  }
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const expectedKey = process.env.PAYMATE_DEBUG_KEY;
  if (expectedKey && req.query?.key !== expectedKey) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const orderId = req.query?.orderId || req.query?.orderID;
    if (orderId !== undefined && String(orderId).trim() !== '') {
      const result = await runPaymateStatusDebug(String(orderId).trim());
      return res.status(result.status).json(result.body);
    }
    if (req.query?.mode === 'status_list') {
      const result = await runPaymateStatusDebug(null);
      return res.status(result.status).json(result.body);
    }

    const config = getPaymateConfig();
    const tests = resolveDebugReferenceCodes(req.query || {}, config.referenceCode);
    const results = [];
    for (const spec of tests) {
      results.push(await runCollectTest(config, spec.referenceCode, spec.id));
    }

    const primary = results[0];
    const compareMode = results.length > 1;

    return res.status(200).json({
      checked_at: new Date().toISOString(),
      config: {
        endpoint: config.endpoint,
        api_version: config.apiVersion,
        env_reference_code: config.referenceCode,
        business_xpress_id: config.businessXpressId,
        merchant_id: maskId(config.merchantId),
        terminal_id: maskId(config.terminalId),
      },
      query: {
        reference: req.query?.reference ?? req.query?.referenceCode ?? null,
        compare: req.query?.compare ?? null,
      },
      ...(compareMode
        ? { reference_tests: results }
        : {
            paymate_call: primary,
          }),
      note:
        'Collect test. Status: /api/paymate/debug?orderId=DVA... or paymate-debug.html. Blank ref: ?reference=blank',
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
