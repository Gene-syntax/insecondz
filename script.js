/* =====================================================================
   INSECONDZ core: settings, helpers, theme, wishlist, product artwork, cart and checkout.
   Product data lives in products.js. Pages and routing live in pages.js.
   ===================================================================== */

/* ---------- SETTINGS: edit these first ---------- */
/* Replace ADD_ values with verified details; set whatsappEnabled only after replacing the existing placeholder number. */
const CONTACT_CONFIG = {
  address: 'ADD_COMPANY_ADDRESS',
  email: 'ADD_COMPANY_EMAIL',
  phone: 'ADD_COMPANY_PHONE',
  businessHours: '',
  whatsappNumber: '27000000000',
  whatsappEnabled: false,
  instagram: 'ADD_INSTAGRAM_PROFILE_URL',
  facebook: 'ADD_FACEBOOK_PROFILE_URL',
  tiktok: 'ADD_TIKTOK_PROFILE_URL',
  x: 'ADD_X_PROFILE_URL',
  youtube: 'ADD_YOUTUBE_PROFILE_URL'
};
const WHATSAPP_NUMBER = CONTACT_CONFIG.whatsappNumber; // country code first, no + or spaces
const STORE_NAME = 'InSecondz';

/* While true, a small bar tells visitors that products and prices are sample data. Set to false when your real stock is in. */
const SAMPLE_DATA = true;

/* Electronic payment: PayFast card / instant EFT checkout. Leave empty to show your EFT bank details instead. */
const PAYFAST = { merchantId: '', merchantKey: '', sandbox: true };
const EFT = { bank: 'Your Bank', accountName: 'InSecondz', accountType: 'Business Cheque', accountNumber: '0000000000', branchCode: '000000' };

/* Site photography. Leave a path empty ('') to show the built-in placeholder artwork. Example: heroHome: 'images/hero.jpg' */
const SITE_IMAGES = {
  heroHome: '', heroSneakers: 'images/marbled-cream-nike-shox.png', heroKids: '', heroSamsung: '', heroApple: 'images/iphone-glacial.png',
  catSneakers: '', catKids: '', catApple: '', catSamsung: '', catAccessories: ''
};

/* Your logo (transparent version of the file you supplied). Shown with a 3D tilt and light sweep. */
const LOGO_IMAGE = 'images/logo.webp';
/* What sits behind the floating sneaker in the home hero: 'logo' or any word, e.g. 'RISE' */
const HERO_BACKDROP = 'logo';

/* Promotional offers. Leave empty until you have a real offer, e.g.
   { title: 'Free delivery over R1000', text: 'Valid until 30 Nov.', cta: 'Shop now', href: '#/sneakers' } */
const OFFERS = [];

/* Policy pages (Shipping, Returns, Privacy, Terms). Paste your own wording between the quotes. */
const POLICIES = { shipping: '', returns: '', privacy: '', terms: '' };

/* ---------- Helpers ---------- */
const $ = (id) => document.getElementById(id);
const money = (n) => 'R' + n.toLocaleString('en-ZA');
const roundPrice = (n) => Math.round(n / 10) * 10;
const variantName = (p, vr) => p.name + (vr.label === 'Base' ? '' : vr.join + vr.label);
const variantText = (vr) => (vr.label === 'Base' ? 'Standard' : vr.label === '+' ? 'Plus' : vr.label);
const hasStock = (p) => p.inStock !== false;
const hasPreowned = (p) => !p.newOnly;
/* Lowest price a customer could pay for a product (devices: cheapest brand-new option). */
const priceOf = (p) => (p.variants ? Math.min(...p.variants.flatMap((x) => x.options.map((o) => o.price))) : (p.salePrice != null ? p.salePrice : p.price));

/* Tiny DOM builder: h('div', { class: 'x', onclick: fn }, child, child) */
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  Object.entries(props || {}).forEach(([k, v]) => {
    if (v == null || v === false) return;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  });
  kids.flat(Infinity).forEach((c) => { if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(c)); });
  return el;
}

/* replaceChildren that accepts arrays and ignores false/null */
const fill = (el, ...kids) => el.replaceChildren(...kids.flat(Infinity).filter((k) => k != null && k !== false));

