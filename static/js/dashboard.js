/* ==========================================================================
   CAREER FIT AI — Dashboard
   Everything shown here comes from the student's own saved assessments
   (localStorage, written by assessment.js after a successful /predict call).
   ========================================================================== */
(function () {
  'use strict';
  const CF = window.CareerFit;
  if (!document.getElementById('historyBody')) return;
  const esc = CF.escapeHtml;
  const $ = function (id) { return document.getElementById(id); };

  function render() {
    const history = CF.store.getHistory();
    const latest = history[0] || null;
    const user = CF.store.getUser();
    const input = latest ? latest.input : (CF.store.getDraft() || null);
    const name = (latest && latest.input.name) || (user && user.name) || 'Student';
    const first = name.split(' ')[0];

    // names / avatars
    $('sideName').textContent = name; $('profName').textContent = name;
    $('sideAvatar').textContent = CF.initials(name); $('profAvatar').textContent = CF.initials(name);
    $('welcomeTitle').textContent = 'Welcome back, ' + first + '!';
    $('welcomeStatus').textContent = latest ? 'Last assessment ' + CF.fmtDate(latest.ts) : 'Ready to start';
    $('welcomeSub').textContent = latest
      ? 'Your best-fit career is ' + latest.recommendations[0].name + '. Retake the assessment any time your skills change.'
      : 'Complete your first assessment to unlock personalised career recommendations.';

    // stat cards
    const rated = input ? CF.SKILLS.filter(function (s) { return Number(input[s.key]) > 0; }).length : 0;
    $('statSkills').textContent = rated;
    const pct = CF.profileCompletion(input);
    $('statCompletionText').textContent = pct + '%';
    const bar = $('statCompletionBar'); bar.dataset.value = pct; CF.animateBars(bar.parentElement);
    $('statCount').textContent = history.length;
    if (latest) {
      const top = latest.recommendations[0];
      $('statTop').textContent = top.name; $('statTopPct').textContent = CF.fmtPct(top.probability) + ' suitability';
    }

    // recommendations
    const rl = $('recList');
    if (!latest) {
      rl.innerHTML = '<div class="empty-state"><span class="icon-tile"><i class="bi bi-compass"></i></span><h3 class="h5">No recommendations yet</h3><p>Take the 2-minute assessment to see your top 3 careers.</p><a href="/assessment" class="btn btn-ai">Analyze My Career</a></div>';
      $('viewResultsLink').classList.add('d-none');
    } else {
      $('viewResultsLink').classList.remove('d-none');
      rl.innerHTML = latest.recommendations.map(function (r) {
        const info = CF.careerInfo(r.name);
        const link = info.slug ? '/career-details?career=' + info.slug + '&from=' + latest.id : '/career-details';
        return '<a href="' + link + '" class="d-flex align-items-center gap-3 p-3 mb-2 rounded-3 text-reset" style="border:1px solid var(--cf-border);transition:background .2s" onmouseover="this.style.background=\'#f8fafc\'" onmouseout="this.style.background=\'\'">' +
          '<span class="rank-badge" style="' + (r.rank === 1 ? 'background:var(--cf-gradient);color:#fff' : '') + '">#' + r.rank + '</span>' +
          '<div class="flex-grow-1"><div class="d-flex justify-content-between mb-1"><span class="fw-bold">' + esc(r.name) + '</span><span class="fw-bold" style="color:var(--cf-violet)">' + CF.fmtPct(r.probability) + '</span></div>' +
          '<div class="cf-progress thin"><span data-value="' + r.probability + '"></span></div></div><i class="bi bi-chevron-right text-muted-cf"></i></a>';
      }).join('');
      CF.animateBars(rl);
    }

    // profile card
    if (latest) {
      $('profMeta').textContent = 'CGPA ' + Number(latest.input.cgpa).toString();
      $('profCgpa').textContent = Number(latest.input.cgpa).toString() + ' / 10';
      const rs = CF.SKILLS.filter(function (s) { return latest.input[s.key] !== undefined; });
      $('profAvg').textContent = (rs.reduce(function (a, s) { return a + Number(latest.input[s.key] || 0); }, 0) / (rs.length || 1)).toFixed(1) + ' / 10';
      $('profLast').textContent = CF.fmtDate(latest.ts);
      const top = CF.SKILLS.filter(function (s) { return Number(latest.input[s.key]) > 0; })
        .sort(function (a, b) { return latest.input[b.key] - latest.input[a.key]; }).slice(0, 4);
      $('profSkills').innerHTML = top.map(function (s) { return '<span class="skill-chip">' + esc(s.label) + ' · ' + latest.input[s.key] + '</span>'; }).join('') || '<span class="text-muted-cf small">No skills rated.</span>';
    }

    // history
    const hb = $('historyBody');
    if (!history.length) {
      hb.innerHTML = '<div class="empty-state"><span class="icon-tile"><i class="bi bi-clock-history"></i></span><h3 class="h5">No history yet</h3><p>Your past predictions will be listed here.</p></div>';
      $('clearHistory').classList.add('d-none');
    } else {
      $('clearHistory').classList.remove('d-none');
      hb.innerHTML = '<div class="table-responsive"><table class="table table-cf align-middle"><thead><tr><th>Date</th><th>Student</th><th>Top career</th><th>Match</th><th>2nd / 3rd</th><th class="text-end">Action</th></tr></thead><tbody>' +
        history.map(function (h) {
          const t = h.recommendations;
          return '<tr><td class="text-nowrap">' + CF.fmtDate(h.ts) + '</td><td>' + esc(h.input.name) + '</td>' +
            '<td class="fw-semibold">' + esc(t[0].name) + '</td><td><span class="pill violet">' + CF.fmtPct(t[0].probability) + '</span></td>' +
            '<td class="text-muted-cf small">' + t.slice(1).map(function (x) { return esc(x.name) + ' (' + CF.fmtPct(x.probability) + ')'; }).join(', ') + '</td>' +
            '<td class="text-end"><a class="btn btn-ghost btn-sm" href="/results?id=' + encodeURIComponent(h.id) + '">View</a></td></tr>';
        }).join('') + '</tbody></table></div>';
    }
  }

  $('clearHistory').addEventListener('click', function () {
    if (!window.confirm('Delete all saved prediction history from this browser?')) return;
    CF.store.clearHistory(); render(); CF.toast('History cleared.', 'info');
  });

  // sidebar "Prediction History" anchor should also close the offcanvas on mobile
  document.querySelectorAll('#appSidebar a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function () {
      const el = document.getElementById('appSidebar');
      if (window.bootstrap && el.classList.contains('show')) window.bootstrap.Offcanvas.getOrCreateInstance(el).hide();
    });
  });

  render();
})();
