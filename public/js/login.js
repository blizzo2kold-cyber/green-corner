// Customer login (FR-03)
const next = GC.param('next');
// Only send people back to a page on this site
const safeNext = next && /^[a-z]+\.html(\?.*)?$/.test(next) ? next : 'index.html';
if (next) document.getElementById('register-link').href = 'register.html?next=' + encodeURIComponent(next);

document.getElementById('login-form').addEventListener('submit', async e => {
  e.preventDefault();
  const msg = document.getElementById('msg');
  msg.classList.add('hidden');
  try {
    const r = await GC.api('/auth/login', {
      method: 'POST',
      body: { email: document.getElementById('email').value, password: document.getElementById('password').value }
    });
    GC.setSession(r.token, r.user);
    location.href = safeNext;
  } catch (err) {
    msg.textContent = err.message;
    msg.classList.remove('hidden');
  }
});
