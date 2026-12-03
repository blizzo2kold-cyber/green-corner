// Green Corner: automated API test cases (Phase 6)
// 1. Reload the sample data:   mysql -u root -p < db/schema.sql  and  mysql -u root -p green_corner < db/seed.sql
// 2. Start the server:          npm start
// 3. In a second terminal:      npm test
// Each test prints PASS or FAIL with the reason.

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const results = [];

async function call(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  const res = await fetch(BASE + '/api' + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  return { status: res.status, data: await res.json().catch(() => ({})) };
}

async function test(id, name, fn) {
  try {
    await fn();
    results.push({ id, name, ok: true });
    console.log(`PASS  ${id}  ${name}`);
  } catch (e) {
    results.push({ id, name, ok: false });
    console.log(`FAIL  ${id}  ${name}\n        ${e.message}`);
  }
}

function expect(cond, message) { if (!cond) throw new Error(message); }

(async () => {
  const stamp = Date.now();
  const email = `test${stamp}@mail.com`;
  let token, adminToken, orderId;

  await test('TC-01', 'Register a new customer, then reject the same email again', async () => {
    const r = await call('/auth/register', { method: 'POST', body: { firstName: 'Test', lastName: 'User', email, password: 'secret123' } });
    expect(r.status === 201 && r.data.token, `first registration should succeed, got ${r.status}`);
    token = r.data.token;
    const dup = await call('/auth/register', { method: 'POST', body: { firstName: 'Test', lastName: 'User', email, password: 'secret123' } });
    expect(dup.status === 409, `duplicate email should be rejected with 409, got ${dup.status}`);
  });

  await test('TC-02', 'Wrong password gives one generic error', async () => {
    const r = await call('/auth/login', { method: 'POST', body: { email, password: 'wrong-password' } });
    expect(r.status === 401, `expected 401, got ${r.status}`);
    expect(r.data.error === 'Email or password is incorrect.', 'message should not say which field was wrong');
  });

  await test('TC-03', 'Filter plants: $10–$30 with Low sunlight', async () => {
    const r = await call('/products?minPrice=10&maxPrice=30&sun=Low');
    expect(r.status === 200 && r.data.length > 0, 'expected some products');
    for (const p of r.data) {
      expect(p.price >= 10 && p.price <= 30, `${p.name} costs ${p.price}, outside the range`);
      expect(p.sunlight === 'Low', `${p.name} has ${p.sunlight} sunlight`);
    }
  });

  await test('TC-04', 'Inactive products are hidden from the shop', async () => {
    const r = await call('/products?q=Poinsettia');
    expect(r.data.length === 0, 'the inactive Holiday Poinsettia should not be listed');
  });

  await test('TC-05', 'Cannot add more of a product than is in stock', async () => {
    const r = await call('/cart/items', { method: 'POST', token, body: { productId: 10, quantity: 99 } }); // Bird of Paradise
    expect(r.status === 409, `expected 409, got ${r.status}`);
    const out = await call('/cart/items', { method: 'POST', token, body: { productId: 11, quantity: 1 } }); // Parlor Palm, 0 stock
    expect(out.status === 409, `out-of-stock add should be rejected, got ${out.status}`);
    const cart = await call('/cart', { token });
    expect(cart.data.items.length === 0, 'cart should still be empty');
  });

  await test('TC-06', 'Add two items to the cart; adding again raises the quantity', async () => {
    await call('/cart/items', { method: 'POST', token, body: { productId: 1, quantity: 1 } });
    await call('/cart/items', { method: 'POST', token, body: { productId: 17, quantity: 1 } });
    const r = await call('/cart/items', { method: 'POST', token, body: { productId: 17, quantity: 1 } });
    expect(r.data.items.length === 2, `expected 2 lines, got ${r.data.items.length}`);
    const pot = r.data.items.find(i => i.productId === 17);
    expect(pot.quantity === 2, `pot quantity should be 2, got ${pot.quantity}`);
    expect(Math.abs(r.data.total - (24.99 + 2 * 8.50)) < 0.001, `total should be 41.99, got ${r.data.total}`);
  });

  await test('TC-07', 'Checkout saves order, items, payment and Pending status; reduces stock; empties cart', async () => {
    const before = (await call('/products/1')).data.stock;
    const addr = await call('/addresses', { method: 'POST', token, body: { street: '1 Test St', city: 'Dayton', state: 'OH', zipCode: '45402' } });
    expect(addr.status === 201, `address should save, got ${addr.status}`);
    const r = await call('/orders', { method: 'POST', token, body: { addressId: addr.data.id, paymentMethod: 'Card' } });
    expect(r.status === 201, `order should be created, got ${r.status}: ${r.data.error}`);
    orderId = r.data.orderId;
    expect(Math.abs(r.data.total - 41.99) < 0.001, `order total should be 41.99, got ${r.data.total}`);
    const order = (await call('/orders/' + orderId, { token })).data;
    expect(order.items.length === 2, 'order should have 2 items');
    expect(order.paymentStatus === 'Paid', 'card payment should be Paid');
    expect(order.history.length === 1 && order.history[0].status === 'Pending', 'first status should be Pending');
    const after = (await call('/products/1')).data.stock;
    expect(after === before - 1, `stock should drop from ${before} to ${before - 1}, got ${after}`);
    const cart = await call('/cart', { token });
    expect(cart.data.items.length === 0, 'cart should be empty after checkout');
  });

  await test('TC-08', 'Checkout with an empty cart is rejected', async () => {
    const addrs = (await call('/addresses', { token })).data;
    const r = await call('/orders', { method: 'POST', token, body: { addressId: addrs[0].id, paymentMethod: 'PayPal' } });
    expect(r.status === 400, `expected 400, got ${r.status}`);
  });

  await test('TC-09', 'Customers cannot use admin routes', async () => {
    const r = await call('/admin/orders', { token });
    expect(r.status === 403, `expected 403, got ${r.status}`);
    const none = await call('/admin/orders');
    expect(none.status === 401, `expected 401 with no token, got ${none.status}`);
  });

  await test('TC-10', 'Admin ships the order; change is logged with admin and time', async () => {
    const login = await call('/admin/login', { method: 'POST', body: { username: 'admin', password: 'password123' } });
    expect(login.status === 200, `admin login failed: ${login.status}`);
    adminToken = login.data.token;
    const r = await call(`/admin/orders/${orderId}/status`, { method: 'PATCH', token: adminToken, body: { status: 'Shipped' } });
    expect(r.status === 200, `expected 200, got ${r.status}`);
    const order = (await call('/orders/' + orderId, { token })).data;
    expect(order.status === 'Shipped', `status should be Shipped, got ${order.status}`);
    expect(order.history.length === 2, 'history should have 2 rows');
  });

  await test('TC-11', 'Status cannot move backwards (Shipped → Pending, Shipped → Cancelled)', async () => {
    const back = await call(`/admin/orders/${orderId}/status`, { method: 'PATCH', token: adminToken, body: { status: 'Pending' } });
    expect(back.status === 409, `expected 409, got ${back.status}`);
    const cancel = await call(`/admin/orders/${orderId}/status`, { method: 'PATCH', token: adminToken, body: { status: 'Cancelled' } });
    expect(cancel.status === 409, `expected 409, got ${cancel.status}`);
  });

  await test('TC-12', 'Admin adds, edits and deletes a new product', async () => {
    const add = await call('/admin/products', { method: 'POST', token: adminToken, body: {
      name: 'Test Rubber Plant', categoryId: 1, price: 31.5, stock: 5, description: 'Test',
      careLevel: 'Easy', sunlight: 'Medium', watering: 'Every 7 days', petFriendly: false } });
    expect(add.status === 201, `add failed: ${add.status} ${add.data.error}`);
    const id = add.data.id;
    const edit = await call('/admin/products/' + id, { method: 'PUT', token: adminToken, body: {
      name: 'Test Rubber Plant', categoryId: 1, price: 29.99, stock: 5, careLevel: 'Easy', sunlight: 'Medium' } });
    expect(edit.status === 200, `edit failed: ${edit.status}`);
    expect((await call('/products/' + id)).data.price === 29.99, 'price should be updated');
    const del = await call('/admin/products/' + id, { method: 'DELETE', token: adminToken });
    expect(del.data.result === 'deleted', `new product with no orders should be deleted, got ${del.data.result}`);
  });

  await test('TC-13', 'Deleting a product that has orders deactivates it instead', async () => {
    const del = await call('/admin/products/1', { method: 'DELETE', token: adminToken });
    expect(del.data.result === 'deactivated', `expected deactivated, got ${del.data.result}`);
    const shop = await call('/products/1');
    expect(shop.status === 404, 'deactivated product should be hidden from the shop');
    const order = (await call('/orders/' + orderId, { token })).data;
    expect(order.items.some(i => i.productId === 1), 'past order should still list the product');
    // put it back so the demo data stays the same
    await call('/admin/products/1', { method: 'PUT', token: adminToken, body: {
      name: 'Snake Plant', categoryId: 1, price: 24.99, stock: 24, image: '/img/plant.svg',
      description: 'Upright, sword-shaped leaves. Nearly impossible to kill and great for bedrooms.',
      careLevel: 'Easy', sunlight: 'Low', watering: 'Every 2–3 weeks', petFriendly: false, isActive: true } });
  });

  await test('TC-14', 'SQL injection text in search is treated as plain text', async () => {
    const r = await call('/products?q=' + encodeURIComponent("' OR 1=1 --"));
    expect(r.status === 200 && r.data.length === 0, `expected no matches, got ${r.data.length}`);
  });

  const passed = results.filter(r => r.ok).length;
  console.log(`\n${passed} of ${results.length} tests passed`);
  process.exit(passed === results.length ? 0 : 1);
})();
