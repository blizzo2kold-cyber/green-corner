// Order history list and detail panel with status timeline (FR-24, FR-25)
async function loadOrders() {
  if (!GC.requireLogin()) return;
  const orders = await GC.api('/orders');
  const list = document.getElementById('order-list');
  if (!orders.length) {
    list.innerHTML = '<div class="card empty"><h2>No orders yet</h2><a class="btn btn-primary" href="products.html">Start shopping</a></div>';
    document.getElementById('order-detail').classList.add('hidden');
    return;
  }
  list.innerHTML = orders.map(o => `
    <div class="order-row" data-id="${o.id}" tabindex="0" role="button" aria-label="Order ${o.id}">
      <div><strong>Order #${o.id}</strong><div class="muted small">${GC.date(o.orderDate)} · ${o.itemCount} item${o.itemCount == 1 ? '' : 's'}</div></div>
      <span class="status status-${GC.esc(o.status)}">${GC.esc(o.status)}</span>
      <strong>${GC.money(o.total)}</strong>
    </div>`).join('');
  const open = id => showOrder(id);
  list.addEventListener('click', e => { const r = e.target.closest('.order-row'); if (r) open(r.dataset.id); });
  list.addEventListener('keydown', e => { const r = e.target.closest('.order-row'); if (r && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(r.dataset.id); } });
  open(GC.param('id') || orders[0].id);
}

async function showOrder(id) {
  document.querySelectorAll('.order-row').forEach(r => r.classList.toggle('selected', r.dataset.id === String(id)));
  const box = document.getElementById('order-detail');
  try {
    const o = await GC.api('/orders/' + encodeURIComponent(id));
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">Order #${o.id}</h2><span class="status status-${GC.esc(o.status)}">${GC.esc(o.status)}</span></div>
      <p class="muted small">Placed ${GC.dateTime(o.orderDate)}</p>
      <table>
        <tr><th>Item</th><th class="num">Qty</th><th class="num">Price</th><th class="num">Total</th></tr>
        ${o.items.map(i => `<tr><td>${GC.esc(i.name)}</td><td class="num">${i.quantity}</td><td class="num">${GC.money(i.unitPrice)}</td><td class="num">${GC.money(i.lineTotal)}</td></tr>`).join('')}
        <tr><td colspan="3"><strong>Total</strong></td><td class="num"><strong>${GC.money(o.total)}</strong></td></tr>
      </table>
      <h3 style="margin-top:18px">Shipping to</h3>
      <p class="small">${GC.esc(o.street)}<br>${GC.esc(o.city)}, ${GC.esc(o.state)} ${GC.esc(o.zipCode)}</p>
      <h3>Payment</h3>
      <p class="small">${GC.esc(o.paymentMethod)} · ${GC.esc(o.paymentStatus)}</p>
      <h3>Status timeline</h3>
      <ul class="timeline">
        ${o.history.map(h => `<li><strong>${GC.esc(h.status)}</strong> <span class="muted small">· ${GC.dateTime(h.changedAt)}</span>${h.note ? `<div class="small muted">${GC.esc(h.note)}</div>` : ''}</li>`).join('')}
      </ul>`;
  } catch (e) {
    box.innerHTML = `<p class="alert alert-error">${GC.esc(e.message)}</p>`;
  }
}

loadOrders().catch(e => GC.toast(e.message, true));
