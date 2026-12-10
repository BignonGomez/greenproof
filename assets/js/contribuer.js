/* GreenProof — page Contribuer
   Parcours guidé en 6 étapes. Aucune donnée ne quitte le navigateur avant le clic
   sur « Ouvrir l'e-mail pré-rempli ». Brouillon conservé localement (sans les fichiers). */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const form = $('#contribForm');
  if (!form) return;

  const steps = $$('.wstep', form);
  const DRAFT_KEY = 'gp-contribution-brouillon';
  const CONTACT = 'contact@green-proof.org';
  const OPEN_EXT = ['csv', 'tsv', 'txt', 'json', 'geojson', 'gpkg', 'kml', 'tif', 'tiff', 'shp', 'shx', 'dbf', 'prj', 'zip', 'pdf', 'xlsx', 'ods'];
  let current = 0;
  let files = [];

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtSize = (b) => (b < 1024 ? b + ' o' : b < 1048576 ? (b / 1024).toFixed(0) + ' Ko' : (b / 1048576).toFixed(1).replace('.', ',') + ' Mo');

  /* ---------- Valeurs ---------- */
  const values = () => {
    const fd = new FormData(form);
    const v = {};
    for (const [k, val] of fd.entries()) {
      if (k === 'formats') (v.formats ||= []).push(val);
      else v[k] = typeof val === 'string' ? val.trim() : val;
    }
    v.formats ||= [];
    return v;
  };

  /* ---------- Indicateur d'étapes ---------- */
  const renderStepper = () => {
    $('#stepper').innerHTML = steps.map((s, i) => {
      const state = i < current ? 'done' : i === current ? 'current' : 'todo';
      const inner = `<span class="stepper__n">${i < current ? '✓' : i + 1}</span><span class="stepper__t">${esc(s.dataset.title)}</span>`;
      return `<li class="is-${state}">${i < current
        ? `<button type="button" data-go="${i}" aria-label="Revenir à l'étape ${i + 1} : ${esc(s.dataset.title)}">${inner}</button>`
        : `<span ${i === current ? 'aria-current="step"' : ''}>${inner}</span>`}</li>`;
    }).join('');
  };
  $('#stepper').addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (b) go(+b.dataset.go);
  });

  /* ---------- Erreurs ---------- */
  const clearErrors = (scope) => {
    $$('.is-error', scope).forEach((f) => f.classList.remove('is-error'));
    $$('.err', scope).forEach((e) => e.remove());
    $$('[aria-invalid]', scope).forEach((e) => e.removeAttribute('aria-invalid'));
    $('#formError').hidden = true;
  };
  const addError = (target, msg, list) => {
    const field = target.closest('.field, .check-line') || target;
    if (field.classList.contains('is-error')) return;
    field.classList.add('is-error');
    const id = 'err-' + Math.random().toString(36).slice(2, 8);
    const p = document.createElement('span');
    p.className = 'err'; p.id = id; p.textContent = msg;
    field.appendChild(p);
    const input = target.matches('input, select, textarea') ? target : $('input, select, textarea', field);
    if (input) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', id); }
    list.push(input || field);
  };

  /* ---------- Validation par étape ---------- */
  const validate = (i) => {
    const step = steps[i];
    clearErrors(step);
    const bad = [];
    const v = values();

    $$('input[required]:not([type=radio]):not([type=checkbox]), select[required], textarea[required]', step).forEach((el) => {
      if (el.closest('[hidden]')) return;
      const val = el.value.trim();
      if (!val) return addError(el, 'Ce champ est obligatoire.', bad);
      if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) return addError(el, 'Adresse e-mail invalide (exemple : nom@organisation.org).', bad);
      if (el.minLength > 0 && val.length < el.minLength) return addError(el, `Encore ${el.minLength - val.length} caractère(s) au minimum.`, bad);
      if (el.type === 'number' && (+val < +el.min || +val > +el.max)) return addError(el, `Indiquez une année entre ${el.min} et ${el.max}.`, bad);
    });

    $$('input[type=radio][required]', step).forEach((r) => {
      if (!form.querySelector(`input[name="${r.name}"]:checked`)) addError(r.closest('fieldset'), 'Choisissez une réponse.', bad);
    });

    if (i === 1) {
      if (v.from && v.to && +v.to < +v.from) addError($('#f-to'), 'L\'année de fin doit suivre l\'année de début.', bad);
      if (!v.formats.length) addError($('#f-formats').closest('fieldset'), 'Cochez au moins un format.', bad);
    }
    if (i === 2 && v.sensitive === 'Oui' && !v.sensitiveDesc) addError($('#f-sensitive-desc'), 'Précisez la nature des informations sensibles.', bad);
    if (i === 4) {
      const link = $('#f-link');
      if (v.link && !/^https?:\/\/\S+\.\S+/.test(v.link)) addError(link, 'Lien invalide : il doit commencer par https://', bad);
      else if (!files.length && !v.link) addError(link, 'Ajoutez au moins un fichier ou un lien de partage.', bad);
    }
    if (i === 5 && !form.consent.checked) addError(form.consent, 'Votre accord est nécessaire pour envoyer la contribution.', bad);

    if (bad.length) {
      const fe = $('#formError');
      fe.textContent = bad.length === 1 ? 'Un champ est à corriger avant de continuer.' : `${bad.length} champs sont à corriger avant de continuer.`;
      fe.hidden = false;
      bad[0].focus({ preventScroll: true });
      bad[0].scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    return !bad.length;
  };

  /* effacer l'erreur d'un champ dès qu'on le corrige */
  form.addEventListener('input', (e) => {
    const f = e.target.closest('.is-error');
    if (f) { f.classList.remove('is-error'); $('.err', f)?.remove(); e.target.removeAttribute('aria-invalid'); }
    if (!$('.is-error', steps[current])) $('#formError').hidden = true;
  });

  /* ---------- Navigation ---------- */
  const go = (i, focus = true) => {
    current = Math.max(0, Math.min(steps.length - 1, i));
    steps.forEach((s, k) => (s.hidden = k !== current));
    $('#prevBtn').hidden = current === 0;
    const last = current === steps.length - 1;
    $('#nextBtn').innerHTML = last ? 'Générer l\'identifiant et envoyer <i class="arrow"></i>' : 'Continuer <i class="arrow"></i>';
    if (last) renderRecap();
    renderStepper();
    saveDraft();
    if (focus) {
      const card = $('.wcard');
      if (card.getBoundingClientRect().top < 90) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const legend = $('legend', steps[current]);
      legend.tabIndex = -1; legend.focus({ preventScroll: true });
    }
  };
  $('#prevBtn').addEventListener('click', () => go(current - 1));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate(current)) return;
    if (current < steps.length - 1) go(current + 1);
    else finish();
  });

  /* ---------- Champ conditionnel : données sensibles ---------- */
  const syncSensitive = () => {
    const on = form.querySelector('input[name=sensitive]:checked')?.value === 'Oui';
    $('#sensitiveMore').hidden = !on;
    $('#f-sensitive-desc').required = on;
  };
  form.addEventListener('change', (e) => { if (e.target.name === 'sensitive') syncSensitive(); });

  /* ---------- Fichiers (listés, jamais envoyés) ---------- */
  const fileInput = $('#f-files'), drop = $('.drop');
  const renderFiles = () => {
    $('#fileList').innerHTML = files.map((f, i) => {
      const ext = f.name.split('.').pop().toLowerCase();
      const warn = !OPEN_EXT.includes(ext);
      return `<li class="file${warn ? ' file--warn' : ''}">
        <span class="file__ext">${esc(ext.slice(0, 7))}</span>
        <span class="file__name">${esc(f.name)}<small>${fmtSize(f.size)}${warn ? ' · format peu courant : un format ouvert (CSV, GeoJSON, GeoTIFF, PDF) facilite le contrôle' : ''}</small></span>
        <button type="button" data-rm="${i}" aria-label="Retirer ${esc(f.name)}">×</button>
      </li>`;
    }).join('');
  };
  const addFiles = (list) => {
    [...list].forEach((f) => { if (!files.some((x) => x.name === f.name && x.size === f.size)) files.push({ name: f.name, size: f.size }); });
    renderFiles();
    const field = $('#f-link').closest('.field');
    if (files.length && field.classList.contains('is-error')) { field.classList.remove('is-error'); $('.err', field)?.remove(); }
  };
  fileInput.addEventListener('change', () => { addFiles(fileInput.files); fileInput.value = ''; });
  $('#fileList').addEventListener('click', (e) => {
    const b = e.target.closest('[data-rm]');
    if (b) { files.splice(+b.dataset.rm, 1); renderFiles(); }
  });
  ['dragenter', 'dragover'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
  ['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove('is-over'); }));
  drop.addEventListener('drop', (e) => addFiles(e.dataTransfer.files));
  drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); } });
  drop.tabIndex = 0;

  /* ---------- Récapitulatif ---------- */
  const sections = (v) => [
    ['Vous', 0, [['Nom', v.name], ['E-mail', v.email], ['Organisation', v.org], ['Profil', v.kind], ['Fonction', v.role]]],
    ['Les données', 1, [['Titre', v.title], ['Résumé', v.summary], ['Thème', v.theme], ['Type de source', v.source], ['Territoire', v.place], ['Période', v.from && v.to ? `${v.from} – ${v.to}` : ''], ['Formats', v.formats.join(', ')]]],
    ['Méthode', 2, [['Méthode', v.method], ['Unités', v.units], ['Limites', v.limits], ['Données sensibles', v.sensitive + (v.sensitive === 'Oui' && v.sensitiveDesc ? ` : ${v.sensitiveDesc}` : '')], ['Données communautaires (CARE)', v.community ? 'Oui' : 'Non']]],
    ['Droits', 3, [['Droits de partage', v.rights], ['Licence', v.licence], ['Accès souhaité', v.access], ['Citation', v.citation]]],
    ['Fichiers', 4, [['Fichiers', files.map((f) => `${f.name} (${fmtSize(f.size)})`).join(', ')], ['Lien de partage', v.link]]]
  ];
  const renderRecap = () => {
    $('#recap').innerHTML = sections(values()).map(([title, i, rows]) => `
      <div class="recap__sec">
        <div class="recap__head"><h3>${esc(title)}</h3><button type="button" class="linkbtn" data-go-step="${i}">Modifier</button></div>
        <dl class="sheet__table">${rows.filter(([, val]) => val).map(([k, val]) => `<div><dt>${esc(k)}</dt><dd>${esc(val)}</dd></div>`).join('')}</dl>
      </div>`).join('');
  };
  $('#recap').addEventListener('click', (e) => {
    const b = e.target.closest('[data-go-step]');
    if (b) go(+b.dataset.goStep);
  });

  /* ---------- Envoi ---------- */
  const makeId = () => {
    const d = new Date(), pad = (n) => String(n).padStart(2, '0');
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const rnd = crypto.getRandomValues(new Uint8Array(4));
    return `GP-C-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${[...rnd].map((n) => alphabet[n % alphabet.length]).join('')}`;
  };
  const clip = (s, n) => (s && s.length > n ? s.slice(0, n - 1) + '…' : s || '');

  const textSummary = (id, v, short) => {
    const n = short ? 300 : 100000;
    return [`Identifiant : ${id}`, `Date : ${new Date().toLocaleString('fr-FR')}`, '']
      .concat(sections(v).flatMap(([title, , rows]) => [`— ${title.toUpperCase()} —`, ...rows.filter(([, val]) => val).map(([k, val]) => `${k} : ${clip(val, n)}`), '']))
      .join('\n');
  };

  let last = null;
  const finish = () => {
    const v = values();
    const id = makeId();
    last = { id, createdAt: new Date().toISOString(), status: 'Soumission', values: { ...v, consent: undefined }, files };

    const body = `Bonjour,\n\nVoici ma contribution à GreenProof.\n\n${textSummary(id, v, true)}\n${files.length ? 'Les fichiers sont joints à cet e-mail.\n' : ''}${v.link ? 'Les fichiers sont disponibles via le lien indiqué.\n' : ''}\nCordialement,\n${v.name}`;
    $('#mailBtn').href = `mailto:${CONTACT}?subject=${encodeURIComponent(`[GreenProof] Contribution ${id} : ${clip(v.title, 80)}`)}&body=${encodeURIComponent(body)}`;
    $('#doneId').textContent = id;
    $('#doneFiles').textContent = files.length
      ? `Pensez à joindre vos ${files.length} fichier(s) à l'e-mail : ils ne sont pas joints automatiquement.`
      : 'Le lien de partage est déjà indiqué dans le message.';

    const flow = ['Soumission', 'Contrôle administratif', 'Contrôle technique', 'Revue scientifique', 'Publication', 'Suivi'];
    $('#track').innerHTML = flow.map((s, i) => `<li class="${i === 0 ? 'is-current' : ''}"><span>${i + 1}</span>${esc(s)}${i === 0 ? '<small>en attente de votre e-mail</small>' : ''}</li>`).join('');

    clearTimeout(saveT);
    form.hidden = true;
    $('#stepper').closest('.stepper').classList.add('is-finished');
    $('#done').hidden = false;
    $('#done').focus({ preventScroll: true });
    $('.wcard').scrollIntoView({ behavior: 'smooth', block: 'start' });
    clearDraft();
  };

  $('#jsonBtn').addEventListener('click', () => {
    if (!last) return;
    const blob = new Blob([JSON.stringify(last, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `${last.id}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $('#copyBtn').addEventListener('click', (e) => {
    if (!last) return;
    const text = textSummary(last.id, last.values, false);
    (navigator.clipboard?.writeText(text) || Promise.reject()).then(
      () => { e.target.textContent = 'Récapitulatif copié ✓'; },
      () => { e.target.textContent = 'Copie impossible : utilisez le fichier .json'; }
    );
  });
  $('#newBtn').addEventListener('click', () => {
    form.reset(); files = []; renderFiles(); syncSensitive(); last = null;
    form.hidden = false; $('#done').hidden = true;
    $('#stepper').closest('.stepper').classList.remove('is-finished');
    go(0);
  });

  /* ---------- Brouillon local (confort, jamais indispensable) ---------- */
  function saveDraft() {
    if (form.hidden) return;
    try {
      const v = values(); delete v.consent;
      const empty = !Object.entries(v).some(([k, val]) => (Array.isArray(val) ? val.length : val));
      if (empty) return;
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ v, step: current }));
      $('#draftInfo').hidden = false;
    } catch { /* stockage indisponible : on continue sans brouillon */ }
  }
  function clearDraft() {
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* rien */ }
    $('#draftInfo').hidden = true;
  }
  const restoreDraft = () => {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); } catch { d = null; }
    if (!d || !d.v) return 0;
    Object.entries(d.v).forEach(([k, val]) => {
      const els = form.querySelectorAll(`[name="${k}"]`);
      els.forEach((el) => {
        if (el.type === 'checkbox') el.checked = Array.isArray(val) ? val.includes(el.value) : !!val;
        else if (el.type === 'radio') el.checked = el.value === val;
        else el.value = val;
      });
    });
    $('#draftInfo').hidden = false;
    return Math.min(d.step || 0, steps.length - 2);
  };
  let saveT;
  form.addEventListener('input', () => { clearTimeout(saveT); saveT = setTimeout(saveDraft, 400); });
  form.addEventListener('change', saveDraft);
  $('#draftClear').addEventListener('click', () => {
    clearDraft(); form.reset(); files = []; renderFiles(); syncSensitive(); go(0);
  });

  /* ---------- Initialisation ---------- */
  const start = restoreDraft();
  syncSensitive();
  go(start, false);
})();
