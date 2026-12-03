/* ==========================================================================
   CAREER FIT AI — Results page
   Renders the Top-3 cards, progress bars and comparison chart from the
   prediction that CareerFitAPI saved (i.e. the real Flask response).
   ========================================================================== */
(function () {
  'use strict';
  const CF = window.CareerFit;
  const view = document.getElementById('resultsView');
  if (!view) return;

  const id = new URLSearchParams(window.location.search).get('id');
  const record = CF.store.getResult(id);
  if (!record || !record.recommendations || !record.recommendations.length) {
    document.getElementById('resultsEmpty').classList.remove('d-none');
    return;
  }
  view.classList.remove('d-none');

  const recs = record.recommendations;           // [{rank, name, probability 0-100}]
  const input = record.input || {};
  const esc = CF.escapeHtml;
  const best = recs[0];

  /* ------------------------------ banner ------------------------------ */
  const first = (input.name || 'Student').split(' ')[0];
  document.getElementById('bannerTitle').textContent = first + ', your best-fit career is ' + best.name;
  document.getElementById('bannerSub').textContent = 'Generated ' + CF.fmtDate(record.ts) + ' from your CGPA and skill ratings.';
  document.getElementById('chipBest').textContent = '#1';
  document.getElementById('chipScore').textContent = CF.fmtPct(best.probability);
  document.getElementById('chipCgpa').textContent = input.cgpa !== undefined && input.cgpa !== '' ? Number(input.cgpa).toFixed(2).replace(/\.?0+$/, '') : '–';

  /* --------------------------- recommendation cards --------------------------- */
  const grid = document.getElementById('recGrid');
  recs.forEach(function (r) {
    const info = CF.careerInfo(r.name);
    const detailHref = info.slug ? '/career-details?career=' + info.slug + '&from=' + encodeURIComponent(record.id) : '/career-details';
    const chips = info.skills.slice(0, 4).map(function (s) { return '<span class="skill-chip">' + esc(s.label) + '</span>'; }).join('') ||
                  '<span class="text-muted-cf small">Skill details are not available for this role.</span>';
    const col = document.createElement('div');
    col.className = 'col-lg-4 reveal';
    col.dataset.delay = r.rank;
    col.innerHTML =
      '<article class="cf-card rec-card rank-' + r.rank + ' hoverable">' +
        (r.rank === 1 ? '<span class="pill violet best-ribbon" style="background:#fff;box-shadow:var(--cf-glow)"><i class="bi bi-trophy-fill"></i>Highest match</span>' : '') +
        '<div class="d-flex align-items-start justify-content-between mb-3">' +
          '<span class="rank-badge" title="Rank ' + r.rank + '">#' + r.rank + '</span>' +
          '<span class="icon-tile sm ' + (r.rank === 1 ? 'violet' : '') + '"><i class="bi ' + info.icon + '"></i></span>' +
        '</div>' +
        '<h3 class="h5 mb-1">' + esc(r.name) + '</h3>' +
        '<div class="d-flex align-items-baseline gap-2 mb-2"><span class="match-value">' + CF.fmtPct(r.probability) + '</span><span class="text-muted-cf small fw-semibold">suitability</span></div>' +
        '<div class="cf-progress mb-3" role="progressbar" aria-valuenow="' + r.probability + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + esc(r.name) + ' suitability"><span data-value="' + r.probability + '"></span></div>' +
        '<p class="text-muted-cf small mb-3">' + esc(info.description) + '</p>' +
        '<div class="small fw-bold text-uppercase text-muted-cf mb-2" style="letter-spacing:.06em;font-size:.68rem">Required skills</div>' +
        '<div class="mb-4">' + chips + '</div>' +
        '<a class="btn ' + (r.rank === 1 ? 'btn-ai' : 'btn-ghost') + ' mt-auto w-100" href="' + detailHref + '">Explore Career<i class="bi bi-arrow-right ms-2"></i></a>' +
      '</article>';
    grid.appendChild(col);
  });
  CF.animateBars(grid);

  /* ----------------------------- comparison chart ----------------------------- */
  const chart = document.getElementById('compareChart');
  chart.innerHTML = '<div class="y-axis"><span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span></div>' +
    recs.map(function (r) {
      return '<div class="chart-col rank-' + r.rank + '"><div class="chart-bar-wrap"><div class="chart-bar" data-h="' + r.probability + '"><b>' + CF.fmtPct(r.probability) + '</b></div></div>' +
             '<div class="chart-label">' + esc(r.name) + '</div></div>';
    }).join('');
  requestAnimationFrame(function () { requestAnimationFrame(function () {
    chart.querySelectorAll('.chart-bar').forEach(function (b) { b.style.height = Math.max(2, Number(b.dataset.h)) + '%'; });
  }); });

  /* ------------------------------ skill profile ------------------------------ */
  const sp = document.getElementById('skillProfile');
  const rated = CF.SKILLS.filter(function (s) { return input[s.key] !== undefined; });
  if (rated.length) {
    const avg = rated.reduce(function (a, s) { return a + Number(input[s.key] || 0); }, 0) / rated.length;
    document.getElementById('skillAvg').textContent = 'Avg ' + avg.toFixed(1) + ' / 10';
    sp.innerHTML = rated.slice().sort(function (a, b) { return Number(input[b.key]) - Number(input[a.key]); }).map(function (s) {
      const v = Number(input[s.key]) || 0;
      return '<div class="mb-3"><div class="d-flex justify-content-between small fw-semibold mb-1"><span>' + esc(s.label) + '</span><span>' + v + ' / 10</span></div>' +
             '<div class="cf-progress thin blue"><span data-value="' + (v * 10) + '"></span></div></div>';
    }).join('');
    CF.animateBars(sp);
  } else { sp.innerHTML = '<p class="text-muted-cf mb-0">No skill data stored for this prediction.</p>'; }
})();
