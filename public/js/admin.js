// Admin dashboard: stats, orders (filter, change status) and products
// (add, edit, delete/deactivate, update stock). FR-26 to FR-32.
const A = (path, opts = {}) => GC.api(path, { ...opts, admin: true });
const $ = id => document.getElementById(id);
let products = [];
let categories = [];
const PLANT_CATEGORIES = [1, 2]; // Indoor Plants, Succulents have care details

if (!localStorage.getItem('gc_admin_token')) location.href = 'login.html';
const adminUser = JSON.parse(localStorage.getItem('gc_admin_user') || '{}');
$('admin-name').textContent = adminUser.username ? 'Signed in as ' + adminUser.username : '';
$('admin-logout').onclick = () => {
  localStorage.removeItem('gc_admin_token');
  localStorage.removeItem('gc_admin_user');
  location.href = 'login.html';
};

// If the token expired or is not an admin token, go back to login
async function guarded(fn) {
  try {
    return await fn();
  } catch (e) {
    if (e.status === 401 || e.status === 403) { $('admin-logout').click(); return; }
    GC.toast(e.message, true);
    throw e;
  }
}

// ---------- tabs ----------
document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('active', x === b));
  $('tab-orders').classList.toggle('hidden', b.dataset.tab !== 'orders');
  $('tab-products').classList.toggle('hidden', b.dataset.tab !== 'products');
}));

// ---------- stats ----------
async function loadStats() {
  const s = await A('/admin/stats');
  $('stats').innerHTML = `
    <div class="stat ${s.outOfStock ? 'alert-stat' : ''}"><div class="n">${s.outOfStock}</div><div class="l">Out of stock</div></div>
    <div class="stat"><div class="n">${s.pendingOrders}</div><div class="l">Pending orders</div></div>
    <div class="stat"><div class="n">${s.activeProducts}</div><div class="l">Products in shop</div></div>
    <div class="stat"><div class="n">${s.customers}</div><div class="l">Customers</div></div>
    <div class="stat"><div class="n">${GC.money(s.revenue)}</div><div class="l">Revenue (excl. cancelled)</div></div>`;
}

// ---------- orders ----------
const ACTIONS = {
  Pending: [['Shipped', 'Mark shipped', 'btn-dark'], ['Cancelled', 'Cancel', 'btn-outline']],
  Shipped: [['Delivered', 'Mark delivered', 'btn-dark']],
  Delivered: [],
  Cancelled: []
};

async function loadOrders() {
  const status = $('status-filter').value;
  const orders = await A('/admin/orders' + (status ? '?status=' + encodeURIComponent(status) : ''));
  $('orders-table').innerHTML = `
    <tr><th>Order</th><th>Customer</th><th>Items</th><th class="num">Total</th><th>Payment</th><th>Status</th><th></th></tr>
    ${orders.length ? orders.map(o => `
      <tr>
        <td><strong>#${o.id}</strong><div class="muted small">${GC.date(o.orderDate)}</div></td>
        <td>${GC.esc(o.customer)}<div class="muted small">${GC.esc(o.shipTo)}</div></td>
        <td class="small">${GC.esc(o.items)}</td>
        <td class="num"><strong>${GC.money(o.total)}</strong></td>
        <td class="small">${GC.esc(o.paymentMethod)}<div class="muted">${GC.esc(o.paymentStatus)}</div></td>
        <td><span class="status status-${GC.esc(o.status)}">${GC.esc(o.status)}</span></td>
        <td style="white-space:nowrap">${ACTIONS[o.status].map(([to, label, cls]) =>
          `<button class="btn ${cls} btn-small" data-order="${o.id}" data-to="${to}">${label}</button>`).join(' ')}</td>
      </tr>`).join('') : '<tr><td colspan="7" class="empty">No orders with this status.</td></tr>'}`;
}

$('status-filter').addEventListener('change', () => guarded(loadOrders));
$('orders-table').addEventListener('click', async e => {
  const b = e.target.closest('[data-order]');
  if (!b) return;
  if (b.dataset.to === 'Cancelled' && !confirm(`Cancel order #${b.dataset.order}? Its items go back into stock.`)) return;
  b.disabled = true;
  await guarded(async () => {
    await A(`/admin/orders/${b.dataset.order}/status`, { method: 'PATCH', body: { status: b.dataset.to } });
    GC.toast(`Order #${b.dataset.order} is now ${b.dataset.to}`);
    await Promise.all([loadOrders(), loadStats(), loadProducts()]);
  }).catch(() => { b.disabled = false; });
});

