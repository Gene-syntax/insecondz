/* =====================================================================
   INSECONDZ pages: router, reusable product components, catalog filters and every page.
   Routes:  #/  #/sneakers  #/kids  #/samsung  #/electronics[/path]  #/product/ID  #/search  #/info/slug
   ===================================================================== */

const FAMILY_LABEL = { S: 'Galaxy S', Z: 'Galaxy Z', A: 'Galaxy A', Tab: 'Galaxy Tab', Watch: 'Galaxy Watch', Buds: 'Galaxy Buds' };
const famLabel = (f) => FAMILY_LABEL[f] || f;
const isSneaker = (p) => !!p.colors;
const isDevice = (p) => !!p.variants;
const ptitle = (p) => (p.brand && isSneaker(p) ? p.brand + ' ' + p.name : p.name);
const byId = (id) => PRODUCTS.find((p) => p.id === Number(id));
const withTag = (tag, pred = () => true, n = 4) => PRODUCTS.filter((p) => p.tags.includes(tag) && pred(p)).slice(0, n);
const SAMSUNG_ITEMS = () => PRODUCTS.filter((p) => p.brand === 'Samsung' || (p.fits && p.fits.includes('Samsung')));
const searchText = (p) => {
  let extra = '';
  if (isDevice(p)) extra = p.variants.map((x) => variantName(p, x) + ' ' + x.colors.map((c) => c.name).join(' ')).join(' ') + (p.newOnly ? '' : ' pre-owned used');
  if (isSneaker(p)) extra = p.colors.map((c) => c.name).join(' ') + ' ' + p.style + ' ' + p.audience.join(' ');
  return (ptitle(p) + ' ' + p.path.join(' ') + ' ' + extra).toLowerCase();
};

/* =====================================================================
   Router
   ===================================================================== */
function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, q] = raw.split('?');
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
  return { name: parts[0] || '', args: parts.slice(1), params: new URLSearchParams(q || '') };
}
const link = (...parts) => '#/' + parts.map(encodeURIComponent).join('/');

function startRouter() { window.addEventListener('hashchange', route); route(); }

