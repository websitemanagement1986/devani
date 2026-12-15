const { encryptRequest, decryptPayload } = require('./paymate-crypto');
const { getPaymateConfig } = require('./paymate-config');

function getDetailedSummaryRows(payload) {
  const raw = payload?.DetailedSummary;
  if (Array.isArray(raw)) return raw.filter((row) => row && typeof row === 'object');
  if (raw && typeof raw === 'object') return [raw];
  if (payload?.Response && typeof payload.Response === 'object') return [payload.Response];
  return [];
}

function rowPaymentUrl(row) {
  if (!row) return null;
  const candidates = [row.PaymentURL, row.PaymentUrl, row.IntentURL, row.IntentUrl];
  return candidates.find((value) => typeof value === 'string' && value.length > 0) || null;
}

function isFailedTransactionStatus(status) {
  const code = String(status ?? '').trim();
  return code === '999' || code === '998' || code === '99';
}

function extractPaymateMessage(payload) {
  const rows = getDetailedSummaryRows(payload);
  for (const row of rows) {
    const statusMessage = String(row.StatusMessage || row.Message || '').trim();
    const hasUrl = Boolean(rowPaymentUrl(row));
    if (statusMessage && (isFailedTransactionStatus(row.TransactionStatus) || !hasUrl)) {
      return statusMessage;
    }
  }
  const summary = rows[0];
  const detail = summary?.StatusMessage || summary?.Message;
  const generic = payload?.Description || payload?.ErrorDescription;
  if (detail && generic && /invalid input/i.test(generic)) {
    return detail;
  }
  return detail || generic || payload?.message || payload?.error || null;
}

function extractPaymentUrl(payload) {
  const summary = getDetailedSummaryRows(payload)[0];
  const response = payload?.Response;
  const candidates = [
    response?.PaymentURL,
    response?.PaymentUrl,
    response?.IntentURL,
    response?.IntentUrl,
    summary?.PaymentURL,
    summary?.PaymentUrl,
    summary?.IntentURL,
    summary?.IntentUrl,
    payload?.PaymentURL,
    payload?.PaymentUrl,
    payload?.IntentURL,
    payload?.IntentUrl,
    payload?.CheckoutURL,
    payload?.checkoutUrl,
  ];
  return candidates.find((value) => typeof value === 'string' && value.length > 0) || null;
}

function isSuccessPayload(payload) {
  const paymentUrl = extractPaymentUrl(payload);
  if (paymentUrl) return true;
  const rows = getDetailedSummaryRows(payload);
  if (rows.length > 0) {
    const anyUrl = rows.some((row) => rowPaymentUrl(row));
    const anyHardFail = rows.some((row) => isFailedTransactionStatus(row.TransactionStatus));
    if (anyHardFail && !anyUrl) return false;
    if (anyUrl) return true;
    return false;
  }
  const code = String(
    payload?.StatusCode || payload?.ErrorCode || payload?.statusCode || payload?.errorCode || ''
  );
  if (code === '000' || code === '0') return true;
  const description = String(payload?.Description || payload?.ErrorDescription || '').toLowerCase();
  return description.includes('success');
}

function parsePayMateResponse(rawResponse, config) {
  const decrypted = decryptPayload(rawResponse, config.partnerPrivateKey, config.iv);
  if (decrypted) return decrypted;
  if (rawResponse && typeof rawResponse === 'object') return rawResponse;
  throw new Error('Unexpected PayMate response format');
}

async function callPayMate(plainPayload) {
  const config = getPaymateConfig();
  const encryptedBody = encryptRequest(plainPayload, config.paymatePublicCert, config.iv);

  const response = await fetch(config.endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      MerchantId: config.merchantId,
      TerminalId: config.terminalId,
      BusinessXpressID: config.businessXpressId,
    },
    body: JSON.stringify(encryptedBody),
  });

  const rawText = await response.text();
  let encryptedResponse;
  try {
    encryptedResponse = JSON.parse(rawText);
  } catch {
    throw new Error(`PayMate returned non-JSON response (${response.status})`);
  }

  if (!response.ok && !encryptedResponse.EncryptedData && !encryptedResponse.StatusCode) {
    throw new Error(extractPaymateMessage(encryptedResponse) || `PayMate HTTP ${response.status}`);
  }

  const decrypted = parsePayMateResponse(encryptedResponse, config);
  if (!isSuccessPayload(decrypted)) {
    const message = extractPaymateMessage(decrypted) || 'PayMate rejected the payment request';
    const err = new Error(message);
    err.paymateDetails = decrypted;
    throw err;
  }

  return { decrypted, config };
}

module.exports = {
  callPayMate,
  extractPaymentUrl,
  extractPaymateMessage,
  isSuccessPayload,
  parsePayMateResponse,
};
