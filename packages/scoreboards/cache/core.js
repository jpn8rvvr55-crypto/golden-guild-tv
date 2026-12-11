/* Golden Guild scoreboards: core (data, demo game engine, helpers). Demo data only. */
(function () {
  'use strict';
  const GG = (window.GG = {});
  GG.root = document.body.dataset.root || './';
  GG.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  GG.$ = $; GG.$$ = $$;
  GG.sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  GG.qs = new URLSearchParams(location.search);
  GG.freeze = GG.qs.get('freeze') === '1';
  GG.EASE = 'cubic-bezier(.22,1,.36,1)';
  GG.POP = 'cubic-bezier(.17,.89,.32,1.28)';

  /* ---------- icons ---------- */
  const P = (d) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ICONS = {
    home: P('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
    mock: P('<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/><path d="M6 9h12"/>'),
    intro: P('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/>'),
    lower: P('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M6 14h8M6 17h12"/><path d="M6 14v3" />'),
    swap: P('<path d="M4 8h13l-3-3M20 16H7l3 3"/>'),
    banner: P('<rect x="2.5" y="8" width="19" height="8" rx="2"/><path d="M7 12h3M14 12h3"/>'),
    ticker: P('<path d="M3 12h4l2-5 3 10 2-5h7"/>'),
    board: P('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/><path d="M8 10h3M13 10h3"/>'),
    star: P('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'),
    hockey: P('<path d="M5 3l8 14h5"/><ellipse cx="17" cy="19.5" rx="4" ry="1.7"/>'),
    basketball: P('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18"/><path d="M5.6 5.6c3 3 3 9.8 0 12.8M18.4 5.6c-3 3-3 9.8 0 12.8"/>'),
    modular: P('<path d="M3 20V8l9-4 9 4v12"/><path d="M9 20v-6h6v6"/>'),
    court: P('<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M12 5v14"/><circle cx="12" cy="12" r="2.6"/><path d="M3 9.5h3v5H3M21 9.5h-3v5h3"/>'),
    mall: P('<path d="M3 9l2-5h14l2 5"/><path d="M3 9h18v11H3z"/><path d="M9 20v-6h6v6"/><path d="M3 9c0 2 3 2 3 0 0 2 3 2 3 0 0 2 3 2 3 0 0 2 3 2 3 0 0 2 3 2 3 0"/>'),
    casino: P('<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/>'),
    leased: P('<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v4M15 12v3"/>'),
    owned: P('<ellipse cx="12" cy="8" rx="9" ry="4"/><path d="M3 8v8c0 2.2 4 4 9 4s9-1.8 9-4V8"/><path d="M8 11v7M16 11v7"/>'),
    franchise: P('<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M12 7.5v4M12 11.5l-6 4.5M12 11.5l6 4.5"/>'),
    chev: P('<path d="M9 5l7 7-7 7"/>'),
    back: P('<path d="M15 5l-7 7 7 7"/>'),
    play: P('<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>'),
    replay: P('<path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v5h5"/>'),
    pause: P('<path d="M8 5v14M16 5v14"/>'),
    plus: P('<path d="M12 5v14M5 12h14"/>'),
    close: P('<path d="M6 6l12 12M18 6L6 18"/>'),
    left: P('<path d="M15 5l-7 7 7 7"/>'),
    right: P('<path d="M9 5l7 7-7 7"/>'),
    expand: P('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
    clock: P('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    check: P('<path d="M5 12.5l4.5 4.5L19 7"/>'),
    dash: P('<path d="M6 12h12"/>'),
    spark: P('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>')
  };
  GG.icon = (n) => ICONS[n] || '';

  /* ---------- brand ---------- */
  const LOGO = {
    hockey: 'assets/brand/GGHL-hockey-logo-FINAL-approved-2026-12-10.jpg',
    basketball: 'assets/brand/GGBL-basketball-logo-FINAL-approved-2026-12-10.jpg'
  };
  const LOGO_ALT = { hockey: 'Golden Guild Hockey League logo', basketball: 'Golden Guild Basketball League logo' };
  GG.badge = (sport, size = 'md') =>
    `<span class="badge ${size} ${sport}"><img src="${GG.root}${LOGO[sport]}" alt="${LOGO_ALT[sport]}" width="120" height="120" decoding="async"></span>`;
  GG.badgePair = (size = 'md') => `<span class="pair">${GG.badge('hockey', size)}${GG.badge('basketball', size)}</span>`;
  GG.sportLabel = (s) => (s === 'hockey' ? 'Hockey' : 'Basketball');

  /* ---------- boards: one per scoreboard on file ---------- */
  GG.BOARDS = [
    { id: 'master', kind: 'master', name: 'Golden Guild', short: 'Golden Guild', tag: 'Master board', sports: ['hockey', 'basketball'], icon: 'star', theme: 'master', chips: ['Both Leagues', 'Launch together'], seeds: { hockey: {}, basketball: {} } },
    { id: 'gghl', kind: 'league', name: 'Golden Guild Hockey League', short: 'Hockey League', tag: 'League board', sports: ['hockey'], icon: 'hockey', theme: 'gghl', chips: ['Hockey'], seeds: { hockey: { hs: 3, as: 2, per: 3, clk: 441, shh: 28, sha: 24, ppT: 0 } } },
    { id: 'ggbl', kind: 'league', name: 'Golden Guild Basketball League', short: 'Basketball League', tag: 'League board', sports: ['basketball'], icon: 'basketball', theme: 'ggbl', chips: ['Basketball'], seeds: { basketball: { hs: 71, as: 68, per: 4, clk: 205, fh: 5, fa: 4 } } },
    { id: 'franchise', kind: 'company', name: 'Golden Guild Franchise Group', short: 'Franchise Group', tag: 'League operating company', sports: ['hockey', 'basketball'], icon: 'franchise', theme: 'franchise', chips: ['League night', 'Both Leagues'], seeds: { hockey: { hs: 1, as: 1, per: 2, clk: 1012, shh: 14, sha: 15, ppT: 41, ppTeam: 'a' }, basketball: { hs: 33, as: 36, per: 2, clk: 480, fh: 2, fa: 3 } } },
    { id: 'v-modular-ice', kind: 'venue', name: 'Modular arena · Ice kit', short: 'Modular · Ice', tag: 'Venue template · Modular arena', sports: ['hockey'], icon: 'modular', theme: 'modice', chips: ['Winter set-up', 'Basic', 'Standard', 'Luxury'], seeds: { hockey: { hs: 0, as: 0, per: 1, clk: 1103, shh: 7, sha: 6, ppT: 0 } } },
    { id: 'v-modular-court', kind: 'venue', name: 'Modular arena · Court kit', short: 'Modular · Court', tag: 'Venue template · Modular arena', sports: ['basketball'], icon: 'court', theme: 'modcourt', chips: ['Summer set-up', 'Basic', 'Standard', 'Luxury'], seeds: { basketball: { hs: 12, as: 14, per: 1, clk: 322, fh: 1, fa: 2 } } },
    { id: 'v-mall', kind: 'venue', name: 'Tier 2 mall retrofit', short: 'Mall retrofit', tag: 'Venue template · Mall retrofit', sports: ['hockey', 'basketball'], icon: 'mall', theme: 'mall', chips: ['Retrofit', 'Ice and court'], seeds: { hockey: { hs: 4, as: 3, per: 3, clk: 98, shh: 31, sha: 29, ppT: 0 }, basketball: { hs: 88, as: 91, per: 4, clk: 77, fh: 4, fa: 5 } } },
    { id: 'v-casino', kind: 'venue', name: 'Casino venue retrofit', short: 'Casino retrofit', tag: 'Venue template · Casino retrofit', sports: ['hockey', 'basketball'], icon: 'casino', theme: 'casino', chips: ['Retrofit', 'Ice and court'], seeds: { hockey: { hs: 2, as: 4, per: 2, clk: 355, shh: 19, sha: 22, ppT: 63, ppTeam: 'h' }, basketball: { hs: 47, as: 45, per: 2, clk: 133, fh: 3, fa: 2 } } },
    { id: 'v-leased', kind: 'venue', name: 'Leased arena', short: 'Leased arena', tag: 'Venue template · Leased arena', sports: ['hockey', 'basketball'], icon: 'leased', theme: 'leased', chips: ['Lease option', 'Ice and court'], seeds: { hockey: { hs: 5, as: 5, per: 3, clk: 612, shh: 26, sha: 27, ppT: 0 }, basketball: { hs: 62, as: 60, per: 3, clk: 540, fh: 3, fa: 3 } } },
    { id: 'v-owned', kind: 'venue', name: 'Owned arena · 6,000 seats', short: 'Owned arena', tag: 'Venue template · Owned arena', sports: ['hockey', 'basketball'], icon: 'owned', theme: 'owned', chips: ['6,000 seats', 'Ice and court'], seeds: { hockey: { hs: 3, as: 1, per: 2, clk: 887, shh: 22, sha: 12, ppT: 0 }, basketball: { hs: 79, as: 77, per: 3, clk: 90, fh: 5, fa: 4 } } }
  ];
  GG.board = (id) => GG.BOARDS.find((b) => b.id === id);

  /* ---------- demo game engine ---------- */
  const PERLEN = { hockey: 1200, basketball: 720 };
  GG.games = [];
  GG.newGame = (sport, seed) => {
    const hk = sport === 'hockey';
    const g = Object.assign({
      sport, hn: 'Home', an: 'Away',
      hs: hk ? 2 : 58, as: hk ? 1 : 54, per: hk ? 2 : 3, clk: hk ? 754 : 372,
      shh: hk ? 21 : 0, sha: hk ? 17 : 0, fh: 3, fa: 5, ppT: hk ? 74 : 0, ppTeam: 'h'
    }, seed || {});
    GG.games.push(g);
    return g;
  };
  GG.gamesFor = (def) => {
    const o = {};
    def.sports.forEach((s) => (o[s] = GG.newGame(s, def.seeds[s])));
    return o;
  };
  const mmss = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  const ORD_H = ['', '1st period', '2nd period', '3rd period', 'Overtime'];
  const ORD_B = ['', '1st quarter', '2nd quarter', '3rd quarter', '4th quarter', 'Overtime'];
  const F = {
    hn: (g) => g.hn, an: (g) => g.an, hs: (g) => g.hs, as: (g) => g.as,
    per: (g) => (g.sport === 'hockey' ? (g.per > 3 ? 'OT' : 'P' + g.per) : g.per > 4 ? 'OT' : 'Q' + g.per),
    perl: (g) => (g.sport === 'hockey' ? ORD_H : ORD_B)[Math.min(g.per, g.sport === 'hockey' ? 4 : 5)],
    clk: (g) => mmss(g.clk),
    shh: (g) => g.shh, sha: (g) => g.sha, fh: (g) => g.fh, fa: (g) => g.fa,
    ppt: (g) => (g.ppT > 0 ? `${g.ppTeam === 'h' ? 'Home' : 'Away'} ${mmss(g.ppT)}` : ''),
    ftt: (g) => (g.fa >= 5 ? 'Home' : g.fh >= 5 ? 'Away' : '')
  };
  const W = {
    pp: (g) => g.sport === 'hockey' && g.ppT > 0,
    ft: (g) => g.sport === 'basketball' && (g.fa >= 5 || g.fh >= 5)
  };
  const hotOf = (g) => (g.sport === 'hockey' ? (g.ppT > 0 ? g.ppTeam : '') : g.fa >= 5 ? 'h' : g.fh >= 5 ? 'a' : '');
  let binds = [];
  const scoreSubs = [];
  GG.onScore = (g, fn) => scoreSubs.push({ g, fn });

  function flip(n) {
    if (GG.reduced) { n.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 300 }); return; }
    n.animate(
      [{ transform: 'rotateX(-85deg)', opacity: 0 }, { transform: 'rotateX(10deg)', opacity: 1, offset: 0.7 }, { transform: 'rotateX(0)', opacity: 1 }],
      { duration: 520, easing: GG.EASE }
    );
  }
  function fill(b, animate) {
    const g = b.g;
    for (const n of b.nodes) {
      const v = String(F[n.dataset.f](g));
      if (n.textContent !== v) {
        const had = n.textContent !== '';
        n.textContent = v;
        if (animate && had && n.hasAttribute('data-flip')) flip(n);
      }
    }
    for (const n of b.whens) n.classList.toggle('off', !W[n.dataset.when](g));
    for (const n of b.dots) {
      const c = g[n.dataset.dots];
      Array.from(n.children).forEach((d, i) => d.classList.toggle('on', i < c));
    }
    for (const n of b.bars) {
      const tot = g.shh + g.sha || 1;
      n.style.transform = `scaleX(${(g.shh / tot).toFixed(3)})`;
    }
    b.el.dataset.hot = hotOf(g);
  }
  GG.live = (el, g) => {
    const b = { el, g, nodes: $$('[data-f]', el), whens: $$('[data-when]', el), dots: $$('[data-dots]', el), bars: $$('[data-bar]', el) };
    binds.push(b);
    fill(b, false);
    return b;
  };
  GG.mount = (container, games) => {
    $$('.gm', container).forEach((gm) => {
      const g = games[gm.dataset.sport];
      if (g) GG.live(gm, g);
    });
  };
  GG.score = (g, team, pts) => {
    if (team === 'h') { g.hs += pts; } else { g.as += pts; }
    if (g.sport === 'hockey') { if (team === 'h') g.shh++; else g.sha++; }
    binds = binds.filter((b) => b.el.isConnected);
    binds.filter((b) => b.g === g).forEach((b) => fill(b, true));
    scoreSubs.slice().forEach((s) => { if (s.g === g) s.fn({ team, pts }); });
  };
  function step() {
    binds = binds.filter((b) => b.el.isConnected);
    const gs = new Set(binds.map((b) => b.g));
    gs.forEach((g) => {
      g.clk -= 1;
      if (g.ppT > 0) g.ppT -= 1;
      if (g.sport === 'hockey' && Math.random() < 0.06) { Math.random() < 0.5 ? g.shh++ : g.sha++; }
      if (g.clk <= 0) { g.per = g.per >= (g.sport === 'hockey' ? 3 : 4) ? 1 : g.per + 1; g.clk = PERLEN[g.sport]; }
    });
    binds.forEach((b) => fill(b, false));
  }
  if (!GG.freeze) {
    setInterval(() => { if (!document.hidden) step(); }, 1000);
    setInterval(() => {
      if (document.hidden) return;
      binds = binds.filter((b) => b.el.isConnected);
      const gs = Array.from(new Set(binds.map((b) => b.g)));
      if (!gs.length) return;
      const g = gs[Math.floor(Math.random() * gs.length)];
      const team = Math.random() < 0.5 ? 'h' : 'a';
      const pts = g.sport === 'hockey' ? 1 : Math.random() < 0.35 ? 3 : 2;
      GG.score(g, team, pts);
    }, 9000);
  }

  /* ---------- WAAPI helper ---------- */
  GG.anim = (el, kf, o = {}) => {
    if (!el) return null;
    return el.animate(kf, Object.assign({ duration: 600, easing: GG.EASE, fill: 'both' }, o));
  };

  /* ---------- nav + chrome ---------- */
  const NAV = [
    ['home', '', 'Package'], ['mock', 'mock/', 'Layout mock'], ['intro', 'intros/', 'Intros & outros'],
    ['lower', 'lower-thirds/', 'Lower thirds'], ['swap', 'transitions/', 'Transitions'],
    ['banner', 'banners/', 'Banners'], ['ticker', 'ticker/', 'Ticker'], ['board', 'boards/', 'Boards']
  ];
  GG.nav = (active) => {
    const el = document.createElement('header');
    el.className = 'gg-nav';
    el.innerHTML = `<a class="brand" href="${GG.root}" aria-label="Golden Guild production package home">${GG.badgePair('xs')}<span class="bt"><b>Golden Guild</b><i>Production package</i></span></a>
      <nav class="navrow" aria-label="Sections">${NAV.map(([ic, href, label]) => `<a class="nl${ic === active ? ' on' : ''}" href="${GG.root}${href}">${GG.icon(ic)}<span>${label}</span></a>`).join('')}</nav>`;
    document.body.prepend(el);
    const on = $('.nl.on', el);
    if (on) { const row = $('.navrow', el); row.scrollLeft = Math.max(0, on.offsetLeft - row.clientWidth / 2 + on.offsetWidth / 2); }
    const f = document.createElement('footer');
    f.className = 'gg-foot';
    f.innerHTML = `<span class="chip demo">Demo</span><span>All scores, teams and clocks are demo data</span>`;
    document.body.append(f);
  };

  /* ---------- tap sheet (expand) ---------- */
  GG.sheet = (html, onClose) => {
    const s = document.createElement('div');
    s.className = 'sheet';
    s.innerHTML = `<div class="sheet-in" role="dialog" aria-modal="true"><button class="btn close" aria-label="Close">${GG.icon('close')}</button><div class="sheet-body">${html}</div></div>`;
    document.body.append(s);
    document.body.classList.add('noscroll');
    GG.anim(s, [{ opacity: 0 }, { opacity: 1 }], { duration: 220 });
    GG.anim($('.sheet-in', s), [{ transform: 'translateY(24px) scale(.98)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360 });
    const close = () => { s.remove(); document.body.classList.remove('noscroll'); onClose && onClose(); };
    $('.close', s).addEventListener('click', close);
    const t0 = Date.now();
    s.addEventListener('click', (e) => { if (e.target === s && Date.now() - t0 > 600) close(); });
    return { el: s, close };
  };
  /* long-press helper: same action as tap */
  GG.press = (el, fn) => {
    let t = null, fired = false;
    el.addEventListener('click', (e) => { if (fired) { fired = false; e.preventDefault(); return; } fn(e); });
    el.addEventListener('pointerdown', () => { fired = false; t = setTimeout(() => { fired = true; fn(); }, 550); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => el.addEventListener(ev, () => clearTimeout(t)));
  };
})();