function route() {
  const r = parseHash();
  if (r.name === 'electronics') { location.replace('#/apple'); return; }   // old link
  const page = ROUTES[r.name] || notFoundPage;
  const main = $('app');
  main.replaceChildren();
  document.body.classList.remove('apple');
  document.body.dataset.page = r.name || 'home';
  const title = page(main, r);
  document.title = (title ? title + ' | ' : '') + STORE_NAME;
  document.querySelectorAll('#nav a, #mobileTabs a').forEach((a) => {
    if (a.dataset.route === (r.name || '')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  if ($('quick').open) $('quick').close();
  $('quickBody').replaceChildren();
  window.scrollTo({ top: 0 });
  main.focus({ preventScroll: true });
}

/* =====================================================================
   Reusable components
   ===================================================================== */
function section(id, title, opts, ...children) {
  const o = opts || {};
  return h('section', { class: 'section wrap' + (o.class ? ' ' + o.class : ''), 'aria-labelledby': id },
    h('div', { class: 'section-head' },
      h('div', null, o.eyebrow && h('p', { class: 'eyebrow', text: o.eyebrow }), h('h2', { id, class: 'display', text: title })),
      o.link && h('a', { class: 'text-link', href: o.link.href }, o.link.text, h('span', { html: ICONS.arrow }))),
    ...children);
}
const productGrid = (items) => h('div', { class: 'grid' }, items.map((p) => productCard(p)));

function priceBlock(p) {
  if (isDevice(p)) return h('p', { class: 'price' }, h('span', { class: 'price-from', text: 'From ' }), money(priceOf(p)));
  if (p.salePrice != null) return h('p', { class: 'price' }, h('s', { class: 'price-old', text: money(p.price) }), h('strong', { class: 'price-sale', text: money(p.salePrice) }));
  return h('p', { class: 'price', text: money(p.price) });
}

function cardArt(p) {
  if (isSneaker(p)) return shoeArt(p, p.colors[0]);
  if (isDevice(p)) return deviceArt(p, p.variants[0], p.variants[0].colors[0]);
  return h('div', { class: 'acc-tile' }, h('span', { text: p.name }));
}

function productCard(p) {
  const href = link('product', p.id);
  const meta = [];
  if (isSneaker(p)) {
    const avail = p.sizes.filter((s) => !p.soldOut.includes(s));
    meta.push(h('p', { class: 'meta', text: 'Sizes UK ' + avail.join(' · ') }));
    meta.push(h('div', { class: 'dots', 'aria-label': p.colors.length + ' colours' }, p.colors.map((c) => h('span', { class: 'dot', style: 'background:' + c.hex, title: c.name }))));
  } else if (isDevice(p)) {
    const stores = [...new Set(p.variants.flatMap((v) => v.options.map((o) => o.label)))];
    if (stores.length > 1 || stores[0] !== 'Standard') meta.push(h('p', { class: 'meta', text: stores.slice(0, 4).join(' · ') + (stores.length > 4 ? ' +' : '') }));
    meta.push(h('div', { class: 'dots', 'aria-label': 'Colours' }, p.variants[0].colors.map((c) => h('span', { class: 'dot', style: 'background:' + c.hex, title: c.name }))));
    if (!p.newOnly) meta.push(h('p', { class: 'meta', text: 'New & pre-owned' }));
  }
  const eyebrow = isSneaker(p) ? p.brand : isDevice(p) ? p.brand + (FAMILY_LABEL[p.family] ? '' : '') : 'Accessory';
  return h('article', { class: 'card glass' },
    h('div', { class: 'card-media' },
      h('a', { class: 'card-link', href, 'aria-label': 'View ' + ptitle(p), tabindex: '-1' }, cardArt(p)),
      h('div', { class: 'badges' },
        p.salePrice != null && h('span', { class: 'badge badge-sale', text: 'Sale' }),
        p.tags.includes('new') && h('span', { class: 'badge', text: 'New' }),
        !hasStock(p) && h('span', { class: 'badge badge-out', text: 'Unavailable' })),
      h('button', { class: 'icon-btn wish', type: 'button', 'data-wish': p.id, 'data-name': ptitle(p), 'aria-pressed': 'false', 'aria-label': 'Add to wishlist: ' + ptitle(p), html: ICONS.heart, onclick: () => toggleWish(p.id) }),
      h('button', { class: 'quick-btn', type: 'button', onclick: () => openQuick(p) }, h('span', { html: ICONS.eye }), 'Quick view')),
    h('div', { class: 'card-body' },
      h('p', { class: 'card-eyebrow', text: eyebrow }),
      h('h3', { class: 'card-title' }, h('a', { href, text: ptitle(p) })),
      priceBlock(p), ...meta));
}

function openQuick(p) {
  $('quickBody').replaceChildren(productDetail(p, { quick: true }));
  $('quick').showModal();
}

/* ---------- Product detail (used by the quick view dialog and the full product page) ---------- */
const WA_NOTE = 'Questions about sizing, condition or availability? Message us on WhatsApp.';
function deliveryInfo() {
  return h('details', { class: 'info-box', open: true },
    h('summary', { text: 'Delivery & payment' }),
    h('ul', null,
      h('li', { text: 'We deliver across South Africa. The delivery fee and timing are confirmed with you before you pay.' }),
      h('li', { text: 'Pay by card or instant EFT (PayFast), by bank transfer, or arrange everything on WhatsApp.' }),
      h('li', null, WA_NOTE + ' '),
      h('li', null, h('a', { href: link('info', 'returns'), text: 'Returns policy' }))));
}
function qtyControl(st) {
  const num = h('output', { 'aria-live': 'polite', text: String(st.qty) });
  const set = (n) => { st.qty = Math.max(1, Math.min(10, n)); num.textContent = st.qty; };
  return h('div', { class: 'qty-control', role: 'group', 'aria-label': 'Quantity' },
    h('button', { type: 'button', 'aria-label': 'Decrease quantity', text: '-', onclick: () => set(st.qty - 1) }), num,
    h('button', { type: 'button', 'aria-label': 'Increase quantity', text: '+', onclick: () => set(st.qty + 1) }));
}
function wishButton(p) {
  return h('button', { class: 'btn-outline wish-wide', type: 'button', 'data-wish': p.id, 'data-name': ptitle(p), 'aria-pressed': 'false', onclick: () => toggleWish(p.id) },
    h('span', { html: ICONS.heart }), 'Wishlist');
}
const disclaimerFor = (p) => (p.brand === 'Samsung'
  ? 'Software features, Galaxy AI and availability depend on the device, region and software version. INSECONDZ is an independent retailer and not an official Samsung store.'
  : p.brand === 'Apple' ? 'INSECONDZ is an independent retailer and not an official Apple store.' : '');

function productDetail(p, opt = {}) {
  if (isSneaker(p)) return sneakerDetail(p, opt);
  if (isDevice(p)) return deviceDetail(p, opt);
  return accessoryDetail(p, opt);
}

function sneakerDetail(p, opt) {
  const st = { ci: 0, gi: 0, size: null, qty: 1 };
  const stage = h('div', { class: 'gallery-main' });
  const thumbs = h('div', { class: 'gallery-thumbs', role: 'group', 'aria-label': 'Product images and colours' });
  const colorName = h('strong');
  const sizes = h('div', { class: 'size-grid', role: 'group', 'aria-label': 'Select size (UK)' });
  const err = h('p', { class: 'form-error', role: 'alert' });

  function paint() {
    const c = p.colors[st.ci];
    stage.replaceChildren(h('div', { class: 'bigword', 'aria-hidden': 'true', text: p.word }), h('div', { class: 'gallery-art' }, shoeArt(p, c, st.gi)));
    colorName.textContent = c.name;
    fill(thumbs,
      p.colors.map((col, i) => h('button', { class: 'thumb-btn', type: 'button', 'aria-label': col.name, 'aria-pressed': String(i === st.ci && st.gi === 0), onclick: () => { st.ci = i; st.gi = 0; paint(); } }, shoeArt(p, col), h('span', { text: col.name }))),
      (c.gallery || []).map((g, j) => h('button', { class: 'thumb-btn', type: 'button', 'aria-label': c.name + ' view ' + (j + 2), 'aria-pressed': String(st.gi === j + 1), onclick: () => { st.gi = j + 1; paint(); } }, shoeArt(p, c, j + 1))));
    fill(sizes, p.sizes.map((n) => {
      const out = p.soldOut.includes(n);
      return h('button', { class: 'size-btn', type: 'button', disabled: out, 'aria-label': 'UK ' + n + (out ? ' unavailable' : ''), 'aria-pressed': String(st.size === n), text: String(n), onclick: () => { st.size = n; err.textContent = ''; paint(); } });
    }));
  }
  paint();

  const add = h('button', { class: 'btn-primary', type: 'button', disabled: !hasStock(p), text: hasStock(p) ? 'Add to bag' : 'Currently unavailable', onclick: () => {
    if (st.size === null) { err.textContent = 'Please select a size.'; return; }
    addToCart(ptitle(p), p.salePrice != null ? p.salePrice : p.price, 'Colour: ' + p.colors[st.ci].name + ' | Size: UK ' + st.size, st.qty);
    if ($('quick').open) $('quick').close();
    openCart();
  } });

  return h('div', { class: 'detail' + (opt.quick ? ' is-quick' : '') },
    h('div', { class: 'detail-gallery' }, stage, thumbs),
    h('div', { class: 'detail-info' },
      h('p', { class: 'eyebrow', text: p.brand + ' · ' + p.style + (p.audience.includes('kids') ? ' · Kids' : '') }),
      h(opt.quick ? 'h2' : 'h1', { class: 'display detail-title', text: ptitle(p) }),
      h('div', { class: 'detail-price' }, priceBlock(p)),
      h('p', { class: 'detail-desc', text: p.desc }),
      h('p', { class: 'opt-label' }, 'Colour: ', colorName),
      h('p', { class: 'opt-label', text: 'Select size (UK)' }), sizes, err,
      h('div', { class: 'detail-actions' }, qtyControl(st), add, wishButton(p)),
      opt.quick ? h('a', { class: 'text-link', href: link('product', p.id), text: 'View full details' }) : [deliveryInfo(), disclaimerFor(p) && h('p', { class: 'disclaimer', text: disclaimerFor(p) })]));
}

function deviceDetail(p, opt) {
  const st = { vr: p.variants[0], opt: p.variants[0].options[0], col: p.variants[0].colors[0], cond: CONDITIONS[0], qty: 1 };
  const stage = h('div', { class: 'gallery-main' });
  const thumbs = h('div', { class: 'gallery-thumbs', role: 'group', 'aria-label': 'Colours' });
  const title = h(opt.quick ? 'h2' : 'h1', { class: 'display detail-title' });
  const price = h('div', { class: 'detail-price' });
  const groups = h('div', { class: 'opt-groups' });
  const specs = h('table', { class: 'spec-table' });
  const optLabel = p.optionLabel === undefined ? 'Storage' : p.optionLabel;
  const nowPrice = () => roundPrice(st.opt.price * st.cond.factor);

  const chipGroup = (legend, items) => h('fieldset', { class: 'opt-group' }, h('legend', { text: legend }), h('div', { class: 'chip-list' }, items));
  const chip = (text, on, fn, hex) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(on), onclick: fn }, hex && h('span', { class: 'dot', style: 'background:' + hex }), text);

  function paint() {
    const { vr, col } = st;
    title.textContent = variantName(p, vr);
    fill(price, h('p', { class: 'price', text: money(nowPrice()) }), st.cond.factor < 1 && h('p', { class: 'meta', text: st.cond.label + ' price' }));
    stage.replaceChildren(h('div', { class: 'gallery-art device' }, deviceArt(p, vr, col)));
    fill(thumbs, vr.colors.map((c) => h('button', { class: 'thumb-btn', type: 'button', 'aria-label': c.name, 'aria-pressed': String(c === col), onclick: () => { st.col = c; paint(); } }, deviceArt(p, vr, c), h('span', { text: c.name }))));

    const g = [];
    if (p.variants.length > 1) g.push(chipGroup('Model', p.variants.map((x) => chip(variantText(x), x === vr, () => {
      st.vr = x;
      st.opt = x.options.find((o) => o.label === st.opt.label) || x.options[0];
      st.col = x.colors.find((c) => c.name === st.col.name) || x.colors[0];
      paint();
    }))));
    g.push(chipGroup('Colour: ' + col.name, vr.colors.map((c) => chip(c.name, c === col, () => { st.col = c; paint(); }, c.hex))));
    if (optLabel && !(vr.options.length === 1 && vr.options[0].label === 'Standard')) g.push(chipGroup(optLabel, vr.options.map((o) => chip(o.label, o === st.opt, () => { st.opt = o; paint(); }))));
    if (!p.newOnly) g.push(chipGroup('Condition', CONDITIONS.map((c) => chip(c.label, c === st.cond, () => { st.cond = c; paint(); }))));
    fill(groups, g);

    const rows = [['Model', variantName(p, vr)], ['Colour', col.name]];
    if (optLabel && !(vr.options.length === 1 && vr.options[0].label === 'Standard')) rows.push([optLabel, st.opt.label]);
    rows.push(['Condition', st.cond.label], ...(vr.specs || []));
    fill(specs, rows.map(([k, val]) => h('tr', null, h('th', { scope: 'row', text: k }), h('td', { text: val }))));
  }
  paint();

  const add = h('button', { class: 'btn-primary', type: 'button', disabled: !hasStock(p), text: hasStock(p) ? 'Add to bag' : 'Currently unavailable', onclick: () => {
    const parts = ['Colour: ' + st.col.name];
    if (optLabel && !(st.vr.options.length === 1 && st.vr.options[0].label === 'Standard')) parts.push(st.opt.label);
    parts.push(st.cond.label);
    addToCart(variantName(p, st.vr), nowPrice(), parts.join(' | '), st.qty);
    if ($('quick').open) $('quick').close();
    openCart();
  } });

  return h('div', { class: 'detail' + (opt.quick ? ' is-quick' : '') },
    h('div', { class: 'detail-gallery' }, stage, thumbs),
    h('div', { class: 'detail-info' },
      h('p', { class: 'eyebrow', text: p.brand + (p.family ? ' · ' + famLabel(p.family) : '') }),
      title, price, groups,
      h('div', { class: 'detail-actions' }, qtyControl(st), add, wishButton(p)),
      opt.quick ? h('a', { class: 'text-link', href: link('product', p.id), text: 'View full details and specifications' })
        : [h('h2', { class: 'spec-title', text: 'Specifications' }), specs,
          h('p', { class: 'disclaimer', text: 'Specifications shown are those we have listed. Storage, colours and availability can vary by region. ' + disclaimerFor(p) }), deliveryInfo()]));
}

function accessoryDetail(p, opt) {
  const st = { qty: 1 };
  const add = h('button', { class: 'btn-primary', type: 'button', disabled: !hasStock(p), text: hasStock(p) ? 'Add to bag' : 'Currently unavailable', onclick: () => {
    addToCart(p.name, p.salePrice != null ? p.salePrice : p.price, '', st.qty);
    if ($('quick').open) $('quick').close();
    openCart();
  } });
  return h('div', { class: 'detail' + (opt.quick ? ' is-quick' : '') },
    h('div', { class: 'detail-gallery' }, h('div', { class: 'gallery-main' }, h('div', { class: 'gallery-art' }, cardArt(p)))),
    h('div', { class: 'detail-info' },
      h('p', { class: 'eyebrow', text: 'Accessory' }), h(opt.quick ? 'h2' : 'h1', { class: 'display detail-title', text: p.name }),
      h('div', { class: 'detail-price' }, priceBlock(p)),
      h('div', { class: 'detail-actions' }, qtyControl(st), add, wishButton(p)),
      opt.quick ? h('a', { class: 'text-link', href: link('product', p.id), text: 'View full details' }) : deliveryInfo()));
}

/* =====================================================================
   Catalog: filters + sorting + grid (used by Sneakers, Kids and Samsung)
   cfg = { items, facets:[{id,label,kind:'check'|'chips'|'swatch', options:[{value,label,hex}], test(p,set)}],
           quick:[{id,label,test(p)}], quickInto: element, showAll: true }
   ===================================================================== */
function buildCatalog(cfg) {
  const st = { sel: {}, quick: null, avail: false, min: '', max: '', sort: 'featured' };
  cfg.facets.forEach((f) => { st.sel[f.id] = new Set(); });
  const controls = [];   // { sync() }

  const grid = h('div', { class: 'grid' });
  const empty = h('p', { class: 'empty', hidden: true, text: 'No products match these filters. Try removing a filter.' });
  const count = h('p', { class: 'count', 'aria-live': 'polite' });
  const filterBadge = h('span', { class: 'filter-badge', hidden: true });

  /* matching + sorting */
  function matches(p) {
    if (st.quick) { const q = cfg.quick.find((x) => x.id === st.quick); if (q && !q.test(p)) return false; }
    for (const f of cfg.facets) if (st.sel[f.id].size && !f.test(p, st.sel[f.id])) return false;
    const price = priceOf(p);
    if (st.min !== '' && price < Number(st.min)) return false;
    if (st.max !== '' && price > Number(st.max)) return false;
    if (st.avail && !hasStock(p)) return false;
    return true;
  }
  function sorted(list) {
    const l = [...list];
    if (st.sort === 'price-asc') l.sort((a, b) => priceOf(a) - priceOf(b));
    else if (st.sort === 'price-desc') l.sort((a, b) => priceOf(b) - priceOf(a));
    else if (st.sort === 'name') l.sort((a, b) => ptitle(a).localeCompare(ptitle(b)));
    else if (st.sort === 'new') l.sort((a, b) => Number(b.tags.includes('new')) - Number(a.tags.includes('new')));
    return l;
  }
  const activeCount = () => cfg.facets.reduce((n, f) => n + st.sel[f.id].size, 0) + (st.min !== '' || st.max !== '' ? 1 : 0) + (st.avail ? 1 : 0);

  function update() {
    const list = sorted(cfg.items.filter(matches));
    grid.replaceChildren(...list.map((p) => productCard(p)));
    syncWish();
    empty.hidden = list.length > 0;
    count.textContent = list.length + (list.length === 1 ? ' product' : ' products');
    const n = activeCount();
    filterBadge.textContent = n; filterBadge.hidden = n === 0;
    controls.forEach((c) => c.sync());
  }

  /* filter controls */
  const toggle = (id, value, on) => { on ? st.sel[id].add(value) : st.sel[id].delete(value); update(); };
  function facetGroup(f) {
    const list = h('div', { class: f.kind === 'check' ? 'check-list' : 'chip-list' });
    f.options.forEach((o, i) => {
      if (f.kind === 'check') {
        const input = h('input', { type: 'checkbox', id: 'f-' + f.id + '-' + i, onchange: (e) => toggle(f.id, o.value, e.target.checked) });
        list.append(h('label', { class: 'check', for: 'f-' + f.id + '-' + i }, input, o.label));
        controls.push({ sync: () => { input.checked = st.sel[f.id].has(o.value); } });
      } else {
        const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': 'false', onclick: () => toggle(f.id, o.value, !st.sel[f.id].has(o.value)) },
          f.kind === 'swatch' && h('span', { class: 'dot', style: 'background:' + o.hex }), o.label);
        list.append(b);
        controls.push({ sync: () => b.setAttribute('aria-pressed', String(st.sel[f.id].has(o.value))) });
      }
    });
    return h('fieldset', { class: 'filter-group' }, h('legend', { text: f.label }), list);
  }

  const minIn = h('input', { type: 'number', min: '0', inputmode: 'numeric', placeholder: 'Min', 'aria-label': 'Minimum price in rand', oninput: (e) => { st.min = e.target.value; update(); } });
  const maxIn = h('input', { type: 'number', min: '0', inputmode: 'numeric', placeholder: 'Max', 'aria-label': 'Maximum price in rand', oninput: (e) => { st.max = e.target.value; update(); } });
  const availIn = h('input', { type: 'checkbox', id: 'f-avail-' + cfg.id, onchange: (e) => { st.avail = e.target.checked; update(); } });
  controls.push({ sync: () => { if (minIn.value !== st.min) minIn.value = st.min; if (maxIn.value !== st.max) maxIn.value = st.max; availIn.checked = st.avail; } });

  function reset() {
    Object.values(st.sel).forEach((s) => s.clear());
    st.min = ''; st.max = ''; st.avail = false; st.quick = null;
    update();
  }

  const panel = h('aside', { class: 'filters glass', id: 'filters-' + cfg.id, 'aria-label': 'Filters' },
    h('div', { class: 'filters-head' }, h('h2', { text: 'Filters' }), h('button', { class: 'close', type: 'button', text: 'Done', onclick: () => closePanel() })),
    cfg.facets.map(facetGroup),
    h('fieldset', { class: 'filter-group' }, h('legend', { text: 'Price (R)' }), h('div', { class: 'range-row' }, minIn, h('span', { 'aria-hidden': 'true', text: 'to' }), maxIn)),
    h('fieldset', { class: 'filter-group' }, h('legend', { text: 'Availability' }), h('label', { class: 'check', for: 'f-avail-' + cfg.id }, availIn, 'Show available items only')),
    h('button', { class: 'btn-outline', type: 'button', text: 'Clear all filters', onclick: reset }));

  function closePanel() { panel.classList.remove('open'); document.body.classList.remove('no-scroll'); }
  const filterBtn = h('button', { class: 'btn-outline filter-btn', type: 'button', 'aria-controls': 'filters-' + cfg.id, onclick: () => { panel.classList.add('open'); document.body.classList.add('no-scroll'); } }, 'Filters', filterBadge);

  const sortSel = h('select', { id: 'sort-' + cfg.id, onchange: (e) => { st.sort = e.target.value; update(); } },
    [['featured', 'Featured'], ['new', 'New arrivals first'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['name', 'Name: A to Z']].map(([v, t]) => h('option', { value: v, text: t })));

  /* quick chips (shortcuts / tabs) */
  function setQuick(id) { st.quick = st.quick === id ? null : id; update(); syncQuick(); }
  const quickBtns = [];
  function syncQuick() { quickBtns.forEach(([id, b]) => b.setAttribute('aria-pressed', String(st.quick === id))); }
  const quickBox = cfg.quick ? (cfg.quickInto || h('div', { class: 'quickbar' })) : null;
  if (cfg.quick) {
    if (cfg.showAll) { const all = h('button', { class: 'shortcut', type: 'button', 'aria-pressed': 'true', text: 'All', onclick: () => { st.quick = null; update(); syncQuick(); } }); quickBox.append(all); quickBtns.push([null, all]); }
    cfg.quick.forEach((q) => { const b = h('button', { class: 'shortcut', type: 'button', 'aria-pressed': 'false', text: q.label, onclick: () => setQuick(q.id) }); quickBox.append(b); quickBtns.push([q.id, b]); });
  }

  const el = h('div', { class: 'catalog', id: cfg.id },
    cfg.quick && !cfg.quickInto && quickBox,
    h('div', { class: 'catalog-toolbar' }, count, filterBtn, h('label', { class: 'sort', for: 'sort-' + cfg.id }, h('span', { text: 'Sort by' }), sortSel)),
    h('div', { class: 'catalog-layout' }, panel, h('div', { class: 'results' }, grid, empty)));
  update(); syncQuick();

  return {
    el,
    setQuick: (id) => { st.quick = id; update(); syncQuick(); },
    setFacet: (fid, values) => { st.sel[fid] = new Set(values); update(); },
    reset
  };
}

/* shared facet builders */
const uniq = (arr) => [...new Set(arr)];
function sneakerFacets(items) {
  const colours = [];
  items.forEach((p) => p.colors.forEach((c) => { if (!colours.find((x) => x.value === c.name)) colours.push({ value: c.name, label: c.name, hex: c.hex }); }));
  return [
    { id: 'brand', label: 'Brand', kind: 'check', options: uniq(items.map((p) => p.brand)).sort().map((b) => ({ value: b, label: b })), test: (p, s) => s.has(p.brand) },
    { id: 'size', label: 'Size (UK)', kind: 'chips', options: uniq(items.flatMap((p) => p.sizes)).sort((a, b) => a - b).map((z) => ({ value: z, label: String(z) })), test: (p, s) => p.sizes.some((z) => s.has(z) && !p.soldOut.includes(z)) },
    { id: 'colour', label: 'Colour', kind: 'swatch', options: colours, test: (p, s) => p.colors.some((c) => s.has(c.name)) },
    { id: 'style', label: 'Style', kind: 'check', options: uniq(items.map((p) => p.style)).sort().map((x) => ({ value: x, label: x })), test: (p, s) => s.has(p.style) }
  ];
}

/* =====================================================================
   Page pieces
   ===================================================================== */
function heroBand({ cls, eyebrow, title, text, actions, media }) {
  return h('section', { class: 'hero-band ' + (cls || ''), 'aria-label': title },
    h('div', { class: 'wrap hero-grid' },
      h('div', { class: 'hero-copy' }, eyebrow && h('p', { class: 'eyebrow', text: eyebrow }), h('h1', { class: 'display hero-title', text: title }), text && h('p', { class: 'hero-text', text }), h('div', { class: 'hero-actions' }, actions)),
      h('div', { class: 'hero-media' }, media)));
}
const btn = (text, href, cls = 'btn-primary') => h('a', { class: cls, href, text });
const scrollBtn = (text, id, cls = 'btn-primary') => h('button', { class: cls, type: 'button', text, onclick: () => { const t = $(id); if (t) t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); } });
const glassCard = (p) => h('a', { class: 'glass-card glass', href: link('product', p.id) }, h('span', { class: 'glass-eyebrow', text: p.brand }), h('strong', { text: ptitle(p) }), h('span', { text: isDevice(p) ? 'From ' + money(priceOf(p)) : money(priceOf(p)) }));
/* a colourway that stands out on a light or dark background (used for hero and category art) */
const boldColour = (s) => s.colors.find((c) => !['#f4f4f2', '#1c1c1e', '#d8c7a3', '#c8a15a'].includes(c.hex))
  || s.colors.find((c) => !['#cfcfcf', '#f2f2f2', '#e0e0e0', '#ffffff'].includes(c.accent)) || s.colors[0];
