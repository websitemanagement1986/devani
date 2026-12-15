const { encryptRequest } = require('./paymate-crypto');
const { getPaymateConfig } = require('./paymate-config');
const {
  extractPaymateMessage,
  isSuccessPayload,
  parsePayMateResponse,
} = require('./paymate-client');
const { getPendingOrder, listPendingOrders } = require('./paymate-orders');

function maskId(value) {
  if (!value || value.length < 8) return value;
  return `${value.slice(0, 8)}...${value.slice(-4)}`;
}

function configSummary(config) {
  return {
    endpoint: config.endpoint,
    api_version: config.apiVersion,
    reference_code: config.referenceCode,
    business_xpress_id: config.businessXpressId,
    merchant_id: maskId(config.merchantId),
    terminal_id: maskId(config.terminalId),
  };
}

async function rawPaymateCall(plainPayload) {
  const config = getPaymateConfig();
  const encryptedBody = encryptRequest(plainPayload, config.paymatePublicCert, config.iv);
  const t0 = Date.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  let response;
  try {
    response = await fetch(config.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        MerchantId: config.merchantId,
        TerminalId: config.terminalId,
        BusinessXpressID: config.businessXpressId,
      },
      body: JSON.stringify(encryptedBody),
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }

  const rawText = await response.text();
  let encryptedResponse;
  try {
    encryptedResponse = JSON.parse(rawText);
  } catch {
    return {
      duration_ms: Date.now() - t0,
      http_status: response.status,
      plain_text_payload: plainPayload,
      raw_preview: rawText.slice(0, 500),
      parsed: null,
      status_code: null,
      description: null,
      message: `Non-JSON response (${response.status})`,
      success: false,
    };
  }

  let parsed = null;
  let decryptError = null;
  try {
    parsed = parsePayMateResponse(encryptedResponse, config);
  } catch (err) {
    decryptError = err instanceof Error ? err.message : String(err);
    parsed = encryptedResponse;
  }

  return {
    duration_ms: Date.now() - t0,
    http_status: response.status,
    plain_text_payload: plainPayload,
    decrypt_error: decryptError,
    parsed,
    status_code: parsed?.StatusCode ?? null,
    description: parsed?.Description ?? null,
    message: extractPaymateMessage(parsed),
    success: isSuccessPayload(parsed),
    response: parsed,
  };
}

async function runPaymateStatusDebug(orderId) {
  const config = getPaymateConfig();

  if (!orderId) {
    const recent = listPendingOrders(20).map((o) => ({
      orderId: o.orderId,
      status: o.status,
      total: o.total,
      createdAt: o.createdAt,
      paidAt: o.paidAt || null,
      transactionId: o.transactionId || null,
    }));
    return {
      status: 200,
      body: {
        checked_at: new Date().toISOString(),
        mode: 'status_list',
        config: configSummary(config),
        recent_orders: recent,
        usage: 'GET /api/paymate/debug?orderId=DVA...',
      },
    };
  }

  const pending = getPendingOrder(orderId);
  const inquiryPayload = {
    OrderId: orderId,
    TransactionRefNo: pending?.transactionId || '',
    FromDate: '',
    ToDate: '',
  };

  const variants = [
    { id: 'orderId_txnRef', payload: inquiryPayload },
    { id: 'orderID_only', payload: { OrderID: orderId, OrderId: orderId } },
  ];

  const inquiries = [];
  for (const variant of variants) {
    try {
      const result = await rawPaymateCall(variant.payload);
      inquiries.push({ id: variant.id, ...result });
    } catch (err) {
      inquiries.push({
        id: variant.id,
        error: err instanceof Error ? err.message : String(err),
        plain_text_payload: variant.payload,
        success: false,
      });
    }
  }

  const best =
    inquiries.find((r) => r.success) ||
    inquiries.find((r) => r.parsed) ||
    inquiries[0] ||
    null;

  const summary = Array.isArray(best?.parsed?.DetailedSummary)
    ? best.parsed.DetailedSummary[0]
    : best?.parsed?.DetailedSummary;

  return {
    status: 200,
    body: {
      checked_at: new Date().toISOString(),
      mode: 'status',
      config: configSummary(config),
      order_id: orderId,
      local_pending: pending
        ? {
            status: pending.status,
            total: pending.total,
            createdAt: pending.createdAt,
            paidAt: pending.paidAt || null,
            transactionId: pending.transactionId || null,
          }
        : null,
      inquiry_variants: inquiries,
      interpretation: {
        local_status: pending?.status || 'not_in_local_store',
        paymate_status_code: best?.status_code ?? null,
        transaction_status: summary?.TransactionStatus ?? null,
        paymate_message: best?.message ?? null,
      },
      note: 'Read-only — does not mark paid. Production: /api/paymate/status?orderId=',
    },
  };
}

module.exports = { runPaymateStatusDebug, rawPaymateCall };
