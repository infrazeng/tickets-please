{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const load = f => fetch('data/' + f).then(r => { if (!r.ok) throw Error(f); return f.endsWith('.csv') ? r.text().then(csv) : r.json(); });

// Reads a CSV file into one object per row, using the header row for the names.
function csv(text) {
  const rows = [[]];
  let cell = '', quoted = false;
  const end = () => { rows.at(-1).push(cell.trim()); cell = ''; };
  text = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch !== '"') cell += ch;
      else if (text[i + 1] === '"') { cell += '"'; i++; }
      else quoted = false;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') end();
    else if (ch === '\n') { end(); rows.push([]); }
    else cell += ch;
  }
  end();
  const [head, ...body] = rows;
  return body.filter(r => r[0]).map(r => Object.fromEntries(head.map((h, i) => [h, r[i] || ''])));
}

// The words used in the "category" column, and the short code each one gets here and in styles.css.
const CATEGORY = { 'visa-free': 'f', exceptions: 'x', 'e-visa': 'e', 'visa-required': 'r', banned: 'b', unclear: 'n' };
const category = r => {
  const cat = CATEGORY[r.category.toLowerCase()];
  if (!cat) console.warn(`${r.code}: unknown category "${r.category}"`);
  return cat || 'n';
};

// Each section of the page. Banned countries ("b") sit inside "Visa required".
const SECTIONS = [
  ['f', 'Visa-free', 'Bring your passport and go. Open a ticket for the maximum stay and any small extras.'],
  ['x', 'Visa-free with exceptions', 'No regular visa, but only if you register online first or meet a condition.'],
  ['e', 'E-visa or visa on arrival', 'Apply online before you go, or get your visa when you land.'],
  ['r', 'Visa required', 'Plan ahead and apply before you travel. Black tickets mean you can’t normally enter.'],
];
const STATUS = { f: 'Visa-free', x: 'Visa-free with exceptions', e: 'E-visa or visa on arrival', r: 'Visa required', n: 'Rules unclear: check first' };
const section = cat => (cat === 'b' ? 'r' : cat);
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const ALSO = { GB: 'uk england scotland wales great britain', AE: 'uae dubai abu dhabi', KP: 'dprk', KR: 'korea', CZ: 'czech republic', TR: 'turkiye', MM: 'burma', CV: 'cabo verde', CI: 'ivory coast', SZ: 'swaziland', TL: 'east timor', NL: 'holland', CD: 'drc', VA: 'holy see', MO: 'macao' };

const webLink = s => { try { const u = new URL(s); return /^https?:$/.test(u.protocol) ? u : null; } catch { return null; } };
const flag = f => !f ? '<span class="flag"></span>' : `<span class="flag"><svg class="${f.k || ''}" viewBox="${f.v}" preserveAspectRatio="xMidYMid ${f.k ? 'meet' : 'slice'}" aria-hidden="true">${f.s}</svg></span>`;

function ticket(c, flags, passport) {
  const lead = c.cat === 'b' ? '' : c.stay === 'No limit' ? 'Stay as long as you like.' : c.stay ? `Stay: ${c.stay}${/up to/i.test(c.stay) ? '' : ' max'}.` : '';
  const url = webLink(c.link);
  return `<details id="t-${c.code}" class="${c.cat === 'b' ? 'no' : ''}" data-q="${esc(plain(c.name) + ' ' + (ALSO[c.code] || ''))}">
<summary>${flag(flags[c.code])}<span>${esc(c.name)}${c.cat === 'b' ? `<small>${esc(c.stay)}</small>` : ''}</span></summary>
<div class="note">${c.unconfirmed ? '<p class="warn">Could be out of date.</p>' : ''}<p>${esc([lead, c.note].filter(Boolean).join(' '))}</p>${c.do_not_travel ? `<p class="warn">${esc(passport.do_not_travel)}</p>` : ''}${c.israeli_stamps ? `<p><b>${c.israeli_stamps === 'refused' ? 'No Israeli stamps' : 'Israeli stamps'}:</b> ${esc(c.israeli_stamps_note)}</p>` : ''}${url ? `<p><a href="${esc(url.href)}" target="_blank" rel="noopener">${esc(url.hostname.replace(/^www\./, ''))}</a></p>` : ''}</div></details>`;
}