const firstOf = (list, tag) => list.find((p) => p.tags.includes(tag)) || list[0];

function categoryCard({ title, text, href, art, key }) {
  return h('a', { class: 'cat-card glass', href },
    h('div', { class: 'cat-media' }, siteImage(SITE_IMAGES[key], title, art)),
    h('div', { class: 'cat-body' }, h('h3', { text: title }), h('p', { text }), h('span', { class: 'text-link' }, 'Shop', h('span', { html: ICONS.arrow }))));
}
function trustSection() {
  const items = [
    ['Delivery across South Africa', 'Fees and timing confirmed with you before you pay.'],
    ['Flexible payment', 'Card or instant EFT (PayFast), bank transfer, or order on WhatsApp.'],
    ['Clear condition labels', 'Phones and tablets are labelled brand new or pre-owned with the condition shown.'],
    ['Talk to a person', 'Questions about sizes, stock or delivery? We answer on WhatsApp.']
  ];
  return section('trust-h', 'Shop with confidence', { class: 'trust-section' }, h('div', { class: 'trust-grid' }, items.map(([t, x]) => h('div', { class: 'trust-item' }, h('h3', { text: t }), h('p', { text: x })))));
}

/* =====================================================================
   Pages
   ===================================================================== */
/* The floating-sneaker hero from the first version of the site, with your 3D logo behind the shoe */
function floatingHero({ eyebrow, title, text, actions }) {
  const backdrop = HERO_BACKDROP === 'logo' ? logo3d() : h('div', { class: 'bigword', 'aria-hidden': 'true', text: HERO_BACKDROP });
  const shoe = SITE_IMAGES.heroHome ? siteImage(SITE_IMAGES.heroHome, 'Featured sneaker', heroShoe()) : heroShoe();
  const stage = h('div', { class: 'stage' }, backdrop, h('div', { class: 'float-wrap' }, shoe));
  enableTilt(stage);
  return h('section', { class: 'hero-band hero-floating hero-dark', 'aria-label': title },
    h('div', { class: 'wrap hero-grid' },
      h('div', { class: 'hero-copy' }, eyebrow && h('p', { class: 'eyebrow', text: eyebrow }), h('h1', { class: 'hero-title-anton', text: title }), h('p', { class: 'hero-text', text }), h('div', { class: 'hero-actions' }, actions)),
      stage));
}
const waAnchor = (text, cls, msg) => h('a', { class: cls, href: waLink(msg || 'Hi ' + STORE_NAME + ', I would like to order.'), target: '_blank', rel: 'noopener', text });

