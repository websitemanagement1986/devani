/** PayMate expects amounts with 2 decimal places (e.g. "4.00", not "4"). */
function formatPaymateAmount(amount) {
  return Number(amount).toFixed(2);
}

function getPaymateInvoiceDate() {
  return new Date().toISOString().slice(0, 10);
}

const PAYMATE_BLANK_FIELDS = {
  ContactXpressID: '',
  InvoiceTerm: '',
  GSTType: '',
  GST: '',
};

/**
 * Build CollectPayments payload — production path: v2 + ReferenceCode + UPI Intent.
 */
function buildCollectPaymentsPayload(options) {
  const {
    orderId,
    referenceCode = 'Devani001',
    companyName = 'Devani Multitrading Pvt Ltd',
    mobile = '9898989898',
    email = 'orders@devanimultitrading.com',
    invoiceAmount = 100,
    paymentMode = 'UPI',
    paymentType = 'Intent',
    targetApp = 'GPAY',
    deviceOS = 'ANDROID',
    includeIntentFields = paymentType === 'Intent',
    blankOverrides = {},
    returnUrl,
    remarks = 'Payments',
  } = options;

  const transactionDetails = {
    OrderID: orderId,
    CompanyName: companyName,
    ReferenceCode: blankOverrides.ReferenceCode ?? referenceCode,
    ContactXpressID: blankOverrides.ContactXpressID ?? PAYMATE_BLANK_FIELDS.ContactXpressID,
    ReceipentMobileNo: mobile,
    RecipentEmailAddress: email,
    UDF1: [],
    UDF2: [],
    UDF3: [],
    Remarks: remarks,
  };
  if (returnUrl) {
    transactionDetails.ReturnURL = returnUrl;
  }

  const paymentMethod = {
    PaymentMode: paymentMode,
    PaymentType: paymentType,
  };
  if (paymentMode === 'UPI' && includeIntentFields) {
    paymentMethod.TargetApp = targetApp;
    paymentMethod.DeviceOS = deviceOS;
  }

  return {
    CollectionDetails: [
      {
        TransactionDetails: transactionDetails,
        INVOICE: {
          InvoiceNumber: `INV${orderId}`,
          InvoiceStartDate: getPaymateInvoiceDate(),
          InvoiceTerm: blankOverrides.InvoiceTerm ?? PAYMATE_BLANK_FIELDS.InvoiceTerm,
          InvoiceAmount: formatPaymateAmount(invoiceAmount),
          GSTType: blankOverrides.GSTType ?? PAYMATE_BLANK_FIELDS.GSTType,
          GST: blankOverrides.GST ?? PAYMATE_BLANK_FIELDS.GST,
        },
        PaymentMethod: paymentMethod,
        SplitMDR: {
          BuyerCharges: '0',
          SupplierCharges: '100',
        },
      },
    ],
  };
}

function buildPaymateOrderId() {
  const now = new Date();
  const pad = (n, len = 2) => String(n).padStart(len, '0');
  const dd = pad(now.getDate());
  const mm = pad(now.getMonth() + 1);
  const yy = String(now.getFullYear()).slice(-2);
  const hh = pad(now.getHours());
  const min = pad(now.getMinutes());
  const ss = pad(now.getSeconds());
  const rnd = pad(Math.floor(Math.random() * 1000000000), 9);
  return `DVA${dd}${mm}${yy}${hh}${min}${ss}${rnd}`.slice(0, 24);
}

module.exports = {
  formatPaymateAmount,
  getPaymateInvoiceDate,
  PAYMATE_BLANK_FIELDS,
  buildCollectPaymentsPayload,
  buildPaymateOrderId,
};