// ---------- products ----------
async function loadProducts() {
  products = await A('/admin/products');
  $('products-table').innerHTML = `
    <tr><th>Product</th><th>Category</th><th class="num">Price</th><th>Stock</th><th>In shop</th><th></th></tr>
    ${products.map(p => `
      <tr class="${p.isActive ? '' : 'inactive'}">
        <td><strong>${GC.esc(p.name)}</strong>${p.careLevel ? `<div class="muted small">${GC.esc(p.careLevel)} care · ${GC.esc(p.sunlight)}</div>` : ''}</td>
        <td>${GC.esc(p.category)}</td>
        <td class="num">${GC.money(p.price)}</td>
        <td style="white-space:nowrap">
          <input class="stock-input" type="number" min="0" step="1" value="${p.stock}" aria-label="Stock for ${GC.esc(p.name)}" data-stock-for="${p.id}">
          <button class="btn-link small" data-save-stock="${p.id}">Save</button>
          ${p.isActive && p.stock === 0 ? '<div class="stock-out small">Out of stock</div>' : ''}
        </td>
        <td>${p.isActive ? 'Yes' : '<span class="muted">Hidden</span>'}</td>
        <td style="white-space:nowrap">
          <button class="btn btn-outline btn-small" data-edit="${p.id}">Edit</button>
          ${p.isActive ? `<button class="btn-link small" data-delete="${p.id}" style="margin-left:8px">Delete</button>` : ''}
        </td>
      </tr>`).join('')}`;
}

$('products-table').addEventListener('click', async e => {
  const save = e.target.closest('[data-save-stock]');
  const edit = e.target.closest('[data-edit]');
  const del = e.target.closest('[data-delete]');
  if (save) {
    const id = save.dataset.saveStock;
    const stock = Number(document.querySelector(`[data-stock-for="${id}"]`).value);
    await guarded(async () => {
      await A(`/admin/products/${id}/stock`, { method: 'PATCH', body: { stock } });
      GC.toast('Stock updated');
      await Promise.all([loadProducts(), loadStats()]);
    }).catch(() => {});
  }
  if (edit) openModal(products.find(p => p.id === Number(edit.dataset.edit)));
  if (del) {
    const p = products.find(x => x.id === Number(del.dataset.delete));
    if (!confirm(`Delete ${p.name}? If it is in past orders, it will be hidden from the shop instead.`)) return;
    await guarded(async () => {
      const r = await A('/admin/products/' + p.id, { method: 'DELETE' });
      GC.toast(r.message);
      await Promise.all([loadProducts(), loadStats()]);
    }).catch(() => {});
  }
});

// ---------- add / edit form ----------
function toggleCare() {
  const isPlant = PLANT_CATEGORIES.includes(Number($('p-category').value));
  $('care-fields').classList.toggle('hidden', !isPlant);
}

function openModal(p) {
  $('pm-title').textContent = p ? 'Edit product' : 'Add product';
  $('pm-msg').classList.add('hidden');
  $('p-id').value = p ? p.id : '';
  $('p-name').value = p ? p.name : '';
  $('p-category').value = p ? p.categoryId : categories[0].id;
  $('p-image').value = p && p.image ? p.image : '/img/plant.svg';
  $('p-price').value = p ? p.price : '';
  $('p-stock').value = p ? p.stock : 0;
  $('p-desc').value = p ? (p.description || '') : '';
  $('p-care').value = p && p.careLevel ? p.careLevel : 'Easy';
  $('p-sun').value = p && p.sunlight ? p.sunlight : 'Medium';
  $('p-water').value = p ? (p.watering || '') : '';
  $('p-pet').checked = p ? Boolean(p.petFriendly) : false;
  $('p-active').checked = p ? Boolean(p.isActive) : true;
  $('active-wrap').classList.toggle('hidden', !p);
  toggleCare();
  $('product-modal').classList.remove('hidden');
  $('p-name').focus();
}

const closeModal = () => $('product-modal').classList.add('hidden');
$('pm-cancel').onclick = closeModal;
$('product-modal').addEventListener('click', e => { if (e.target.id === 'product-modal') closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
$('p-category').addEventListener('change', toggleCare);
$('add-product').onclick = () => openModal(null);

$('product-form').addEventListener('submit', async e => {
  e.preventDefault();
  const id = $('p-id').value;
  const isPlant = PLANT_CATEGORIES.includes(Number($('p-category').value));
  const body = {
    name: $('p-name').value,
    categoryId: Number($('p-category').value),
    image: $('p-image').value,
    price: Number($('p-price').value),
    stock: Number($('p-stock').value),
    description: $('p-desc').value,
    ...(isPlant ? { careLevel: $('p-care').value, sunlight: $('p-sun').value, watering: $('p-water').value, petFriendly: $('p-pet').checked } : {}),
    ...(id ? { isActive: $('p-active').checked } : {})
  };
  try {
    await A('/admin/products' + (id ? '/' + id : ''), { method: id ? 'PUT' : 'POST', body });
    closeModal();
    GC.toast(id ? 'Product updated' : 'Product added');
    await Promise.all([loadProducts(), loadStats()]);
  } catch (err) {
    if (err.status === 401 || err.status === 403) return $('admin-logout').click();
    $('pm-msg').textContent = err.message;
    $('pm-msg').classList.remove('hidden');
  }
});

// ---------- start ----------
guarded(async () => {
  categories = await GC.api('/categories');
  $('p-category').innerHTML = categories.map(c => `<option value="${c.id}">${GC.esc(c.name)}</option>`).join('');
  await Promise.all([loadStats(), loadOrders(), loadProducts()]);
}).catch(() => {});