function homePage(main) {
  const sneakers = SNEAKERS.filter((s) => !s.audience.includes('kids'));
  const kidShoe = SNEAKERS.find((s) => s.audience.includes('kids'));
  main.append(floatingHero({
    title: 'Find your greatness',
    text: 'Sneakers, Apple, Samsung and accessories, delivered across South Africa. Pay by card or EFT, or order on WhatsApp.',
    actions: [btn('Shop now', '#/sneakers'), waAnchor('Order on WhatsApp', 'btn-outline')]
  }));

  main.append(section('cats-h', 'Shop by category', { eyebrow: 'Browse' }, h('div', { class: 'cat-grid' }, [
    categoryCard({ title: 'Sneakers', text: 'Nike, Adidas, Puma, New Balance and more.', href: '#/sneakers', key: 'catSneakers', art: shoeArt(sneakers[1], boldColour(sneakers[1])) }),
    categoryCard({ title: 'Kids', text: 'Sneakers in kids sizes.', href: '#/kids', key: 'catKids', art: shoeArt(kidShoe, boldColour(kidShoe)) }),
    categoryCard({ title: 'Apple', text: 'iPhone and iPad, new and pre-owned.', href: '#/apple', key: 'catApple', art: deviceArt(byId(109), byId(109).variants[0], byId(109).variants[0].colors[2]) }),
    categoryCard({ title: 'Samsung', text: 'Galaxy phones, tablets and wearables.', href: '#/samsung', key: 'catSamsung', art: deviceArt(byId(301), byId(301).variants[2], byId(301).variants[2].colors[1]) }),
    categoryCard({ title: 'Accessories', text: 'Chargers, cables and protection.', href: '#/accessories', key: 'catAccessories', art: deviceArt(byId(315), byId(315).variants[1], byId(315).variants[1].colors[1]) })
  ])));

  main.append(
    section('feat-h', 'Featured sneakers', { link: { href: '#/sneakers', text: 'All sneakers' } }, productGrid(withTag('featured', isSneaker))),
    section('trend-h', 'Trending products', null, productGrid(withTag('trending'))),
    section('new-h', 'New arrivals', null, productGrid(withTag('new'))),
    section('best-h', 'Best sellers', null, productGrid(withTag('bestseller'))));

  main.append(h('section', { class: 'wrap section', 'aria-labelledby': 'elec-h' },
    h('div', { class: 'banner glass-dark' },
      h('div', null, h('p', { class: 'eyebrow', text: 'Electronics & gadgets' }), h('h2', { id: 'elec-h', class: 'display', text: 'Phones, tablets and everyday tech' }),
        h('p', { text: 'Choose new or pre-owned iPhones, iPads and Galaxy devices, with every colour and storage option listed.' }),
        h('div', { class: 'hero-actions' }, btn('Shop Apple', '#/apple'), btn('Shop Samsung', '#/samsung', 'btn-outline'))),
      h('div', { class: 'banner-art' }, deviceArt(byId(108), byId(108).variants[2], byId(108).variants[2].colors[0]), deviceArt(byId(301), byId(301).variants[2], byId(301).variants[2].colors[0])))));

  const pick = (brand) => [...withTag('featured', (x) => x.brand === brand, 2), ...withTag('new', (x) => x.brand === brand, 3), ...PRODUCTS.filter((x) => x.brand === brand && x.type === 'smartphone')].filter((x, i, arr) => arr.indexOf(x) === i).slice(0, 4);
  main.append(section('app-h', 'The Apple collection', { eyebrow: 'iPhone & iPad', link: { href: '#/apple', text: 'Discover Apple' } }, productGrid(pick('Apple'))));
  main.append(section('sam-h', 'The Samsung collection', { eyebrow: 'Galaxy', link: { href: '#/samsung', text: 'Discover the Galaxy' } }, productGrid(pick('Samsung'))));
  main.append(section('kids-h', 'Kids', { eyebrow: 'Sizes for little feet', link: { href: '#/kids', text: 'Shop kids' } }, productGrid(SNEAKERS.filter((s) => s.audience.includes('kids')).slice(0, 4))));

  main.append(section('offers-h', 'Offers', null, h('div', { class: 'offers' }, OFFERS.length
    ? OFFERS.map((o) => h('a', { class: 'offer-card glass', href: o.href || '#/' }, h('h3', { text: o.title }), h('p', { text: o.text }), h('span', { class: 'text-link', text: o.cta || 'Shop now' })))
    : h('div', { class: 'offer-card glass' }, h('h3', { text: 'Be first to hear about new stock and offers' }), h('p', { text: 'Message us on WhatsApp and we will tell you when something you want arrives.' }), waAnchor('Chat on WhatsApp', 'btn-primary', 'Hi ' + STORE_NAME + ', please tell me about new stock and offers.')))));
  main.append(trustSection());
  return '';
}

