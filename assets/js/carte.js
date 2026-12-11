/* GreenProof — page Carte
   Couches activables reliées aux fiches du catalogue : source, date et statut toujours visibles. */
(() => {
  if (!window.L) {
    document.getElementById('map').innerHTML = '<p class="map__error">La carte n\'a pas pu être chargée. Vérifiez votre connexion puis rechargez la page.</p>';
    return;
  }

  const DATA = window.GP_DATASETS || [];
  const STATUS = window.GP_STATUS || {};
  const LAYERS = window.GP_LAYERS || [];
  const BASEMAPS = window.GP_BASEMAPS || [];
  const $ = (s, c = document) => c.querySelector(s);

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtDate = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const fmtNum = (v) => (typeof v === 'number' ? v.toLocaleString('fr-FR') : esc(v));
  const ds = (layer) => DATA.find((d) => d.id === layer.dataset) || {};
  const badgeStatus = (s) => `<span class="badge badge--${s}">${esc(STATUS[s]?.label || s)}</span>`;
  const badgeKind = (d) => (d.demo ? '<span class="badge badge--demo">DÉMO</span>' : d.pilot ? '<span class="badge badge--pilot">Pilote</span>' : '');

  /* ---------- Carte ---------- */
  const BENIN = L.latLngBounds([6.1, 0.7], [12.5, 3.9]);
  const map = L.map('map', { zoomControl: false, scrollWheelZoom: false, minZoom: 3, maxZoom: 16 });
  map.fitBounds(BENIN, { padding: [10, 10] });
  L.control.zoom({ position: 'topright', zoomInTitle: 'Zoomer', zoomOutTitle: 'Dézoomer' }).addTo(map);
  L.control.scale({ position: 'bottomleft', imperial: false }).addTo(map);
  map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');

  /* molette active seulement après un clic sur la carte, pour ne pas bloquer le défilement de la page */
  map.on('click focus', () => map.scrollWheelZoom.enable());
  map.getContainer().addEventListener('mouseleave', () => map.scrollWheelZoom.disable());

  /* ---------- Fonds de carte ---------- */
  const baseLayers = {};
  BASEMAPS.forEach((b) => (baseLayers[b.id] = L.tileLayer(b.url, { attribution: b.attribution, maxZoom: 18 })));
  let currentBase = BASEMAPS[0]?.id;
  baseLayers[currentBase]?.addTo(map);

  $('#basemaps').innerHTML = BASEMAPS.map((b) => `
    <label class="basemap">
      <input type="radio" name="basemap" value="${b.id}" ${b.id === currentBase ? 'checked' : ''} />
      <span>${esc(b.name)}</span>
    </label>`).join('');
  $('#basemaps').addEventListener('change', (e) => {
    const id = e.target.value;
    if (!baseLayers[id] || id === currentBase) return;
    map.removeLayer(baseLayers[currentBase]);
    baseLayers[id].addTo(map).bringToBack();
    currentBase = id;
  });

  /* ---------- Info-bulles ---------- */
  const popupHTML = (layer, props) => {
    const d = ds(layer);
    const rows = Object.entries(props).map(([k, v]) => `<tr><th>${esc(k)}</th><td>${fmtNum(v)}</td></tr>`).join('');
    return `<div class="pop">
      <div class="pop__badges">${badgeStatus(d.status)}${badgeKind(d)}</div>
      <strong class="pop__title">${esc(layer.name)}</strong>
      <table>${rows}</table>
      <p class="pop__src">Source : ${esc(d.producer)} · mis à jour le ${esc(d.updated ? fmtDate(d.updated) : '—')}</p>
      <a class="pop__link" href="catalogue.html#${encodeURIComponent(layer.dataset)}">Voir la fiche ${esc(layer.dataset)} →</a>
    </div>`;
  };

  /* ---------- Construction des couches ---------- */
  const pinIcon = L.divIcon({
    className: 'pin',
    html: '<svg viewBox="0 0 32 40" aria-hidden="true"><path d="M16 39s13-13.4 13-23A13 13 0 0 0 3 16c0 9.6 13 23 13 23Z" fill="#2f3a22"/><circle cx="16" cy="16" r="6" fill="#d4f36b"/></svg>',
    iconSize: [32, 40], iconAnchor: [16, 39], popupAnchor: [0, -34]
  });

  const built = {};
  const build = (layer) => {
    if (built[layer.id]) return built[layer.id];
    let lyr;
    if (layer.kind === 'tiles') {
      lyr = L.tileLayer(layer.url, {
        attribution: layer.attribution, opacity: layer.opacity ?? 1,
        maxNativeZoom: layer.maxNativeZoom, maxZoom: 18, zIndex: 5
      });
    } else {
      const color = (p) => (layer.colorBy ? layer.colorBy(p) : layer.style.color);
      lyr = L.geoJSON(layer.data, {
        pointToLayer: (f, latlng) => (layer.legend?.[0]?.shape === 'pin'
          ? L.marker(latlng, { icon: pinIcon, keyboard: true, title: layer.name })
          : L.circleMarker(latlng, {
              radius: layer.radiusBy ? layer.radiusBy(f.properties) : 7,
              color: '#fff', weight: 1.5, fillColor: color(f.properties), fillOpacity: 0.9
            })),
        style: (f) => ({
          color: layer.strokeColor || color(f.properties), weight: 1.5,
          fillColor: color(f.properties),
          fillOpacity: layer.fillBy ? layer.fillBy(f.properties) : 0.35
        }),
        onEachFeature: (f, l) => l.bindPopup(popupHTML(layer, f.properties), { maxWidth: 300 })
      });
    }
    built[layer.id] = lyr;
    return lyr;
  };

  /* ---------- État : couches actives ---------- */
  const params = new URLSearchParams(location.search);
  const focusId = params.get('layer');
  const fromURL = params.get('layers');
  const active = new Set(
    fromURL !== null ? fromURL.split(',').filter(Boolean)
    : LAYERS.filter((l) => l.visible).map((l) => l.id)
  );
  if (focusId && LAYERS.some((l) => l.id === focusId)) active.add(focusId);
  const opacity = {};
  LAYERS.forEach((l) => (opacity[l.id] = l.opacity ?? 1));

  const writeURL = () => {
    const p = new URLSearchParams();
    p.set('layers', LAYERS.filter((l) => active.has(l.id)).map((l) => l.id).join(','));
    history.replaceState(null, '', location.pathname + '?' + p.toString());
  };

  const setActive = (id, on) => {
    const layer = LAYERS.find((l) => l.id === id);
    if (!layer) return;
    const lyr = build(layer);
    if (on) { active.add(id); lyr.addTo(map); } else { active.delete(id); map.removeLayer(lyr); }
  };

  const setOpacity = (id, v) => {
    opacity[id] = v;
    const lyr = built[id];
    if (!lyr) return;
    if (lyr.setOpacity) lyr.setOpacity(v);
    else lyr.setStyle?.({ opacity: v, fillOpacity: v * 0.9 });
  };

  /* ---------- Panneau des couches ---------- */
  const legendHTML = (layer) => (layer.legend || []).map((g) =>
    `<li><span class="sw sw--${g.shape || 'dot'}" style="--c:${g.color}"></span>${esc(g.label)}</li>`).join('');

  const renderPanel = () => {
    const groups = [...new Set(LAYERS.map((l) => l.group))];
    $('#layersList').innerHTML = groups.map((g) => `
      <div class="lgroup">
        <h3 class="lgroup__title">${esc(g)}</h3>
        ${LAYERS.filter((l) => l.group === g).map((l) => {
          const d = ds(l); const on = active.has(l.id);
          return `<div class="lrow${on ? ' is-on' : ''}" data-id="${l.id}">
            <label class="lrow__main">
              <span class="switch"><input type="checkbox" ${on ? 'checked' : ''} data-toggle="${l.id}" /><span></span></span>
              <span class="lrow__text">
                <span class="lrow__name">${esc(l.name)}</span>
                <span class="lrow__badges">${badgeStatus(d.status)}${badgeKind(d)}</span>
                <span class="lrow__meta">${esc(d.producer)} · ${esc(d.updated ? fmtDate(d.updated) : '—')}</span>
              </span>
            </label>
            <div class="lrow__more">
              <ul class="legend">${legendHTML(l)}</ul>
              ${l.note ? `<p class="lrow__note">${esc(l.note)}</p>` : ''}
              <label class="opacity">Opacité
                <input type="range" min="0.1" max="1" step="0.05" value="${opacity[l.id]}" data-opacity="${l.id}" aria-label="Opacité de ${esc(l.name)}" />
              </label>
              <div class="lrow__links">
                <a href="catalogue.html#${encodeURIComponent(l.dataset)}">Fiche ${esc(l.dataset)} →</a>
                ${l.kind === 'geojson' ? `<button type="button" data-zoom="${l.id}">Zoomer sur la couche</button>` : ''}
              </div>
            </div>
          </div>`;
        }).join('')}
      </div>`).join('');
    renderStatus();
  };

  /* ---------- Bandeau des sources sous la carte ---------- */
  const renderStatus = () => {
    const on = LAYERS.filter((l) => active.has(l.id));
    $('#layersCount').textContent = `${on.length} couche${on.length > 1 ? 's' : ''} active${on.length > 1 ? 's' : ''} sur ${LAYERS.length}`;
    $('#layersPill').textContent = on.length;
    $('#mapSources').innerHTML = on.length
      ? on.map((l) => { const d = ds(l); return `<span class="src">${d.demo ? '<b class="src__demo">DÉMO</b>' : ''}<strong>${esc(l.name)}</strong> — ${esc(d.producer)}, ${esc(d.updated ? fmtDate(d.updated) : '—')}</span>`; }).join('')
      : '<span class="src">Aucune couche active : activez-en une dans le panneau.</span>';
  };

  $('#layersList').addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.toggle) {
      setActive(t.dataset.toggle, t.checked);
      t.closest('.lrow').classList.toggle('is-on', t.checked);
      renderStatus(); writeURL();
    }
  });
  $('#layersList').addEventListener('input', (e) => {
    if (e.target.dataset.opacity) setOpacity(e.target.dataset.opacity, +e.target.value);
  });
  $('#layersList').addEventListener('click', (e) => {
    const z = e.target.closest('[data-zoom]');
    if (!z) return;
    const lyr = built[z.dataset.zoom];
    if (lyr?.getBounds) {
      const b = lyr.getBounds();
      map.flyToBounds(b, { padding: [60, 60], maxZoom: b.getNorthEast().equals(b.getSouthWest()) ? 12 : 13, duration: 0.8 });
      setDrawer(false);
    }
  });

  /* ---------- Panneau en tiroir (mobile) ---------- */
  const panel = $('#layersPanel'), backdrop = $('#layersBackdrop'), openBtn = $('#layersOpen');
  const setDrawer = (open) => {
    panel.classList.toggle('is-open', open);
    backdrop.hidden = !open;
    openBtn.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('no-scroll', open);
  };
  openBtn.addEventListener('click', () => setDrawer(true));
  $('#layersClose').addEventListener('click', () => setDrawer(false));
  backdrop.addEventListener('click', () => setDrawer(false));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && panel.classList.contains('is-open') && setDrawer(false));

  /* ---------- Initialisation ---------- */
  LAYERS.forEach((l) => active.has(l.id) && setActive(l.id, true));
  renderPanel();
  if (fromURL !== null || focusId) writeURL();

  if (focusId && built[focusId]?.getBounds) {
    map.fitBounds(built[focusId].getBounds(), { padding: [60, 60], maxZoom: 12 });
  }
  const row = focusId && document.querySelector(`.lrow[data-id="${CSS.escape(focusId)}"]`);
  if (row) row.classList.add('is-focus');

  /* la carte doit recalculer sa taille si la mise en page change */
  window.addEventListener('resize', () => map.invalidateSize());
})();