const svgIcon = (d, extra = '') => '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + extra + '>' + d + '</svg>';
const ICONS = {
  heart: svgIcon('<path d="M12 20s-7-4.6-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.4-7 10-7 10z"/>'),
  eye: svgIcon('<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  arrow: svgIcon('<path d="M5 12h14M13 6l6 6-6 6"/>')
};

/* ---------- Cart state (functions are further down) ---------- */
const CART_KEY = 'insecondz_cart_v4';
let cart = loadCart();
function loadCart() { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; } }
function saveCart() { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* storage blocked */ } }

/* ---------- Theme (light / dark) ---------- */
const THEME_KEY = 'insecondz_theme';
function setTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  try { localStorage.setItem(THEME_KEY, t); } catch (e) { /* ignore */ }
  const b = $('themeBtn');
  if (b) { b.setAttribute('aria-pressed', String(t === 'dark')); b.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'); }
}

/* ---------- Wishlist ---------- */
const WISH_KEY = 'insecondz_wishlist_v1';
let wishlist = (() => { try { return JSON.parse(localStorage.getItem(WISH_KEY)) || []; } catch (e) { return []; } })();
const isWished = (id) => wishlist.includes(id);
function toggleWish(id) {
  wishlist = isWished(id) ? wishlist.filter((x) => x !== id) : [...wishlist, id];
  try { localStorage.setItem(WISH_KEY, JSON.stringify(wishlist)); } catch (e) { /* ignore */ }
  syncWish();
}
function syncWish() {
  document.querySelectorAll('[data-wish]').forEach((b) => {
    const on = isWished(Number(b.dataset.wish));
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', (on ? 'Remove from wishlist: ' : 'Add to wishlist: ') + (b.dataset.name || ''));
  });
  $('wishCount').textContent = wishlist.length;
  $('wishCount').hidden = wishlist.length === 0;
  if ($('account').open) renderAccount();
}

/* ---------- Product artwork: your photo if you provide one, otherwise a drawn placeholder ---------- */
const SOLE = 'M30 215 L385 215 L385 228 Q385 256 350 258 L62 258 Q30 256 30 228 Z';
const SHAPES = {
  high: { sole: SOLE, upper: 'M45 215 L58 92 Q62 58 98 54 L142 48 L192 102 Q252 132 334 152 Q385 166 385 215 Z', trim: 'M58 92 Q62 58 98 54 L142 48 L136 92 Z', swoosh: 'M118 192 Q214 198 306 148 Q236 218 118 192 Z' },
  low:  { sole: SOLE, upper: 'M45 215 L52 138 Q58 118 92 116 L150 110 L205 140 Q262 150 334 160 Q385 170 385 215 Z', trim: 'M52 138 Q58 118 92 116 L112 114 L108 152 Z', swoosh: 'M118 192 Q214 198 306 156 Q236 218 118 192 Z' },
  run:  { sole: 'M30 205 L385 205 L385 232 Q385 262 345 262 L66 262 Q30 262 30 232 Z', upper: 'M45 205 L55 130 Q62 108 96 106 L150 102 L210 132 Q268 144 336 156 Q385 168 385 205 Z', trim: 'M55 130 Q62 108 96 106 L116 104 L112 140 Z', swoosh: 'M120 184 Q214 190 306 142 Q236 210 120 184 Z' }
};

function artBox(cls, label, src, drawing) {
  const box = h('div', { class: cls });
  const draw = () => { box.innerHTML = drawing; box.setAttribute('role', 'img'); box.setAttribute('aria-label', label); };
  if (src) {
    const img = h('img', { src, alt: label, loading: 'lazy', decoding: 'async' });
    img.addEventListener('error', () => { box.textContent = ''; draw(); });   // missing file: fall back to the drawing
    box.append(img);
  } else draw();
  return box;
}

/* idx 0 = the colour's main image, 1+ = extra gallery images for that colour */
function shoeArt(s, c, idx = 0) {
  const p = SHAPES[s.shape];
  const src = idx === 0 ? c.image : (c.gallery || [])[idx - 1];
  const drawing = '<svg viewBox="0 0 400 300" aria-hidden="true"><path d="' + p.sole + '" fill="#ececec" stroke="rgba(0,0,0,.3)" stroke-width="2"/>' +
    '<path d="' + p.upper + '" fill="' + c.hex + '" stroke="rgba(0,0,0,.3)" stroke-width="2"/>' +
    '<path d="' + p.trim + '" fill="' + c.accent + '"/><path d="' + p.swoosh + '" fill="' + c.accent + '"/></svg>';
  return artBox('shoe-art', s.brand + ' ' + s.name + ' in ' + c.name, src, drawing);
}

