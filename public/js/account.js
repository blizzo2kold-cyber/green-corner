// Saved addresses: add, edit and choose a default (FR-05)
let addresses = [];
const form = document.getElementById('addr-form');
const $ = id => document.getElementById(id);

async function loadAddresses() {
  if (!GC.requireLogin()) return;
  addresses = await GC.api('/addresses');
  const list = $('address-list');
  list.innerHTML = addresses.length ? addresses.map(a => `
    <div class="card" style="margin-bottom:12px;display:flex;justify-content:space-between;gap:12px;align-items:flex-start">
      <div>
        <strong>${GC.esc(a.street)}</strong>
        <div class="muted">${GC.esc(a.city)}, ${GC.esc(a.state)} ${GC.esc(a.zipCode)}</div>
        ${a.isDefault ? '<span class="tag" style="display:inline-block;margin-top:6px">Default</span>' : ''}
      </div>
      <div style="display:flex;gap:12px">
        <button class="btn-link" data-edit="${a.id}">Edit</button>
        ${a.isDefault ? '' : `<button class="btn-link" data-default="${a.id}">Make default</button>`}
      </div>
    </div>`).join('') : '<div class="card empty">No saved addresses yet.</div>';
}

function fill(a) {
  $('a-id').value = a ? a.id : '';
  $('a-street').value = a ? a.street : '';
  $('a-city').value = a ? a.city : '';
  $('a-state').value = a ? a.state : '';
  $('a-zip').value = a ? a.zipCode : '';
  $('a-default').checked = a ? Boolean(a.isDefault) : false;
  $('form-title').textContent = a ? 'Edit address' : 'Add an address';
  $('cancel-edit').classList.toggle('hidden', !a);
}

function message(text, ok) {
  const m = $('addr-msg');
  m.textContent = text;
  m.className = 'alert ' + (ok ? 'alert-ok' : 'alert-error');
}

$('address-list').addEventListener('click', async e => {
  const edit = e.target.closest('[data-edit]');
  const def = e.target.closest('[data-default]');
  if (edit) fill(addresses.find(a => a.id === Number(edit.dataset.edit)));
  if (def) {
    const a = addresses.find(x => x.id === Number(def.dataset.default));
    await GC.api('/addresses/' + a.id, { method: 'PUT', body: { ...a, isDefault: true } });
    GC.toast('Default address updated');
    loadAddresses();
  }
});

$('cancel-edit').addEventListener('click', () => fill(null));

form.addEventListener('submit', async e => {
  e.preventDefault();
  const id = $('a-id').value;
  const body = { street: $('a-street').value, city: $('a-city').value, state: $('a-state').value, zipCode: $('a-zip').value, isDefault: $('a-default').checked };
  try {
    await GC.api('/addresses' + (id ? '/' + id : ''), { method: id ? 'PUT' : 'POST', body });
    message(id ? 'Address updated.' : 'Address added.', true);
    fill(null);
    loadAddresses();
  } catch (err) {
    message(err.message, false);
  }
});

loadAddresses().catch(e => GC.toast(e.message, true));