function sneakersPage(main) {
  const items = SNEAKERS;
  main.append(floatingHero({
    eyebrow: 'Sneakers', title: 'Step Into Your Next Era',
    text: 'Lifestyle, running, basketball and skate, from Nike, Adidas, New Balance, Puma, Converse, Vans, ASICS and more.',
    actions: [scrollBtn('Shop Sneakers', 'sneaker-catalog')]
  }));
  const shortcuts = h('div', { class: 'shortcuts', role: 'group', 'aria-label': 'Sneaker shortcuts' });
  const cat = buildCatalog({
    id: 'sneaker-catalog', items, facets: sneakerFacets(items), quickInto: shortcuts,
    quick: [
      { id: 'men', label: "Men's Sneakers", test: (p) => p.audience.includes('men') }, { id: 'women', label: "Women's Sneakers", test: (p) => p.audience.includes('women') },
      { id: 'kids', label: "Kids' Sneakers", test: (p) => p.audience.includes('kids') }, { id: 'life', label: 'Lifestyle', test: (p) => p.style === 'Lifestyle' },
      { id: 'run', label: 'Running', test: (p) => p.style === 'Running' }, { id: 'ball', label: 'Basketball', test: (p) => p.style === 'Basketball' },
      { id: 'trend', label: 'Trending', test: (p) => p.tags.includes('trending') }]
  });
  main.append(h('section', { class: 'wrap section', 'aria-labelledby': 'sc-h' }, h('h2', { id: 'sc-h', class: 'display', text: 'Shop by category' }), shortcuts),
    h('section', { class: 'wrap section', 'aria-labelledby': 'all-h' }, h('h2', { id: 'all-h', class: 'display', text: 'All sneakers' }), cat.el));
  [['best-s', 'Best Sellers', 'bestseller'], ['new-s', 'New Arrivals', 'new'], ['trend-s', 'Trending Now', 'trending'], ['ess-s', 'Everyday Essentials', 'essential']]
    .forEach(([id, t, tag]) => { const l = withTag(tag, isSneaker, 4); if (l.length) main.append(section(id, t, null, productGrid(l))); });
  return 'Sneakers';
}

