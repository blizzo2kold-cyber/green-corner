// Customer registration (FR-01)
const next = GC.param('next');
const safeNext = next && /^[a-z]+\.html(\?.*)?$/.test(next) ? next : 'index.html';

document.getElementById('register-form').addEventListener('submit', async e => {
  e.preventDefault();
  const msg = document.getElementById('msg');
  msg.classList.add('hidden');
  try {
    const r = await GC.api('/auth/register', {
      method: 'POST',
      body: {
        firstName: document.getElementById('first').value,
        lastName: document.getElementById('last').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        password: document.getElementById('password').value
      }
    });
    GC.setSession(r.token, r.user);
    location.href = safeNext;
  } catch (err) {
    msg.textContent = err.message;
    msg.classList.remove('hidden');
  }
});
