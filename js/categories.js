function renderProductCard(product) {
  const priceHtml = product.priceOnRequest || product.price === null
    ? '<span class="price por">Price on Request</span>'
    : `<span class="price">₹${product.price.toLocaleString('en-IN')}</span>
       ${product.originalPrice ? `<span class="price-old">₹${product.originalPrice.toLocaleString('en-IN')}</span>` : ''}`;

  const salePct = product.originalPrice && product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const buyBtn = product.priceOnRequest || product.price === null
    ? `<a href="contact.html" class="btn-card-add">Inquire</a>`
    : `<button class="btn-card-add" onclick="handleAddToCart('${product.id}')">Add to Bag</button>`;

  const img = getProductImage(product);
  const thumb = `<div class="product-thumb"><img src="${img}?v=3" alt="${product.name}" loading="lazy" width="500" height="500">${salePct > 0 ? `<span class="sale-badge">-${salePct}%</span>` : ''}</div>`;

  return `
    <article class="product-card">
      <a href="product.html?id=${product.id}" class="product-card-link">
        ${thumb}
        <h3>${product.name}</h3>
        <div class="price-row">${priceHtml}</div>
      </a>
      <div class="product-card-actions">
        ${buyBtn}
      </div>
    </article>`;
}

function renderCategoryCard(cat) {
  const title = cat.shortName || cat.name;
  const img = cat.image || 'assets/categories/necklaces.jpg';
  return `
    <a href="category.html?cat=${cat.slug}" class="cat-card">
      <div class="cat-card-img-wrap">
        <img src="${img}?v=3" alt="${cat.name}" loading="lazy" width="400" height="400">
      </div>
      <span class="cat-card-label">${title}</span>
    </a>`;
}

function renderProductGrid(products, containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;
  if (!products.length) {
    el.innerHTML = '<p class="empty-msg">No products in this category yet.</p>';
    return;
  }
  el.innerHTML = products.map(renderProductCard).join('');
}

function renderCategoryGrid(containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = CATEGORIES.map((cat) => renderCategoryCard(cat)).join('');
}

function handleAddToCart(id) {
  if (addToCart(id)) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = 'Added to bag';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
  }
}

function initCategoryTabs(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const tabs = CATEGORIES.slice(0, 6).map((cat, i) =>
    `<button class="tab-btn ${i === 0 ? 'active' : ''}" data-cat="${cat.slug}">${cat.shortName || cat.name}</button>`
  ).join('');

  container.innerHTML = `
    <div class="tabs">${tabs}</div>
    <div id="tab-products" class="product-grid"></div>`;

  const tabBtns = container.querySelectorAll('.tab-btn');
  const showCat = (slug) => {
    tabBtns.forEach((b) => b.classList.toggle('active', b.dataset.cat === slug));
    renderProductGrid(getProductsByCategory(slug), 'tab-products');
  };

  tabBtns.forEach((btn) => btn.addEventListener('click', () => showCat(btn.dataset.cat)));
  showCat(CATEGORIES[0].slug);
}

function initCategoryPage() {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('cat');
  const cat = getCategory(slug);
  if (!cat) {
    window.location.href = 'categories.html';
    return;
  }
  document.title = `${cat.name} | Devani`;
  const titleEl = document.getElementById('page-title');
  const breadcrumbEl = document.getElementById('breadcrumb-cat');
  const descEl = document.getElementById('category-desc');
  if (titleEl) titleEl.textContent = cat.name;
  if (breadcrumbEl) breadcrumbEl.textContent = cat.name;
  if (descEl) descEl.textContent = cat.description;
  renderProductGrid(getProductsByCategory(slug), 'category-products');
}

function initProductPage() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  const product = getProduct(id);
  if (!product) {
    window.location.href = 'categories.html';
    return;
  }
  const cat = getCategory(product.category);
  document.title = `${product.name} | Devani`;

  const el = document.getElementById('product-detail');
  if (!el) return;

  const discount = getDiscount(product);
  const priceHtml = product.priceOnRequest || product.price === null
    ? '<p class="price-large por">Price on Request</p><a href="contact.html" class="btn btn-primary">Request Quote</a>'
    : `<p class="price-large">₹${product.price.toLocaleString('en-IN')}</p>
       ${product.originalPrice ? `<p class="price-old-lg">₹${product.originalPrice.toLocaleString('en-IN')}</p>` : ''}
       ${discount ? `<span class="badge-save">${discount}</span>` : ''}
       <div style="display:flex;gap:12px;margin-top:20px;flex-wrap:wrap;">
         <button class="btn btn-primary btn-lg" onclick="handleAddToCart('${product.id}')">Add to Bag</button>
         <a href="checkout.html" class="btn btn-outline btn-lg">Buy Now</a>
       </div>`;

  const img = getProductImage(product);

  el.innerHTML = `
    <nav class="breadcrumb"><a href="index.html">Home</a> › <a href="category.html?cat=${product.category}">${cat?.name || ''}</a> › ${product.name}</nav>
    <div class="product-detail-grid">
      <div class="product-detail-visual">
        <img src="${img}?v=3" alt="${product.name}" class="product-detail-img">
      </div>
      <div class="product-detail-info">
        <h1>${product.name}</h1>
        <p class="vendor">${product.vendor}</p>
        <div class="rating">★ ${product.rating} / 5</div>
        ${priceHtml}
        <p class="product-desc">${product.description}</p>
        <h3>Details</h3>
        <ul class="feature-list">${product.features.map((f) => `<li>${f}</li>`).join('')}</ul>
      </div>
    </div>`;
}

function initDealsSection(containerId) {
  const deals = PRODUCTS.filter((p) => p.originalPrice && p.price).slice(0, 8);
  renderProductGrid(deals, containerId);
}

function initBudgetSection(containerId) {
  const budget = (typeof getBudgetProducts === 'function'
    ? getBudgetProducts()
    : PRODUCTS.filter((p) => p.price >= 399 && p.price <= 799)).slice(0, 8);
  renderProductGrid(budget, containerId);
}

function initTrendingSection(containerId) {
  const trending = [...PRODUCTS].sort((a, b) => b.rating - a.rating).slice(0, 8);
  renderProductGrid(trending, containerId);
}