function kidsPage(main) {
  const items = SNEAKERS.filter((s) => s.audience.includes('kids'));
  const f = items[0];
  main.append(heroBand({
    cls: 'hero-kids', eyebrow: 'Kids', title: 'Little feet, big steps', text: 'Kids sneakers in UK child and junior sizes.',
    actions: [scrollBtn('Shop Kids', 'kids-catalog')],
    media: siteImage(SITE_IMAGES.heroKids, 'Kids sneakers', h('div', { class: 'hero-art' }, h('div', { class: 'bigword', 'aria-hidden': 'true', text: 'KIDS' }), shoeArt(f, boldColour(f))))
  }));
  main.append(h('section', { class: 'wrap section', 'aria-labelledby': 'kc-h' }, h('h2', { id: 'kc-h', class: 'display', text: 'Kids sneakers' }), buildCatalog({ id: 'kids-catalog', items, facets: sneakerFacets(items) }).el));
  return 'Kids';
}

/* ---------------------------------------------------------------------
   Brand pages (Apple and Samsung share the same layout)
   --------------------------------------------------------------------- */
function deviceFacets(items) {
  const colours = [];
  items.filter(isDevice).forEach((p) => p.variants.forEach((v) => v.colors.forEach((c) => { if (!colours.find((x) => x.value === c.name)) colours.push({ value: c.name, label: c.name, hex: c.hex }); })));
  return [
    { id: 'family', label: 'Device family', kind: 'check', options: uniq(items.filter((p) => p.family).map((p) => p.family)).map((f) => ({ value: f, label: famLabel(f) })), test: (p, s) => s.has(p.family) },
    { id: 'storage', label: 'Storage capacity', kind: 'chips', options: uniq(items.filter(isDevice).flatMap((p) => p.variants.flatMap((v) => v.options.map((o) => o.gb)))).filter(Boolean).sort((a, b) => a - b).map((g) => ({ value: g, label: storageLabel(g) })), test: (p, s) => isDevice(p) && p.variants.some((v) => v.options.some((o) => s.has(o.gb))) },
    { id: 'colour', label: 'Colour', kind: 'swatch', options: colours, test: (p, s) => isDevice(p) && p.variants.some((v) => v.colors.some((c) => s.has(c.name))) }
  ];
}

