/* ==========================================================================
   CAREER FIT AI — shared frontend code
   - CareerFit.SKILLS        : the 10 assessed skills (single source of truth)
   - CareerFit.CAREERS       : static reference content for each career
                               (descriptions / skills / roadmap). NOT predictions.
   - CareerFit.store         : localStorage helpers (history, draft, user)
   - Global UI behaviour     : navbar, smooth scroll, reveal animation, toasts
   ========================================================================== */
(function (global) {
  'use strict';

  /* ------------------------------ Skills ------------------------------ */
  const SKILLS = [
    { key: 'python',              label: 'Python',               icon: 'bi-filetype-py',   group: 'tech', hint: 'Scripting, libraries, automation' },
    { key: 'java',                label: 'Java',                 icon: 'bi-cup-hot',       group: 'tech', hint: 'OOP, collections, backend apps' },
    { key: 'cpp',                 label: 'C++',                  icon: 'bi-braces',        group: 'tech', hint: 'DSA, memory, performance' },
    { key: 'machine_learning',    label: 'Machine Learning',     icon: 'bi-cpu',           group: 'tech', hint: 'Models, training, evaluation' },
    { key: 'data_science',        label: 'Data Science',         icon: 'bi-graph-up',      group: 'tech', hint: 'Analysis, statistics, visualisation' },
    { key: 'web_development',     label: 'Web Development',      icon: 'bi-globe2',        group: 'tech', hint: 'HTML, CSS, JS, frameworks' },
    { key: 'database_management', label: 'Database Management',  icon: 'bi-database',      group: 'tech', hint: 'SQL, schema design, queries' },
    { key: 'ui_ux',               label: 'UI/UX Design',         icon: 'bi-palette',       group: 'tech', hint: 'Wireframes, prototyping, usability' },
    { key: 'communication',       label: 'Communication Skills', icon: 'bi-chat-dots',     group: 'core', hint: 'Writing, presenting, teamwork' },
    { key: 'problem_solving',     label: 'Problem Solving',      icon: 'bi-puzzle',        group: 'core', hint: 'Logic, debugging, analytical thinking' }
  ];

  /* ------------------------------ Careers ------------------------------
     Static learning content only. Suitability percentages always come from
     the Flask /predict response — never from this file. */
  const CAREERS = [
    {
      slug: 'data-analyst', name: 'Data Analyst', icon: 'bi-bar-chart-line', aliases: ['data analyst', 'dataanalyst', 'analyst'],
      tagline: 'Turn raw data into decisions.',
      description: 'Data Analysts collect, clean and interpret data to uncover trends and answer business questions. They build reports and dashboards that help teams make evidence-based decisions.',
      overview: 'You will spend your time querying databases, cleaning messy datasets, running statistical analysis and presenting findings through dashboards and written insights. It is one of the most accessible entry points into the data field and a stepping stone to Data Science.',
      skills: [
        { label: 'SQL & Databases', key: 'database_management' }, { label: 'Python (pandas, NumPy)', key: 'python' },
        { label: 'Statistics & Data Science basics', key: 'data_science' }, { label: 'Data visualisation (Power BI / Tableau)', key: null }
      ],
      competencies: ['Analytical thinking', 'Attention to detail', 'Storytelling with data', 'Stakeholder communication', 'Curiosity'],
      competencyKeys: ['problem_solving', 'communication'],
      opportunities: { roles: ['Junior Data Analyst', 'Business Analyst', 'BI Developer', 'Reporting Analyst', 'Data Scientist (later)'], industries: ['Finance & Banking', 'E-commerce', 'Healthcare', 'Consulting', 'Telecom'] },
      roadmap: [
        { phase: 'Phase 1 · Foundations', title: 'Spreadsheets, SQL & statistics', items: ['Master Excel / Google Sheets functions and pivots', 'Learn SQL joins, aggregates and window functions', 'Refresh descriptive statistics and probability'] },
        { phase: 'Phase 2 · Core tools', title: 'Python for analysis', items: ['pandas, NumPy and Matplotlib / Seaborn', 'Clean and explore a public dataset end-to-end', 'Practise EDA notebooks'] },
        { phase: 'Phase 3 · Visualisation', title: 'Dashboards & storytelling', items: ['Build dashboards in Power BI or Tableau', 'Write short insight summaries for non-technical readers'] },
        { phase: 'Phase 4 · Portfolio', title: 'Real projects & applications', items: ['Publish 3 case-study projects on GitHub', 'Tailor your resume and start applying for internships'] }
      ],
      nextSteps: ['Complete a SQL practice track (LeetCode / HackerRank SQL).', 'Analyse a dataset from Kaggle and publish the notebook.', 'Build one dashboard and write a one-page insight summary.', 'Add your projects to LinkedIn and your resume.']
    },
    {
      slug: 'machine-learning-engineer', name: 'Machine Learning Engineer', icon: 'bi-cpu', aliases: ['machine learning engineer', 'ml engineer', 'mlengineer', 'ai engineer', 'ai ml engineer'],
      tagline: 'Build, train and ship intelligent systems.',
      description: 'Machine Learning Engineers design, train and deploy models that learn from data. They combine software engineering with statistics to put predictive systems into production.',
      overview: 'The role bridges research and engineering: preparing data pipelines, training and tuning models, evaluating them rigorously and deploying them as reliable services. Strong programming and maths foundations are essential.',
      skills: [
        { label: 'Python & ML libraries (scikit-learn, TensorFlow / PyTorch)', key: 'python' }, { label: 'Machine Learning algorithms', key: 'machine_learning' },
        { label: 'Data Science & statistics', key: 'data_science' }, { label: 'Databases & data pipelines', key: 'database_management' }, { label: 'Linear algebra, calculus & probability', key: null }
      ],
      competencies: ['Mathematical reasoning', 'Experimentation mindset', 'Model evaluation', 'Clean, testable code', 'Research literacy'],
      competencyKeys: ['problem_solving'],
      opportunities: { roles: ['ML Engineer', 'AI Engineer', 'Data Scientist', 'NLP / Computer Vision Engineer', 'MLOps Engineer'], industries: ['Technology', 'Healthcare', 'Fintech', 'Automotive', 'Retail'] },
      roadmap: [
        { phase: 'Phase 1 · Foundations', title: 'Maths & programming', items: ['Linear algebra, probability and statistics', 'Strong Python, NumPy and pandas'] },
        { phase: 'Phase 2 · Classical ML', title: 'Algorithms end-to-end', items: ['Regression, trees, Random Forests, SVM, clustering', 'Cross-validation, metrics and feature engineering'] },
        { phase: 'Phase 3 · Deep learning', title: 'Neural networks', items: ['PyTorch or TensorFlow basics', 'CNNs, RNNs / Transformers fundamentals'] },
        { phase: 'Phase 4 · Production', title: 'Deploy & monitor', items: ['Serve a model with Flask / FastAPI', 'Docker, experiment tracking and simple MLOps', 'Build 2–3 portfolio projects'] }
      ],
      nextSteps: ['Finish an introductory ML course and implement algorithms from scratch.', 'Enter a beginner Kaggle competition.', 'Deploy one trained model behind a REST API.', 'Read and summarise two ML papers.']
    },
    {
      slug: 'software-developer', name: 'Software Developer', icon: 'bi-code-slash', aliases: ['software developer', 'software engineer', 'softwaredeveloper', 'developer', 'sde'],
      tagline: 'Design and build reliable software.',
      description: 'Software Developers design, code, test and maintain applications. They solve problems with algorithms and clean architecture across desktop, mobile, backend and enterprise systems.',
      overview: 'Day to day you will write and review code, collaborate in agile teams, debug production issues and improve system design. Strong fundamentals in data structures, algorithms and at least one mainstream language are the core requirement.',
      skills: [
        { label: 'Java / C++ / Python (OOP)', key: 'java' }, { label: 'C++ & Data Structures / Algorithms', key: 'cpp' },
        { label: 'Databases & SQL', key: 'database_management' }, { label: 'Version control (Git) & testing', key: null }
      ],
      competencies: ['Problem solving', 'Code quality & review', 'Teamwork', 'Debugging', 'Continuous learning'],
      competencyKeys: ['problem_solving', 'communication'],
      opportunities: { roles: ['Software Engineer', 'Backend Developer', 'Application Developer', 'QA / SDET', 'Full-Stack Developer'], industries: ['IT Services', 'Product Companies', 'Banking', 'Gaming', 'Embedded Systems'] },
      roadmap: [
        { phase: 'Phase 1 · Fundamentals', title: 'Language & OOP', items: ['Pick Java, C++ or Python and master OOP', 'Learn Git and the command line'] },
        { phase: 'Phase 2 · DSA', title: 'Data structures & algorithms', items: ['Arrays, lists, trees, graphs, sorting, DP', 'Solve 100+ practice problems'] },
        { phase: 'Phase 3 · Systems', title: 'Databases & design', items: ['SQL and relational design', 'REST APIs, design patterns, unit testing'] },
        { phase: 'Phase 4 · Projects', title: 'Build & collaborate', items: ['Ship a full application with tests', 'Contribute to an open-source project'] }
      ],
      nextSteps: ['Solve one DSA problem every day for 30 days.', 'Build a CRUD application with authentication and tests.', 'Learn Git workflows (branches, pull requests).', 'Practise mock technical interviews.']
    },
    {
      slug: 'web-developer', name: 'Web Developer', icon: 'bi-globe2', aliases: ['web developer', 'webdeveloper', 'full stack developer', 'frontend developer', 'front end developer', 'web designer'],
      tagline: 'Create fast, accessible websites and web apps.',
      description: 'Web Developers build websites and web applications using HTML, CSS, JavaScript and server-side technologies, focusing on performance, accessibility and great user experience.',
      overview: 'You will turn designs into responsive interfaces, connect them to back-end services and databases, and keep applications fast and secure. The field evolves quickly, so learning habits matter as much as any single framework.',
      skills: [
        { label: 'HTML5, CSS3 & JavaScript', key: 'web_development' }, { label: 'UI/UX principles & responsive design', key: 'ui_ux' },
        { label: 'Databases & APIs', key: 'database_management' }, { label: 'A back-end language (Python / Node / Java)', key: 'python' }
      ],
      competencies: ['Attention to UI detail', 'Browser debugging', 'Collaboration with designers', 'Accessibility awareness', 'Time management'],
      competencyKeys: ['communication', 'problem_solving'],
      opportunities: { roles: ['Front-End Developer', 'Full-Stack Developer', 'WordPress / CMS Developer', 'Web Application Developer', 'Freelance Web Developer'], industries: ['Agencies', 'E-commerce', 'Media', 'SaaS', 'Education'] },
      roadmap: [
        { phase: 'Phase 1 · Core web', title: 'HTML, CSS, JavaScript', items: ['Semantic HTML and modern CSS (Flexbox, Grid)', 'JavaScript fundamentals and the DOM'] },
        { phase: 'Phase 2 · Frameworks', title: 'Responsive UI', items: ['Bootstrap or Tailwind, then a JS framework', 'Responsive and accessible layouts'] },
        { phase: 'Phase 3 · Back end', title: 'Servers & data', items: ['Flask / Express basics, REST APIs', 'SQL or NoSQL databases'] },
        { phase: 'Phase 4 · Deploy', title: 'Portfolio & launch', items: ['Deploy 3 projects with a custom domain', 'Learn Lighthouse performance and SEO basics'] }
      ],
      nextSteps: ['Clone a landing page pixel-perfectly.', 'Build a small full-stack app (login + CRUD).', 'Deploy it and add it to your portfolio site.', 'Audit one site for accessibility issues.']
    },
    {
      slug: 'cloud-architect', name: 'Cloud Architect', icon: 'bi-cloud-check', aliases: ['cloud architect', 'cloudarchitect', 'cloud engineer', 'devops engineer'],
      tagline: 'Design scalable, secure cloud infrastructure.',
      description: 'Cloud Architects design and oversee cloud-based systems on platforms such as AWS, Azure and Google Cloud, balancing scalability, reliability, security and cost.',
      overview: 'This is usually a mid-career destination: you start in development, systems or DevOps and grow into designing whole-system architectures, migration strategies and governance across cloud services.',
      skills: [
        { label: 'Cloud platforms (AWS / Azure / GCP)', key: null }, { label: 'Networking & security fundamentals', key: null },
        { label: 'Databases & storage', key: 'database_management' }, { label: 'Scripting & automation (Python)', key: 'python' }
      ],
      competencies: ['Systems thinking', 'Technical communication', 'Cost & risk awareness', 'Documentation', 'Leadership'],
      competencyKeys: ['problem_solving', 'communication'],
      opportunities: { roles: ['Cloud Engineer', 'Solutions Architect', 'DevOps Engineer', 'Site Reliability Engineer', 'Cloud Consultant'], industries: ['Enterprise IT', 'Fintech', 'Telecom', 'Government', 'SaaS'] },
      roadmap: [
        { phase: 'Phase 1 · Foundations', title: 'Linux, networking, scripting', items: ['Linux administration and shell scripting', 'TCP/IP, DNS, HTTP and firewalls'] },
        { phase: 'Phase 2 · Cloud basics', title: 'Pick one provider', items: ['Compute, storage, networking and IAM', 'Earn an entry-level cloud certification'] },
        { phase: 'Phase 3 · Automation', title: 'IaC & containers', items: ['Terraform / CloudFormation', 'Docker and Kubernetes basics, CI/CD'] },
        { phase: 'Phase 4 · Architecture', title: 'Design for scale', items: ['Study well-architected frameworks', 'Design and document a multi-tier solution'] }
      ],
      nextSteps: ['Create a free-tier cloud account and host a simple web app.', 'Study for an associate-level certification.', 'Containerise one of your projects with Docker.', 'Draw an architecture diagram for a real app.']
    },
    {
      slug: 'cybersecurity-analyst', name: 'Cybersecurity Analyst', icon: 'bi-shield-lock', aliases: ['cybersecurity analyst', 'cyber security analyst', 'security analyst', 'cybersecurity', 'information security analyst'],
      tagline: 'Protect systems, data and people.',
      description: 'Cybersecurity Analysts monitor systems for threats, investigate incidents and implement safeguards that protect an organisation’s networks, applications and data.',
      overview: 'You will monitor logs and alerts, assess vulnerabilities, respond to incidents and help teams follow secure practices. Curiosity about how systems break is as valuable as knowing how they work.',
      skills: [
        { label: 'Networking & operating systems', key: null }, { label: 'Python scripting for security tasks', key: 'python' },
        { label: 'Databases & access control', key: 'database_management' }, { label: 'Security tools (SIEM, Wireshark, Nmap)', key: null }
      ],
      competencies: ['Analytical mindset', 'Ethical judgement', 'Incident communication', 'Persistence', 'Attention to detail'],
      competencyKeys: ['problem_solving', 'communication'],
      opportunities: { roles: ['SOC Analyst', 'Security Analyst', 'Vulnerability Analyst', 'Penetration Tester (later)', 'GRC Analyst'], industries: ['Banking', 'Government & Defence', 'Healthcare', 'IT Services', 'Telecom'] },
      roadmap: [
        { phase: 'Phase 1 · Foundations', title: 'IT & networking', items: ['Networking, Linux and Windows basics', 'Core security concepts (CIA triad, threats)'] },
        { phase: 'Phase 2 · Tools', title: 'Hands-on security', items: ['Wireshark, Nmap, Burp Suite basics', 'Practise in labs like TryHackMe / HackTheBox'] },
        { phase: 'Phase 3 · Defence', title: 'Monitoring & response', items: ['SIEM concepts and log analysis', 'Incident response lifecycle'] },
        { phase: 'Phase 4 · Credentials', title: 'Certify & specialise', items: ['Security+ or equivalent entry certification', 'Write up lab walkthroughs for your portfolio'] }
      ],
      nextSteps: ['Complete a beginner learning path on a security lab platform.', 'Set up a home lab with virtual machines.', 'Learn to read firewall and web-server logs.', 'Plan for an entry-level security certification.']
    },
    {
      slug: 'ui-ux-designer', name: 'UI/UX Designer', icon: 'bi-palette', aliases: ['ui ux designer', 'uiux designer', 'ux designer', 'ui designer', 'product designer'],
      tagline: 'Design products people love to use.',
      description: 'UI/UX Designers research user needs, then design intuitive, accessible and visually polished interfaces for websites and apps.',
      overview: 'The work cycles through research, wireframing, prototyping and usability testing. You collaborate closely with developers and product managers to ship experiences that are both beautiful and easy to use.',
      skills: [
        { label: 'UI/UX design & prototyping (Figma)', key: 'ui_ux' }, { label: 'HTML/CSS understanding', key: 'web_development' },
        { label: 'User research & usability testing', key: null }, { label: 'Design systems & accessibility', key: null }
      ],
      competencies: ['Empathy for users', 'Visual communication', 'Presentation & feedback', 'Iterative thinking', 'Collaboration'],
      competencyKeys: ['communication', 'problem_solving'],
      opportunities: { roles: ['UI Designer', 'UX Designer', 'Product Designer', 'UX Researcher', 'Interaction Designer'], industries: ['Product & SaaS', 'Agencies', 'E-commerce', 'Mobile Apps', 'Fintech'] },
      roadmap: [
        { phase: 'Phase 1 · Design basics', title: 'Principles', items: ['Typography, colour, layout and hierarchy', 'Learn Figma'] },
        { phase: 'Phase 2 · UX process', title: 'Research to wireframes', items: ['User interviews, personas, journey maps', 'Low- and high-fidelity wireframes'] },
        { phase: 'Phase 3 · Prototyping', title: 'Test & iterate', items: ['Interactive prototypes', 'Run usability tests and refine'] },
        { phase: 'Phase 4 · Portfolio', title: 'Case studies', items: ['Publish 2–3 detailed case studies', 'Redesign an existing app as a practice project'] }
      ],
      nextSteps: ['Redesign one screen of an app you use daily in Figma.', 'Interview three users about a problem and map the journey.', 'Study WCAG accessibility guidelines.', 'Publish a case study on a portfolio site.']
    }
  ];

  /* ---------------------------- Helpers ---------------------------- */
  function slugify(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ''); }

  /** Find catalog entry for a name returned by the backend (tolerant of formatting). */
  function findCareer(name) {
    const n = slugify(name);
    if (!n) return null;
    for (let i = 0; i < CAREERS.length; i++) {
      const c = CAREERS[i];
      if (slugify(c.name) === n || c.slug.replace(/-/g, '') === n) return c;
      for (let j = 0; j < c.aliases.length; j++) if (slugify(c.aliases[j]) === n) return c;
    }
    return null;
  }
  function careerBySlug(slug) { return CAREERS.find(function (c) { return c.slug === slug; }) || null; }

  /** Catalog entry, or a neutral fallback for roles unknown to the catalog. */
  function careerInfo(name) {
    const known = findCareer(name);
    if (known) return known;
    return {
      slug: '', name: name, icon: 'bi-briefcase', tagline: 'Recommended by the model.',
      description: 'This role was recommended by the prediction model based on your academic score and skill profile.',
      skills: [], competencies: [], opportunities: { roles: [], industries: [] }, roadmap: [], nextSteps: []
    };
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtPct(n) { return (Math.round(n * 10) / 10).toFixed(1).replace(/\.0$/, '') + '%'; }
  function fmtDate(ts) {
    try { return new Date(ts).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return ''; }
  }
  function initials(name) {
    const p = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!p.length) return 'S';
    return (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
  }
  /** Skill score (0-10) -> level label + css class. */
  function levelFor(score) {
    const s = Number(score) || 0;
    if (s <= 0) return { label: 'Not rated', cls: 'level-0' };
    if (s <= 3) return { label: 'Beginner', cls: 'level-1' };
    if (s <= 6) return { label: 'Intermediate', cls: 'level-2' };
    if (s <= 8) return { label: 'Advanced', cls: 'level-3' };
    return { label: 'Expert', cls: 'level-4' };
  }
  /** Profile completion (0-100): name + CGPA + each skill rated above 0. */
  function profileCompletion(input) {
    if (!input) return 0;
    let done = 0;
    if (input.name && String(input.name).trim().length >= 2) done++;
    if (input.cgpa !== '' && input.cgpa != null && isFinite(input.cgpa) && Number(input.cgpa) >= 0 && Number(input.cgpa) <= 10) done++;
    SKILLS.forEach(function (s) { if (Number(input[s.key]) > 0) done++; });
    return Math.round((done / (SKILLS.length + 2)) * 100);
  }

  /* ---------------------------- Storage ---------------------------- */
  const KEYS = { history: 'cf_history_v1', draft: 'cf_draft_v1', user: 'cf_user_v1' };
  const MAX_HISTORY = 10;

  function read(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  }
  function remove(key) { try { localStorage.removeItem(key); } catch (e) { /* ignore */ } }

  const store = {
    getHistory: function () { const h = read(KEYS.history, []); return Array.isArray(h) ? h : []; },
    /** entry: { input, recommendations } — id + timestamp are added here. */
    addResult: function (entry) {
      const record = Object.assign({ id: String(Date.now()), ts: Date.now() }, entry);
      const h = store.getHistory(); h.unshift(record);
      write(KEYS.history, h.slice(0, MAX_HISTORY));
      return record;
    },
    getResult: function (id) {
      const h = store.getHistory();
      return id ? (h.find(function (r) { return r.id === id; }) || null) : (h[0] || null);
    },
    clearHistory: function () { remove(KEYS.history); },
    getDraft: function () { return read(KEYS.draft, null); },
    saveDraft: function (d) { write(KEYS.draft, d); },
    clearDraft: function () { remove(KEYS.draft); },
    getUser: function () { return read(KEYS.user, null); },
    setUser: function (u) { write(KEYS.user, u); },
    clearUser: function () { remove(KEYS.user); }
  };

  /* ------------------------------ Toasts ------------------------------ */
  function toast(message, type) {
    let stack = document.getElementById('toastStack');
    if (!stack) { stack = document.createElement('div'); stack.id = 'toastStack'; stack.className = 'toast-stack'; stack.setAttribute('aria-live', 'polite'); document.body.appendChild(stack); }
    const icons = { success: 'bi-check-circle-fill', error: 'bi-exclamation-triangle-fill', info: 'bi-info-circle-fill' };
    const t = document.createElement('div');
    t.className = 'cf-toast ' + (type || 'info');
    t.innerHTML = '<i class="bi ' + (icons[type] || icons.info) + '"></i><span>' + escapeHtml(message) + '</span>';
    stack.appendChild(t);
    setTimeout(function () { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(function () { t.remove(); }, 320); }, 3600);
  }

  /** Animate any .cf-progress > span with data-value (0-100). */
  function animateBars(root) {
    (root || document).querySelectorAll('.cf-progress > span[data-value]').forEach(function (el) {
      requestAnimationFrame(function () { requestAnimationFrame(function () { el.style.width = Math.max(0, Math.min(100, el.dataset.value)) + '%'; }); });
    });
  }

  global.CareerFit = {
    SKILLS: SKILLS, CAREERS: CAREERS, store: store,
    findCareer: findCareer, careerBySlug: careerBySlug, careerInfo: careerInfo,
    escapeHtml: escapeHtml, fmtPct: fmtPct, fmtDate: fmtDate, initials: initials,
    levelFor: levelFor, profileCompletion: profileCompletion, toast: toast, animateBars: animateBars
  };

  /* ------------------------- Global UI behaviour ------------------------- */
  document.addEventListener('DOMContentLoaded', function () {
    // footer year
    document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

    // navbar shadow on scroll + back-to-top
    const nav = document.querySelector('.cf-navbar');
    const backTop = document.getElementById('backToTop');
    function onScroll() {
      if (nav) nav.classList.toggle('scrolled', window.scrollY > 8);
      if (backTop) backTop.classList.toggle('show', window.scrollY > 600);
    }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    if (backTop) backTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

    // smooth scrolling for same-page anchors + close mobile menu after click
    document.querySelectorAll('a[href^="#"], a[href^="/#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        const href = a.getAttribute('href');
        const hash = href.indexOf('#') >= 0 ? href.slice(href.indexOf('#')) : '';
        const onHome = href[0] === '#' || window.location.pathname === '/';
        if (!hash || hash === '#' || !onHome) return;
        const target = document.querySelector(hash);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        history.replaceState(null, '', hash);
        const menu = document.getElementById('mainNav');
        if (menu && menu.classList.contains('show') && global.bootstrap) global.bootstrap.Collapse.getOrCreateInstance(menu).hide();
      });
    });

    // scroll-spy for home page sections
    const spyLinks = document.querySelectorAll('.cf-navbar [data-spy]');
    if (spyLinks.length && 'IntersectionObserver' in window) {
      const map = {}; spyLinks.forEach(function (l) { map[l.dataset.spy] = l; });
      const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting && map[en.target.id]) {
            spyLinks.forEach(function (l) { l.classList.remove('active'); });
            map[en.target.id].classList.add('active');
          }
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      Object.keys(map).forEach(function (id) { const s = document.getElementById(id); if (s) io.observe(s); });
    }

    // reveal-on-scroll
    const reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      const ro = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); ro.unobserve(en.target); } });
      }, { threshold: 0.12 });
      reveals.forEach(function (el) { ro.observe(el); });
    } else { reveals.forEach(function (el) { el.classList.add('in'); }); }

    // login state in navbar
    const user = store.getUser();
    document.querySelectorAll('[data-login-link]').forEach(function (a) {
      if (user && user.name) { a.innerHTML = '<i class="bi bi-person-circle me-1"></i>' + escapeHtml(user.name.split(' ')[0]); a.setAttribute('href', '/dashboard'); }
    });

    // logout buttons
    document.querySelectorAll('[data-logout]').forEach(function (b) {
      b.addEventListener('click', function () { store.clearUser(); toast('You have been signed out.', 'info'); setTimeout(function () { window.location.href = '/'; }, 600); });
    });

    // generic confirm-less "print" buttons
    document.querySelectorAll('[data-print]').forEach(function (b) { b.addEventListener('click', function () { window.print(); }); });
  });
})(window);
