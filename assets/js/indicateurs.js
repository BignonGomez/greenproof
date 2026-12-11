/* GreenProof — page Indicateurs
   Graphiques SVG sans bibliothèque : courbe ou colonnes, infobulle au survol et au clavier,
   vue tableau, définition / unité / source toujours visibles. */
(() => {
  const IND = window.GP_INDICATORS || [];
  const DATA = window.GP_DATASETS || [];
  const STATUS = window.GP_STATUS || {};
  const $ = (s, c = document) => c.querySelector(s);
  if (!IND.length) return;

  /* Jetons de couleur (couleur de série validée : #3d7a1e passe tous les contrôles sur fond blanc) */
  const C = {
    series: '#3d7a1e', wash: 'rgba(61, 122, 30, .10)', spark: '#9aa391',
    grid: '#e7e7e7', axis: '#c2c2c2', ink: '#191919', ink2: '#666666', ref: '#8a8f84',
    good: '#006c10', bad: '#b3261e', surface: '#ffffff'
  };
  const SVGNS = 'http://www.w3.org/2000/svg';

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (v, d = 0) => v.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const ds = (ind) => DATA.find((d) => d.id === ind.dataset) || {};

  /* ---------- Variation vs période précédente ---------- */
  const delta = (ind) => {
    const s = ind.series, n = s.length;
    if (n < 2) return null;
    const diff = s[n - 1].v - s[n - 2].v;
    const eps = Math.pow(10, -ind.decimals) / 2;
    const dir = Math.abs(diff) < eps ? 0 : Math.sign(diff);
    const good = ind.better == null || dir === 0 ? null : (dir > 0) === (ind.better === 'up');
    const word = dir === 0 ? 'stable' : dir > 0 ? 'en hausse' : 'en baisse';
    const sign = dir > 0 ? '+' : dir < 0 ? '−' : '±';
    return { diff, dir, good, word, text: `${sign}${fmt(Math.abs(diff), ind.decimals)} ${ind.unit === '%' ? 'pt' : ind.unit}`, prev: s[n - 2].x };
  };
  const arrow = (dir) => (dir > 0 ? 'M12 19V5M6 11l6-6 6 6' : dir < 0 ? 'M12 5v14M6 13l6 6 6-6' : 'M5 12h14');
  const deltaHTML = (ind, compact) => {
    const d = delta(ind);
    if (!d) return '';
    const color = d.good === true ? C.good : d.good === false ? C.bad : C.ink2;
    const quality = d.good === true ? ' (favorable)' : d.good === false ? ' (défavorable)' : '';
    return `<span class="delta" style="--dc:${color}">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${arrow(d.dir)}"/></svg>
      <span>${esc(d.text)}${compact ? '' : ` · ${d.word} vs ${esc(d.prev)}`}</span>
      <span class="sr-only">${d.word}${quality}</span>
    </span>`;
  };

  /* ---------- Mini-courbe des cartes ---------- */
  const spark = (ind) => {
    const s = ind.series, w = 120, h = 36, p = 4;
    const vs = s.map((d) => d.v), min = Math.min(...vs), max = Math.max(...vs), span = max - min || 1;
    const pts = s.map((d, i) => [p + (i * (w - 2 * p)) / (s.length - 1), h - p - ((d.v - min) / span) * (h - 2 * p)]);
    const last = pts[pts.length - 1];
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" aria-hidden="true">
      <polyline points="${pts.map((q) => q.join(',')).join(' ')}" fill="none" stroke="${C.spark}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="${last[0]}" cy="${last[1]}" r="4" fill="${C.series}" stroke="${C.surface}" stroke-width="2"/>
    </svg>`;
  };

  /* ---------- Sélecteur d'indicateurs ---------- */
  const picker = $('#indPicker');
  picker.innerHTML = IND.map((ind) => {
    const last = ind.series[ind.series.length - 1];
    return `<button type="button" role="tab" class="icard" id="tab-${ind.id}" data-id="${ind.id}" aria-controls="indDetail" aria-selected="false">
      <span class="icard__top">
        <span class="icard__theme">${esc(ind.theme)}</span>
        ${ind.demoValues ? '<span class="badge badge--demo">DÉMO</span>' : ''}
      </span>
      <span class="icard__name">${esc(ind.name)}</span>
      <span class="icard__place">${esc(ind.territory)}</span>
      <span class="icard__row">
        <span class="icard__value">${fmt(last.v, ind.decimals)}<small> ${esc(ind.unit)}</small></span>
        ${spark(ind)}
      </span>
      <span class="icard__foot">${deltaHTML(ind, true)}<span class="icard__year">${esc(last.x)}</span></span>
    </button>`;
  }).join('');

  /* ---------- Échelles ---------- */
  const niceStep = (range, count) => {
    const raw = range / count, pow = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / pow;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * pow;
  };
  const yTicks = (ind) => {
    const vs = ind.series.map((d) => d.v).concat(ind.reference ? [ind.reference.v] : []);
    const lo = ind.yMin ?? Math.min(...vs);
    let hi = ind.yMax ?? Math.max(...vs);
    const step = niceStep(hi - lo || 1, 4);
    hi = ind.yMax ?? Math.ceil(Math.max(...vs) / step) * step;
    const ticks = [];
    for (let t = lo; t <= hi + step / 1000; t += step) ticks.push(+t.toFixed(6));
    return { lo, hi: ticks[ticks.length - 1], ticks, step };
  };

  /* ---------- Graphique ---------- */
  const chartBox = $('#chart'), svg = $('#chartSvg'), tip = $('#chartTip');
  let current = IND[0], geom = null, focusIdx = null;

  const el = (name, attrs, parent) => {
    const n = document.createElementNS(SVGNS, name);
    Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
    parent && parent.appendChild(n);
    return n;
  };
  const tickLabel = (v, ind) => {
    if (Math.abs(v) >= 10000) return fmt(v / 1000, 0) + ' k';
    return fmt(v, ind.yMax && ind.yMax <= 20 && v % 1 !== 0 ? 1 : 0);
  };

  const draw = () => {
    const ind = current, s = ind.series;
    const W = Math.max(chartBox.clientWidth, 280);
    const H = W < 560 ? 260 : 340;
    const m = { t: 22, r: W < 560 ? 44 : 64, b: 34, l: W < 560 ? 40 : 52 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const { lo, hi, ticks } = yTicks(ind);
    const y = (v) => m.t + ih - ((v - lo) / (hi - lo)) * ih;

    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('width', W); svg.setAttribute('height', H);
    svg.innerHTML = '';
    const desc = el('desc', {}, svg);
    desc.textContent = `${ind.name}, ${s[0].x} à ${s[s.length - 1].x}, en ${ind.unit}. Dernière valeur : ${fmt(s[s.length - 1].v, ind.decimals)} ${ind.unit}.${ind.demoValues ? ' Valeurs de démonstration.' : ''}`;

    /* grille + axe Y */
    const g = el('g', {}, svg);
    ticks.forEach((t) => {
      el('line', { x1: m.l, x2: W - m.r, y1: y(t), y2: y(t), stroke: t === lo ? C.axis : C.grid, 'stroke-width': 1, 'shape-rendering': 'crispEdges' }, g);
      const tx = el('text', { x: m.l - 10, y: y(t) + 4, 'text-anchor': 'end', class: 'chart__tick' }, g);
      tx.textContent = tickLabel(t, ind);
    });

    /* axe X */
    const band = iw / s.length;
    const xs = ind.chart === 'column'
      ? s.map((_, i) => m.l + band * i + band / 2)
      : s.map((_, i) => m.l + (s.length === 1 ? iw / 2 : (i * iw) / (s.length - 1)));
    const every = Math.ceil(s.length / Math.max(2, Math.floor(iw / 52)));
    s.forEach((d, i) => {
      if ((s.length - 1 - i) % every !== 0) return;
      const tx = el('text', { x: xs[i], y: H - m.b + 20, 'text-anchor': 'middle', class: 'chart__tick' }, g);
      tx.textContent = d.x;
    });

    /* ligne de référence (seuil) */
    if (ind.reference) {
      const ry = y(ind.reference.v);
      el('line', { x1: m.l, x2: W - m.r, y1: ry, y2: ry, stroke: C.ref, 'stroke-width': 1.5, 'shape-rendering': 'crispEdges' }, g);
    }

    const marks = el('g', {}, svg);
    const last = s.length - 1;

    if (ind.chart === 'column') {
      const bw = Math.min(24, band * 0.62), r = Math.min(4, bw / 2), base = y(lo);
      s.forEach((d, i) => {
        const x0 = xs[i] - bw / 2, top = y(d.v), h = base - top;
        const rr = Math.min(r, h);
        el('path', {
          d: `M${x0},${base} V${top + rr} Q${x0},${top} ${x0 + rr},${top} H${x0 + bw - rr} Q${x0 + bw},${top} ${x0 + bw},${top + rr} V${base} Z`,
          fill: C.series, class: 'chart__bar', 'data-i': i
        }, marks);
      });
      const lt = el('text', { x: xs[last], y: y(s[last].v) - 8, 'text-anchor': 'middle', class: 'chart__label' }, marks);
      lt.textContent = fmt(s[last].v, ind.decimals);
    } else {
      const pts = s.map((d, i) => [xs[i], y(d.v)]);
      const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
      el('path', { d: `${line} L${pts[last][0]},${y(lo)} L${pts[0][0]},${y(lo)} Z`, fill: C.wash }, marks);
      el('path', { d: line, fill: 'none', stroke: C.series, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, marks);
      el('circle', { cx: pts[last][0], cy: pts[last][1], r: 4, fill: C.series, stroke: C.surface, 'stroke-width': 2 }, marks);
      const lt = el('text', { x: pts[last][0] + 10, y: pts[last][1] + 4, class: 'chart__label' }, marks);
      lt.textContent = fmt(s[last].v, ind.decimals);
    }

    /* calque de survol */
    const hover = el('g', { class: 'chart__hover', visibility: 'hidden' }, svg);
    el('line', { class: 'chart__cross', y1: m.t, y2: m.t + ih, stroke: C.axis, 'stroke-width': 1 }, hover);
    el('circle', { class: 'chart__dot', r: 5, fill: C.series, stroke: C.surface, 'stroke-width': 2 }, hover);
    el('rect', { x: m.l, y: m.t, width: iw, height: ih, fill: 'transparent', class: 'chart__hit' }, svg);

    geom = { xs, y, m, W, H, ih };
    if (focusIdx != null) show(focusIdx);
  };

  /* ---------- Infobulle ---------- */
  const show = (i) => {
    if (!geom) return;
    const ind = current, d = ind.series[i], prev = ind.series[i - 1];
    focusIdx = i;
    const hover = svg.querySelector('.chart__hover');
    const x = geom.xs[i], yy = geom.y(d.v);
    hover.setAttribute('visibility', 'visible');
    const cross = hover.querySelector('.chart__cross'), dot = hover.querySelector('.chart__dot');
    cross.setAttribute('x1', x); cross.setAttribute('x2', x);
    cross.style.display = ind.chart === 'column' ? 'none' : '';
    dot.setAttribute('cx', x); dot.setAttribute('cy', yy);
    dot.style.display = ind.chart === 'column' ? 'none' : '';
    svg.querySelectorAll('.chart__bar').forEach((b) => b.classList.toggle('is-dim', +b.dataset.i !== i));

    const diff = prev ? d.v - prev.v : null;
    tip.innerHTML = `<strong>${esc(d.x)}</strong>
      <span class="chart__tip-v">${fmt(d.v, ind.decimals)} ${esc(ind.unit)}</span>
      ${diff != null ? `<span class="chart__tip-d">${diff > 0 ? '+' : diff < 0 ? '−' : '±'}${fmt(Math.abs(diff), ind.decimals)} vs ${esc(prev.x)}</span>` : ''}
      ${ind.demoValues ? '<span class="chart__tip-demo">Valeur DÉMO</span>' : ''}`;
    tip.hidden = false;
    const scale = chartBox.clientWidth / geom.W;
    const tx = x * scale, ty = yy * scale;
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    let left = tx + 14; if (left + tw > chartBox.clientWidth) left = tx - tw - 14;
    let top = ty - th - 12; if (top < 0) top = ty + 14;
    tip.style.left = Math.max(0, left) + 'px'; tip.style.top = top + 'px';
  };
  const hide = () => {
    focusIdx = null; tip.hidden = true;
    const hover = svg.querySelector('.chart__hover');
    hover && hover.setAttribute('visibility', 'hidden');
    svg.querySelectorAll('.chart__bar').forEach((b) => b.classList.remove('is-dim'));
  };
  const nearest = (clientX) => {
    const r = svg.getBoundingClientRect(), x = (clientX - r.left) * (geom.W / r.width);
    let best = 0;
    geom.xs.forEach((v, i) => { if (Math.abs(v - x) < Math.abs(geom.xs[best] - x)) best = i; });
    return best;
  };
  svg.addEventListener('pointermove', (e) => geom && show(nearest(e.clientX)));
  svg.addEventListener('pointerleave', hide);
  svg.setAttribute('tabindex', '0');
  svg.addEventListener('keydown', (e) => {
    const n = current.series.length;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const i = focusIdx == null ? n - 1 : Math.min(n - 1, Math.max(0, focusIdx + (e.key === 'ArrowRight' ? 1 : -1)));
      show(i);
    } else if (e.key === 'Escape') hide();
  });
  svg.addEventListener('focus', () => show(focusIdx ?? current.series.length - 1));
  svg.addEventListener('blur', hide);

  /* ---------- Tableau ---------- */
  const renderTable = (ind) => {
    $('#indTable').innerHTML = `<table class="dtable">
      <caption class="sr-only">${esc(ind.name)} (${esc(ind.unit)})</caption>
      <thead><tr><th scope="col">Année</th><th scope="col">Valeur (${esc(ind.unit)})</th><th scope="col">Variation</th></tr></thead>
      <tbody>${ind.series.map((d, i) => {
        const p = ind.series[i - 1];
        const diff = p ? d.v - p.v : null;
        return `<tr><th scope="row">${esc(d.x)}</th><td>${fmt(d.v, ind.decimals)}</td><td>${diff == null ? '—' : (diff > 0 ? '+' : diff < 0 ? '−' : '±') + fmt(Math.abs(diff), ind.decimals)}</td></tr>`;
      }).join('')}</tbody>
    </table>
    ${ind.demoValues ? '<p class="dtable__note">Valeurs DÉMO, à ne pas utiliser.</p>' : ''}`;
  };

  /* ---------- Sélection ---------- */
  const select = (id, push = true) => {
    current = IND.find((x) => x.id === id) || IND[0];
    focusIdx = null; tip.hidden = true;
    const ind = current, d = ds(ind), last = ind.series[ind.series.length - 1];

    picker.querySelectorAll('.icard').forEach((b) => {
      const on = b.dataset.id === ind.id;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    $('#indDetail').setAttribute('aria-labelledby', 'tab-' + ind.id);

    $('#indBadges').innerHTML =
      (ind.demoValues ? '<span class="badge badge--demo">Valeurs DÉMO</span>' : '') +
      (ind.proposed ? '<span class="badge badge--pilot">Proposé · à confirmer</span>' : '') +
      (ind.status && window.GP_STATUS?.[ind.status] ? `<span class="badge badge--${ind.status}">${esc(window.GP_STATUS[ind.status].label)}</span>` : '') +
      `<span class="ds__id">${esc(ind.theme)} · ${esc(ind.territory)}</span>`;
    $('#indTitle').textContent = ind.name;
    $('#indSub').textContent = ind.short;
    $('#indLatest').innerHTML = `
      <span class="ind__latest-label">Dernière valeur (${esc(last.x)})</span>
      <span class="ind__latest-value">${fmt(last.v, ind.decimals)}<small> ${esc(ind.unit)}</small></span>
      ${deltaHTML(ind, false)}`;
    $('#indUnit').innerHTML = `Unité : ${esc(ind.unit)}` +
      (ind.reference ? `<span class="ind__ref"><i aria-hidden="true"></i>${esc(ind.reference.label)}</span>` : '');

    const row = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
    $('#indMeta').innerHTML =
      row('Définition', esc(ind.definition)) +
      row('Unité', esc(ind.unit)) +
      row('Méthode de calcul', esc(ind.method)) +
      row('Fréquence', esc(ind.frequency)) +
      row('Territoire', esc(ind.territory)) +
      row('Source', `<a href="catalogue.html#${encodeURIComponent(ind.dataset)}">${esc(d.title || ind.dataset)}</a> <span class="badge badge--${d.status}">${esc(STATUS[d.status]?.label || '')}</span>`);
    $('#indLimits').textContent = ind.limits;
    $('#indSource').href = 'catalogue.html#' + encodeURIComponent(ind.dataset);

    renderTable(ind);
    draw();
    if (push) history.replaceState(null, '', location.pathname + '?i=' + encodeURIComponent(ind.id));
  };

  picker.addEventListener('click', (e) => {
    const b = e.target.closest('.icard');
    if (b) select(b.dataset.id);
  });
  picker.addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const i = IND.indexOf(current), n = IND.length;
    const j = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : (i + (['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : -1) + n) % n;
    select(IND[j].id);
    $('#tab-' + IND[j].id).focus();
  });

  /* ---------- Graphique / tableau ---------- */
  document.querySelectorAll('input[name="view"]').forEach((r) => r.addEventListener('change', (e) => {
    const table = e.target.value === 'table';
    $('#indTable').hidden = !table;
    chartBox.hidden = table;
    if (!table) draw();
  }));

  /* ---------- Initialisation ---------- */
  new ResizeObserver(() => !chartBox.hidden && draw()).observe(chartBox);
  const start = new URLSearchParams(location.search).get('i');
  select(IND.some((x) => x.id === start) ? start : IND[0].id, false);
})();
