// Order confirmation: order number and total (FR-23)
async function loadConfirmation() {
  if (!GC.requireLogin()) return;
  const o = await GC.api('/orders/' + encodeURIComponent(GC.param('id')));
  document.getElementById('confirm').innerHTML = `
    <img src="img/plant.svg" alt="" style="width:90px;margin:0 auto 12px">
    <h1>Thank you! Your order is placed.</h1>
    <p>Order <strong>#${o.id}</strong> · ${GC.dateTime(o.orderDate)}</p>
    <p style="font-size:1.4rem;font-weight:800;color:var(--dark)">${GC.money(o.total)}</p>
    <p class="muted">Paying by ${GC.esc(o.paymentMethod)} · shipping to ${GC.esc(o.street)}, ${GC.esc(o.city)}</p>
    <p><span class="status status-${GC.esc(o.status)}">${GC.esc(o.status)}</span></p>
    <div style="display:flex;gap:10px;justify-content:center;margin-top:18px">
      <a class="btn btn-primary" href="orders.html?id=${o.id}">View order</a>
      <a class="btn btn-outline" href="products.html">Keep shopping</a>
    </div>`;
}

loadConfirmation().catch(() => {
  document.getElementById('confirm').innerHTML = '<h2>Order not found</h2><a href="orders.html">See my orders</a>';
});
