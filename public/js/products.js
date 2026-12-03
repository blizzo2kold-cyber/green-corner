// Product listing: category, price, care level and sunlight filters,
// keyword search and sorting (FR-07 to FR-12). Every choice becomes a
// query parameter on GET /api/products.
const CARE = ['Easy', 'Medium', 'Hard'];
const SUN = ['Low', 'Medium', 'Bright Indirect', 'Full Sun'];
let categories = [];

function checkboxes(name, values, selected) {
  return values.map(v => `
    <label class="check"><input type="checkbox" name="${name}" value="${GC.esc(v.value ?? v)}"
      ${selected.includes(String(v.value ?? v)) ? 'checked' : ''}> ${GC.esc(v.label ?? v)}</label>`).join('');
}

// Read the current filters from the address bar so links and the back button work
function currentFilters() {
  const p = new URLSearchParams(location.search);
  return {
    category: p.get('category') || '',
    minPrice: p.get('minPrice') || '',
    maxPrice: p.get('maxPrice') || '',
    care: (p.get('care') || '').split(',').filter(Boolean),
    sun: (p.get('sun') || '').split(',').filter(Boolean),
    q: p.get('q') || '',
    sort: p.get('sort') || 'name'
  };
}

function writeFilters(f) {
  const p = new URLSearchParams();
  if (f.category) p.set('category', f.category);
  if (f.minPrice) p.set('minPrice', f.minPrice);
  if (f.maxPrice) p.set('maxPrice', f.maxPrice);
  if (f.care.length) p.set('care', f.care.join(','));
  if (f.sun.length) p.set('sun', f.sun.join(','));
  if (f.q) p.set('q', f.q);
  if (f.sort && f.sort !== 'name') p.set('sort', f.sort);
  history.replaceState(null, '', 'products.html' + (p.toString() ? '?' + p : ''));
  return p.toString();
}

function readForm() {
  const checked = name => [...document.querySelectorAll(`input[name="${name}"]:checked`)].map(i => i.value);
  const f = currentFilters();
  return {
    category: (document.querySelector('input[name="category"]:checked') || {}).value || '',
    minPrice: document.getElementById('f-min').value,
    maxPrice: document.getElementById('f-max').value,
    care: checked('care'),
    sun: checked('sun'),
    q: f.q,
    sort: document.getElementById('sort').value
  };
}

async function search() {
  const f = readForm();
  const query = writeFilters(f);
  const results = document.getElementById('results');
  const cat = categories.find(c => String(c.id) === f.category);
  document.getElementById('list-title').textContent =
    f.q ? `Results for “${f.q}”` : cat ? cat.name : 'All products';
  try {
    const products = await GC.api('/products' + (query ? '?' + query : ''));
    document.getElementById('result-count').textContent = `${products.length} product${products.length === 1 ? '' : 's'}`;
    results.innerHTML = products.length
      ? products.map(GC.productCard).join('')
      : '<div class="empty" style="grid-column:1/-1">No products match these filters. Try removing one.</div>';
  } catch (e) {
    results.innerHTML = `<div class="alert alert-error" style="grid-column:1/-1">${GC.esc(e.message)}</div>`;
  }
}

async function init() {
  categories = await GC.api('/categories');
  const f = currentFilters();
  document.getElementById('f-category').innerHTML =
    `<label class="check"><input type="radio" name="category" value="" ${f.category ? '' : 'checked'}> All</label>` +
    categories.map(c => `<label class="check"><input type="radio" name="category" value="${c.id}" ${f.category === String(c.id) ? 'checked' : ''}> ${GC.esc(c.name)}</label>`).join('');
  document.getElementById('f-care').innerHTML = checkboxes('care', CARE, f.care);
  document.getElementById('f-sun').innerHTML = checkboxes('sun', SUN, f.sun);
  document.getElementById('f-min').value = f.minPrice;
  document.getElementById('f-max').value = f.maxPrice;
  document.getElementById('sort').value = f.sort;

  document.querySelector('.filters').addEventListener('change', search);
  document.getElementById('sort').addEventListener('change', search);
  document.getElementById('clear-filters').addEventListener('click', () => {
    history.replaceState(null, '', 'products.html');
    location.reload();
  });
  document.getElementById('filter-toggle').addEventListener('click', e => {
    const collapsed = document.getElementById('filters').classList.toggle('collapsed');
    e.target.setAttribute('aria-expanded', String(!collapsed));
  });
  GC.wireAddButtons(document.getElementById('results'));
  search();
}

init().catch(e => GC.toast(e.message, true));
