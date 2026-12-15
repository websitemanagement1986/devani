const PENDING_KEY = 'devani_paymate_pending';

function renderCartPage() {
  const items = getCartDetails();
  const container = document.getElementById('cart-content');
  if (!container) return;

  if (!items.length) {
    container.innerHTML = `
      <div class="empty-cart">
        <h2>Your cart is empty</h2>
        <p>Browse our jewellery categories and add pieces to get started.</p>
        <a href="categories.html" class="btn btn-primary">Shop Jewellery</a>
      </div>`;
    return;
  }

  const rows = items.map((item) => `
    <tr>
      <td><a href="product.html?id=${item.id}">${item.name}</a><br><small>${item.vendor}</small></td>
      <td>₹${item.price.toLocaleString('en-IN')}</td>
      <td>
        <div class="qty-control">
          <button onclick="updateQuantity('${item.id}', ${item.qty - 1})">−</button>
          <span>${item.qty}</span>
          <button onclick="updateQuantity('${item.id}', ${item.qty + 1})">+</button>
        </div>
      </td>
      <td>₹${item.lineTotal.toLocaleString('en-IN')}</td>
      <td><button class="btn-remove" onclick="removeFromCart('${item.id}'); renderCartPage();">✕</button></td>
    </tr>`).join('');

  const subtotal = getCartTotal();
  const delivery = getDeliveryCharge();
  const total = getOrderTotal();
  container.innerHTML = `
    <table class="cart-table">
      <thead><tr><th>Product</th><th>Price</th><th>Qty</th><th>Total</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="cart-summary">
      <div class="cart-total"><span>Subtotal</span><strong>₹${subtotal.toLocaleString('en-IN')}</strong></div>
      <div class="cart-total"><span>Delivery</span><strong>${delivery ? `₹${delivery.toLocaleString('en-IN')}` : 'FREE'}</strong></div>
      <div class="cart-total">
        <span>Order Total (incl. GST)</span>
        <strong>₹${total.toLocaleString('en-IN')}</strong>
      </div>
      <p class="delivery-note">Free delivery on orders above ₹999 · ₹79 standard charge below ₹999 · <a href="shipping.html">Shipping Policy</a></p>
      <a href="checkout.html" class="btn btn-primary btn-lg">Proceed to Checkout</a>
    </div>`;
}

