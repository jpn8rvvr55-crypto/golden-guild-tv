/* Golden Guild scoreboards: banner styles, company banners, ticker chips, full boards. Demo data only. */
(function () {
  'use strict';
  const GG = window.GG;
  const { $, $$, icon, badge } = GG;

  const tm = (t) => `<span class="tm ${t}"><s class="glow"></s><i class="crest ${t}">${t === 'h' ? 'H' : 'A'}</i><b class="nm" data-f="${t}n"></b><em class="sc" data-flip data-f="${t}s"></em></span>`;
  const flag = (s) => (s === 'hockey'
    ? `<span class="flag pp off" data-when="pp">Power play <i data-f="ppt"></i></span>`
    : `<span class="flag ft off" data-when="ft">Free throws <i data-f="ftt"></i></span>`);
  const demo = '<span class="chip demo">Demo</span>';
  const live = '<span class="chip live"><i class="dot"></i>Live</span>';
  const dots = (k) => `<span class="dots" data-dots="${k}"><i></i><i></i><i></i><i></i><i></i></span>`;

  const ST = {};
  /* 1. minimal live-score strip */
  ST.strip = (s) => `<div class="bn st-strip gm" data-sport="${s}">${badge(s, 'sm')}${demo}${tm('h')}<span class="dash">–</span>${tm('a')}<span class="pc"><b data-f="per"></b><i data-f="clk"></i></span>${flag(s)}</div>`;
  /* 2. full-bleed arena scoreboard */
  ST.jumbo = (s) => {
    const hk = s === 'hockey';
    const stat = hk
      ? `<div class="statrow"><span class="lbl">Shots</span><b data-f="shh"></b><div class="bar"><u data-bar="sh"></u></div><b data-f="sha"></b></div>`
      : `<div class="statrow"><span class="lbl">Fouls</span>${dots('fh')}<span class="mid">Home · Away</span>${dots('fa')}</div>`;
    return `<div class="bn st-jumbo gm" data-sport="${s}">
      <header class="jb-top">${badge(s, 'sm')}<b class="jb-title">${hk ? 'Hockey arena board' : 'Basketball arena board'}</b>${demo}${live}</header>
      <div class="jb-main">
        <div class="jb-team h"><s class="glow"></s><i class="crest h">H</i><b class="nm" data-f="hn"></b><em class="big" data-flip data-f="hs"></em></div>
        <div class="jb-mid"><div class="led per" data-f="perl"></div><div class="led clk" data-f="clk"></div></div>
        <div class="jb-team a"><s class="glow"></s><i class="crest a">A</i><b class="nm" data-f="an"></b><em class="big" data-flip data-f="as"></em></div>
      </div>
      <footer class="jb-stats">${stat}${hk
        ? `<span class="alert pp off" data-when="pp"><i class="pulse"></i>Power play · <b data-f="ppt"></b></span>`
        : `<span class="alert ft off" data-when="ft"><i class="pulse"></i>Free throws · <b data-f="ftt"></b></span>`}</footer>
    </div>`;
  };
  /* 3. compact mobile ticker */
  ST.mobile = (s) => `<div class="bn st-mobile gm" data-sport="${s}">${badge(s, 'xs')}<span class="m-sc"><i class="crest h">H</i><em class="sc" data-flip data-f="hs"></em><u>–</u><em class="sc" data-flip data-f="as"></em><i class="crest a">A</i></span><span class="pc"><b data-f="per"></b><i data-f="clk"></i></span>${demo}</div>`;
  /* 5. scrolling multi-game marquee item */
  const chipGame = (s) => `<span class="mq-it gm" data-sport="${s}">${badge(s, 'xs')}<span class="mq-s"><b data-f="hn"></b><em class="sc" data-flip data-f="hs"></em><u>–</u><em class="sc" data-flip data-f="as"></em><b data-f="an"></b></span><span class="pc"><b data-f="per"></b><i data-f="clk"></i></span></span>`;
  ST.marquee = (sports) => {
    const items = sports.map(chipGame).join('<span class="sep">◆</span>') + '<span class="sep">◆</span><span class="mq-it next">Up next · Home vs Away</span><span class="sep">◆</span><span class="mq-it sp">Sponsor slot</span><span class="sep">◆</span>';
    return `<div class="bn st-marquee"><div class="mq-lead">${demo}</div><div class="mq-view"><div class="mq-track"><div class="mq-grp">${items}</div><div class="mq-grp" aria-hidden="true">${items.replace(/data-f=/g, 'data-x=')}</div></div></div><button class="btn mq-ctl" aria-label="Pause or play scrolling">${icon('pause')}</button></div>`;
  };
  /* 6. score celebration takeover */
  ST.takeover = (s) => `<div class="bn st-takeover gm" data-sport="${s}"><div class="tk-base">${badge(s, 'sm')}${demo}${tm('h')}<span class="dash">–</span>${tm('a')}<span class="pc"><b data-f="per"></b><i data-f="clk"></i></span></div><div class="tk-over"></div></div>`;
  /* 7. sponsor-slot variant */
  ST.sponsor = (s) => `<div class="bn st-sponsor gm" data-sport="${s}"><div class="sp-live">${badge(s, 'sm')}${tm('h')}<span class="dash">–</span>${tm('a')}<span class="pc"><b data-f="per"></b><i data-f="clk"></i></span></div><div class="sp-slot"><span class="sp-lbl">Sponsor slot</span><div class="sp-rot"><span class="sp-it on">Slot 1</span><span class="sp-it">Slot 2</span><span class="sp-it">Slot 3</span></div></div></div>`;
  /* 4. split two-league view */
  const half = (s) => `<div class="sp-half gm" data-sport="${s}"><div class="sp-hd">${badge(s, 'sm')}<span class="pc"><b data-f="per"></b><i data-f="clk"></i></span>${flag(s)}</div><div class="sp-rows">${tm('h')}${tm('a')}</div></div>`;
  ST.split = () => `<div class="bn st-split">${half('hockey')}<div class="sp-mid">${demo}<span class="vsd">VS</span></div>${half('basketball')}</div>`;

  GG.STYLES = [
    { id: 'strip', name: 'Live-score strip', note: 'Minimal', icon: 'banner', both: false },
    { id: 'jumbo', name: 'Arena scoreboard', note: 'Full-bleed', icon: 'board', both: false },
    { id: 'mobile', name: 'Mobile ticker', note: 'Compact', icon: 'ticker', both: false },
    { id: 'split', name: 'Two-league split', note: 'Hockey + basketball', icon: 'swap', both: true },
    { id: 'marquee', name: 'Multi-game marquee', note: 'Scrolling', icon: 'ticker', both: true },
    { id: 'takeover', name: 'Score takeover', note: 'Goal and basket burst', icon: 'spark', both: false },
    { id: 'sponsor', name: 'Sponsor slot', note: 'Rotating slot', icon: 'star', both: false }
  ];
  GG.styleHTML = (id, sport) => {
    if (id === 'split') return ST.split();
    if (id === 'marquee') return ST.marquee(['hockey', 'basketball']);
    return ST[id](sport);
  };

  /* ----- takeover wiring ----- */
  GG.burst = (host, o) => {
    const hk = o.sport === 'hockey';
    const word = hk ? 'GOAL!' : o.pts === 3 ? '3-POINTER!' : 'BASKET!';
    const el = document.createElement('div');
    el.className = 'burst' + (GG.reduced ? ' rm' : '');
    el.innerHTML = `<div class="b-dim"></div><div class="b-ring"></div><div class="b-wrap"><b class="b-word">${word}</b><span class="b-sub">${o.team === 'h' ? 'Home' : 'Away'} +${o.pts}</span></div>`;
    host.append(el);
    const A = GG.anim;
    A($('.b-dim', el), [{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 2200, easing: 'linear' });
    A($('.b-wrap', el), [{ transform: 'scale(2.6)', opacity: 0, easing: GG.POP }, { transform: 'scale(1)', opacity: 1, offset: 0.16 }, { transform: 'scale(1)', opacity: 1, offset: 0.85 }, { transform: 'scale(.94)', opacity: 0 }], { duration: 2200, easing: 'linear' });
    if (!GG.reduced) {
      A($('.b-ring', el), [{ transform: 'scale(.2)', opacity: 0.9 }, { transform: 'scale(3)', opacity: 0 }], { duration: 1200 });
      const cols = hk ? ['#F3DC8F', '#8FD3FF', '#fff'] : ['#F3DC8F', '#CFC3AC', '#fff'];
      for (let i = 0; i < 22; i++) {
        const p = document.createElement('i');
        p.className = 'pt';
        p.style.background = cols[i % 3];
        el.append(p);
        const a = (i / 22) * Math.PI * 2, r = 120 + (i % 4) * 40;
        A(p, [{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r}px),calc(-50% + ${Math.sin(a) * r * 0.6}px)) scale(.3)`, opacity: 0 }], { duration: 1100 + (i % 5) * 120, delay: 120 });
      }
    }
    setTimeout(() => el.remove(), 2400);
  };

  /* ----- mount a style card's banner ----- */
  GG.mountStyle = (host, id, sport, games) => {
    host.innerHTML = GG.styleHTML(id, sport);
    GG.mount(host, games);
    if (id === 'marquee') {
      const grp = $$('.mq-grp', host)[1];
      grp.innerHTML = grp.innerHTML.replace(/data-x=/g, 'data-f=');
      GG.mount(host, games);
      const ctl = $('.mq-ctl', host), tr = $('.mq-track', host);
      let paused = false;
      ctl.addEventListener('click', (e) => {
        e.stopPropagation(); paused = !paused;
        tr.style.animationPlayState = paused ? 'paused' : 'running';
        ctl.innerHTML = icon(paused ? 'play' : 'pause');
      });
    }
    if (id === 'takeover') {
      const g = games[sport];
      const over = $('.tk-over', host);
      const sub = { g, fn: (r) => GG.burst(over, { sport, team: r.team, pts: r.pts }) };
      GG.onScore(g, sub.fn);
    }
    if (id === 'sponsor') {
      const its = $$('.sp-it', host);
      let i = 0;
      const rot = () => {
        if (!host.isConnected) return;
        its[i].classList.remove('on'); i = (i + 1) % its.length; its[i].classList.add('on');
        GG.anim(its[i], [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 400 });
        setTimeout(rot, 2600);
      };
      setTimeout(rot, 2600);
    }
  };

  /* ---------- company banner / ticker chip / full board ---------- */
  const cg = (s) => `<span class="gm cbg" data-sport="${s}"><i class="si ${s}">${icon(s)}</i><span class="cs"><em class="sc" data-flip data-f="hs"></em><u>–</u><em class="sc" data-flip data-f="as"></em></span><span class="pc"><b data-f="per"></b><i data-f="clk"></i></span></span>`;
  const badgesFor = (def, size) => {
    if (def.kind === 'master') return GG.badgePair(size);
    if (def.kind === 'league') return badge(def.sports[0], size);
    if (def.kind === 'company') return `<span class="ico-b">${icon(def.icon)}</span>`;
    return `<span class="ico-b">${icon(def.icon)}</span>`;
  };
  GG.companyBanner = (def, href) => `<a class="cb" data-theme="${def.theme}" href="${href}" data-id="${def.id}">
    <span class="cb-art" aria-hidden="true"></span>
    <span class="cb-id">${badgesFor(def, 'md')}<span class="cb-tx"><b class="cb-name">${def.short}</b><em class="cb-tag">${def.tag}</em></span></span>
    <span class="cb-live">${def.sports.map(cg).join('')}</span>
    <span class="cb-end">${demo}<span class="go">${icon('chev')}</span></span></a>`;
  GG.tickItem = (def, href) => `<a class="tk-item${def.kind === 'master' ? ' lead' : ''}" data-theme="${def.theme}" href="${href}">
    ${badgesFor(def, 'sm')}<span class="tk-nm">${def.short}</span>${def.sports.map(cg).join('<span class="sep">·</span>')}</a>`;

  /* full board */
  GG.boardHTML = (def) => {
    const n = def.sports.length;
    return `<section class="board" data-theme="${def.theme}" data-n="${n}">
      <span class="bd-art" aria-hidden="true"></span>
      <header class="bd-top">${badgesFor(def, 'md')}<span class="bd-ttl"><b>${def.name}</b><em>${def.tag}</em></span>${demo}${live}</header>
      <div class="bd-games">${def.sports.map((s) => ST.jumbo(s)).join('')}</div>
      <footer class="bd-foot"><span class="bd-chips">${def.chips.map((c) => `<span class="chip">${c}</span>`).join('')}</span><span class="sp-slot sm"><span class="sp-lbl">Sponsor slot</span></span></footer>
    </section>`;
  };
})();
