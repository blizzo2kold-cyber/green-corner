// Shared helpers for every customer page:
// API calls, login state, the site header and footer, and small UI helpers.
// The browser never talks to the database; every read and write goes through /api.

const GC = {
  // ---------- login state (token kept in localStorage) ----------
  token: () => localStorage.getItem('gc_token'),
  user: () => JSON.parse(localStorage.getItem('gc_user') || 'null'),
  setSession(token, user) {
    localStorage.setItem('gc_token', token);
    localStorage.setItem('gc_user', JSON.stringify(user));
  },
  logout() {
    localStorage.removeItem('gc_token');
    localStorage.removeItem('gc_user');
    location.href = 'index.html';
  },

  // ---------- API ----------
  async api(path, { method = 'GET', body, admin = false } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    const token = admin ? localStorage.getItem('gc_admin_token') : GC.token();
    if (token) headers.Authorization = 'Bearer ' + token;
    const res = await fetch('/api' + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || 'Request failed');
      err.status = res.status;
      throw err;
    }
    return data;
  },

  // Send a logged-out visitor to the login page, then back here afterwards
  requireLogin() {
    if (!GC.token()) {
      location.href = 'login.html?next=' + encodeURIComponent(location.pathname.slice(1) + location.search);
      return false;
    }
    return true;
  },

  // ---------- formatting ----------
  money: n => '$' + Number(n || 0).toFixed(2),
  date: s => new Date(String(s).replace(' ', 'T')).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
  dateTime: s => new Date(String(s).replace(' ', 'T')).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }),
  // Escape text before putting it into HTML (prevents script injection)
  esc: s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
  param: name => new URLSearchParams(location.search).get(name),

  toast(message, isError = false) {
    document.querySelectorAll('.toast').forEach(t => t.remove());
    const t = document.createElement('div');
    t.className = 'toast' + (isError ? ' error' : '');
    t.setAttribute('role', 'status');
    t.textContent = message;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2800);
  },

  // ---------- cart ----------
  async refreshCartCount() {
    const badge = document.getElementById('cart-count');
    if (!badge) return;
    if (!GC.token()) { badge.textContent = '0'; return; }
    try {
      const cart = await GC.api('/cart');
      badge.textContent = cart.count;
    } catch (e) {
      if (e.status === 401) { localStorage.removeItem('gc_token'); localStorage.removeItem('gc_user'); }
    }
  },

  async addToCart(productId, quantity = 1) {
    if (!GC.token()) {
      GC.toast('Please log in to add items to your cart.');
      setTimeout(() => GC.requireLogin(), 900);
      return;
    }
    try {
      const cart = await GC.api('/cart/items', { method: 'POST', body: { productId, quantity } });
      document.getElementById('cart-count').textContent = cart.count;
      GC.toast('Added to cart');
    } catch (e) {
      GC.toast(e.message, true);
    }
  },

  // ---------- product card used on several pages ----------
  productCard(p) {
    const tags = [];
    if (p.careLevel) tags.push(`<span class="tag">${GC.esc(p.careLevel)} care</span>`);
    if (p.sunlight) tags.push(`<span class="tag">${GC.esc(p.sunlight)} light</span>`);
    if (p.petFriendly) tags.push('<span class="tag pet">Pet safe</span>');
    const out = p.stock < 1;
    const stock = out ? '<span class="stock-out">Out of stock</span>'
      : p.stock <= 5 ? `<span class="stock-low">Only ${p.stock} left</span>` : '';
    return `
      <article class="product-card">
        <a class="img" href="product.html?id=${p.id}"><img src="${GC.esc(p.image || '/img/plant.svg')}" alt=""></a>
        <div class="body">
          <span class="muted small">${GC.esc(p.category)}</span>
          <h3><a href="product.html?id=${p.id}">${GC.esc(p.name)}</a></h3>
          <div class="tags">${tags.join('')}</div>
          ${stock}
          <div class="foot">
            <span class="price">${GC.money(p.price)}</span>
            <button class="btn btn-primary btn-small" data-add="${p.id}" ${out ? 'disabled' : ''}>${out ? 'Sold out' : 'Add to cart'}</button>
          </div>
        </div>
      </article>`;
  },

  // Any "Add to cart" button with data-add="<productId>" works through this
  wireAddButtons(root = document) {
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-add]');
      if (b && !b.disabled) GC.addToCart(Number(b.dataset.add), 1);
    });
  }
};

// ---------- header and footer, shared by every customer page ----------
const LEAF = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 26C6 13 14 6 27 5c0 13-7 21-20 21z" fill="#3F7A55"/><path d="M6 26C11 19 16 14 22 10" stroke="#F6F3EA" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
const CART_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/></svg>`;

function renderHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;
  const user = GC.user();
  const here = location.pathname.split('/').pop() || 'index.html';
  const cat = GC.param('category');
  const navLink = (href, text, active) => `<a href="${href}" class="${active ? 'active' : ''}">${text}</a>`;
  header.className = 'site-header';
  header.innerHTML = `
    <div class="container bar">
      <a class="logo" href="index.html">${LEAF} Green Corner</a>
      <nav class="main-nav" aria-label="Main">
        ${navLink('products.html', 'Shop all', here === 'products.html' && !cat)}
        ${navLink('products.html?category=1', 'Indoor Plants', cat === '1')}
        ${navLink('products.html?category=2', 'Succulents', cat === '2')}
        ${navLink('products.html?category=3', 'Pots', cat === '3')}
        ${navLink('products.html?category=4', 'Soil', cat === '4')}
      </nav>
      <form class="search" action="products.html" role="search">
        <input type="text" name="q" placeholder="Search plants…" aria-label="Search" value="${GC.esc(GC.param('q') || '')}">
        <button type="submit" aria-label="Search">Go</button>
      </form>
      <div class="header-actions">
        <a class="cart-link" href="cart.html" aria-label="Cart">${CART_ICON}<span class="badge" id="cart-count">0</span></a>
        ${user ? `
          <div class="account">
            <button type="button" id="account-btn" aria-haspopup="true">Hi, ${GC.esc(user.firstName)} ▾</button>
            <div class="menu" id="account-menu">
              <a href="orders.html">My orders</a>
              <a href="account.html">My addresses</a>
              <button type="button" id="logout-btn">Log out</button>
            </div>
          </div>` : `<a class="btn btn-outline btn-small" href="login.html">Log in</a>`}
      </div>
    </div>`;
  if (user) {
    const menu = document.getElementById('account-menu');
    document.getElementById('account-btn').addEventListener('click', e => { e.stopPropagation(); menu.classList.toggle('open'); });
    document.addEventListener('click', () => menu.classList.remove('open'));
    document.getElementById('logout-btn').addEventListener('click', GC.logout);
  }
  GC.refreshCartCount();
}

function renderFooter() {
  const f = document.getElementById('site-footer');
  if (!f) return;
  f.className = 'site-footer';
  f.innerHTML = `<div class="container">
    <span>© 2026 Green Corner · CS3550 Database Class Group Project</span>
    <span><a href="admin/login.html">Store admin</a></span>
  </div>`;
}

document.addEventListener('DOMContentLoaded', () => { renderHeader(); renderFooter(); });
