/* GreenProof — accueil : « Dernières données publiées »
   Affiche les 3 fiches mises à jour le plus récemment, liées à leur fiche détaillée. */
(() => {
  const grid = document.getElementById('latest');
  const DATA = window.GP_DATASETS || [];
  const STATUS = window.GP_STATUS || {};
  if (!grid || !DATA.length) return;

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtDate = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

  const latest = [...DATA].sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 3);
  grid.innerHTML = latest.map((d, i) => `
    <a href="catalogue.html#${encodeURIComponent(d.id)}" class="post reveal" style="--d:${i * 0.08}s">
      <figure>
        <img src="${esc(d.image)}" alt="" loading="lazy" />
        <span class="post__badges">
          <span class="badge badge--${d.status}">${esc(STATUS[d.status]?.label)}</span>
          ${d.demo ? '<span class="badge badge--demo">DÉMO</span>' : d.pilot ? '<span class="badge badge--pilot">Pilote</span>' : ''}
        </span>
        <i class="post__go arrow"></i>
      </figure>
      <h3>${esc(d.title)}</h3>
      <span class="post__meta">${esc(d.theme)} · ${esc(d.territory)} · ${esc(d.formats.join(', '))}</span>
      <span class="post__meta">Mis à jour le ${esc(fmtDate(d.updated))}</span>
    </a>`).join('');

  /* les cartes sont ajoutées après main.js : on les révèle à l'entrée dans l'écran */
  const io = new IntersectionObserver((en) => en.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { threshold: 0.15 });
  grid.querySelectorAll('.reveal').forEach((el) => io.observe(el));
})();
