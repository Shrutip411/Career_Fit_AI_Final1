/* ==========================================================================
   CAREER FIT AI — Career details page
   /career-details            -> library of all careers
   /career-details?career=slug -> full detail view (static content from main.js)
   The "match" badge and per-skill bars use the student's REAL stored data.
   ========================================================================== */
(function () {
  'use strict';
  const CF = window.CareerFit;
  const lib = document.getElementById('libraryView');
  if (!lib) return;
  const esc = CF.escapeHtml;
  const params = new URLSearchParams(window.location.search);
  const career = CF.careerBySlug(params.get('career'));

  /* ------------------------------ library ------------------------------ */
  if (!career) {
    lib.classList.remove('d-none');
    const last = CF.store.getResult();
    const scores = {};
    if (last) last.recommendations.forEach(function (r) { const c = CF.findCareer(r.name); if (c) scores[c.slug] = r; });
    document.getElementById('libraryGrid').innerHTML = CF.CAREERS.map(function (c, i) {
      const r = scores[c.slug];
      return '<div class="col-md-6 col-lg-4 reveal" data-delay="' + (i % 3 + 1) + '"><a class="cf-card career-pick hoverable" href="/career-details?career=' + c.slug + '">' +
        '<span class="icon-tile"><i class="bi ' + c.icon + '"></i></span>' +
        '<div class="flex-grow-1"><h3>' + esc(c.name) + '</h3><p>' + esc(c.tagline) + '</p>' +
        (r ? '<span class="pill violet mt-2">#' + r.rank + ' in your results · ' + CF.fmtPct(r.probability) + '</span>' : '') + '</div>' +
        '<i class="bi bi-chevron-right text-muted-cf"></i></a></div>';
    }).join('');
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
    return;
  }

  /* ------------------------------ detail ------------------------------ */
  document.getElementById('detailView').classList.remove('d-none');
  document.title = career.name + ' – Career Fit AI';
  document.getElementById('crumbName').textContent = career.name;
  document.getElementById('cIcon').className = 'bi ' + career.icon;
  document.getElementById('cName').textContent = career.name;
  document.getElementById('cTagline').textContent = career.tagline;
  document.getElementById('cDesc').textContent = career.description;
  document.getElementById('cOverview').textContent = career.overview;

  const record = CF.store.getResult(params.get('from'));
  const input = record ? record.input : (CF.store.getDraft() || null);
  const hit = record ? record.recommendations.find(function (r) { const c = CF.findCareer(r.name); return c && c.slug === career.slug; }) : null;
  document.getElementById('cBadges').innerHTML = hit
    ? '<span class="pill violet"><i class="bi bi-trophy-fill"></i>#' + hit.rank + ' in your results</span><span class="pill green">' + CF.fmtPct(hit.probability) + ' suitability</span>'
    : '<span class="pill gray">Career profile</span>';

  // Required technical skills (with the student's own rating where we have one)
  const hasInput = !!input;
  document.getElementById('skillNote').textContent = hasInput ? 'Your rating shown' : 'Take the assessment to compare';
  document.getElementById('cSkills').innerHTML = career.skills.map(function (s) {
    const v = hasInput && s.key ? Number(input[s.key]) : null;
    const right = (v !== null && isFinite(v))
      ? '<div class="bar"><div class="cf-progress thin"><span data-value="' + (v * 10) + '"></span></div></div><small>' + v + '/10</small>'
      : '<small style="width:auto" class="pill gray">' + (s.key ? 'Not rated' : 'Not assessed') + '</small>';
    return '<div class="req-skill"><span class="nm">' + esc(s.label) + '</span>' + right + '</div>';
  }).join('');
  CF.animateBars(document.getElementById('cSkills'));

  // Competencies
  document.getElementById('cComp').innerHTML = career.competencies.map(function (c) { return '<span class="pill me-1 mb-2">' + esc(c) + '</span>'; }).join('');
  const you = hasInput ? career.competencyKeys.map(function (k) {
    const s = CF.SKILLS.find(function (x) { return x.key === k; }); const v = Number(input[k]);
    return s && isFinite(v) ? '<div class="req-skill"><span class="nm">Your ' + esc(s.label) + '</span><div class="bar"><div class="cf-progress thin green"><span data-value="' + (v * 10) + '"></span></div></div><small>' + v + '/10</small></div>' : '';
  }).join('') : '';
  document.getElementById('cCompYou').innerHTML = you;
  CF.animateBars(document.getElementById('cCompYou'));

  // Opportunities
  document.getElementById('cRoles').innerHTML = career.opportunities.roles.map(function (r) { return '<span class="skill-chip">' + esc(r) + '</span>'; }).join('');
  document.getElementById('cIndustries').innerHTML = career.opportunities.industries.map(function (r) { return '<span class="pill gray me-1 mb-2">' + esc(r) + '</span>'; }).join('');

  // Roadmap
  document.getElementById('cRoadmap').innerHTML = career.roadmap.map(function (p) {
    return '<div class="cf-card t-item hoverable"><div class="phase">' + esc(p.phase) + '</div><h3 class="h6 mb-0 mt-1">' + esc(p.title) + '</h3><ul>' +
      p.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul></div>';
  }).join('');

  // Next steps
  document.getElementById('cNext').innerHTML = career.nextSteps.map(function (t, i) {
    return '<div class="next-step"><span class="n">' + (i + 1) + '</span><span>' + esc(t) + '</span></div>';
  }).join('');
})();