function brandPage(main, cfg) {
  if (cfg.key === 'apple') document.body.classList.add('apple');   // Liquid Glass look for the whole Apple section
  const items = PRODUCTS.filter(cfg.match);
  const [hp, hv, hc] = cfg.hero.pick();
  main.append(heroBand({
    cls: 'hero-dark ' + cfg.hero.cls, eyebrow: cfg.hero.eyebrow, title: cfg.hero.title, text: cfg.hero.text,
    actions: [scrollBtn(cfg.hero.cta, cfg.id), scrollBtn('Software & features', cfg.key + '-software', 'btn-outline')],
    media: siteImage(SITE_IMAGES[cfg.hero.imageKey], cfg.hero.alt, h('div', { class: 'hero-art' }, h('div', { class: 'bigword', 'aria-hidden': 'true', text: cfg.hero.word }), deviceArt(hp, hv, hc)))
  }));
  main.append(h('p', { class: 'wrap disclaimer top-disclaimer', text: cfg.disclaimer }));

  const cat = buildCatalog({ id: cfg.id, items, showAll: true, facets: deviceFacets(items), quick: cfg.quick });
  const own = (p) => p.brand === cfg.brand;
  main.append(
    section(cfg.key + '-coll-h', 'Featured collections', { eyebrow: cfg.brand }, h('div', { class: 'collection-grid' }, cfg.collections.map((f) =>
      h('button', { class: 'collection-tile', type: 'button', onclick: () => { cat.reset(); cat.setFacet('family', [f]); $(cfg.id).scrollIntoView({ behavior: 'smooth' }); } }, h('strong', { text: famLabel(f) }), h('span', { text: 'Shop' }))))),
    section(cfg.key + '-f-h', 'Featured devices', null, productGrid(withTag('featured', own))),
    section(cfg.key + '-n-h', 'New arrivals', null, productGrid(withTag('new', cfg.match))),
    section(cfg.key + '-b-h', 'Best sellers', null, productGrid(withTag('bestseller', cfg.match))),
    h('section', { class: 'wrap section', 'aria-labelledby': cfg.key + '-all-h' }, h('h2', { id: cfg.key + '-all-h', class: 'display', text: 'All ' + cfg.brand }), cat.el));

  main.append(h('section', { class: 'wrap section spotlight', id: cfg.key + '-software', 'aria-labelledby': cfg.key + '-sw-h' },
    h('p', { class: 'eyebrow', text: 'Software & features' }), h('h2', { id: cfg.key + '-sw-h', class: 'display', text: cfg.spot.title }),
    h('div', { class: 'spot-grid' }, cfg.spot.cards.map(([t, x]) => h('article', { class: 'spot-card glass' }, h('h3', { text: t }), h('p', { text: x })))),
    h('p', { class: 'disclaimer', text: cfg.spot.disclaimer })));
  return cfg.title;
}

const SAMSUNG_CFG = {
  key: 'samsung', id: 'samsung-catalog', brand: 'Samsung', title: 'Samsung Galaxy',
  match: (p) => p.brand === 'Samsung' || (p.fits && p.fits.includes('Samsung')),
  hero: { eyebrow: 'Samsung Galaxy', title: 'Discover the Galaxy', text: 'Smartphones, tablets, wearables and accessories, with every colour and storage option listed.', word: 'GALAXY', cls: 'hero-samsung', cta: 'Shop Galaxy', imageKey: 'heroSamsung', alt: 'Samsung Galaxy phone',
    pick: () => { const d = byId(301); return [d, d.variants[2], d.variants[2].colors[1]]; } },
  disclaimer: 'INSECONDZ is an independent retailer and is not an official Samsung store. Samsung and Galaxy are trademarks of their owners.',
  collections: ['S', 'Z', 'A', 'Tab', 'Watch', 'Buds'],
  quick: [{ id: 'phones', label: 'Smartphones', test: (p) => p.type === 'smartphone' }, { id: 'tablets', label: 'Tablets', test: (p) => p.type === 'tablet' },
    { id: 'wear', label: 'Wearables', test: (p) => p.type === 'wearable' }, { id: 'acc', label: 'Accessories', test: (p) => p.type === 'accessory' }],
  spot: {
    title: 'One UI 9 and Galaxy AI',
    cards: [
      ['One UI 9', 'One UI is the software on Galaxy devices. One UI 9 debuted on the Galaxy Z Fold8 Ultra, Z Fold8 and Z Flip8, and Samsung has begun rolling it out to the Galaxy S26 series, with more devices to follow.'],
      ['Galaxy AI', 'One UI 9 adds Galaxy AI tools such as customisable Now Brief cards, My FanCam and a smarter Now Nudge. Several are reserved for flagship models.'],
      ['Device care', 'Warranty and Care controls let owners check coverage across connected Galaxy devices, run diagnostics, view estimated repair costs and manage Samsung Care+.'],
      ['Privacy & security', 'Privacy Alerts use on-device AI to flag unnecessary background permission requests, and Scam Detection is expanding to more countries and languages.']],
    disclaimer: 'Software features and availability depend on the device, region, carrier and software version. Not every Galaxy device supports One UI 9 or every Galaxy AI feature. Check Samsung for the compatibility of your exact model.'
  }
};

const APPLE_CFG = {
  key: 'apple', id: 'apple-catalog', brand: 'Apple', title: 'Apple',
  match: (p) => p.brand === 'Apple' || (p.fits && p.fits.includes('Apple')),
  hero: { eyebrow: 'Apple', title: 'Discover iPhone & iPad', text: 'New and pre-owned iPhone and iPad, with every colour and storage option listed.', word: 'APPLE', cls: 'hero-apple', cta: 'Shop Apple', imageKey: 'heroApple', alt: 'iPhone',
    pick: () => { const d = byId(109); return [d, d.variants[2], d.variants[2].colors[1]]; } },
  disclaimer: 'INSECONDZ is an independent retailer and is not an official Apple store. Apple, iPhone and iPad are trademarks of Apple Inc.',
  collections: ['iPhone', 'iPad Pro', 'iPad Air', 'iPad mini', 'iPad'],
  quick: [{ id: 'phones', label: 'iPhones', test: (p) => p.type === 'smartphone' }, { id: 'pads', label: 'iPads', test: (p) => p.type === 'tablet' },
    { id: 'acc', label: 'Accessories', test: (p) => p.type === 'accessory' }, { id: 'pre', label: 'Pre-owned available', test: (p) => isDevice(p) && !p.newOnly }],
  spot: {
    title: 'iOS 27 and Apple Intelligence',
    cards: [
      ['iOS 27', 'iOS 27 arrived on 14 September 2026 and runs on every iPhone that supported iOS 26, back to the iPhone 11.'],
      ['Apple Intelligence and Siri AI', 'Apple Intelligence needs an iPhone 15 Pro or Pro Max, an iPhone 16 series or newer, or an iPad with an M1 chip or newer (or iPad mini with A17 Pro). The most advanced Siri AI features need the newest hardware.'],
      ['Liquid Glass', 'Apple has refined its Liquid Glass design in iOS 27 for better contrast and readability, with a slider to adjust how transparent the interface looks.'],
      ['Family & privacy', 'iOS 27 expands parental controls with redesigned Screen Time tools, app category limits and contact approvals, and the Passwords app can help update eligible compromised passwords.']],
    disclaimer: 'Features and availability depend on the device, region and software version. Older iPhones can run iOS 27 without every Apple Intelligence feature, and Apple Intelligence is not available everywhere, for example the EU and China at launch. Check Apple for your exact model.'
  }
};

