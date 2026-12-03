// Homepage: category tiles and featured plants (FR-06)
const CATEGORY_IMG = { 1: 'img/plant.svg', 2: 'img/succulent.svg', 3: 'img/pot.svg', 4: 'img/soil.svg' };

async function loadHome() {
  const [cats, featured] = await Promise.all([
    GC.api('/categories'),
    GC.api('/products?featured=1&sort=newest')
  ]);
  document.getElementById('categories').innerHTML = cats.map(c => `
    <a class="cat-tile" href="products.html?category=${c.id}">
      <img src="${CATEGORY_IMG[c.id] || 'img/plant.svg'}" alt="">
      <strong>${GC.esc(c.name)}</strong>
      <span class="muted small">${GC.esc(c.description || '')}</span>
      <span class="small">${c.productCount} products</span>
    </a>`).join('');
  const box = document.getElementById('featured');
  box.innerHTML = featured.map(GC.productCard).join('');
  GC.wireAddButtons(box);
}

loadHome().catch(e => GC.toast(e.message, true));
