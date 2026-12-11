/* GreenProof — page Catalogue
   Recherche, filtres à facettes, tri, URL partageable, fiche détaillée. */
(() => {
  const DATA = window.GP_DATASETS || [];
  const STATUS = window.GP_STATUS || {};
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (v) => String(v ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const fmtDate = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const fmtPeriod = (p) => (p ? (p[0] === p[1] ? String(p[0]) : `${p[0]} – ${p[1]}`) : 'À confirmer');
  const kind = (d) => (d.demo ? 'DÉMO' : d.pilot ? 'Pilote' : 'Publié');

  /* ---------- Facettes ---------- */
  const FACETS = [
    { key: 'theme', label: 'Thème', get: (d) => [d.theme] },
    { key: 'territory', label: 'Territoire', get: (d) => [d.territory] },
    { key: 'source', label: 'Type de source', get: (d) => [d.sourceType] },
    { key: 'format', label: 'Format', get: (d) => d.formats },
    { key: 'status', label: 'Statut', get: (d) => [d.status], display: (v) => STATUS[v]?.label || v },
    { key: 'licence', label: 'Licence', get: (d) => [d.licence] },
    { key: 'kind', label: 'Type de fiche', get: (d) => [kind(d)] }
  ];

  const state = { q: '', from: null, to: null, sort: 'recent' };
  FACETS.forEach((f) => (state[f.key] = new Set()));

  /* ---------- URL <-> état ---------- */
  const readURL = () => {
    const p = new URLSearchParams(location.search);
    state.q = p.get('q') || '';
    state.from = p.get('from') ? +p.get('from') : null;
    state.to = p.get('to') ? +p.get('to') : null;
    state.sort = p.get('sort') || 'recent';
    FACETS.forEach((f) => (state[f.key] = new Set(p.getAll(f.key))));
  };
  const writeURL = () => {
    const p = new URLSearchParams();
    if (state.q) p.set('q', state.q);
    FACETS.forEach((f) => state[f.key].forEach((v) => p.append(f.key, v)));
    if (state.from) p.set('from', state.from);
    if (state.to) p.set('to', state.to);
    if (state.sort !== 'recent') p.set('sort', state.sort);
    const qs = p.toString();
    history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
  };

  /* ---------- Filtrage ---------- */
  const matchText = (d) => {
    if (!state.q) return true;
    const hay = norm([d.id, d.title, d.summary, d.theme, d.territory, d.place, d.sourceType, d.producer, d.licence, ...d.formats].join(' '));
    return norm(state.q).split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
  };
  const matchPeriod = (d) => {
    if (!state.from && !state.to) return true;
    if (!d.period) return false;
    const from = state.from ?? -Infinity, to = state.to ?? Infinity;
    return d.period[1] >= from && d.period[0] <= to;
  };
  const matchFacets = (d, except) =>
    FACETS.every((f) => f.key === except || !state[f.key].size || f.get(d).some((v) => state[f.key].has(v)));

  const filtered = () => DATA.filter((d) => matchText(d) && matchPeriod(d) && matchFacets(d));

  const sorters = {
    recent: (a, b) => b.updated.localeCompare(a.updated),
    title: (a, b) => a.title.localeCompare(b.title, 'fr'),
    period: (a, b) => (b.period?.[1] ?? 0) - (a.period?.[1] ?? 0)
  };

  /* ---------- Rendu des facettes ---------- */
  const facetGroups = $('#facetGroups');
  const renderFacets = () => {
    facetGroups.innerHTML = FACETS.map((f) => {
      const base = DATA.filter((d) => matchText(d) && matchPeriod(d) && matchFacets(d, f.key));
      const all = [...new Set(DATA.flatMap(f.get))].sort((a, b) => String(a).localeCompare(String(b), 'fr'));
      const items = all.map((v) => {
        const n = base.filter((d) => f.get(d).includes(v)).length;
        const checked = state[f.key].has(v);
        return `<label class="check${!n && !checked ? ' is-empty' : ''}">
          <input type="checkbox" name="${f.key}" value="${esc(v)}" ${checked ? 'checked' : ''} />
          <span class="check__box" aria-hidden="true"></span>
          <span class="check__label">${esc(f.display ? f.display(v) : v)}</span>
          <span class="check__n">${n}</span>
        </label>`;
      }).join('');
      const open = state[f.key].size || ['theme', 'status'].includes(f.key) ? 'open' : '';
      return `<details class="facet" ${open}><summary>${f.label}</summary><div class="facet__body">${items}</div></details>`;
    }).join('');
  };

  /* ---------- Rendu des résultats ---------- */
  const badgeStatus = (s) => `<span class="badge badge--${s}">${esc(STATUS[s]?.label || s)}</span>`;
  const badgeKind = (d) => (d.demo ? '<span class="badge badge--demo">DÉMO</span>' : d.pilot ? '<span class="badge badge--pilot">Pilote</span>' : '');

  const list = $('#dsList');
  const renderList = () => {
    const res = filtered().sort(sorters[state.sort] || sorters.recent);
    $('#resultsCount').innerHTML = `<strong>${res.length}</strong> jeu${res.length > 1 ? 'x' : ''} de données${res.length !== DATA.length ? ` sur ${DATA.length}` : ''}`;
    $('#empty').hidden = res.length > 0;
    list.innerHTML = res.map((d) => `
      <li class="ds">
        <figure class="ds__img"><img src="${esc(d.image)}" alt="" loading="lazy" /></figure>
        <div class="ds__body">
          <div class="ds__badges">${badgeStatus(d.status)}${badgeKind(d)}<span class="ds__id">${esc(d.id)}</span></div>
          <h3 class="ds__title"><button type="button" class="ds__open" data-open="${esc(d.id)}">${esc(d.title)}</button></h3>
          <p class="ds__summary">${esc(d.summary)}</p>
          <dl class="ds__meta">
            <div><dt>Thème</dt><dd>${esc(d.theme)}</dd></div>
            <div><dt>Territoire</dt><dd>${esc(d.territory)}</dd></div>
            <div><dt>Période</dt><dd>${esc(fmtPeriod(d.period))}</dd></div>
            <div><dt>Format</dt><dd>${esc(d.formats.join(', '))}</dd></div>
            <div><dt>Licence</dt><dd>${esc(d.licence)}</dd></div>
          </dl>
        </div>
        <div class="ds__side">
          <span class="ds__date">Mis à jour le <br />${esc(fmtDate(d.updated))}</span>
          <button type="button" class="btn btn--lime btn--sm" data-open="${esc(d.id)}">Voir la fiche <i class="arrow"></i></button>
        </div>
      </li>`).join('');
    renderChips();
  };

  /* ---------- Filtres actifs (puces) ---------- */
  const renderChips = () => {
    const chips = [];
    if (state.q) chips.push({ k: 'q', v: state.q, l: `« ${state.q} »` });
    FACETS.forEach((f) => state[f.key].forEach((v) => chips.push({ k: f.key, v, l: f.display ? f.display(v) : v })));
    if (state.from || state.to) chips.push({ k: 'period', v: '', l: `Période ${state.from || '…'} – ${state.to || '…'}` });
    $('#activeChips').innerHTML = chips.map((c) =>
      `<button type="button" class="chip" data-k="${esc(c.k)}" data-v="${esc(c.v)}">${esc(c.l)} <span aria-hidden="true">×</span><span class="sr-only">Retirer ce filtre</span></button>`).join('')
      + (chips.length > 1 ? '<button type="button" class="chip chip--clear" data-k="all">Tout effacer</button>' : '');
    const n = chips.filter((c) => c.k !== 'q').length;
    const pill = $('#activeCount');
    pill.hidden = !n; pill.textContent = n;
  };

  const update = () => { renderFacets(); renderList(); writeURL(); };

  /* ---------- Fiche détaillée ---------- */
  const sheet = $('#sheet');
  const row = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
  const openSheet = (id, push = true) => {
    const d = DATA.find((x) => x.id === id);
    if (!d) return;
    const restricted = d.status === 'restreint';
    $('#sheetBody').innerHTML = `
      <header class="sheet__head">
        <div class="ds__badges">${badgeStatus(d.status)}${badgeKind(d)}<span class="ds__id">${esc(d.id)}</span></div>
        <button type="button" class="sheet__close" data-close aria-label="Fermer la fiche"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      </header>
      <figure class="sheet__img"><img src="${esc(d.image)}" alt="" /></figure>
      <h2 id="sheetTitle">${esc(d.title)}</h2>
      <p class="sheet__summary">${esc(d.summary)}</p>
      ${d.demo ? '<p class="sheet__warn"><strong>Données de démonstration.</strong> Cette fiche est fictive et ne doit pas être utilisée.</p>' : ''}
      <p class="sheet__status"><strong>${esc(STATUS[d.status]?.label)} :</strong> ${esc(STATUS[d.status]?.desc)}</p>

      <h3>Description</h3>
      <dl class="sheet__table">
        ${row('Thème', esc(d.theme))}
        ${row('Territoire', esc(d.territory) + ' · ' + esc(d.place))}
        ${row('Période couverte', esc(fmtPeriod(d.period)))}
        ${row('Type de source', esc(d.sourceType))}
        ${row('Format(s)', esc(d.formats.join(', ')))}
      </dl>

      <h3>Origine et méthode</h3>
      <dl class="sheet__table">
        ${row('Producteur', esc(d.producer))}
        ${row('Contributeur', esc(d.contributor))}
        ${row('Méthode', esc(d.method))}
        ${row('Unités', esc(d.units))}
      </dl>

      <h3>Limites et incertitudes</h3>
      <p class="sheet__limits">${esc(d.limits)}</p>

      <h3>Réutilisation</h3>
      <dl class="sheet__table">
        ${row('Licence', esc(d.licence))}
        ${row('Publication', esc(fmtDate(d.published)))}
        ${row('Dernière mise à jour', esc(fmtDate(d.updated)))}
        ${row('Citation suggérée', esc(d.citation))}
      </dl>

      <h3>Historique</h3>
      <ol class="sheet__history">${d.history.map((h) => `<li><time>${esc(fmtDate(h.date))}</time>${esc(h.note)}</li>`).join('')}</ol>

      <div class="sheet__actions">
        ${restricted
          ? '<a class="btn btn--lime" href="mailto:contact@green-proof.org?subject=' + encodeURIComponent('Demande d\'accès ' + d.id) + '">Demander l\'accès <i class="arrow"></i></a>'
          : d.files?.length ? ''
          : '<button type="button" class="btn btn--lime" disabled title="Téléchargement disponible à l\'ouverture du pilote">Télécharger <i class="arrow"></i></button>'}
        ${(() => { const ls = (window.GP_LAYERS || []).filter((l) => l.dataset === d.id); return ls.length ? `<a class="btn btn--white" href="carte.html?layer=${encodeURIComponent(ls[ls.length - 1].id)}${ls.length > 1 ? '&layers=' + ls.map((l) => encodeURIComponent(l.id)).join(',') : ''}">Voir sur la carte <i class="arrow"></i></a>` : ''; })()}
        <button type="button" class="btn btn--white" data-copy="${esc(d.id)}">Copier le lien</button>
      </div>
      ${d.files?.length ? `<h3>Télécharger</h3><ul class="sheet__files">${d.files.map((f) => `<li><a href="${esc(f.href)}" download>${esc(f.label)}<span aria-hidden="true">↓</span></a></li>`).join('')}</ul>
      <p class="sheet__note">Licence ${esc(d.licence)} : merci de citer la source (voir « Citation suggérée »).</p>`
      : `<p class="sheet__note">${restricted ? '' : 'Le téléchargement sera disponible à l\'ouverture du pilote.'}</p>`}`;
    if (!sheet.open) sheet.showModal();
    sheet.scrollTop = 0;
    if (push) history.replaceState(null, '', location.pathname + location.search + '#' + encodeURIComponent(id));
  };
  const closeSheet = () => {
    if (sheet.open) sheet.close();
  };
  sheet.addEventListener('close', () => history.replaceState(null, '', location.pathname + location.search));
  sheet.addEventListener('click', (e) => {
    if (e.target === sheet || e.target.closest('[data-close]')) closeSheet();
    const copy = e.target.closest('[data-copy]');
    if (copy) {
      const url = location.origin + location.pathname + '#' + encodeURIComponent(copy.dataset.copy);
      (navigator.clipboard?.writeText(url) || Promise.reject()).then(
        () => { copy.textContent = 'Lien copié ✓'; },
        () => { copy.textContent = url; }
      );
    }
  });

  /* ---------- Événements ---------- */
  $('#searchForm').addEventListener('submit', (e) => { e.preventDefault(); state.q = $('#q').value.trim(); update(); });
  let t;
  $('#q').addEventListener('input', (e) => { clearTimeout(t); t = setTimeout(() => { state.q = e.target.value.trim(); update(); }, 200); });

  facetGroups.addEventListener('change', (e) => {
    const cb = e.target.closest('input[type=checkbox]');
    if (!cb) return;
    cb.checked ? state[cb.name].add(cb.value) : state[cb.name].delete(cb.value);
    update();
  });
  ['from', 'to'].forEach((k) => $('#' + k).addEventListener('change', (e) => { state[k] = e.target.value ? +e.target.value : null; update(); }));
  $('#sort').addEventListener('change', (e) => { state.sort = e.target.value; update(); });

  const resetAll = () => {
    state.q = ''; state.from = state.to = null;
    FACETS.forEach((f) => state[f.key].clear());
    $('#q').value = ''; $('#from').value = ''; $('#to').value = '';
    update();
  };
  $('#resetFilters').addEventListener('click', resetAll);
  $('#emptyReset').addEventListener('click', resetAll);

  $('#activeChips').addEventListener('click', (e) => {
    const c = e.target.closest('.chip');
    if (!c) return;
    const { k, v } = c.dataset;
    if (k === 'all') return resetAll();
    if (k === 'q') { state.q = ''; $('#q').value = ''; }
    else if (k === 'period') { state.from = state.to = null; $('#from').value = ''; $('#to').value = ''; }
    else state[k].delete(v);
    update();
  });

  list.addEventListener('click', (e) => {
    const b = e.target.closest('[data-open]');
    if (b) openSheet(b.dataset.open);
  });

  /* Filtres en tiroir (mobile) */
  const filters = $('#filters'), backdrop = $('#filtersBackdrop'), openBtn = $('#filtersOpen');
  const setDrawer = (open) => {
    filters.classList.toggle('is-open', open);
    backdrop.hidden = !open;
    openBtn.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('no-scroll', open);
  };
  openBtn.addEventListener('click', () => setDrawer(true));
  $('#filtersClose').addEventListener('click', () => setDrawer(false));
  backdrop.addEventListener('click', () => setDrawer(false));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && filters.classList.contains('is-open') && setDrawer(false));

  /* Légende des statuts */
  $('#statusGrid').innerHTML = Object.entries(STATUS).map(([k, s]) => `
    <article class="status-card reveal is-in">
      ${badgeStatus(k)}
      <p>${esc(s.desc)}</p>
      <span class="status-card__n">${DATA.filter((d) => d.status === k).length} fiche(s)</span>
    </article>`).join('');

  /* ---------- Initialisation ---------- */
  readURL();
  $('#q').value = state.q;
  $('#from').value = state.from ?? '';
  $('#to').value = state.to ?? '';
  $('#sort').value = state.sort;
  update();
  const hashId = decodeURIComponent(location.hash.slice(1));
  if (hashId && DATA.some((d) => d.id === hashId)) openSheet(hashId, false);
})();