function deviceArt(p, vr, c) {
  const lens = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#0e0e12" stroke="rgba(255,255,255,.35)" stroke-width="2"/>';
  let svg;
  if (p.type === 'tablet') {
    svg = '<svg viewBox="0 0 300 400" aria-hidden="true"><rect x="20" y="24" width="260" height="352" rx="22" fill="' + c.hex + '" stroke="rgba(255,255,255,.35)" stroke-width="2"/>' +
      '<rect x="27" y="31" width="246" height="338" rx="17" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="2"/>' + lens(50, 56, 9) + '</svg>';
  } else if (p.type === 'wearable' && p.family === 'Buds') {
    svg = '<svg viewBox="0 0 300 220" aria-hidden="true"><rect x="60" y="86" width="180" height="104" rx="42" fill="' + c.hex + '" stroke="rgba(255,255,255,.35)" stroke-width="2"/>' +
      '<ellipse cx="112" cy="56" rx="22" ry="36" fill="' + c.hex + '" stroke="rgba(0,0,0,.25)" stroke-width="2"/><ellipse cx="188" cy="56" rx="22" ry="36" fill="' + c.hex + '" stroke="rgba(0,0,0,.25)" stroke-width="2"/></svg>';
  } else if (p.type === 'wearable') {
    svg = '<svg viewBox="0 0 200 320" aria-hidden="true"><rect x="68" y="8" width="64" height="304" rx="16" fill="#2a2a2e"/>' +
      '<circle cx="100" cy="160" r="62" fill="' + c.hex + '" stroke="rgba(255,255,255,.4)" stroke-width="3"/><circle cx="100" cy="160" r="48" fill="#0b0b0e"/></svg>';
  } else {
    let cam;
    if (p.brand === 'Apple') {
      const pro = /Pro/.test(vr.label);
      cam = '<rect x="50" y="24" width="60" height="60" rx="16" fill="rgba(0,0,0,.28)"/>' + (pro ? lens(68, 42, 9) + lens(92, 42, 9) + lens(80, 66, 9) : lens(68, 42, 9) + lens(92, 66, 9));
    } else cam = lens(64, 38, 8) + lens(64, 66, 8) + lens(64, 94, 8);
    svg = '<svg viewBox="0 0 200 400" aria-hidden="true"><rect x="36" y="8" width="128" height="384" rx="28" fill="' + c.hex + '" stroke="rgba(255,255,255,.35)" stroke-width="2"/>' +
      '<rect x="42" y="14" width="116" height="372" rx="23" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="2"/>' + cam + '</svg>';
  }
  return artBox('device-art', variantName(p, vr) + ' in ' + c.name, c.image || p.image, svg);
}

/* ---------- 3D logo (tilts with the pointer, soft light sweep) ---------- */
function logo3d() {
  const img = h('img', { src: LOGO_IMAGE, alt: 'InSecondz logo', width: '1000', height: '957', decoding: 'async' });
  const box = h('span', { class: 'logo3d' }, h('span', { class: 'logo3d-inner' }, img));
  img.addEventListener('error', () => box.replaceChildren(h('span', { class: 'bigword', text: 'INSECONDZ' })));
  return box;
}
function enableTilt(host) {
  const inner = host.querySelector('.logo3d-inner');
  if (!inner || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  host.addEventListener('pointermove', (e) => {
    const r = host.getBoundingClientRect();
    inner.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 18 + 'deg');
    inner.style.setProperty('--rx', -((e.clientY - r.top) / r.height - 0.5) * 18 + 'deg');
  });
  host.addEventListener('pointerleave', () => { inner.style.setProperty('--ry', '0deg'); inner.style.setProperty('--rx', '0deg'); });
}

