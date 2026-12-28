/* NetEng Academy — Standalone Public Portfolio Demo Logic
 * Zero network calls · Zero external deps · Safe DOM creation (no innerHTML injection)
 * Isolated browser storage key: neteng_public_demo_v1
 */
(function () {
  'use strict';

  const CONTENT = window.DEMO_CONTENT;
  const STORAGE_KEY = CONTENT.meta.storageKey;
  const VALID_VIEWS = new Set(['dashboard', 'topics', 'lab', 'incident', 'quiz']);
  const ORIGIN_RANK = { IGP: 3, EGP: 2, INCOMPLETE: 1 };

  let toastTimer = null;

  function defaultState() {
    return {
      version: 1,
      theme: null, // null = follow system, 'dark', or 'light'
      completedTopics: [],
      bookmarkedTopics: [],
      labExplored: { lpm: false, bgp: false },
      incident: {
        probesRun: [],
        hypothesisId: null,
        remediationId: null,
        solved: false
      },
      quiz: {
        answers: {},
        submitted: false,
        score: null
      }
    };
  }

  function loadState() {
    const base = defaultState();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) return base;
      return {
        version: 1,
        theme: parsed.theme === 'dark' || parsed.theme === 'light' ? parsed.theme : null,
        completedTopics: Array.isArray(parsed.completedTopics) ? parsed.completedTopics.filter(Boolean) : [],
        bookmarkedTopics: Array.isArray(parsed.bookmarkedTopics) ? parsed.bookmarkedTopics.filter(Boolean) : [],
        labExplored: {
          lpm: Boolean(parsed.labExplored && parsed.labExplored.lpm),
          bgp: Boolean(parsed.labExplored && parsed.labExplored.bgp)
        },
        incident: {
          probesRun: Array.isArray(parsed.incident && parsed.incident.probesRun) ? parsed.incident.probesRun.filter(Boolean) : [],
          hypothesisId: parsed.incident && typeof parsed.incident.hypothesisId === 'string' ? parsed.incident.hypothesisId : null,
          remediationId: parsed.incident && typeof parsed.incident.remediationId === 'string' ? parsed.incident.remediationId : null,
          solved: Boolean(parsed.incident && parsed.incident.solved)
        },
        quiz: {
          answers: parsed.quiz && parsed.quiz.answers && typeof parsed.quiz.answers === 'object' ? parsed.quiz.answers : {},
          submitted: Boolean(parsed.quiz && parsed.quiz.submitted),
          score: parsed.quiz && typeof parsed.quiz.score === 'number' ? parsed.quiz.score : null
        }
      };
    } catch {
      return base;
    }
  }

  let state = loadState();
  let currentView = resolveHashView();
  let labTab = 'lpm';
  let lpmInput = '198.51.100.70';
  let bgpA = { ...CONTENT.bgpPresets[0].a };
  let bgpB = { ...CONTENT.bgpPresets[0].b };

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage unavailable (private mode or blocked) — demo remains fully functional in memory
    }
  }

  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === undefined || v === false) continue;
        if (k === 'className') node.className = v;
        else if (k === 'textContent') node.textContent = v;
        else if (k.startsWith('on') && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else if (v === true) {
          node.setAttribute(k, '');
        } else {
          node.setAttribute(k, String(v));
        }
      }
    }
    for (const c of children) {
      if (c === null || c === undefined || c === false) continue;
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return node;
  }

  function svgEl(tag, attrs, ...children) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === undefined) continue;
        node.setAttribute(k, String(v));
      }
    }
    for (const c of children) {
      if (c) node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return node;
  }

  function showToast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('visible'), 2400);
  }

  function getSystemScheme() {
    try {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  }

  function applyTheme() {
    const meta = document.querySelector('meta[name="color-scheme"]');
    const label = document.getElementById('theme-label');
    const btn = document.getElementById('theme-toggle');
    const rendered = state.theme || getSystemScheme();
    if (state.theme === 'dark' || state.theme === 'light') {
      document.documentElement.setAttribute('data-theme', state.theme);
      if (meta) meta.setAttribute('content', state.theme);
    } else {
      document.documentElement.removeAttribute('data-theme');
      if (meta) meta.setAttribute('content', 'dark light');
    }
    const nextAction = rendered === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
    if (label) label.textContent = nextAction;
    if (btn) btn.setAttribute('aria-label', nextAction);
  }

  function toggleTheme() {
    const sys = getSystemScheme();
    const current = state.theme || sys;
    const target = current === 'dark' ? 'light' : 'dark';
    state.theme = target === sys ? null : target;
    saveState();
    applyTheme();
    showToast(target === 'light' ? 'Light theme enabled' : 'Dark theme enabled');
  }

  function resolveHashView() {
    const raw = (window.location.hash || '#dashboard').replace(/^#\/?/, '').trim();
    return VALID_VIEWS.has(raw) ? raw : 'dashboard';
  }

  function navigate(view, focusHeading) {
    if (!VALID_VIEWS.has(view)) view = 'dashboard';
    currentView = view;
    if (window.location.hash !== `#${view}`) {
      window.location.hash = `#${view}`;
    }
    render();
    if (focusHeading) {
      const h = document.getElementById('main-heading');
      if (h) h.focus();
    }
    window.scrollTo(0, 0);
  }

  function updateNavHighlight() {
    document.querySelectorAll('[data-view]').forEach((btn) => {
      if (btn.dataset.view === currentView) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });
  }

  /* ── IPv4 & LPM Helper ──────────────────────────────────────────────── */
  function parseIpv4(ipStr) {
    const parts = String(ipStr || '').trim().split('.');
    if (parts.length !== 4) return null;
    let num = 0;
    for (const p of parts) {
      if (!/^\d{1,3}$/.test(p)) return null;
      const n = Number(p);
      if (n < 0 || n > 255) return null;
      num = (num * 256) + n;
    }
    return num >>> 0;
  }

  function prefixMatches(ipInt, prefixStr) {
    const [addr, lenStr] = prefixStr.split('/');
    const base = parseIpv4(addr);
    const len = Number(lenStr);
    if (base === null || Number.isNaN(len) || len < 0 || len > 32) return { match: false, len: -1 };
    if (len === 0) return { match: true, len: 0 };
    const mask = (0xffffffff << (32 - len)) >>> 0;
    return { match: ((ipInt & mask) >>> 0) === ((base & mask) >>> 0), len };
  }

  /* ── BGP Decision Engine ────────────────────────────────────────────── */
  function evaluateBgp(a, b) {
    const steps = [];
    const checks = [
      {
        label: '1. Highest Weight (Cisco/local)',
        valA: a.weight, valB: b.weight,
        cmp: a.weight - b.weight,
        explain: (w, l) => `${w.name} has higher Weight (${w.weight} vs ${l.weight}).`
      },
      {
        label: '2. Highest LOCAL_PREF',
        valA: a.localPref, valB: b.localPref,
        cmp: a.localPref - b.localPref,
        explain: (w, l) => `${w.name} has higher LOCAL_PREF (${w.localPref} vs ${l.localPref}).`
      },
      {
        label: '3. Shortest AS_PATH',
        valA: a.asPathLen, valB: b.asPathLen,
        cmp: b.asPathLen - a.asPathLen,
        explain: (w, l) => `${w.name} has a shorter AS_PATH (${w.asPathLen} vs ${l.asPathLen} AS hops).`
      },
      {
        label: '4. Lowest Origin (IGP < EGP < ?)',
        valA: a.origin, valB: b.origin,
        cmp: (ORIGIN_RANK[a.origin] || 0) - (ORIGIN_RANK[b.origin] || 0),
        explain: (w, l) => `${w.name} has preferred Origin code (${w.origin} vs ${l.origin}).`
      },
      {
        label: '5. Lowest MED',
        valA: a.med, valB: b.med,
        cmp: b.med - a.med,
        explain: (w, l) => `${w.name} has lower MED (${w.med} vs ${l.med}; note: normally compared across same neighbor AS unless always-compare-med is enabled).`
      },
      {
        label: '6. eBGP over iBGP',
        valA: a.ebgp ? 'eBGP' : 'iBGP', valB: b.ebgp ? 'eBGP' : 'iBGP',
        cmp: Number(a.ebgp) - Number(b.ebgp),
        explain: (w) => `${w.name} is learned via eBGP, preferred over iBGP.`
      },
      {
        label: '7. Lowest IGP metric to next-hop',
        valA: a.igpMetric, valB: b.igpMetric,
        cmp: b.igpMetric - a.igpMetric,
        explain: (w, l) => `${w.name} has lower IGP cost to next-hop (${w.igpMetric} vs ${l.igpMetric}).`
      }
    ];

    let winner = null;
    let reason = 'All evaluated attributes tie — router falls back to oldest eBGP path / lowest Router-ID / lowest neighbor IP.';
    for (const c of checks) {
      if (winner) {
        steps.push(`${c.label}: skipped (already decided)`);
        continue;
      }
      if (c.cmp === 0) {
        steps.push(`${c.label}: TIE (${c.valA} vs ${c.valB})`);
      } else {
        winner = c.cmp > 0 ? 'A' : 'B';
        const w = winner === 'A' ? a : b;
        const l = winner === 'A' ? b : a;
        reason = c.explain(w, l);
        steps.push(`${c.label}: WINNER → ${w.name} (${c.valA} vs ${c.valB})`);
      }
    }
    return { winner, reason, steps };
  }

  /* ── Shared Components ──────────────────────────────────────────────── */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast('Copied snippet to clipboard'),
        () => showToast('Copy blocked by browser context')
      );
    } else {
      showToast('Clipboard API unavailable in this browser context');
    }
  }

  function makeCliBox(label, code) {
    return el('div', { className: 'cli-box' },
      el('div', { className: 'cli-box-header' },
        el('span', { textContent: label }),
        el('button', {
          type: 'button',
          className: 'cli-copy-btn',
          textContent: 'Copy',
          onClick: () => copyText(code)
        })
      ),
      el('pre', { className: 'cli-pre', tabindex: '0' },
        el('code', { textContent: code })
      )
    );
  }

  /* ── Views ──────────────────────────────────────────────────────────── */
  function renderDashboard() {
    const completedCount = state.completedTopics.length;
    const totalTopics = CONTENT.topics.length;
    const labCount = Number(state.labExplored.lpm) + Number(state.labExplored.bgp);
    const tshootText = state.incident.solved ? 'Solved' : `${state.incident.probesRun.length}/4 probes`;
    const quizText = state.quiz.submitted && state.quiz.score !== null
      ? `${state.quiz.score} / ${CONTENT.quiz.length}`
      : 'Not taken';
    const full = CONTENT.meta.totalFullPlatform;

    const progressEl = el('progress', {
      className: 'demo-progress',
      value: completedCount,
      max: totalTopics,
      'aria-label': `Sample topics completed: ${completedCount} of ${totalTopics}`
    });

    return el('div', {},
      el('section', { className: 'hero-panel' },
        el('div', {},
          el('span', { className: 'hero-eyebrow', textContent: 'Interactive Portfolio Demo' }),
          el('h1', { id: 'main-heading', tabindex: '-1', textContent: 'Explore Selected NetEng Academy Exercises' }),
          el('p', {
            className: 'hero-copy',
            textContent: 'This demonstration contains a limited selection of interactive exercises using synthetic data. The full learning platform is maintained separately. Zero backend, zero login, zero analytics — progress stays only in your browser.'
          }),
          el('div', { className: 'hero-actions' },
            el('button', { type: 'button', className: 'btn btn-primary', onClick: () => navigate('lab', true), textContent: 'Open Routing Lab' }),
            el('button', { type: 'button', className: 'btn', onClick: () => navigate('incident', true), textContent: 'Start Incident Simulator' }),
            el('button', { type: 'button', className: 'btn btn-subtle', onClick: () => navigate('topics', true), textContent: 'Browse Sample Topics' })
          )
        ),
        el('aside', { className: 'hero-scope-box', 'aria-label': 'Public demo scope' },
          el('h2', { className: 'hero-scope-title', textContent: 'Honest Scope Notice' }),
          el('ul', { className: 'scope-list' },
            el('li', { textContent: 'Interactive Portfolio Demo — limited subset (4 topics, 1 routing lab, 1 incident, 6 quiz items).' }),
            el('li', { textContent: 'The full learning platform is maintained separately.' }),
            el('li', { textContent: 'All CLI outputs are explicitly labeled simulated evidence.' }),
            el('li', { textContent: 'Progress saves locally only (neteng_public_demo_v1) and can be cleared anytime.' })
          )
        )
      ),

      el('section', { 'aria-label': 'Demo progress summary' },
        el('div', { className: 'kpi-grid' },
          el('div', { className: 'kpi-card' },
            el('span', { className: 'kpi-label', textContent: 'Sample Topics Completed' }),
            el('strong', { className: 'kpi-value', textContent: `${completedCount} / ${totalTopics}` }),
            progressEl,
            el('span', { className: 'kpi-detail', textContent: `${state.bookmarkedTopics.length} bookmarked` })
          ),
          el('div', { className: 'kpi-card' },
            el('span', { className: 'kpi-label', textContent: 'Routing Lab Modes' }),
            el('strong', { className: 'kpi-value', textContent: `${labCount} / 2` }),
            el('span', { className: 'kpi-detail', textContent: 'LPM lookup & BGP best-path' })
          ),
          el('div', { className: 'kpi-card' },
            el('span', { className: 'kpi-label', textContent: 'Troubleshooting Case' }),
            el('strong', { className: 'kpi-value', textContent: tshootText }),
            el('span', { className: 'kpi-detail', textContent: 'INC-DEMO-01 · OSPF EXSTART' })
          ),
          el('div', { className: 'kpi-card' },
            el('span', { className: 'kpi-label', textContent: 'Knowledge Assessment' }),
            el('strong', { className: 'kpi-value', textContent: quizText }),
            el('span', { className: 'kpi-detail', textContent: '6 multi-domain questions' })
          )
        )
      ),

      el('h2', { className: 'section-heading', textContent: 'Interactive Modules in This Demo' }),
      el('div', { className: 'module-grid' },
        el('article', { className: 'card module-card' },
          el('div', { className: 'card-meta' },
            el('span', { className: 'pill pill-accent', textContent: 'Curriculum Sample' }),
            el('span', { className: 'pill', textContent: '4 Topics' })
          ),
          el('h3', { textContent: 'Curated Engineering Topics' }),
          el('p', { textContent: 'BGP route-leak prevention, OSPF MTU diagnostics, EVPN-VXLAN IRB tradeoffs, and 802.1X campus segmentation — each with canonical CLI patterns and explicit safety/rollback boxes.' }),
          el('div', { className: 'module-card-footer' },
            el('span', { className: 'muted', textContent: `${completedCount} of ${totalTopics} marked complete` }),
            el('button', { type: 'button', className: 'btn btn-sm', onClick: () => navigate('topics', true), textContent: 'Open Topics' })
          )
        ),
        el('article', { className: 'card module-card' },
          el('div', { className: 'card-meta' },
            el('span', { className: 'pill pill-teal', textContent: 'Interactive Exercise' }),
            el('span', { className: 'pill', textContent: 'Client-Side Engine' })
          ),
          el('h3', { textContent: 'LPM & BGP Best-Path Lab' }),
          el('p', { textContent: 'Test longest-prefix matching against a synthetic RFC 5737 routing table and manipulate BGP attributes (Weight, LOCAL_PREF, AS_PATH, Origin, MED, IGP) to observe tie-breakers live.' }),
          el('div', { className: 'module-card-footer' },
            el('span', { className: 'muted', textContent: `${labCount}/2 modes explored` }),
            el('button', { type: 'button', className: 'btn btn-sm', onClick: () => navigate('lab', true), textContent: 'Launch Lab' })
          )
        ),
        el('article', { className: 'card module-card' },
          el('div', { className: 'card-meta' },
            el('span', { className: 'pill pill-warn', textContent: 'Simulated Evidence' }),
            el('span', { className: 'pill', textContent: '4-Stage Workflow' })
          ),
          el('h3', { textContent: 'Troubleshooting Simulator (INC-DEMO-01)' }),
          el('p', { textContent: 'Investigate an inter-branch OSPF EXSTART outage step by step: gather read-only evidence, eliminate distractors, choose safe remediation with rollback, and verify recovery.' }),
          el('div', { className: 'module-card-footer' },
            el('span', { className: 'muted', textContent: state.incident.solved ? 'Completed' : 'In progress / ready' }),
            el('button', { type: 'button', className: 'btn btn-sm', onClick: () => navigate('incident', true), textContent: 'Open Simulator' })
          )
        ),
        el('article', { className: 'card module-card' },
          el('div', { className: 'card-meta' },
            el('span', { className: 'pill pill-accent', textContent: 'Self-Check' }),
            el('span', { className: 'pill', textContent: '6 Questions' })
          ),
          el('h3', { textContent: 'Engineering Knowledge Assessment' }),
          el('p', { textContent: 'Verify reasoning across LPM forwarding, BGP selection, OSPF MTU checks, EVPN Type-5 prefixes, 802.1X phased rollout, and change safety practices.' }),
          el('div', { className: 'module-card-footer' },
            el('span', { className: 'muted', textContent: state.quiz.submitted ? `Last score: ${quizText}` : 'Instant explanations' }),
            el('button', { type: 'button', className: 'btn btn-sm', onClick: () => navigate('quiz', true), textContent: 'Take Assessment' })
          )
        )
      ),

      el('section', { className: 'card' },
        el('div', { className: 'card-meta' },
          el('span', { className: 'pill', textContent: 'Context' }),
          el('span', { className: 'pill pill-accent', textContent: 'Private Platform (Not Published Here)' })
        ),
        el('h2', { textContent: 'Full Private NetEng Academy vs. Public Demo' }),
        el('p', { className: 'muted', textContent: 'Verified scale of the separate private personal platform (proprietary study materials and operational files are intentionally excluded from this public repository).' }),
        el('div', { className: 'platform-comparison' },
          el('div', { className: 'stat-tile' },
            el('strong', { textContent: `${full.domains} Domains · ${full.topics.toLocaleString()} Topics` }),
            el('span', { textContent: 'EN / UK / PL overlays (CLI kept in English)' })
          ),
          el('div', { className: 'stat-tile' },
            el('strong', { textContent: `${full.workbenches} Workbenches · ${full.tshootScenarios} Scenarios` }),
            el('span', { textContent: 'Interactive browser-based labs & simulators' })
          ),
          el('div', { className: 'stat-tile' },
            el('strong', { textContent: `${full.labEntries} Lab Center Entries` }),
            el('span', { textContent: 'Python unittest suites & virtual lab specs' })
          )
        ),
        el('div', { className: 'mt-4' },
          el('button', {
            type: 'button',
            className: 'btn btn-subtle btn-sm',
            onClick: openResetDialog,
            textContent: 'Reset Demo Data'
          })
        )
      )
    );
  }

  function renderTopics() {
    const stack = el('div', { className: 'topic-stack' });

    for (const topic of CONTENT.topics) {
      const done = state.completedTopics.includes(topic.id);
      const bookmarked = state.bookmarkedTopics.includes(topic.id);

      const card = el('article', { className: 'card', id: topic.id },
        el('div', { className: 'topic-card-header' },
          el('div', {},
            el('div', { className: 'card-meta' },
              el('span', { className: 'pill pill-accent', textContent: topic.code }),
              el('span', { className: 'pill', textContent: topic.domain }),
              el('span', { className: 'pill', textContent: topic.level }),
              done ? el('span', { className: 'pill pill-ok', textContent: 'Completed' }) : null
            ),
            el('h2', { textContent: topic.title })
          ),
          el('div', { className: 'topic-actions' },
            el('button', {
              type: 'button',
              className: `btn btn-sm ${done ? 'btn-active' : 'btn-primary'}`,
              'aria-pressed': String(done),
              textContent: done ? 'Completed' : 'Mark Complete',
              onClick: () => {
                if (done) {
                  state.completedTopics = state.completedTopics.filter((id) => id !== topic.id);
                  showToast(`Unmarked ${topic.code}`);
                } else {
                  state.completedTopics.push(topic.id);
                  showToast(`Marked ${topic.code} complete`);
                }
                saveState();
                render();
              }
            }),
            el('button', {
              type: 'button',
              className: `btn btn-sm ${bookmarked ? 'btn-active' : 'btn-subtle'}`,
              'aria-pressed': String(bookmarked),
              textContent: bookmarked ? 'Bookmarked' : 'Bookmark',
              onClick: () => {
                if (bookmarked) {
                  state.bookmarkedTopics = state.bookmarkedTopics.filter((id) => id !== topic.id);
                  showToast(`Removed bookmark for ${topic.code}`);
                } else {
                  state.bookmarkedTopics.push(topic.id);
                  showToast(`Bookmarked ${topic.code}`);
                }
                saveState();
                render();
              }
            })
          )
        ),
        el('p', { textContent: topic.summary }),
        el('ul', { className: 'concept-list' }, ...topic.concepts.map((c) => el('li', { textContent: c }))),
        makeCliBox(topic.cliLabel, topic.cli),
        el('div', { className: 'safety-grid' },
          el('div', { className: 'safety-box' },
            el('strong', { textContent: 'Precondition' }),
            el('span', { textContent: topic.safety.precondition })
          ),
          el('div', { className: 'safety-box' },
            el('strong', { textContent: 'Operational Risk' }),
            el('span', { textContent: topic.safety.risk })
          ),
          el('div', { className: 'safety-box' },
            el('strong', { textContent: 'Rollback' }),
            el('span', { textContent: topic.safety.rollback })
          )
        )
      );

      stack.appendChild(card);
    }

    return el('div', {},
      el('div', { className: 'page-header' },
        el('div', {},
          el('h1', { id: 'main-heading', tabindex: '-1', textContent: 'Sample Engineering Topics' }),
          el('p', {
            className: 'page-subtitle',
            textContent: 'Four curated synthetic study cards illustrating cross-vendor structure, immutable CLI syntax, and explicit preconditions/risk/rollback hygiene.'
          })
        )
      ),
      stack
    );
  }

  function renderLpmPanel() {
    const ipInt = parseIpv4(lpmInput);
    let bestRow = null;
    let bestLen = -1;
    const rows = CONTENT.lpmTable.map((r) => {
      const m = ipInt === null ? { match: false, len: -1 } : prefixMatches(ipInt, r.prefix);
      if (m.match && m.len > bestLen) {
        bestLen = m.len;
        bestRow = r;
      }
      return { row: r, match: m.match, len: m.len };
    });

    const inputEl = el('input', {
      id: 'lpm-ip-input',
      type: 'text',
      className: 'input',
      value: lpmInput,
      autocomplete: 'off',
      spellcheck: 'false',
      'aria-describedby': 'lpm-hint'
    });

    const evaluate = () => {
      lpmInput = inputEl.value.trim();
      if (parseIpv4(lpmInput) !== null) {
        state.labExplored.lpm = true;
        saveState();
      }
      render();
    };

    const tbody = el('tbody', {},
      ...rows.map(({ row, match }) => {
        const isWinner = bestRow && bestRow.prefix === row.prefix && match;
        return el('tr', { className: isWinner ? 'row-winner' : (match ? 'row-match' : '') },
          el('td', {}, el('code', { textContent: row.prefix })),
          el('td', { textContent: row.proto }),
          el('td', { textContent: String(row.ad) }),
          el('td', { textContent: String(row.metric) }),
          el('td', {}, el('code', { textContent: row.nextHop })),
          el('td', { textContent: row.iface }),
          el('td', { textContent: isWinner ? 'WINNER (Longest Prefix)' : (match ? 'Matches' : '—') })
        );
      })
    );

    const banner = ipInt === null
      ? el('div', { className: 'result-banner err', role: 'alert' },
          el('strong', { textContent: 'Invalid IPv4 address. ' }),
          el('span', { textContent: 'Enter a dotted-decimal IPv4 address such as 198.51.100.70 (RFC 5737).' })
        )
      : el('div', { className: 'result-banner ok', role: 'status' },
          el('strong', { textContent: `Winning route for ${lpmInput}: ${bestRow.prefix} via ${bestRow.iface} (${bestRow.proto}, AD ${bestRow.ad}). ` }),
          el('span', { textContent: 'Longest prefix length is evaluated before Administrative Distance or metric.' })
        );

    return el('div', { className: 'card', role: 'tabpanel', id: 'panel-lpm', 'aria-labelledby': 'tab-lpm' },
      el('h2', { textContent: 'Longest-Prefix Match (LPM) Forwarding Lookup' }),
      el('p', { id: 'lpm-hint', className: 'muted mb-3', textContent: 'Synthetic RFC 5737 / RFC 1918-free documentation routing table. Enter an IPv4 address or pick a preset below.' }),
      el('div', { className: 'controls-row' },
        el('div', { className: 'field' },
          el('label', { for: 'lpm-ip-input', textContent: 'Destination IPv4' }),
          inputEl
        ),
        el('button', { type: 'button', className: 'btn btn-primary', onClick: evaluate, textContent: 'Evaluate Lookup' })
      ),
      el('div', { className: 'sample-chips' },
        ...CONTENT.lpmSamples.map((s) => el('button', {
          type: 'button',
          className: `btn btn-sm ${lpmInput === s.ip ? 'btn-active' : 'btn-subtle'}`,
          textContent: s.label,
          onClick: () => {
            lpmInput = s.ip;
            state.labExplored.lpm = true;
            saveState();
            render();
          }
        }))
      ),
      el('div', { className: 'table-wrap' },
        el('table', { className: 'data-table' },
          el('caption', { textContent: 'Synthetic Forwarding Information Base (RIB/FIB Snapshot — Simulated)' }),
          el('thead', {},
            el('tr', {},
              el('th', { scope: 'col', textContent: 'Prefix' }),
              el('th', { scope: 'col', textContent: 'Protocol' }),
              el('th', { scope: 'col', textContent: 'AD' }),
              el('th', { scope: 'col', textContent: 'Metric' }),
              el('th', { scope: 'col', textContent: 'Next-Hop' }),
              el('th', { scope: 'col', textContent: 'Egress Interface' }),
              el('th', { scope: 'col', textContent: 'Evaluation' })
            )
          ),
          tbody
        )
      ),
      banner
    );
  }

  function renderBgpPathCard(key, obj, isWinner) {
    const idPrefix = `bgp-${key}`;
    const markExplored = () => {
      state.labExplored.bgp = true;
      saveState();
      render();
    };
    const numField = (label, field, min, max) => el('div', { className: 'field' },
      el('label', { for: `${idPrefix}-${field}`, textContent: label }),
      el('input', {
        id: `${idPrefix}-${field}`,
        type: 'number',
        min,
        max,
        className: 'input',
        value: String(obj[field]),
        onChange: (ev) => {
          const val = Number(ev.target.value);
          if (!Number.isNaN(val)) {
            obj[field] = Math.max(min, Math.min(max, Math.round(val)));
            markExplored();
          }
        }
      })
    );

    const originSel = el('select', {
      id: `${idPrefix}-origin`,
      className: 'select',
      onChange: (ev) => {
        obj.origin = ev.target.value;
        markExplored();
      }
    },
    ...['IGP', 'EGP', 'INCOMPLETE'].map((code) => el('option', { value: code, selected: obj.origin === code, textContent: code }))
    );

    const peerSel = el('select', {
      id: `${idPrefix}-peer`,
      className: 'select',
      onChange: (ev) => {
        obj.ebgp = ev.target.value === 'ebgp';
        markExplored();
      }
    },
    el('option', { value: 'ebgp', selected: obj.ebgp, textContent: 'eBGP' }),
    el('option', { value: 'ibgp', selected: !obj.ebgp, textContent: 'iBGP' })
    );

    return el('div', { className: `bgp-path-card ${isWinner ? 'winner' : ''}` },
      el('div', { className: 'card-meta' },
        el('strong', { textContent: obj.name }),
        isWinner ? el('span', { className: 'pill pill-ok', textContent: 'BEST PATH' }) : el('span', { className: 'pill', textContent: 'Alternate' })
      ),
      el('div', { className: 'bgp-fields' },
        numField('Weight', 'weight', 0, 65535),
        numField('LOCAL_PREF', 'localPref', 0, 1000),
        numField('AS_PATH Length', 'asPathLen', 0, 20),
        numField('MED', 'med', 0, 65535),
        el('div', { className: 'field' },
          el('label', { for: `${idPrefix}-origin`, textContent: 'Origin Code' }),
          originSel
        ),
        el('div', { className: 'field' },
          el('label', { for: `${idPrefix}-peer`, textContent: 'Path Type' }),
          peerSel
        ),
        numField('IGP Cost to NH', 'igpMetric', 0, 65535)
      )
    );
  }

  function renderBgpPanel() {
    const result = evaluateBgp(bgpA, bgpB);
    return el('div', { className: 'card', role: 'tabpanel', id: 'panel-bgp', 'aria-labelledby': 'tab-bgp' },
      el('h2', { textContent: 'BGP Best-Path Tie-Breaker Workbench' }),
      el('p', { className: 'muted mb-3', textContent: 'Adjust attributes for two candidate routes to 198.51.100.0/24 (synthetic) to observe exact attribute precedence. MED normally applies to paths from the same neighbor AS.' }),
      el('div', { className: 'sample-chips' },
        ...CONTENT.bgpPresets.map((p) => el('button', {
          type: 'button',
          className: 'btn btn-sm btn-subtle',
          textContent: `Preset: ${p.label}`,
          onClick: () => {
            bgpA = { ...p.a };
            bgpB = { ...p.b };
            state.labExplored.bgp = true;
            saveState();
            render();
          }
        }))
      ),
      el('div', { className: 'bgp-grid' },
        renderBgpPathCard('a', bgpA, result.winner === 'A'),
        renderBgpPathCard('b', bgpB, result.winner === 'B')
      ),
      el('div', { className: `result-banner ${result.winner ? 'ok' : 'warn'}`, role: 'status' },
        el('strong', { textContent: result.winner ? `Selected Best Path: ${result.winner === 'A' ? bgpA.name : bgpB.name}. ` : 'Tie after step 7. ' }),
        el('span', { textContent: result.reason }),
        el('ol', { className: 'decision-steps' }, ...result.steps.map((s) => el('li', { textContent: s })))
      )
    );
  }

  function renderLab() {
    const tabs = [
      { id: 'lpm', label: 'LPM Forwarding Lookup' },
      { id: 'bgp', label: 'BGP Best-Path Tie-Breaker' }
    ];

    const switchTab = (nextId) => {
      labTab = nextId;
      state.labExplored[nextId] = true;
      saveState();
      render();
      const target = document.getElementById(`tab-${nextId}`);
      if (target) target.focus();
    };

    const tabBar = el('div', { className: 'tablist', role: 'tablist', 'aria-label': 'Routing lab exercises' },
      ...tabs.map((t, idx) => el('button', {
        type: 'button',
        role: 'tab',
        id: `tab-${t.id}`,
        className: 'tab-btn',
        'aria-selected': String(labTab === t.id),
        'aria-controls': `panel-${t.id}`,
        tabindex: labTab === t.id ? '0' : '-1',
        textContent: t.label,
        onClick: () => switchTab(t.id),
        onKeyDown: (ev) => {
          if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
            ev.preventDefault();
            const nextIdx = (idx + (ev.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
            switchTab(tabs[nextIdx].id);
          }
        }
      }))
    );

    return el('div', {},
      el('div', { className: 'page-header' },
        el('div', {},
          el('h1', { id: 'main-heading', tabindex: '-1', textContent: 'Interactive Routing Lab' }),
          el('p', {
            className: 'page-subtitle',
            textContent: 'Zero-backend client-side exercises using synthetic RFC 5737 / RFC 6996 documentation values.'
          })
        )
      ),
      tabBar,
      labTab === 'lpm' ? renderLpmPanel() : renderBgpPanel()
    );
  }

  function makeIncidentTopologySvg(solved) {
    const linkClass = solved ? 'topo-link-ok' : 'topo-link-err';
    const boxClass = solved ? 'topo-node-ok' : 'topo-node-err';
    return svgEl('svg', {
      viewBox: '0 0 680 150',
      class: 'topo-svg',
      role: 'img',
      'aria-label': solved
        ? 'Synthetic topology: R1 and R2 OSPF adjacency FULL with aligned 1420 byte MTU'
        : 'Synthetic topology: R1 MTU 1500 and R2 MTU 1420 mismatch causing OSPF EXSTART'
    },
    svgEl('line', { x1: 185, y1: 75, x2: 495, y2: 75, class: linkClass, 'stroke-width': 4, 'stroke-dasharray': solved ? '' : '8 6' }),
    svgEl('rect', { x: 245, y: 40, width: 190, height: 28, rx: 6, class: boxClass, 'stroke-width': 1.5 }),
    svgEl('text', { x: 340, y: 59, 'text-anchor': 'middle', class: 'topo-label', 'font-size': 12 }, solved ? 'OSPF FULL · MTU 1420 B' : 'EXSTART · MTU MISMATCH'),
    svgEl('text', { x: 340, y: 98, 'text-anchor': 'middle', class: 'topo-sub' }, '192.0.2.0/30 · Area 0 · P2P'),
    svgEl('rect', { x: 30, y: 35, width: 155, height: 80, rx: 10, class: 'topo-node-box', 'stroke-width': 2 }),
    svgEl('text', { x: 107, y: 63, 'text-anchor': 'middle', class: 'topo-label' }, 'R1 (Hub-Edge)'),
    svgEl('text', { x: 107, y: 82, 'text-anchor': 'middle', class: 'topo-sub' }, '192.0.2.1 / Gi0/1'),
    svgEl('text', { x: 107, y: 99, 'text-anchor': 'middle', class: 'topo-sub' }, solved ? 'ip mtu 1420' : 'ip mtu 1500'),
    svgEl('rect', { x: 495, y: 35, width: 155, height: 80, rx: 10, class: 'topo-node-box', 'stroke-width': 2 }),
    svgEl('text', { x: 572, y: 63, 'text-anchor': 'middle', class: 'topo-label' }, 'R2 (Branch-Rtr)'),
    svgEl('text', { x: 572, y: 82, 'text-anchor': 'middle', class: 'topo-sub' }, '192.0.2.2 / Gi0/1'),
    svgEl('text', { x: 572, y: 99, 'text-anchor': 'middle', class: 'topo-sub' }, 'ip mtu 1420')
    );
  }

  function renderIncident() {
    const inc = CONTENT.incident;
    const hypObj = inc.hypotheses.find((h) => h.id === state.incident.hypothesisId) || null;
    const remObj = inc.remediations.find((r) => r.id === state.incident.remediationId) || null;
    const s1Done = state.incident.probesRun.length > 0;
    const s2Done = Boolean(hypObj && hypObj.correct);
    const s3Done = Boolean(remObj && remObj.correct);
    const s4Done = Boolean(state.incident.solved);

    return el('div', {},
      el('div', { className: 'page-header' },
        el('div', {},
          el('h1', { id: 'main-heading', tabindex: '-1', textContent: 'Troubleshooting Simulator (INC-DEMO-01)' }),
          el('p', {
            className: 'page-subtitle',
            textContent: 'Four-stage hypothesis elimination on a synthetic link. All command outputs below are Simulated evidence.'
          })
        ),
        el('span', { className: `pill ${s4Done ? 'pill-ok' : 'pill-warn'}`, textContent: s4Done ? 'Incident Resolved' : inc.severity })
      ),

      el('ol', { className: 'stepper', 'aria-label': 'Troubleshooting stages' },
        el('li', { className: s1Done ? 'done' : 'current', textContent: '1. Observe & Probe' }),
        el('li', { className: s2Done ? 'done' : (s1Done ? 'current' : ''), textContent: '2. Root Cause' }),
        el('li', { className: s3Done ? 'done' : (s2Done ? 'current' : ''), textContent: '3. Safe Remediation' }),
        el('li', { className: s4Done ? 'done' : (s3Done ? 'current' : ''), textContent: '4. Verify Recovery' })
      ),

      el('section', { className: 'card mb-4' },
        el('div', { className: 'card-meta' },
          el('span', { className: 'pill pill-warn', textContent: 'Simulated Evidence' }),
          el('span', { className: 'pill', textContent: 'RFC 5737 Lab Link' })
        ),
        el('h2', { textContent: inc.title }),
        el('p', { textContent: inc.symptom }),
        el('div', { className: 'topo-wrap mt-3' }, makeIncidentTopologySvg(s4Done))
      ),

      el('section', { className: 'card mb-4' },
        el('h2', { textContent: 'Stage 1 — Read-Only Diagnostic Probes' }),
        el('p', { className: 'muted mb-3', textContent: 'Run one or more non-disruptive probes to inspect control-plane and data-plane behavior.' }),
        el('div', { className: 'probe-grid' },
          ...inc.probes.map((p) => {
            const ran = state.incident.probesRun.includes(p.id);
            return el('button', {
              type: 'button',
              className: `probe-btn ${ran ? 'ran' : ''}`,
              'aria-pressed': String(ran),
              onClick: () => {
                if (!ran) {
                  state.incident.probesRun.push(p.id);
                  saveState();
                  showToast(`Executed simulated probe: ${p.summary}`);
                  render();
                }
              }
            },
            el('code', { textContent: p.cmd }),
            el('span', { textContent: ran ? `${p.summary} (viewed)` : p.summary })
            );
          })
        ),
        el('div', { className: 'stack-md' },
          ...inc.probes
            .filter((p) => state.incident.probesRun.includes(p.id))
            .map((p) => makeCliBox(`Simulated evidence — ${p.cmd}`, p.output))
        )
      ),

      el('section', { className: 'card mb-4' },
        el('h2', { textContent: 'Stage 2 — Select Root-Cause Hypothesis' }),
        el('p', { className: 'muted', textContent: 'Pick the hypothesis consistent with both failing and passing probes.' }),
        el('div', { className: 'choice-list' },
          ...inc.hypotheses.map((h) => {
            const chosen = state.incident.hypothesisId === h.id;
            const cls = chosen ? (h.correct ? 'selected-correct' : 'selected-wrong') : '';
            return el('button', {
              type: 'button',
              className: `choice-btn ${cls}`,
              'aria-pressed': String(chosen),
              textContent: h.label,
              onClick: () => {
                state.incident.hypothesisId = h.id;
                saveState();
                render();
              }
            });
          })
        ),
        hypObj ? el('div', { className: `result-banner ${hypObj.correct ? 'ok' : 'err'}`, role: 'status', textContent: hypObj.feedback }) : null
      ),

      el('section', { className: 'card mb-4' },
        el('h2', { textContent: 'Stage 3 — Choose Safe Remediation' }),
        el('p', { className: 'muted', textContent: 'Select a fix that resolves the underlying defect cleanly without masking packet loss.' }),
        el('div', { className: 'choice-list' },
          ...inc.remediations.map((r) => {
            const chosen = state.incident.remediationId === r.id;
            const cls = chosen ? (r.correct ? 'selected-correct' : 'selected-wrong') : '';
            return el('button', {
              type: 'button',
              className: `choice-btn ${cls}`,
              'aria-pressed': String(chosen),
              textContent: r.label,
              onClick: () => {
                state.incident.remediationId = r.id;
                if (!r.correct) state.incident.solved = false;
                saveState();
                render();
              }
            });
          })
        ),
        remObj ? el('div', { className: `result-banner ${remObj.correct ? 'ok' : 'err'}`, role: 'status', textContent: remObj.feedback }) : null,
        remObj && remObj.cli ? el('div', { className: 'mt-3' }, makeCliBox('Simulated Change & Rollback Stanza', remObj.cli)) : null
      ),

      el('section', { className: 'card' },
        el('h2', { textContent: 'Stage 4 — Verify Recovery' }),
        el('p', { className: 'muted mb-3', textContent: 'Confirm both OSPF adjacency state and full-MTU DF-bit reachability before closing the incident.' }),
        el('button', {
          type: 'button',
          className: `btn ${s4Done ? 'btn-active' : 'btn-primary'}`,
          disabled: !s3Done ? true : false,
          textContent: s4Done ? 'Recovery Verified (Simulated)' : 'Run Post-Change Verification',
          onClick: () => {
            if (!s2Done || !s3Done) {
              showToast('Complete root-cause and safe remediation first');
              return;
            }
            state.incident.solved = true;
            saveState();
            showToast('Incident INC-DEMO-01 verified & resolved (simulated)');
            render();
          }
        }),
        !s3Done ? el('p', { className: 'muted mt-3', textContent: 'Select the safe remediation in Stage 3 to unlock post-change verification.' }) : null,
        s4Done ? el('div', { className: 'mt-4' }, makeCliBox('Simulated evidence — Post-Change Verification Output', inc.verificationOutput)) : null
      )
    );
  }

  function renderQuiz() {
    const stack = el('div', { className: 'quiz-stack' });
    CONTENT.quiz.forEach((q, qi) => {
      const selected = state.quiz.answers[q.id];
      const fs = el('fieldset', { className: 'quiz-fieldset' },
        el('legend', { textContent: `${qi + 1}. ${q.question}` }),
        el('div', { className: 'quiz-options' },
          ...q.options.map((opt, oi) => {
            const inputId = `${q.id}-opt-${oi}`;
            return el('label', { className: 'quiz-option', for: inputId },
              el('input', {
                type: 'radio',
                id: inputId,
                name: q.id,
                value: String(oi),
                checked: Number(selected) === oi,
                onChange: () => {
                  state.quiz.answers[q.id] = oi;
                  saveState();
                }
              }),
              el('span', { textContent: opt })
            );
          })
        )
      );

      if (state.quiz.submitted) {
        const ok = Number(selected) === q.answer;
        fs.appendChild(el('div', { className: `quiz-feedback ${ok ? 'ok' : 'err'}` },
          el('strong', { textContent: ok ? 'Correct — ' : 'Review — ' }),
          el('span', { textContent: q.explanation })
        ));
      }
      stack.appendChild(fs);
    });

    const summary = state.quiz.submitted && state.quiz.score !== null
      ? el('div', { className: `result-banner ${state.quiz.score >= 5 ? 'ok' : 'warn'}`, role: 'status' },
          el('strong', { textContent: `Score: ${state.quiz.score} / ${CONTENT.quiz.length} (${Math.round((state.quiz.score / CONTENT.quiz.length) * 100)}%). ` }),
          el('span', { textContent: 'Result saved locally in demo-only storage.' })
        )
      : null;

    return el('div', {},
      el('div', { className: 'page-header' },
        el('div', {},
          el('h1', { id: 'main-heading', tabindex: '-1', textContent: 'Engineering Knowledge Assessment' }),
          el('p', {
            className: 'page-subtitle',
            textContent: 'Six focused questions checking forwarding order, BGP precedence, OSPF MTU, EVPN prefixes, 802.1X rollout, and change safety.'
          })
        )
      ),
      summary ? el('div', { className: 'mb-4' }, summary) : null,
      stack,
      el('div', { className: 'quiz-submit-row' },
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
          textContent: 'Grade Assessment',
          onClick: () => {
            let score = 0;
            for (const q of CONTENT.quiz) {
              if (Number(state.quiz.answers[q.id]) === q.answer) score += 1;
            }
            state.quiz.score = score;
            state.quiz.submitted = true;
            saveState();
            showToast(`Assessment graded: ${score}/${CONTENT.quiz.length}`);
            render();
            window.scrollTo(0, 0);
          }
        }),
        el('button', {
          type: 'button',
          className: 'btn btn-subtle',
          textContent: 'Retake Assessment',
          onClick: () => {
            state.quiz = { answers: {}, submitted: false, score: null };
            saveState();
            showToast('Assessment cleared');
            render();
          }
        })
      )
    );
  }

  /* ── Render Shell ───────────────────────────────────────────────────── */
  function render() {
    updateNavHighlight();
    const main = document.getElementById('app-main');
    if (!main) return;
    let content;
    if (currentView === 'topics') content = renderTopics();
    else if (currentView === 'lab') content = renderLab();
    else if (currentView === 'incident') content = renderIncident();
    else if (currentView === 'quiz') content = renderQuiz();
    else content = renderDashboard();
    main.replaceChildren(content);
  }

  /* ── Reset Dialog ───────────────────────────────────────────────────── */
  function openResetDialog() {
    const dlg = document.getElementById('reset-dialog');
    if (dlg && typeof dlg.showModal === 'function') dlg.showModal();
  }

  function closeResetDialog() {
    const dlg = document.getElementById('reset-dialog');
    if (dlg && dlg.open) dlg.close();
  }

  function performReset() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    state = defaultState();
    bgpA = { ...CONTENT.bgpPresets[0].a };
    bgpB = { ...CONTENT.bgpPresets[0].b };
    lpmInput = '198.51.100.70';
    labTab = 'lpm';
    applyTheme();
    closeResetDialog();
    render();
    showToast('Demo data cleared');
  }

  /* ── Boot ───────────────────────────────────────────────────────────── */
  function init() {
    applyTheme();

    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.dataset.view, true));
    });

    const brand = document.getElementById('brand-link');
    if (brand) {
      brand.addEventListener('click', (ev) => {
        ev.preventDefault();
        navigate('dashboard', true);
      });
    }

    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

    const resetOpen = document.getElementById('reset-open-btn');
    if (resetOpen) resetOpen.addEventListener('click', openResetDialog);
    const resetX = document.getElementById('reset-close-x');
    if (resetX) resetX.addEventListener('click', closeResetDialog);
    const resetCancel = document.getElementById('reset-cancel-btn');
    if (resetCancel) resetCancel.addEventListener('click', closeResetDialog);
    const resetConfirm = document.getElementById('reset-confirm-btn');
    if (resetConfirm) resetConfirm.addEventListener('click', performReset);

    window.addEventListener('hashchange', () => {
      const next = resolveHashView();
      if (next !== currentView) {
        currentView = next;
        render();
      }
    });

    window.addEventListener('storage', (ev) => {
      if (ev.key === STORAGE_KEY) {
        state = loadState();
        applyTheme();
        render();
      }
    });

    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
