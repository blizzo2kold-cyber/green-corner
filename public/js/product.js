// Product page: image, price, description, stock and plant care details (FR-13)
async function loadProduct() {
  const box = document.getElementById('product');
  const id = GC.param('id');
  let p;
  try {
    p = await GC.api('/products/' + encodeURIComponent(id));
  } catch (e) {
    box.innerHTML = `<div class="empty"><h2>Product not found</h2><a href="products.html">Back to the shop</a></div>`;
    return;
  }
  document.title = p.name + ' · Green Corner';
  const out = p.stock < 1;
  const care = p.careLevel ? `
    <div class="care-grid">
      <div><span>Care level</span>${GC.esc(p.careLevel)}</div>
      <div><span>Sunlight</span>${GC.esc(p.sunlight)}</div>
      <div><span>Watering</span>${GC.esc(p.watering || '—')}</div>
      <div><span>Pets</span>${p.petFriendly ? 'Pet safe' : 'Keep away from pets'}</div>
    </div>` : '';
  box.innerHTML = `
    <div class="breadcrumb"><a href="products.html">Shop</a> / <a href="products.html?category=${p.categoryId}">${GC.esc(p.category)}</a> / ${GC.esc(p.name)}</div>
    <div class="product-page">
      <div class="photo"><img src="${GC.esc(p.image || 'img/plant.svg')}" alt="${GC.esc(p.name)}"></div>
      <div>
        <span class="muted">${GC.esc(p.category)}</span>
        <h1>${GC.esc(p.name)}</h1>
        <div class="price">${GC.money(p.price)}</div>
        <p>${GC.esc(p.description || '')}</p>
        ${care}
        <p>${out ? '<span class="stock-out">Out of stock</span>'
          : p.stock <= 5 ? `<span class="stock-low">Only ${p.stock} left in stock</span>`
          : `<span class="muted">${p.stock} in stock</span>`}</p>
        <div class="buy-row">
          <div class="qty" aria-label="Quantity">
            <button type="button" id="minus" aria-label="Decrease quantity">−</button>
            <span id="qty">1</span>
            <button type="button" id="plus" aria-label="Increase quantity">+</button>
          </div>
          <button class="btn btn-primary" id="add" ${out ? 'disabled' : ''}>${out ? 'Out of stock' : 'Add to cart'}</button>
        </div>
      </div>
    </div>`;
  let qty = 1;
  const show = () => { document.getElementById('qty').textContent = qty; };
  document.getElementById('minus').onclick = () => { qty = Math.max(1, qty - 1); show(); };
  document.getElementById('plus').onclick = () => { qty = Math.min(Math.max(p.stock, 1), qty + 1); show(); };
  document.getElementById('add').onclick = () => GC.addToCart(p.id, qty);
}

loadProduct();