/* The original floating hi-top from the first version of the site (placeholder drawing) */
function heroShoe() {
  const p = SHAPES.high;
  return h('div', { class: 'float-shoe', role: 'img', 'aria-label': 'Sneaker', html:
    '<svg viewBox="0 0 400 300" aria-hidden="true"><path d="' + p.sole + '" fill="#fff"/><path d="' + p.upper + '" fill="#8a8d93"/>' +
    '<path d="' + p.trim + '" fill="#14101f"/><path d="' + p.swoosh + '" fill="#14101f"/>' +
    '<circle cx="350" cy="120" r="4" fill="#1b0a40"/><circle cx="372" cy="98" r="3" fill="#1b0a40"/><circle cx="20" cy="150" r="3" fill="#1b0a40"/><circle cx="10" cy="180" r="5" fill="#1b0a40"/></svg>' });
}

/* Generic image-or-placeholder helper for hero / category pictures */
function siteImage(src, alt, fallbackNode) {
  if (!src) return fallbackNode;
  const wrap = h('div', { class: 'site-img' });
  const img = h('img', { src, alt, decoding: 'async' });
  img.addEventListener('error', () => wrap.replaceChildren(fallbackNode));
  wrap.append(img);
  return wrap;
}

/* =====================================================================
   Cart
   ===================================================================== */
function addToCart(name, price, option, qty = 1) {
  const key = name + '|' + option;
  const found = cart.find((i) => i.key === key);
  if (found) found.qty += qty;
  else cart.push({ key, name, price, option, qty });
  saveCart(); renderCart();
}
function changeQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  saveCart(); renderCart();
}
function removeItem(index) { cart.splice(index, 1); saveCart(); renderCart(); }
const cartTotal = () => cart.reduce((s, i) => s + i.price * i.qty, 0);

function renderCart() {
  const box = $('cartItems');
  box.innerHTML = '';
  const count = cart.reduce((s, i) => s + i.qty, 0);
  $('cartCount').textContent = count;
  $('mobileCartCount').textContent = count;
  $('cartTotal').textContent = money(cartTotal());

  if (!cart.length) {
    const p = document.createElement('p');
    p.textContent = 'Your cart is empty. Add something from the shop.';
    box.appendChild(p);
    $('checkoutBtn').disabled = true;
    $('checkoutForm').hidden = true;
    $('eftBox').hidden = true;
    return;
  }
  $('checkoutBtn').disabled = false;

  cart.forEach((item, idx) => {
    const line = document.createElement('div');
    line.className = 'line';

    const info = document.createElement('div');
    const h = document.createElement('h3'); h.textContent = item.name;
    info.appendChild(h);
    if (item.option) item.option.split(' | ').forEach((part) => {
      const s = document.createElement('small'); s.textContent = part; s.className = 'opt-line';
      info.appendChild(s);
    });

    const price = document.createElement('div');
    price.className = 'line-price';
    price.textContent = money(item.price * item.qty);

    const qty = document.createElement('div');
    qty.className = 'qty';
    const minus = document.createElement('button'); minus.type = 'button'; minus.textContent = '-'; minus.setAttribute('aria-label', 'Decrease quantity');
    const num = document.createElement('span'); num.textContent = item.qty;
    const plus = document.createElement('button'); plus.type = 'button'; plus.textContent = '+'; plus.setAttribute('aria-label', 'Increase quantity');
    minus.addEventListener('click', () => changeQty(idx, -1));
    plus.addEventListener('click', () => changeQty(idx, 1));
    qty.append(minus, num, plus);

    const rm = document.createElement('button');
    rm.className = 'remove'; rm.type = 'button'; rm.textContent = 'Remove';
    rm.addEventListener('click', () => removeItem(idx));

    line.append(info, price, qty, rm);
    box.appendChild(line);
  });
}

function openCart() {
  $('drawer').classList.add('open');
  $('drawer').setAttribute('aria-hidden', 'false');
  $('overlay').hidden = false;
  $('closeCart').focus();
}
function closeCart() {
  $('drawer').classList.remove('open');
  $('drawer').setAttribute('aria-hidden', 'true');
  $('overlay').hidden = true;
  $('cartBtn').focus();
}

/* =====================================================================
   Checkout: WhatsApp order OR electronic payment
   ===================================================================== */
const waLink = (text) => 'https://wa.me/' + WHATSAPP_NUMBER + (text ? '?text=' + encodeURIComponent(text) : '');
const orderLines = () => cart.map((i) =>
  '- ' + i.qty + ' x ' + i.name + (i.option ? ' (' + i.option.split(' | ').join(', ') + ')' : '') + ' = ' + money(i.price * i.qty));