function validateCheckoutForm(data) {
  const errors = [];
  if (!data.name?.trim()) errors.push('Full name is required');
  if (!data.email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.push('Valid email is required');
  if (!data.phone?.trim() || !/^[6-9]\d{9}$/.test(data.phone.replace(/\D/g, '').slice(-10))) errors.push('Valid 10-digit Indian mobile number is required');
  if (!data.address?.trim()) errors.push('Address is required');
  if (!data.city?.trim()) errors.push('City is required');
  if (!data.state?.trim()) errors.push('State is required');
  if (!data.pincode?.trim() || !/^\d{6}$/.test(data.pincode)) errors.push('Valid 6-digit pincode is required');
  if (getCart().length === 0) errors.push('Your cart is empty');
  return errors;
}

function getCheckoutData() {
  return {
    name: document.getElementById('name')?.value.trim(),
    email: document.getElementById('email')?.value.trim(),
    phone: document.getElementById('phone')?.value.trim(),
    address: document.getElementById('address')?.value.trim(),
    city: document.getElementById('city')?.value.trim(),
    state: document.getElementById('state')?.value.trim(),
    pincode: document.getElementById('pincode')?.value.trim(),
  };
}

function renderCheckoutSummary() {
  const el = document.getElementById('checkout-summary');
  if (!el) return;
  const items = getCartDetails();
  const subtotal = getCartTotal();
  const delivery = getDeliveryCharge();
  const total = getOrderTotal();
  el.innerHTML = `
    <h3>Order Summary</h3>
    ${items.map((i) => `<div class="summary-row"><span>${i.name} × ${i.qty}</span><span>₹${i.lineTotal.toLocaleString('en-IN')}</span></div>`).join('')}
    <div class="summary-row"><span>Subtotal</span><span>₹${subtotal.toLocaleString('en-IN')}</span></div>
    <div class="summary-row"><span>Delivery</span><span>${delivery ? `₹${delivery.toLocaleString('en-IN')}` : 'FREE'}</span></div>
    <div class="summary-row total"><span>Total</span><span>₹${total.toLocaleString('en-IN')}</span></div>
    <p class="payment-note">🔒 Secure UPI payment via PayMate</p>`;
}

function showUpiIntentPanel(paymentUrl, orderId) {
  const errEl = document.getElementById('checkout-errors');
  const panel = document.getElementById('upi-intent-panel');
  if (panel) {
    panel.style.display = 'block';
    const openBtn = document.getElementById('upi-open-link');
    const statusBtn = document.getElementById('upi-status-link');
    if (openBtn) openBtn.href = paymentUrl;
    if (statusBtn) statusBtn.href = `paymate-return.html?orderId=${encodeURIComponent(orderId)}`;
  }
  if (errEl) {
    errEl.innerHTML = `<p>Complete payment in your UPI app. Your cart is saved — do not close this tab until paid.</p>`;
  }
}

async function initiatePayment() {
  const data = getCheckoutData();
  const errors = validateCheckoutForm(data);
  const errEl = document.getElementById('checkout-errors');
  if (errors.length) {
    if (errEl) errEl.innerHTML = errors.map((e) => `<p>${e}</p>`).join('');
    return;
  }
  if (errEl) errEl.innerHTML = '';

  const btn = document.getElementById('pay-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'Processing...'; }

  const cart = getCart();
  try {
    const res = await fetch('/api/paymate/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cart, customer: data, payment_method: 'upi' }),
    });
    const rawText = await res.text();
    let result;
    try {
      result = JSON.parse(rawText);
    } catch {
      throw new Error(
        res.ok
          ? 'Server returned an invalid response. Please try again in a moment.'
          : `Server error (${res.status}). The site may be restarting — please try again shortly.`
      );
    }
    if (!res.ok) {
      const detail =
        result.details?.DetailedSummary?.[0]?.StatusMessage ||
        result.details?.Description ||
        result.error;
      throw new Error(detail || 'Failed to create payment');
    }

    if (!result.payment_url) {
      throw new Error('PayMate did not return a payment URL. Please try again or contact support.');
    }

    sessionStorage.setItem(PENDING_KEY, JSON.stringify({
      orderId: result.order_id,
      amount: result.amount,
      customer: data,
      items: getCartDetails(),
      paymentMethod: 'upi',
    }));

    const paymentUrl = String(result.payment_url);
    if (paymentUrl.startsWith('upi:')) {
      showUpiIntentPanel(paymentUrl, result.order_id);
      if (btn) { btn.disabled = false; btn.textContent = 'Pay Now'; }
      return;
    }

    window.location.href = paymentUrl;
  } catch (err) {
    const isConfigError = /credentials|private key|not configured|base64/i.test(err.message);
    const note = isConfigError
      ? '\n\nNote: PayMate server credentials must be configured on Hostinger.'
      : '';
    alert(err.message + note);
    if (btn) { btn.disabled = false; btn.textContent = 'Pay Now'; }
  }
}

function renderSuccessPage() {
  const raw = sessionStorage.getItem('devani_order');
  const el = document.getElementById('success-content');
  if (!el) return;
  if (!raw) {
    el.innerHTML = '<p>No order found. <a href="index.html">Go home</a></p>';
    return;
  }
  let order;
  try {
    order = JSON.parse(raw);
  } catch {
    el.innerHTML = '<p>Order data was corrupted. <a href="index.html">Go home</a></p>';
    return;
  }
  el.innerHTML = `
    <div class="success-box">
      <div class="success-icon">✓</div>
      <h1>Payment Successful!</h1>
      <p class="txn-id">Transaction ID: <strong>${order.transactionId}</strong></p>
      <p>Thank you, ${order.customer.name}! A confirmation email has been sent to <strong>${order.customer.email}</strong>.</p>
      <div class="order-details">
        <h3>Order Details</h3>
        ${order.items.map((i) => `<p>${i.name} × ${i.qty} — ₹${i.lineTotal.toLocaleString('en-IN')}</p>`).join('')}
        <p class="order-total"><strong>Total Paid: ₹${order.amount.toLocaleString('en-IN')}</strong></p>
        <p><strong>Payment:</strong> Paid Online via PayMate</p>
      </div>
      <p class="support-note">For support, call <a href="tel:${DEVANI.phone}">${DEVANI.phoneDisplay}</a> or email <a href="mailto:${DEVANI.email}">${DEVANI.email}</a></p>
      <a href="index.html" class="btn btn-primary">Continue Shopping</a>
    </div>`;
  sessionStorage.removeItem('devani_order');
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('cart-content')) renderCartPage();

  if (document.getElementById('checkout-summary')) {
    const items = getCartDetails();
    if (!items.length) {
      const grid = document.querySelector('.checkout-grid');
      if (grid) {
        grid.innerHTML = `
          <div class="empty-cart" style="grid-column:1/-1;text-align:center;padding:48px 16px;">
            <h2>Your cart is empty</h2>
            <p>Add jewellery to your cart before checkout.</p>
            <a href="categories.html" class="btn btn-primary">Shop Jewellery</a>
          </div>`;
      }
    } else {
      renderCheckoutSummary();
    }
  }

  if (document.getElementById('success-content')) renderSuccessPage();

  const payBtn = document.getElementById('pay-btn');
  if (payBtn) payBtn.addEventListener('click', initiatePayment);
});
