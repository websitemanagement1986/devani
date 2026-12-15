function renderHeader() {
  const catLinks = CATEGORIES.map(
    (c) => `<a href="category.html?cat=${c.slug}">${c.name}</a>`
  ).join('');

  return `
  <header class="site-header">
    <div class="header-top">
      <div class="container header-top-inner">
        <span>📞 <a href="tel:${DEVANI.phone}">${DEVANI.phoneDisplay}</a></span>
        <span>✉️ <a href="mailto:${DEVANI.email}">${DEVANI.email}</a></span>
      </div>
    </div>
    <div class="container header-main">
      <a href="index.html" class="logo">Dev<span>ani</span></a>
      <nav class="main-nav" id="main-nav">
        <div class="nav-dropdown">
          <a href="categories.html" class="nav-link">Shop by Category ▾</a>
          <div class="dropdown-menu">${catLinks}</div>
        </div>
        <a href="categories.html" class="nav-link">New Arrivals</a>
        <a href="contact.html" class="nav-link">Support</a>
        <a href="about.html" class="nav-link">About</a>
      </nav>
      <div class="header-actions">
        <a href="categories.html" class="btn-advice">Shop Now</a>
        <a href="cart.html" class="cart-link">
          🛒 <span class="cart-badge">0</span>
        </a>
        <button class="menu-toggle" id="menu-toggle" aria-label="Menu">☰</button>
      </div>
    </div>
  </header>`;
}

function renderFooter() {
  const catLinks = CATEGORIES.slice(0, 6).map(
    (c) => `<li><a href="category.html?cat=${c.slug}">${c.name}</a></li>`
  ).join('');

  return `
  <footer class="site-footer">
    <div class="container footer-grid">
      <div class="footer-col">
        <a href="index.html" class="logo footer-logo">Dev<span>ani</span></a>
        <p>Artificial jewellery that completes every outfit — necklaces, earrings, sets and mangalsutras with secure UPI checkout.</p>
        <p class="footer-contact">
          <strong>Address:</strong><br>${DEVANI.address}<br><br>
          <strong>Phone:</strong> <a href="tel:${DEVANI.phone}">${DEVANI.phoneDisplay}</a><br>
          <strong>Email:</strong> <a href="mailto:${DEVANI.email}">${DEVANI.email}</a>
        </p>
      </div>
      <div class="footer-col">
        <h4>Popular Categories</h4>
        <ul>${catLinks}</ul>
      </div>
      <div class="footer-col">
        <h4>Company</h4>
        <ul>
          <li><a href="about.html">About Us</a></li>
          <li><a href="contact.html">Contact Us</a></li>
          <li><a href="categories.html">Shop Jewellery</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>Legal</h4>
        <ul>
          <li><a href="terms.html">Terms & Conditions</a></li>
          <li><a href="privacy.html">Privacy Policy</a></li>
          <li><a href="shipping.html">Shipping Policy</a></li>
          <li><a href="refund.html">Return & Refund Policy</a></li>
          <li><a href="cancellation.html">Cancellation Policy</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <div class="container">
        <p>© ${new Date().getFullYear()} Devani. All rights reserved. | Secure UPI payments via PayMate</p>
      </div>
    </div>
  </footer>`;
}

function injectLayout() {
  const headerSlot = document.getElementById('site-header');
  const footerSlot = document.getElementById('site-footer');
  if (headerSlot) headerSlot.innerHTML = renderHeader();
  if (footerSlot) footerSlot.innerHTML = renderFooter();

  const toggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => nav.classList.toggle('open'));
  }

  updateCartBadge();
}

function initFAQ() {
  document.querySelectorAll('.faq-question').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach((i) => i.classList.remove('open'));
      if (!wasOpen) item.classList.add('open');
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  injectLayout();
  initFAQ();
});

function renderLegalPage(title, content) {
  document.title = `${title} | Devani`;
  const el = document.getElementById('legal-content');
  if (el) {
    el.innerHTML = `<h1>${title}</h1><div class="legal-body">${content}</div>`;
  }
}