const newRef = () => 'INS-' + Date.now().toString(36).toUpperCase().slice(-6);

function orderMessage(c, ref, heading) {
  return [
    heading + (ref ? ' (' + ref + ')' : ''), '',
    ...orderLines(), '',
    'Total: ' + money(cartTotal()) + ' (excl. delivery)', '',
    'Name: ' + c.name, 'Phone: ' + c.phone, c.email ? 'Email: ' + c.email : '', 'Address: ' + c.address,
    c.notes ? 'Notes: ' + c.notes : ''
  ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n').trim();
}

function finishOrder() {
  cart = []; saveCart(); renderCart();
  const f = $('checkoutForm'); f.reset(); f.hidden = true; updatePayUI();
  $('eftBox').hidden = true;
  closeCart();
}

function submitOrder(e) {
  e.preventDefault();
  const f = e.target;
  const c = { name: f.name.value.trim(), phone: f.phone.value.trim(), email: f.email.value.trim(), address: f.address.value.trim(), notes: f.notes.value.trim() };
  const method = f.elements.pay.value;
  const err = $('formError');

  if (!c.name || !c.phone || !c.address) { err.textContent = 'Please fill in your name, phone number and delivery address.'; return; }
  if (c.phone.replace(/\D/g, '').length < 9) { err.textContent = 'Please enter a valid phone number.'; return; }
  if (method === 'online' && !/^\S+@\S+\.\S+$/.test(c.email)) { err.textContent = 'Please enter a valid email address for electronic payment.'; return; }
  err.textContent = '';

  if (method === 'whatsapp') {
    window.open(waLink(orderMessage(c, '', 'New ' + STORE_NAME + ' order')), '_blank', 'noopener');
    finishOrder();
    return;
  }

  const ref = newRef();
  if (PAYFAST.merchantId && PAYFAST.merchantKey) payWithPayFast(c, ref);
  else showEft(c, ref);
}

/* PayFast hosted checkout (card, instant EFT). Needs your site online on HTTPS to return customers properly. */
function payWithPayFast(c, ref) {
  const base = location.origin + location.pathname;
  let cell = c.phone.replace(/\D/g, '');
  if (cell.startsWith('27') && cell.length === 11) cell = '0' + cell.slice(2);
  const fields = {
    merchant_id: PAYFAST.merchantId, merchant_key: PAYFAST.merchantKey,
    return_url: base + '?payment=success&ref=' + ref, cancel_url: base + '?payment=cancelled',
    name_first: c.name, email_address: c.email,
    m_payment_id: ref, amount: cartTotal().toFixed(2),
    item_name: (STORE_NAME + ' order ' + ref).slice(0, 100),
    item_description: orderLines().join('; ').slice(0, 255)
  };
  if (/^\d{10}$/.test(cell)) fields.cell_number = cell;

  const form = document.createElement('form');
  form.method = 'post';
  form.action = PAYFAST.sandbox ? 'https://sandbox.payfast.co.za/eng/process' : 'https://www.payfast.co.za/eng/process';
  Object.entries(fields).forEach(([k, val]) => {
    const i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = val; form.appendChild(i);
  });
  document.body.appendChild(form);
  form.submit();
}

/* Manual EFT: shows your bank details, customer sends proof of payment on WhatsApp. */
function showEft(c, ref) {
  const box = $('eftBox');
  box.hidden = false;
  box.innerHTML = '';
  const h = document.createElement('h3'); h.textContent = 'Pay by EFT';
  const rows = [['Bank', EFT.bank], ['Account name', EFT.accountName], ['Account type', EFT.accountType], ['Account number', EFT.accountNumber],
    ['Branch code', EFT.branchCode], ['Reference', ref], ['Amount', money(cartTotal())]];
  const dl = document.createElement('dl');
  rows.forEach(([k, val]) => {
    const dt = document.createElement('dt'); dt.textContent = k;
    const dd = document.createElement('dd'); dd.textContent = val;
    dl.append(dt, dd);
  });
  const note = document.createElement('p');
  note.textContent = 'Use the reference above, then send us your proof of payment on WhatsApp. We confirm stock and delivery, then ship.';
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'pill pill-green'; btn.textContent = 'I have paid: send proof on WhatsApp';
  btn.addEventListener('click', () => {
    window.open(waLink(orderMessage(c, ref, 'EFT payment for ' + STORE_NAME + ' order') + '\n\nI have paid by EFT. Proof of payment attached.'), '_blank', 'noopener');
    finishOrder();
  });
  box.append(h, dl, note, btn);
  $('checkoutForm').hidden = true;
  box.scrollIntoView({ block: 'nearest' });
}

function updatePayUI() {
  const f = $('checkoutForm');
  const online = f.elements.pay.value === 'online';
  $('submitBtn').textContent = online ? (PAYFAST.merchantId ? 'Pay now' : 'Continue to EFT payment') : 'Send order on WhatsApp';
  $('submitBtn').className = 'pill ' + (online ? 'pill-purple' : 'pill-green');
  $('emailLabel').textContent = online ? 'Email (required for electronic payment)' : 'Email (optional)';
}

function showNotice(text) {
  const n = $('notice');
  n.textContent = text; n.hidden = false;
}


/* =====================================================================
   Init
   ===================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  setTheme(document.documentElement.getAttribute('data-theme') || 'dark');
  $('themeBtn').addEventListener('click', () => setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));

  if (SAMPLE_DATA) {
    $('sampleBar').hidden = false;
    $('sampleClose').addEventListener('click', () => { $('sampleBar').hidden = true; });
  }

  // Payment return from PayFast
  const params = new URLSearchParams(location.search);
  if (params.get('payment') === 'success') {
    cart = []; saveCart();
    showNotice('Payment received. Thank you! Your order reference is ' + (params.get('ref') || '') + '. We will contact you shortly about delivery.');
    history.replaceState(null, '', location.pathname + location.hash);
  } else if (params.get('payment') === 'cancelled') {
    showNotice('Payment was cancelled. Your bag is still saved.');
    history.replaceState(null, '', location.pathname + location.hash);
  }

  renderCart(); updatePayUI(); syncWish();

  // bag drawer + checkout
  $('cartBtn').addEventListener('click', openCart);
  $('mobileCartBtn').addEventListener('click', openCart);
  $('closeCart').addEventListener('click', closeCart);
  $('overlay').addEventListener('click', closeCart);
  $('checkoutBtn').addEventListener('click', () => { $('eftBox').hidden = true; $('checkoutForm').hidden = false; $('checkoutForm').name.focus(); });
  $('checkoutForm').addEventListener('submit', submitOrder);
  $('checkoutForm').addEventListener('change', updatePayUI);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('drawer').classList.contains('open')) closeCart(); });

  // dialogs: close on backdrop click
  ['quick', 'account'].forEach((id) => $(id).addEventListener('click', (e) => { if (e.target === $(id)) $(id).close(); }));
  $('quickClose').addEventListener('click', () => $('quick').close());
  $('accountClose').addEventListener('click', () => $('account').close());
  $('accountBtn').addEventListener('click', () => { renderAccount(); $('account').showModal(); });

  document.querySelectorAll('[data-wa]').forEach((a) => {
    a.href = waLink('Hi ' + STORE_NAME + ', I would like to order.');
    a.target = '_blank'; a.rel = 'noopener';
  });

  // mobile menu
  const closeMenu = () => { $('nav').classList.remove('open'); $('menuBtn').setAttribute('aria-expanded', 'false'); };
  $('menuBtn').addEventListener('click', () => { const open = $('nav').classList.toggle('open'); $('menuBtn').setAttribute('aria-expanded', String(open)); });
  $('nav').addEventListener('click', closeMenu);

  let scrollTicking = false;
  const syncScrollUI = () => {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      const scrolled = window.scrollY > 20;
      $('top').classList.toggle('is-scrolled', scrolled);
      $('backTop').classList.toggle('visible', window.scrollY > 600);
      scrollTicking = false;
    });
  };
  window.addEventListener('scroll', syncScrollUI, { passive: true });
  syncScrollUI();
  $('backTop').addEventListener('click', () => window.scrollTo({
    top: 0,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  }));

  document.querySelectorAll('[data-tilt]').forEach(enableTilt);
  startRouter();   // from pages.js
});