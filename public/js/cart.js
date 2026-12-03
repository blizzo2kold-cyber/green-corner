// Shopping cart: change quantity (PATCH), remove (DELETE), totals (FR-15 to FR-18)
async function loadCart() {
  if (!GC.requireLogin()) return;
  render(await GC.api('/cart'));
}

function render(cart) {
  const area = document.getElementById('cart-area');
  document.getElementById('cart-count').textContent = cart.count;
  if (!cart.items.length) {
    area.style.display = 'block';
    area.innerHTML = `<div class="card empty"><h2>Your cart is empty</h2><p>Find something green to bring home.</p><a class="btn btn-primary" href="products.html">Shop plants</a></div>`;
    return;
  }
  const problems = cart.items.filter(i => !i.isActive || i.quantity > i.stock);
  area.innerHTML = `
    <section class="card">
      ${cart.items.map(i => `
        <div class="cart-line">
          <a class="thumb" href="product.html?id=${i.productId}"><img src="${GC.esc(i.image || 'img/plant.svg')}" alt=""></a>
          <div>
            <a href="product.html?id=${i.productId}" style="color:var(--dark);font-weight:700;text-decoration:none">${GC.esc(i.name)}</a>
            <div class="muted small">${GC.money(i.price)} each</div>
            ${!i.isActive ? '<div class="stock-out">No longer available</div>'
              : i.quantity > i.stock ? `<div class="stock-out">Only ${i.stock} in stock</div>` : ''}
          </div>
          <div class="qty" aria-label="Quantity for ${GC.esc(i.name)}">
            <button type="button" data-qty="${i.productId}" data-to="${i.quantity - 1}" ${i.quantity <= 1 ? 'disabled' : ''} aria-label="Decrease">−</button>
            <span>${i.quantity}</span>
            <button type="button" data-qty="${i.productId}" data-to="${i.quantity + 1}" ${i.quantity >= i.stock ? 'disabled' : ''} aria-label="Increase">+</button>
          </div>
          <div class="line-total">${GC.money(i.lineTotal)}</div>
          <button class="btn-link small" data-remove="${i.productId}">Remove</button>
        </div>`).join('')}
    </section>
    <aside class="card summary">
      <h2>Summary</h2>
      <div class="line"><span>Items</span><span>${cart.count}</span></div>
      <div class="line"><span>Shipping</span><span>Free</span></div>
      <div class="line total"><span>Total</span><span>${GC.money(cart.total)}</span></div>
      ${problems.length ? '<p class="stock-out small">Fix the items marked above before checking out.</p>' : ''}
      ${problems.length
        ? '<button class="btn btn-primary" style="width:100%;margin-top:12px" disabled>Go to checkout</button>'
        : '<a class="btn btn-primary" style="width:100%;margin-top:12px" href="checkout.html">Go to checkout</a>'}
      <a class="small" href="products.html" style="display:block;text-align:center;margin-top:12px">Continue shopping</a>
    </aside>`;
}

document.getElementById('cart-area').addEventListener('click', async e => {
  const q = e.target.closest('[data-qty]');
  const r = e.target.closest('[data-remove]');
  try {
    if (q && !q.disabled) {
      render(await GC.api('/cart/items/' + q.dataset.qty, { method: 'PATCH', body: { quantity: Number(q.dataset.to) } }));
    } else if (r) {
      render(await GC.api('/cart/items/' + r.dataset.remove, { method: 'DELETE' }));
      GC.toast('Item removed');
    }
  } catch (err) {
    GC.toast(err.message, true);
  }
});

loadCart().catch(e => GC.toast(e.message, true));
