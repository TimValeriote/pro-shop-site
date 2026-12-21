// The Pro Shop: marketing site behaviour. No libraries.
(() => {
  const config = window.SITE_CONFIG || {};
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];

  // Mobile menu
  const menuBtn = $('.menu-btn');
  const nav = $('#nav');
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  $$('#nav a').forEach((a) => a.addEventListener('click', () => {
    nav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
  }));

  // Fade sections in as they scroll into view
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach((el) => io.observe(el));
  } else reveals.forEach((el) => el.classList.add('in'));

  // Feature tabs
  const tabs = $$('[role=tab]');
  const select = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!step) return;
      const next = tabs[(i + step + tabs.length) % tabs.length];
      select(next); next.focus();
    });
  });

  // Try it: a small board that drives a phone, using the real app's wording
  const board = $('#demo-board');
  const you = $('#you');
  const cols = $$('.dcol', board);
  const order = ['todo', 'in_progress', 'on_hold', 'done'];
  const tone = { todo: 'var(--blue)', in_progress: 'var(--amber)', on_hold: 'var(--lavender)', done: 'var(--green)' };
  const steps = { todo: 2, in_progress: 3, on_hold: 3, done: 4 };
  const reason = 'Loose rivet or screw';
  const toastText = {
    in_progress: ['Sharpening now: Game skates', 'We\u2019ll let you know as soon as they\u2019re done.'],
    on_hold: ['On hold: Game skates', `${reason}. Questions? Call the shop.`],
    done: ['Ready for pickup: Game skates', 'Show code 93JK at Demo Hockey Kitchener.'],
  };
  let status = 'todo';
  let toastTimer;

  const colFor = (s) => cols.find((c) => c.dataset.status === s);
  const pairsIn = (s) => $$('.dcard', colFor(s)).filter((c) => !c.classList.contains('ghost')).length;

  function waitMinutes() {
    // Same idea as the app: pairs in line plus half-done pairs, shared between two sharpeners, plus one pair.
    const raw = (pairsIn('todo') * 10 + pairsIn('in_progress') * 5) / 2 + 10;
    return Math.ceil(raw / 5) * 5;
  }

  function render(notify) {
    cols.forEach((c) => { $('h5 span', c).textContent = pairsIn(c.dataset.status); });
    $$('#segs i').forEach((seg, i) => { seg.style.background = i < steps[status] ? tone[status] : ''; });
    const ps = $('#pstatus');
    ps.style.color = tone[status];
    const ahead = status === 'todo' ? [...colFor('todo').querySelectorAll('.dcard')].indexOf(you) : 0;
    const mine = Math.ceil(((ahead + 1) * 10 + pairsIn('in_progress') * 5) / 2 / 5) * 5;
    ps.textContent = { todo: `Ready in about ${mine} min`, in_progress: 'Sharpening now', on_hold: 'On hold', done: 'Ready for pickup' }[status];
    $('#preason').textContent = status === 'todo' ? (ahead === 0 ? 'You\u2019re next' : `${ahead} pair${ahead === 1 ? '' : 's'} ahead of yours`) : status === 'on_hold' ? reason : '';
    $('#pcall').hidden = status !== 'on_hold';
    $('#pcode').hidden = status !== 'done';
    const w = waitMinutes();
    $('#dial-num').textContent = w;
    $('#dial-arc').setAttribute('stroke-dashoffset', String(402 - 402 * Math.min(w, 60) / 60));
    const extra = $('.extra', you);
    extra.className = 'extra';
    extra.textContent = '';
    if (status === 'on_hold') { extra.className = 'extra why'; extra.textContent = reason; }
    if (status === 'done') { extra.className = 'extra code'; extra.textContent = '93JK'; }
    you.classList.toggle('moved', status !== 'todo');
    if (notify && toastText[status]) showToast(...toastText[status]);
  }

  function showToast(title, body) {
    const t = $('#toast');
    $('#toast-title').textContent = title;
    $('#toast-body').textContent = body;
    t.classList.remove('show');
    void t.offsetWidth;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 4200);
  }

  function moveTo(s) {
    if (s === status) return;
    const col = colFor(s);
    col.append(you);
    status = s;
    render(true);
    // On narrow screens the phone sits under the board: bring it into view
    if (matchMedia('(max-width: 1020px)').matches) $('.demo-phone').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
  }

  function reset() {
    const todo = colFor('todo');
    todo.append(you);
    status = 'todo';
    clearTimeout(toastTimer);
    $('#toast').classList.remove('show');
    render(false);
  }

  $$('[data-move]').forEach((b) => b.addEventListener('click', () => (b.dataset.move === 'reset' ? reset() : moveTo(b.dataset.move))));

  you.addEventListener('keydown', (e) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = order[order.indexOf(status) + step];
    if (next) { moveTo(next); you.focus(); }
  });

  // Drag with mouse, pen or finger
  let ghost = null, dx = 0, dy = 0, over = null;
  const columnAt = (x, y) => cols.find((c) => { const r = c.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
  you.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const r = you.getBoundingClientRect();
    dx = e.clientX - r.left; dy = e.clientY - r.top;
    ghost = you.cloneNode(true);
    ghost.removeAttribute('id');
    ghost.classList.add('ghost');
    ghost.style.width = r.width + 'px';
    ghost.style.left = r.left + 'px';
    ghost.style.top = r.top + 'px';
    document.body.append(ghost);
    you.classList.add('placeholder');
    you.setPointerCapture(e.pointerId);
  });
  you.addEventListener('pointermove', (e) => {
    if (!ghost) return;
    ghost.style.left = e.clientX - dx + 'px';
    ghost.style.top = e.clientY - dy + 'px';
    const col = columnAt(e.clientX, e.clientY);
    if (col !== over) { over?.classList.remove('over'); over = col; over?.classList.add('over'); }
  });
  const drop = (e) => {
    if (!ghost) return;
    ghost.remove(); ghost = null;
    you.classList.remove('placeholder');
    over?.classList.remove('over');
    const col = columnAt(e.clientX, e.clientY);
    over = null;
    if (col) moveTo(col.dataset.status);
  };
  you.addEventListener('pointerup', drop);
  you.addEventListener('pointercancel', drop);

  render(false);

  // Licence buttons pick the topic in the form
  const licence = $('#licence');
  $$('[data-licence]').forEach((a) => a.addEventListener('click', () => { licence.value = a.dataset.licence; }));

  // Contact email, set in site.config.js
  const email = (config.contactEmail || '').trim();
  const link = $('#contact-email');
  if (email) { link.href = `mailto:${email}`; link.textContent = email; }
  else link.closest('li').hidden = true;

  // Contact form: opens the visitor's email app with the details filled in
  const form = $('#demo-form');
  const msg = $('#form-msg');
  // No address yet: show a short note instead of a form that can't send
  if (!email) { form.hidden = true; $('#form-off').hidden = false; }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const missing = ['name', 'email'].filter((k) => !String(data[k] || '').trim());
    const badEmail = data.email && !/^\S+@\S+\.\S+$/.test(data.email);
    msg.className = 'form-msg';
    if (missing.length || badEmail) {
      msg.classList.add('warn');
      msg.textContent = badEmail && !missing.length ? 'That email address doesn\u2019t look right.' : 'Please add your name and email.';
      const first = form.elements[missing[0] || 'email'];
      first.focus();
      return;
    }
    if (!email) {
      msg.classList.add('warn');
      msg.textContent = 'Messages aren\u2019t connected yet: add a contact email in site.config.js.';
      return;
    }
    const body = [
      `Name: ${data.name}`, `Email: ${data.email}`, `Shop or rink: ${data.shop || '-'}`,
      `About: ${data.topic}`, '', data.message || '',
    ].join('\n');
    location.href = `mailto:${email}?subject=${encodeURIComponent(`The Pro Shop: ${data.topic}`)}&body=${encodeURIComponent(body)}`;
    msg.textContent = 'Your email app should open with the request ready to send.';
  });

  $$('#year, .year').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
