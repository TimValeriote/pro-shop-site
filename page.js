// Small helpers for the extra pages (privacy policy, 404).
(() => {
  document.querySelectorAll('.year').forEach((el) => { el.textContent = new Date().getFullYear(); });
  const email = ((window.SITE_CONFIG || {}).contactEmail || '').trim();
  const contact = document.getElementById('privacy-contact');
  if (email && contact) {
    contact.textContent = 'For privacy questions or requests, email us at ';
    const a = document.createElement('a');
    a.href = `mailto:${email}`;
    a.textContent = email;
    contact.append(a, '.');
  }
})();