const samsungPage = (main) => brandPage(main, SAMSUNG_CFG);
const applePage = (main) => brandPage(main, APPLE_CFG);

function accessoriesPage(main) {
  main.append(h('section', { class: 'wrap page-head' }, h('p', { class: 'eyebrow', text: 'Accessories' }), h('h1', { class: 'display', text: 'Accessories' }),
    h('p', { class: 'hero-text', text: 'Chargers, cables and protection for your Apple and Samsung devices.' })));
  const cat = buildCatalog({ id: 'acc-catalog', items: ACCESSORIES, facets: [], showAll: true,
    quick: [{ id: 'apple', label: 'For Apple', test: (p) => p.fits.includes('Apple') }, { id: 'samsung', label: 'For Samsung', test: (p) => p.fits.includes('Samsung') }] });
  main.append(h('section', { class: 'wrap section-lite' }, cat.el));
  return 'Accessories';
}

function productPage(main, r) {
  const p = byId(r.args[0]);
  if (!p) return notFoundPage(main);
  if (p.brand === 'Apple') document.body.classList.add('apple');
  const trail = isSneaker(p) ? [[p.audience.includes('kids') ? 'Kids' : 'Sneakers', p.audience.includes('kids') ? '#/kids' : '#/sneakers']] : p.brand === 'Samsung' ? [['Samsung', '#/samsung']] : p.brand === 'Apple' ? [['Apple', '#/apple']] : [['Accessories', '#/accessories']];
  main.append(h('nav', { class: 'wrap crumbs', 'aria-label': 'Breadcrumb' }, h('a', { class: 'crumb', href: '#/', text: 'Home' }), ' / ', trail.map(([t, hr]) => [h('a', { class: 'crumb', href: hr, text: t }), ' / ']), h('strong', { text: ptitle(p) })));
  main.append(h('div', { class: 'wrap section-lite' }, productDetail(p, {})));
  const related = PRODUCTS.filter((x) => x !== p && ((isSneaker(p) && isSneaker(x) && x.brand === p.brand) || (!isSneaker(p) && x.brand === p.brand && x.type === p.type))).slice(0, 4);
  if (related.length) main.append(section('rel-h', 'You may also like', null, productGrid(related)));
  return ptitle(p);
}

function searchPage(main, r) {
  const input = h('input', { type: 'search', id: 'search-input', class: 'search-input', placeholder: 'Search brands, sneakers, phones, iPads...', value: r.params.get('q') || '', 'aria-label': 'Search products', autocomplete: 'off' });
  const out = h('div', { 'aria-live': 'polite' });
  const run = () => {
    const q = input.value.trim().toLowerCase();
    if (!q) { out.replaceChildren(h('p', { class: 'empty', text: 'Type to search sneakers, brands, colours, phones, tablets and accessories.' })); return; }
    const list = PRODUCTS.filter((p) => q.split(/\s+/).every((w) => searchText(p).includes(w)));
    out.replaceChildren(h('p', { class: 'count', text: list.length + (list.length === 1 ? ' result' : ' results') + ' for "' + input.value.trim() + '"' }), list.length ? productGrid(list) : h('p', { class: 'empty', text: 'No products found. Try a brand, a model or a colour.' }));
    syncWish();
  };
  input.addEventListener('input', run);
  main.append(h('section', { class: 'wrap page-head' }, h('h1', { class: 'display', text: 'Search' }), input), h('section', { class: 'wrap section-lite' }, out));
  run();
  setTimeout(() => input.focus({ preventScroll: true }), 0);
  return 'Search';
}

function infoPage(main, r) {
  const slug = r.args[0];
  const names = { shipping: 'Shipping', returns: 'Returns', privacy: 'Privacy', terms: 'Terms' };
  if (!names[slug]) return notFoundPage(main);
  main.append(h('section', { class: 'wrap page-head' }, h('h1', { class: 'display', text: names[slug] + ' policy' }),
    POLICIES[slug] ? h('div', { class: 'prose' }, POLICIES[slug].split('\n').map((l) => h('p', { text: l })))
      : h('p', { class: 'hero-text' }, 'Our ' + names[slug].toLowerCase() + ' policy is being finalised. Message us on WhatsApp and we will gladly help.')));
  return names[slug];
}

function notFoundPage(main) {
  main.append(h('section', { class: 'wrap page-head' }, h('h1', { class: 'display', text: 'Page not found' }), h('p', { class: 'hero-text', text: 'That page does not exist.' }), btn('Back to home', '#/')));
  return 'Not found';
}

/* =====================================================================
   Account / wishlist dialog
   ===================================================================== */
function renderAccount() {
  const items = wishlist.map(byId).filter(Boolean);
  $('accountBody').replaceChildren(
    h('h2', { class: 'display', text: 'Account & wishlist' }),
    h('p', { class: 'meta', text: 'Customer accounts are not available yet. Your wishlist is saved on this device, and you can track or change an order on WhatsApp.' }),
    h('h3', { text: 'Wishlist (' + items.length + ')' }),
    items.length
      ? h('ul', { class: 'wish-list' }, items.map((p) => h('li', null, h('a', { href: link('product', p.id), text: ptitle(p), onclick: () => $('account').close() }), h('span', { text: isDevice(p) ? 'From ' + money(priceOf(p)) : money(priceOf(p)) }),
        h('button', { class: 'remove', type: 'button', text: 'Remove', onclick: () => toggleWish(p.id) }))))
      : h('p', { text: 'Nothing saved yet. Tap the heart on any product.' }),
    h('a', { class: 'btn-primary', 'data-wa': '', href: waLink('Hi ' + STORE_NAME + ', I need help with my order.'), target: '_blank', rel: 'noopener', text: 'Chat on WhatsApp' }));
}

const ROUTES = { '': homePage, sneakers: sneakersPage, kids: kidsPage, apple: applePage, samsung: samsungPage, accessories: accessoriesPage, product: productPage, search: searchPage, info: infoPage };