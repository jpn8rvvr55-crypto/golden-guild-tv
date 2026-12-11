/* Golden Guild scoreboards: motion scenes (intros, outros, openers, lower thirds, transitions, sizzle). */
(function () {
  'use strict';
  const GG = window.GG;
  const { $, $$, icon, badge, anim: A } = GG;
  const S = (GG.scenes = {});
  const demo = '<span class="chip demo">Demo</span>';
  const letters = (str) => str.split('').map((c, i) => (c === ' ' ? '<span class="lt sp">&nbsp;</span>' : `<span class="lt"><i data-k="${i}">${c}</i></span>`)).join('');
  const lettersIn = (el, base, step = 45, dur = 650) => $$('.lt i', el).forEach((i, k) => A(i, [{ transform: 'translateY(115%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { delay: base + k * step, duration: dur }));
  const rise = (el, delay, dur = 600, y = 16) => A(el, [{ transform: `translateY(${y}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { delay, duration: dur });
  const hk = (s) => s === 'hockey';
  const nm = (s) => (hk(s) ? 'Hockey League' : 'Basketball League');
  const fin = (st, o) => {
    const c0 = document.createElement('span');
    c0.className = 'chip demo corner';
    c0.textContent = 'Demo';
    st.append(c0);
    cutin(st, o);
  };
  const cutin = (st, o) => {
    if (!o || !o.cutin) return;
    const c = document.createElement('div');
    c.className = 'cutin fx';
    st.append(c);
    A(c, [{ transform: 'translateX(0)', opacity: 1 }, { transform: 'translateX(105%)', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.7,0,.2,1)' });
  };
  const particles = (st, n, o) => {
    const holder = document.createElement('div');
    holder.className = 'parts fx';
    st.append(holder);
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      p.className = 'pt';
      p.style.background = o.colors[i % o.colors.length];
      p.style.left = (o.x != null ? o.x : (i * 37) % 100) + '%';
      p.style.top = (o.y != null ? o.y : 0) + '%';
      holder.append(p);
      if (o.mode === 'fall') {
        A(p, [{ transform: 'translateY(-10cqw) rotate(0)', opacity: 0 }, { transform: `translateY(${20 + (i % 5) * 9}cqw) rotate(${200 + i * 20}deg)`, opacity: 1, offset: 0.2 }, { transform: `translateY(${50 + (i % 5) * 6}cqw) rotate(${400 + i * 30}deg)`, opacity: 0 }], { delay: o.delay + (i % 8) * 90, duration: 1800 + (i % 4) * 200, easing: 'ease-in' });
      } else {
        const a = (i / n) * Math.PI * 2, r = 14 + (i % 4) * 6;
        A(p, [{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r}cqw), calc(-50% + ${Math.sin(a) * r * 0.55}cqw)) scale(.3)`, opacity: 0 }], { delay: o.delay, duration: 1000 + (i % 5) * 110 });
      }
    }
  };

  /* ---------- intro ---------- */
  S.intro = (st, sport, o) => {
    const h = hk(sport);
    st.dataset.sport = sport;
    st.innerHTML = `<div class="bgfx"></div><div class="beam b1 fx"></div><div class="beam b2 fx"></div><div class="floor"></div>
      ${h ? `<div class="slashes fx">${[0, 1, 2, 3, 4].map((i) => `<u style="--i:${i}"></u>`).join('')}</div>` : `<div class="rings fx"><u></u><u></u><u></u></div><div class="hoops fx"><u></u><u></u></div>`}
      <div class="flash fx"></div>
      <div class="col">
        <div class="crest-wrap"><div class="ring fx"></div>${h ? '<div class="puck fx"><u class="trail"></u><u class="p"></u></div>' : '<div class="ball fx"><u></u></div>'}<div class="crest-in">${badge(sport, 'xl')}</div></div>
        <div class="ttl">${letters('GAME NIGHT')}</div>
        <div class="sub">${nm(sport)}</div>
        <div class="rule"></div>
        <div class="vsrow"><span class="vh">Home</span><i class="vsx">VS</i><span class="va">Away</span></div>
      </div>`;
    fin(st, o);
    A($('.bgfx', st), [{ opacity: 0 }, { opacity: 1 }], { duration: 700 });
    A($('.floor', st), [{ transform: 'translateY(30%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1000, delay: 100 });
    A($('.b1', st), [{ transform: 'rotate(-34deg)', opacity: 0 }, { transform: 'rotate(-14deg)', opacity: 0.75, offset: 0.5 }, { transform: 'rotate(-20deg)', opacity: 0.45 }], { delay: 900, duration: 2800 });
    A($('.b2', st), [{ transform: 'rotate(34deg)', opacity: 0 }, { transform: 'rotate(14deg)', opacity: 0.75, offset: 0.5 }, { transform: 'rotate(20deg)', opacity: 0.45 }], { delay: 900, duration: 2800 });
    if (h) {
      $$('.slashes u', st).forEach((u, i) => A(u, [{ transform: 'translateX(-130%) rotate(-16deg)', opacity: 0.95 }, { transform: 'translateX(230%) rotate(-16deg)', opacity: 0 }], { delay: 150 + i * 90, duration: 1000, easing: 'cubic-bezier(.6,0,.3,1)' }));
      A($('.puck', st), [{ transform: 'translateX(-60cqw)', opacity: 0, easing: 'ease-in' }, { transform: 'translateX(-30cqw)', opacity: 1, offset: 0.4 }, { transform: 'translateX(0)', opacity: 1, offset: 0.92 }, { transform: 'translateX(0)', opacity: 0 }], { delay: 300, duration: 800, easing: 'linear' });
    } else {
      A($('.ball', st), [{ transform: 'translateY(-48cqw) scale(1,1)', opacity: 0, easing: 'cubic-bezier(.5,0,1,.6)' }, { transform: 'translateY(0) scale(1.18,.82)', opacity: 1, offset: 0.38 }, { transform: 'translateY(-11cqw) scale(1)', opacity: 1, offset: 0.58, easing: 'cubic-bezier(.5,0,1,.6)' }, { transform: 'translateY(0) scale(1.1,.9)', opacity: 1, offset: 0.76 }, { transform: 'translateY(-3cqw)', opacity: 1, offset: 0.9 }, { transform: 'translateY(0)', opacity: 0 }], { delay: 100, duration: 1050, easing: 'linear' });
      $$('.rings u', st).forEach((u, i) => A(u, [{ transform: 'scale(.15)', opacity: 0.8 }, { transform: 'scale(1.5)', opacity: 0 }], { delay: 520 + i * 160, duration: 1300 }));
      $$('.hoops u', st).forEach((u, i) => A(u, [{ transform: `translateX(${i ? 40 : -40}cqw)`, opacity: 0 }, { transform: 'none', opacity: 0.55 }], { delay: 900 + i * 120, duration: 1100 }));
    }
    A($('.flash', st), [{ opacity: 0 }, { opacity: 0.85, offset: 0.2 }, { opacity: 0 }], { delay: 1000, duration: 700 });
    A($('.ring', st), [{ transform: 'scale(.3)', opacity: 0.9 }, { transform: 'scale(2.6)', opacity: 0 }], { delay: 1040, duration: 1100 });
    A($('.crest-in', st), [{ transform: 'scale(2.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { delay: 1000, duration: 760, easing: GG.POP });
    lettersIn($('.ttl', st), 1500, 50);
    rise($('.sub', st), 2100); 
    A($('.rule', st), [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { delay: 2200, duration: 700 });
    A($('.vh', st), [{ transform: 'translateX(-40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { delay: 2500, duration: 600 });
    A($('.va', st), [{ transform: 'translateX(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { delay: 2500, duration: 600 });
    A($('.vsx', st), [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { delay: 2650, duration: 600, easing: GG.POP });
    return 3800;
  };

  /* ---------- outro ---------- */
  S.outro = (st, sport, o) => {
    const h = hk(sport);
    st.dataset.sport = sport;
    st.innerHTML = `<div class="bgfx"></div><div class="floor"></div><div class="flash fx"></div>
      <div class="col">
        <div class="ttl">${letters('FINAL')}</div>
        <div class="fin-panel"><span class="shine fx"></span>
          <span class="fp-t"><i class="crest h">H</i><b>Home</b></span><em class="fp-s">${h ? '4' : '84'}</em><u>–</u><em class="fp-s">${h ? '3' : '79'}</em><span class="fp-t"><b>Away</b><i class="crest a">A</i></span></div>
        <div class="crest-wrap sm"><div class="crest-in">${badge(sport, 'lg')}</div></div>
        <div class="sub">${nm(sport)}</div>
        <div class="rule"></div>
        <span class="chip see">See you next game</span>
      </div>`;
    fin(st, o);
    particles(st, 26, { colors: ['#F3DC8F', '#CE9C45', h ? '#8FD3FF' : '#CFC3AC', '#fff'], mode: 'fall', delay: 600, y: 0 });
    A($('.bgfx', st), [{ opacity: 0 }, { opacity: 1 }], { duration: 600 });
    A($('.floor', st), [{ opacity: 0 }, { opacity: 1 }], { duration: 900 });
    A($('.flash', st), [{ opacity: 0 }, { opacity: 0.7, offset: 0.2 }, { opacity: 0 }], { delay: 150, duration: 800 });
    lettersIn($('.ttl', st), 150, 80, 700);
    A($('.fin-panel', st), [{ transform: 'translateY(40px) scale(.96)', opacity: 0 }, { transform: 'none', opacity: 1 }], { delay: 800, duration: 700 });
    A($('.shine', st), [{ transform: 'translateX(-120%) skewX(-20deg)', opacity: 0.9 }, { transform: 'translateX(320%) skewX(-20deg)', opacity: 0 }], { delay: 1500, duration: 900 });
    A($('.crest-in', st), [{ transform: 'scale(.5)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { delay: 1300, duration: 700, easing: GG.POP });
    rise($('.sub', st), 1700);
    A($('.rule', st), [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { delay: 1800, duration: 700 });
    rise($('.see', st), 2200, 500, 10);
    return 3400;
  };

  /* ---------- segment openers ---------- */
  const OP = {
    pregame: (s) => ({ word: 'PREGAME', sub: 'Home vs Away', chips: ['Doors open', 'Warm-ups'] }),
    start: (s) => ({ word: hk(s) ? '2ND PERIOD' : '3RD QUARTER', sub: hk(s) ? '20:00' : '12:00', chips: [hk(s) ? 'Face-off' : 'Tip', 'Home 2 · Away 1'] }),
    break: (s) => ({ word: hk(s) ? 'INTERMISSION' : 'HALFTIME', sub: 'Back in a moment', chips: [hk(s) ? 'Shots 21–17' : 'Fouls 3–5', 'Up next'] }),
    final: (s) => ({ word: 'FINAL RECAP', sub: hk(s) ? 'Home 4 · Away 3' : 'Home 84 · Away 79', chips: ['Top plays', 'Next game'] })
  };
  S.opener = (st, sport, kind, o) => {
    const d = OP[kind](sport);
    st.dataset.sport = sport;
    st.innerHTML = `<div class="bgfx"></div><div class="floor"></div>
      <div class="wipe w1 fx"></div><div class="wipe w2 fx"></div><div class="wipe w3 fx"></div>
      <div class="op">
        <div class="op-main"><div class="op-kick">${icon(sport)}<span>${hk(sport) ? 'Hockey' : 'Basketball'}</span></div>
        <div class="op-word">${letters(d.word)}</div>
        <div class="op-sub">${d.sub}</div>
        <div class="op-chips">${d.chips.map((c) => `<span class="chip">${c}</span>`).join('')}</div></div>
        <div class="op-badge">${badge(sport, 'lg')}</div>
      </div>`;
    fin(st, o);
    A($('.bgfx', st), [{ opacity: 0 }, { opacity: 1 }], { duration: 500 });
    [['.w1', 0], ['.w2', 90], ['.w3', 180]].forEach(([q, dl]) => A($(q, st), [{ transform: 'translateX(-110%) skewX(-18deg)', opacity: 1 }, { transform: 'translateX(110%) skewX(-18deg)', opacity: 1 }], { delay: 100 + dl, duration: 900, easing: 'cubic-bezier(.65,0,.25,1)' }));
    A($('.op-kick', st), [{ transform: 'translateX(-30px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { delay: 600, duration: 600 });
    lettersIn($('.op-word', st), 700, 40);
    rise($('.op-sub', st), 1300);
    $$('.op-chips .chip', st).forEach((c, i) => rise(c, 1500 + i * 120, 500, 12));
    A($('.op-badge', st), [{ transform: 'translateX(60px) scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], { delay: 900, duration: 800, easing: GG.POP });
    return 2600;
  };

  /* ---------- lower thirds ---------- */
  const LT = {
    player: (s) => ({ tab: hk(s) ? '7' : '23', l1: hk(s) ? 'Player 7 · Home' : 'Player 23 · Home', l2: hk(s) ? 'Forward' : 'Guard', chips: hk(s) ? ['2 goals', '1 assist'] : ['18 pts', '5 reb'] }),
    stat: (s) => ({ tab: icon(s), l1: hk(s) ? 'Shots on goal' : 'Fouls', l2: hk(s) ? 'Home 21 · Away 17' : 'Home 3 · Away 5', bar: hk(s) ? 0.55 : 0.37 }),
    sponsor: () => ({ tab: icon('star'), l1: 'Sponsor slot', l2: 'Presented by', slot: true }),
    next: (s) => ({ tab: icon('clock'), l1: 'Up next', l2: hk(s) ? 'Home vs Away · Puck drop' : 'Home vs Away · Tip-off', chips: ['7:00 PM', 'Demo'] })
  };
  S.lower = (st, sport, kind, o) => {
    const d = LT[kind](sport);
    st.dataset.sport = sport;
    st.innerHTML = `<div class="vframe"><span class="vf-ico">${icon(sport)}</span></div>
      <div class="lt3 ${kind}"><span class="lt-tab">${d.tab}</span>
        <div class="lt-mask"><div class="lt-plate">
          <b class="lt-l1">${d.l1}</b><i class="lt-l2">${d.l2}</i>
          ${d.chips ? `<span class="lt-chips">${d.chips.map((c) => `<span class="chip">${c}</span>`).join('')}</span>` : ''}
          ${d.bar != null ? `<span class="lt-bar"><u style="transform:scaleX(${d.bar})"></u></span>` : ''}
          ${d.slot ? '<span class="lt-slot">Sponsor slot</span>' : ''}
        </div></div></div>`;
    fin(st, o);
    const tab = $('.lt-tab', st), plate = $('.lt-plate', st), q = (x) => $$(x, st);
    A(tab, [{ transform: 'translateX(-120%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 650 });
    A(plate, [{ transform: 'translateX(-104%)' }, { transform: 'none' }], { delay: 220, duration: 800 });
    q('.lt-l1,.lt-l2,.lt-chips,.lt-slot').forEach((n, i) => rise(n, 700 + i * 130, 500, 12));
    q('.lt-bar u').forEach((u) => A(u, [{ transform: 'scaleX(0)' }, { transform: u.style.transform }], { delay: 1000, duration: 900 }));
    /* exit */
    const ex = { delay: 3900, duration: 650, easing: 'cubic-bezier(.6,0,.9,.4)' };
    A($('.lt3', st), [{ transform: 'none', opacity: 1 }, { transform: 'translateX(-14%)', opacity: 0 }], ex);
    return 4700;
  };

  /* ---------- transitions ---------- */
  const TB = (s, n1, n2) => `<div class="tbd"><span class="tm h"><s class="glow"></s><i class="crest h">H</i><b class="nm">Home</b>${n1}</span><span class="dash">–</span><span class="tm a"><s class="glow"></s><i class="crest a">A</i><b class="nm">Away</b>${n2}</span><span class="pc"><b>${hk(s) ? 'P2' : 'Q3'}</b><i>${hk(s) ? '12:34' : '6:12'}</i></span></div>`;
  const dig = (o, n) => `<em class="sc dg"><span class="old">${o}</span><span class="new">${n}</span></em>`;
  const stat = (v) => `<em class="sc dg"><span class="new">${v}</span></em>`;
  S.trans = (st, sport, kind, o) => {
    const h = hk(sport), pts = h ? 1 : 3;
    st.dataset.sport = sport;
    if (kind === 'flip') {
      st.innerHTML = `<div class="bgfx"></div><div class="col mid">${TB(sport, stat(h ? 2 : 58), dig(h ? 1 : 54, h ? 2 : 57))}<span class="plus fx">+${pts}</span><span class="chip evt">${h ? 'Goal · Away' : 'Basket · Away'}</span></div>`;
      fin(st, o);
      const away = $$('.tm', st)[1];
      A($('.old', st), [{ transform: 'rotateX(0)', opacity: 1 }, { transform: 'rotateX(90deg)', opacity: 0 }], { delay: 900, duration: 350, easing: 'ease-in' });
      A($('.dg .new', away), [{ transform: 'rotateX(-90deg)', opacity: 0 }, { transform: 'rotateX(12deg)', opacity: 1, offset: 0.7 }, { transform: 'rotateX(0)', opacity: 1 }], { delay: 1200, duration: 550 });
      A($('.glow', away), [{ opacity: 0 }, { opacity: 0.9, offset: 0.25 }, { opacity: 0 }], { delay: 1200, duration: 1100 });
      A($('.plus', st), [{ transform: 'translateY(10px) scale(.6)', opacity: 0 }, { transform: 'translateY(-8px) scale(1.15)', opacity: 1, offset: 0.35 }, { transform: 'translateY(-30px) scale(1)', opacity: 0 }], { delay: 1200, duration: 1300, easing: 'linear' });
      A($('.evt', st), [{ transform: 'translateY(10px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { delay: 1150, duration: 500 });
      return 2600;
    }
    if (kind === 'wipe') {
      st.innerHTML = `<div class="bgfx"></div><div class="swA">${TB(sport, stat(h ? 2 : 58), stat(h ? 1 : 54))}</div>
        <div class="swB"><div class="swb-in">${badge(sport, 'lg')}<b class="swb-t">${h ? 'PERIOD 3' : 'QUARTER 4'}</b><i class="swb-s">Up next</i></div></div>
        <div class="wipe w1 fx"></div><div class="wipe w2 fx"></div><div class="wipe w3 fx"></div>`;
      fin(st, o);
      A($('.swA', st), [{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], { delay: 100, duration: 1400, easing: 'linear' });
      [['.w1', 0], ['.w2', 90], ['.w3', 180]].forEach(([q, dl]) => A($(q, st), [{ transform: 'translateX(-115%) skewX(-18deg)' }, { transform: 'translateX(115%) skewX(-18deg)' }], { delay: 500 + dl, duration: 1100, easing: 'cubic-bezier(.65,0,.25,1)' }));
      A($('.swb-in', st), [{ transform: 'scale(.85)', opacity: 0 }, { transform: 'none', opacity: 1 }], { delay: 1300, duration: 700, easing: GG.POP });
      return 2300;
    }
    if (kind === 'burst') {
      st.innerHTML = `<div class="bgfx"></div><div class="col mid">${TB(sport, stat(h ? 3 : 61), stat(h ? 1 : 54))}</div><div class="b-dim"></div><div class="b-wrap"><b class="b-word">${h ? 'GOAL!' : '3-POINTER!'}</b><span class="b-sub">Home +${pts}</span></div><div class="b-ring fx"></div>`;
      fin(st, o);
      A($('.b-dim', st), [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { delay: 300, duration: 2200, easing: 'linear' });
      A($('.b-wrap', st), [{ transform: 'scale(2.8)', opacity: 0, easing: GG.POP }, { transform: 'scale(1)', opacity: 1, offset: 0.16 }, { transform: 'scale(1)', opacity: 1, offset: 0.8 }, { transform: 'scale(.94)', opacity: 0 }], { delay: 300, duration: 2200, easing: 'linear' });
      A($('.b-ring', st), [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0.9 }, { transform: 'translate(-50%,-50%) scale(3.4)', opacity: 0 }], { delay: 450, duration: 1300 });
      particles(st, 26, { colors: ['#F3DC8F', h ? '#8FD3FF' : '#CFC3AC', '#fff'], x: 50, y: 50, delay: 480 });
      return 2700;
    }
    if (kind === 'swap') {
      st.innerHTML = `<div class="bgfx"></div><div class="col mid"><div class="swap-v"><div class="sw-c now">${TB(sport, stat(h ? 2 : 58), stat(h ? 1 : 54))}</div><div class="sw-c nxt"><span class="chip">Next game</span>${TB(sport, stat(h ? 0 : 12), stat(h ? 0 : 14))}</div></div><span class="uline fx"></span></div>`;
      fin(st, o);
      A($('.now', st), [{ transform: 'none', opacity: 1 }, { transform: 'translateX(-60%)', opacity: 0 }], { delay: 900, duration: 700, easing: 'cubic-bezier(.6,0,.9,.4)' });
      A($('.nxt', st), [{ transform: 'translateX(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { delay: 1100, duration: 800 });
      A($('.uline', st), [{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 1, offset: 0.6 }, { transform: 'scaleX(1)', opacity: 0 }], { delay: 900, duration: 1300 });
      return 2400;
    }
    /* alert */
    st.innerHTML = `<div class="bgfx"></div><div class="col mid">${TB(sport, stat(h ? 2 : 58), stat(h ? 1 : 54))}<div class="alert-slab"><i class="pulse"></i><b>${h ? 'POWER PLAY' : 'FREE THROWS'}</b><span>${h ? 'Home 1:14' : 'Home shoots'}</span></div></div>`;
    fin(st, o);
    A($('.alert-slab', st), [{ transform: 'translateY(-60px) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { delay: 600, duration: 800, easing: GG.POP });
    A($('.alert-slab .pulse', st), [{ opacity: 1 }, { opacity: 0.25 }, { opacity: 1 }], { delay: 1400, duration: 700, iterations: 3 });
    return 3000;
  };
  GG.TRANS = [
    { id: 'flip', name: 'Score flip', icon: 'swap' },
    { id: 'wipe', name: 'Period wipe', icon: 'swap' },
    { id: 'burst', name: 'Score burst', icon: 'spark' },
    { id: 'swap', name: 'Game swap', icon: 'ticker' },
    { id: 'alert', name: 'Situation alert', icon: 'spark' }
  ];
  GG.OPENERS = [{ id: 'pregame', name: 'Pregame' }, { id: 'start', name: 'Period start' }, { id: 'break', name: 'Intermission' }, { id: 'final', name: 'Final recap' }];
  GG.LOWERS = [
    { id: 'player', sport: 'hockey', name: 'Player callout' }, { id: 'player', sport: 'basketball', name: 'Player callout' },
    { id: 'stat', sport: 'hockey', name: 'Stat callout' }, { id: 'stat', sport: 'basketball', name: 'Stat callout' },
    { id: 'sponsor', sport: 'hockey', name: 'Sponsor slot' }, { id: 'sponsor', sport: 'basketball', name: 'Sponsor slot' },
    { id: 'next', sport: 'hockey', name: 'Up next' }, { id: 'next', sport: 'basketball', name: 'Up next' }
  ];

  /* ---------- sizzle ---------- */
  S.sizzle = async (st, token) => {
    const seq = [
      ['intro', 'hockey', 2900], ['intro', 'basketball', 2900],
      ['trans', 'hockey', 'burst', 2000], ['trans', 'basketball', 'burst', 2000],
      ['opener', 'hockey', 'pregame', 1800], ['opener', 'basketball', 'start', 1800],
      ['outro', 'hockey', 2700]
    ];
    for (const s of seq) {
      if (st._tok !== token) return;
      const ms = s[s.length - 1];
      const args = s.slice(1, -1);
      S[s[0]](st, ...args, { cutin: true });
      if (GG.reduced) { await GG.sleep(1200); st.getAnimations({ subtree: true }).forEach((a) => a.cancel()); }
      await GG.sleep(GG.reduced ? 800 : ms);
    }
  };

  /* ---------- stage runner ---------- */
  GG.run = (st, fn, ...args) => {
    st._tok = (st._tok || 0) + 1;
    const tok = st._tok;
    st.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    st.classList.remove('idle');
    st.classList.toggle('rm', GG.reduced);
    const po = $('.poster', st);
    if (po) po.remove();
    const res = fn(st, ...args);
    if (GG.reduced) {
      st.getAnimations({ subtree: true }).forEach((a) => a.cancel());
      A(st, [{ opacity: 0.2 }, { opacity: 1 }], { duration: 300 });
      return Promise.resolve(tok);
    }
    return Promise.resolve(res).then((ms) => GG.sleep(typeof ms === 'number' ? ms : 0)).then(() => tok);
  };

  /* motion card */
  GG.motionCard = (host, o) => {
    const el = document.createElement('article');
    el.className = 'mc';
    el.dataset.sport = o.sport;
    el.innerHTML = `<header class="mc-h"><span class="mc-t">${badge(o.sport, 'xs')}<b>${o.title}</b></span>${demo}</header>
      <div class="stage idle" data-sport="${o.sport}"><button class="poster" aria-label="Play ${o.title}">${icon('play')}</button></div>
      <footer class="mc-f"><button class="btn gold play">${icon('play')}<span>Play</span></button><span class="mc-k">${o.kind || ''}</span></footer>`;
    host.append(el);
    const st = $('.stage', el), btn = $('.play', el);
    const go = () => {
      btn.innerHTML = `${icon('replay')}<span>Replay</span>`;
      GG.run(st, GG.scenes[o.scene], ...o.args);
    };
    btn.addEventListener('click', go);
    st.addEventListener('click', go);
    let done = false;
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !done) { done = true; setTimeout(go, 250); io.disconnect(); } }), { threshold: 0.6 });
      io.observe(st);
    }
    return el;
  };
})();
