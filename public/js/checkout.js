// Checkout: choose an address and payment method, then place the order
// (FR-19 to FR-23). The server does the whole order in one transaction.
let cart;

async function loadAddresses(selectId) {
  const list = await GC.api('/addresses');
  const box = document.getElementById('addresses');
  if (!list.length) {
    box.innerHTML = '<p class="muted">You have no saved addresses yet. Add one below.</p>';
    document.getElementById('new-address').classList.remove('hidden');
    return;
  }
  const chosen = selectId || (list.find(a => a.isDefault) || list[0]).id;
  box.innerHTML = list.map(a => `
    <label class="option">
      <input type="radio" name="address" value="${a.id}" ${a.id === chosen ? 'checked' : ''}>
      <span>${GC.esc(a.street)}<br><span class="muted small">${GC.esc(a.city)}, ${GC.esc(a.state)} ${GC.esc(a.zipCode)}${a.isDefault ? ' · Default' : ''}</span></span>
    </label>`).join('');
}

function renderSummary() {
  const s = document.getElementById('summary');
  s.innerHTML = `
    <h2>Order summary</h2>
    ${cart.items.map(i => `<div class="line small"><span>${i.quantity} × ${GC.esc(i.name)}</span><span>${GC.money(i.lineTotal)}</span></div>`).join('')}
    <div class="line"><span>Shipping</span><span>Free</span></div>
    <div class="line total"><span>Total</span><span>${GC.money(cart.total)}</span></div>
    <button class="btn btn-primary" id="place" style="width:100%;margin-top:14px">Place order</button>`;
  document.getElementById('place').addEventListener('click', placeOrder);
}

async function placeOrder() {
  const err = document.getElementById('checkout-error');
  err.classList.add('hidden');
  const address = document.querySelector('input[name="address"]:checked');
  if (!address) {
    err.textContent = 'Please add or choose a shipping address.';
    err.classList.remove('hidden');
    return;
  }
  const btn = document.getElementById('place');
  btn.disabled = true;
  btn.textContent = 'Placing order…';
  try {
    const order = await GC.api('/orders', {
      method: 'POST',
      body: { addressId: Number(address.value), paymentMethod: document.querySelector('input[name="pay"]:checked').value }
    });
    location.href = 'confirmation.html?id=' + order.orderId;
  } catch (e) {
    err.textContent = e.message;
    err.classList.remove('hidden');
    btn.disabled = false;
    btn.textContent = 'Place order';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

document.getElementById('show-new-address').addEventListener('click', () =>
  document.getElementById('new-address').classList.toggle('hidden'));

document.getElementById('new-address').addEventListener('submit', async e => {
  e.preventDefault();
  try {
    const r = await GC.api('/addresses', {
      method: 'POST',
      body: {
        street: document.getElementById('a-street').value,
        city: document.getElementById('a-city').value,
        state: document.getElementById('a-state').value,
        zipCode: document.getElementById('a-zip').value
      }
    });
    e.target.reset();
    e.target.classList.add('hidden');
    await loadAddresses(r.id);
    GC.toast('Address saved');
  } catch (err) {
    GC.toast(err.message, true);
  }
});

async function init() {
  if (!GC.requireLogin()) return;
  cart = await GC.api('/cart');
  if (!cart.items.length) {
    location.href = 'cart.html';
    return;
  }
  renderSummary();
  await loadAddresses();
}

init().catch(e => GC.toast(e.message, true));
