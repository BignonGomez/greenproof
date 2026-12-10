/* GreenProof — page Ressources
   Recherche commune aux guides, protocoles, glossaire et publications ; guides en panneau latéral. */
(() => {
  const R = window.GP_RESOURCES;
  const DATA = window.GP_DATASETS || [];
  const $ = (s, c = document) => c.querySelector(s);
  if (!R) return;

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (v) => String(v ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const firstLetter = (t) => norm(t).charAt(0).toUpperCase();

  /* surligne les mots cherchés sans casser les accents ni le HTML */
  const mark = (text, words) => {
    const raw = String(text ?? '');
    if (!words.length) return esc(raw);
    const n = norm(raw);
    const hits = [];
    words.forEach((w) => { let i = n.indexOf(w); while (i > -1) { hits.push([i, i + w.length]); i = n.indexOf(w, i + w.length); } });
    if (!hits.length) return esc(raw);
    hits.sort((a, b) => a[0] - b[0]);
    let out = '', pos = 0;
    hits.forEach(([a, b]) => { if (a < pos) return; out += esc(raw.slice(pos, a)) + '<mark>' + esc(raw.slice(a, b)) + '</mark>'; pos = b; });
    return out + esc(raw.slice(pos));
  };

  let words = [];
  const matches = (...fields) => !words.length || words.every((w) => norm(fields.join(' ')).includes(w));

  /* ---------- Guides ---------- */
  const renderGuides = () => {
    const list = R.guides.filter((g) => matches(g.title, g.summary, g.audience, ...g.steps.flat()));
    $('#guidesGrid').innerHTML = list.map((g) => `
      <button type="button" class="post post--btn" data-guide="${g.id}">
        <figure><img src="${esc(g.image)}" alt="" loading="lazy" /><i class="post__go arrow"></i></figure>
        <span class="post__meta">${esc(g.audience)} · ${g.minutes} min de lecture · ${g.steps.length} étapes</span>
        <h3>${mark(g.title, words)}</h3>
        <span class="post__meta">${mark(g.summary, words)}</span>
      </button>`).join('');
    return list.length;
  };

  /* ---------- Protocoles ---------- */
  const renderProtocols = () => {
    const list = R.protocols.filter((p) => matches(p.id, p.title, p.summary, p.status));
    $('#protoList').innerHTML = list.map((p) => {
      const d = p.related && DATA.find((x) => x.id === p.related);
      return `<li class="proto">
        <span class="proto__id">${esc(p.id)}</span>
        <div class="proto__body">
          <h3>${mark(p.title, words)}</h3>
          <p>${mark(p.summary, words)}</p>
          ${d ? `<a class="proto__link" href="catalogue.html#${encodeURIComponent(d.id)}">Lié à la fiche ${esc(d.id)} : ${esc(d.title)} →</a>` : ''}
        </div>
        <span class="badge badge--verification">${esc(p.status)}</span>
      </li>`;
    }).join('');
    return list.length;
  };

  /* ---------- Glossaire ---------- */
  const terms = [...R.glossary].sort((a, b) => a[0].localeCompare(b[0], 'fr'));
  const renderGlossary = () => {
    const list = terms.filter(([t, d]) => matches(t, d));
    const byLetter = {};
    list.forEach((e) => (byLetter[firstLetter(e[0])] ||= []).push(e));
    const all = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    $('#letters').innerHTML = all.map((L) => byLetter[L]
      ? `<a href="#gl-${L}">${L}</a>`
      : `<span aria-hidden="true">${L}</span>`).join('');
    $('#gloss').innerHTML = Object.keys(byLetter).sort().map((L) => `
      <div class="gloss__group" id="gl-${L}">
        <span class="gloss__letter">${L}</span>
        <dl>${byLetter[L].map(([t, d]) => `<div><dt>${mark(t, words)}</dt><dd>${mark(d, words)}</dd></div>`).join('')}</dl>
      </div>`).join('');
    return list.length;
  };

  /* ---------- Publications ---------- */
  const renderPubs = () => {
    const list = R.publications.filter((p) => matches(p.kind, p.title, p.authors, p.venue, p.year, p.why));
    $('#pubs').innerHTML = list.map((p) => `
      <li class="pub">
        <span class="tag">${esc(p.kind)}</span>
        <div class="pub__body">
          <h3>${mark(p.title, words)}</h3>
          <p class="pub__cite">${mark(p.authors, words)}${p.year ? ` (${p.year})` : ''}. <em>${mark(p.venue, words)}</em>.</p>
          <p class="pub__why">${mark(p.why, words)}</p>
        </div>
        <a class="btn btn--white btn--sm" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.linkLabel)} <i class="arrow"></i></a>
      </li>`).join('');
    return list.length;
  };

  /* ---------- Rendu + recherche ---------- */
  const setCount = (id, sec, n, total) => {
    $(id).textContent = words.length ? `${n}/${total}` : total;
    $(sec).hidden = words.length > 0 && n === 0;
  };
  const render = () => {
    const g = renderGuides(), p = renderProtocols(), l = renderGlossary(), u = renderPubs();
    setCount('#nGuides', '#guides', g, R.guides.length);
    setCount('#nProtocols', '#protocoles', p, R.protocols.length);
    setCount('#nGlossary', '#glossaire', l, R.glossary.length);
    setCount('#nPubs', '#publications', u, R.publications.length);
    const none = words.length > 0 && g + p + l + u === 0;
    $('#resEmpty').hidden = !none;
    $('#resEmptyQ').textContent = $('#resQ').value.trim();
  };

  const apply = (q, push = true) => {
    words = norm(q).split(/\s+/).filter((w) => w.length > 1);
    render();
    if (push) history.replaceState(null, '', location.pathname + (q ? '?q=' + encodeURIComponent(q) : '') + location.hash);
  };
  let t;
  $('#resQ').addEventListener('input', (e) => { clearTimeout(t); t = setTimeout(() => apply(e.target.value.trim()), 180); });
  $('#resForm').addEventListener('submit', (e) => {
    e.preventDefault();
    apply($('#resQ').value.trim());
    const first = ['#guides', '#protocoles', '#glossaire', '#publications'].map((s) => $(s)).find((s) => !s.hidden);
    first && first.scrollIntoView({ behavior: 'smooth' });
  });
  $('#resClear').addEventListener('click', () => { $('#resQ').value = ''; apply(''); $('#resQ').focus(); });

  /* ---------- Guide en panneau ---------- */
  const sheet = $('#sheet');
  const openGuide = (id, push = true) => {
    const g = R.guides.find((x) => x.id === id);
    if (!g) return;
    $('#sheetBody').innerHTML = `
      <header class="sheet__head">
        <div class="ds__badges"><span class="badge badge--valide">Guide</span><span class="ds__id">${esc(g.audience)} · ${g.minutes} min</span></div>
        <button type="button" class="sheet__close" data-close aria-label="Fermer le guide"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      </header>
      <figure class="sheet__img"><img src="${esc(g.image)}" alt="" /></figure>
      <h2 id="sheetTitle">${esc(g.title)}</h2>
      <p class="sheet__summary">${esc(g.summary)}</p>
      <ol class="steps">${g.steps.map(([h, p]) => `<li><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ol>
      <div class="sheet__actions">
        <a class="btn btn--lime" href="catalogue.html">Ouvrir le catalogue <i class="arrow"></i></a>
        <button type="button" class="btn btn--white" data-close>Fermer</button>
      </div>`;
    if (!sheet.open) sheet.showModal();
    sheet.scrollTop = 0;
    if (push) history.replaceState(null, '', location.pathname + location.search + '#guide-' + id);
  };
  $('#guidesGrid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-guide]');
    if (b) openGuide(b.dataset.guide);
  });
  sheet.addEventListener('click', (e) => {
    if (e.target === sheet || e.target.closest('[data-close]')) sheet.close();
  });
  sheet.addEventListener('close', () => history.replaceState(null, '', location.pathname + location.search));

  /* ---------- Initialisation ---------- */
  const q0 = new URLSearchParams(location.search).get('q') || '';
  $('#resQ').value = q0;
  apply(q0, false);
  const h = location.hash.match(/^#guide-(.+)$/);
  if (h) openGuide(decodeURIComponent(h[1]), false);
})();