function drawMap(map, byId) {
  const svg = $('map'), tip = $('tip');
  svg.setAttribute('viewBox', `0 0 ${map.width} ${map.height}`);
  svg.innerHTML = map.shapes.map(s => s.d ? `<path data-id="${s.id}" class="c${s.cat}" d="${s.d}"/>` : '').join('')
    + map.shapes.map(s => s.c ? `<circle data-id="${s.id}" class="c${s.cat}" cx="${s.c[0]}" cy="${s.c[1]}" r="5"/>` : '').join('');
  const shapes = Object.fromEntries(map.shapes.map(s => [s.id, s]));
  let on = [];
  const clear = () => { on.forEach(e => e.classList.remove('on')); on = []; tip.hidden = true; };
  const show = e => {
    const id = e.target.dataset?.id;
    if (!id) return clear();
    const s = shapes[id], c = byId[id];
    if (on[0]?.dataset.id !== id) {
      clear();
      on = [...svg.querySelectorAll(`[data-id="${id}"]`)];
      on.forEach(el => el.classList.add('on'));
      tip.innerHTML = `<b>${esc(s.name)}</b>${s.cat === 'u' ? '' : `<span class="b${s.cat}">${esc((s.cat === 'b' && c?.stay) || STATUS[s.cat] || STATUS.r)}</span>`}${c?.israeli_stamps === 'refused' ? '<i>No Israeli stamps</i>' : ''}`;
    }
    tip.hidden = false;
    const w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, e.clientX - w / 2)) + 'px';
    tip.style.top = (e.clientY - h - 18 < 8 ? e.clientY + 22 : e.clientY - h - 18) + 'px';
  };
  svg.addEventListener('pointermove', show);
  svg.addEventListener('pointerdown', show);
  svg.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') clear(); });
  addEventListener('scroll', clear, { passive: true });
  // A mouse click opens the country's ticket. On touch, the tap only shows the popup.
  svg.addEventListener('click', e => {
    const t = e.pointerType !== 'touch' && $('t-' + e.target.dataset?.id);
    if (!t) return;
    $('q').value = ''; filter();
    t.open = true;
    t.scrollIntoView({ block: 'center' });
    t.querySelector('summary').focus({ preventScroll: true });
  });
  const wrap = $('mapwrap');
  wrap.scrollLeft = (wrap.scrollWidth - wrap.clientWidth) * 0.5;
}

function filter() {
  const q = plain($('q').value.trim());
  let hits = 0;
  document.querySelectorAll('section').forEach(s => {
    let n = 0;
    s.querySelectorAll('details').forEach(d => { const ok = d.dataset.q.includes(q); d.hidden = !ok; n += ok; });
    s.hidden = !n; hits += n;
  });
  $('none').textContent = hits ? '' : 'No match. Check the spelling.';
}

Promise.all(['passport.json', 'rules.csv', 'territories.csv', 'flags.json', 'map.json'].map(load)).then(([passport, rules, territories, flags, map]) => {
  const home = new Set(passport.home);
  const countries = rules.filter(r => !home.has(r.code)).map(r => ({ ...r, cat: category(r) }));
  const byId = Object.fromEntries(countries.map(c => [c.code, c]));
  const other = Object.fromEntries(territories.map(t => [t.code, t]));
  // Give each shape its colour. Your own country and its territories only show their name.
  for (const s of map.shapes) {
    s.name = byId[s.id]?.name || other[s.id]?.name || s.name;
    s.cat = home.has(s.id) ? 'u' : byId[s.id]?.cat || (other[s.id] ? category(other[s.id]) : 'n');
  }
  $('intro').textContent = passport.intro;
  const list = k => countries.filter(c => section(c.cat) === k).sort((a, b) => (a.cat === 'b') - (b.cat === 'b') || a.name.replace(/^The /, '').localeCompare(b.name.replace(/^The /, '')));
  $('key').innerHTML = SECTIONS.map(([k, t]) => `<a class="b${k}" href="#go-${k}"><span class="stamp">${list(k).length}</span>${t}</a>`).join('');
  $('bands').innerHTML = SECTIONS.map(([k, t, sub]) => `<section id="go-${k}" class="b${k}" style="--c:var(--${k})"><div class="in"><h2>${t}</h2><p class="sub">${sub}</p><div class="grid">${list(k).map(c => ticket(c, flags, passport)).join('')}</div></div></section>`).join('');
  drawMap(map, byId);
  $('q').addEventListener('input', filter);
}).catch(() => { $('bands').innerHTML = '<p class="wait">The country list didn’t load. Refresh the page to try again.</p>'; });
}
