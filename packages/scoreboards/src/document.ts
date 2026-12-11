import { assetUrl } from './config';
import { INLINE_CACHE } from './inlineCache';
import type { OverlayKind, SportId } from './types';

export interface OverlayCacheFiles {
  'core.js': string;
  'banners.js': string;
  'scenes.js': string;
  'gg.css': string;
  'fonts.css': string;
}

export interface OverlayDocumentOptions {
  base: string;
  nc?: string | null;
  kind: OverlayKind;
  sport?: SportId;
  boardId?: string;
  reduced: boolean;
  id: string;
  /** When set, scripts and CSS are inlined instead of loaded from the site. */
  inline?: OverlayCacheFiles | null;
}

const BRIDGE = `
(function () {
  var spec = JSON.parse(document.getElementById('gg-spec').textContent);
  function send(extra) {
    parent.postMessage(Object.assign({ source: 'gg-scoreboard', id: spec.id }, extra), '*');
  }
  if (window.__ggFail || !window.GG || !window.GG.BOARDS || !window.GG.tickItem) {
    send({ ok: false });
    return;
  }
  var GG = window.GG;
  GG.reduced = !!spec.reduced || GG.reduced;
  var mount = document.getElementById('mount');
  function board(id) { return GG.BOARDS.filter(function (item) { return item.id === id; })[0]; }
  function blockLinks() {
    Array.prototype.forEach.call(document.querySelectorAll('a'), function (node) {
      node.addEventListener('click', function (event) { event.preventDefault(); });
    });
  }
  function report() {
    var height = Math.ceil(mount.getBoundingClientRect().height || mount.scrollHeight || 0);
    send({ ok: true, height: height });
  }
  if (spec.kind === 'ticker') {
    var items = GG.BOARDS.map(function (item) { return GG.tickItem(item, '#'); }).join('');
    mount.innerHTML = '<div class="tk-wrap"><div class="tk-row">' + items + items + '</div></div>';
    var els = GG.$$('.tk-item', mount);
    GG.BOARDS.forEach(function (item, index) {
      var games = GG.gamesFor(item);
      [els[index], els[index + GG.BOARDS.length]].forEach(function (node) {
        if (node) GG.mount(node, games);
      });
    });
    if (spec.reduced) {
      var row = mount.querySelector('.tk-row');
      if (row) row.style.animation = 'none';
    }
  } else if (spec.kind === 'master') {
    var master = board('master');
    mount.innerHTML = GG.companyBanner(master, '#');
    GG.mount(mount, GG.gamesFor(master));
  } else if (spec.kind === 'strip' || spec.kind === 'board') {
    var sport = spec.sport === 'basketball' ? 'basketball' : 'hockey';
    var id = spec.boardId || (sport === 'basketball' ? 'ggbl' : 'gghl');
    var def = board(id);
    mount.innerHTML = spec.kind === 'strip' ? GG.styleHTML('strip', sport) : GG.boardHTML(def);
    GG.mount(mount, GG.gamesFor(def));
  } else if (spec.kind === 'lower' || spec.kind === 'intro' || spec.kind === 'outro' || spec.kind === 'opener') {
    var stage = document.createElement('div');
    stage.className = 'stage';
    mount.appendChild(stage);
    var sportId = spec.sport === 'basketball' ? 'basketball' : 'hockey';
    var ms = 2400;
    if (spec.kind === 'lower') ms = GG.scenes.lower(stage, sportId, 'player');
    else if (spec.kind === 'intro') ms = GG.scenes.intro(stage, sportId);
    else if (spec.kind === 'outro') ms = GG.scenes.outro(stage, sportId);
    else ms = GG.scenes.opener(stage, sportId, 'start');
    if (spec.kind === 'lower') {
      stage.getAnimations({ subtree: true }).forEach(function (anim) {
        var timing = anim.effect && anim.effect.getTiming ? anim.effect.getTiming() : {};
        if ((timing.delay || 0) >= 3000) anim.cancel();
      });
    } else {
      var wait = spec.reduced ? 500 : (typeof ms === 'number' ? ms : 2400);
      setTimeout(function () { send({ ok: true, done: true, height: Math.ceil(mount.getBoundingClientRect().height || 0) }); }, wait);
    }
  }
  blockLinks();
  report();
  setTimeout(report, 400);
  setTimeout(report, 1200);
})();
`;

function embedCss(css: string, base: string): string {
  return css.replace(/url\(\.\.\/fonts\//g, `url(${base}/assets/fonts/`);
}

function scriptClose(source: string): string {
  return source.replace(/<\/script/gi, '<\\/script');
}

export function buildOverlaySrcdoc(options: OverlayDocumentOptions): string {
  const spec = JSON.stringify({
    id: options.id,
    kind: options.kind,
    sport: options.sport ?? 'hockey',
    boardId: options.boardId ?? '',
    reduced: options.reduced,
  }).replace(/</g, '\\u003c');
  const root = `${options.base.replace(/\/$/, '')}/`;
  const inline = options.inline;
  const styles = inline
    ? `<style>${embedCss(scriptClose(inline['fonts.css']), options.base)}${scriptClose(inline['gg.css'])}</style>`
    : `<link rel="stylesheet" href="${assetUrl(options.base, 'assets/css/fonts.css', options.nc)}">
<link rel="stylesheet" href="${assetUrl(options.base, 'assets/css/gg.css', options.nc)}">`;
  const scripts = inline
    ? `<script>${scriptClose(inline['core.js'])}</script>
<script>${scriptClose(inline['banners.js'])}</script>
<script>${scriptClose(inline['scenes.js'])}</script>`
    : `<script src="${assetUrl(options.base, 'assets/js/core.js', options.nc)}" onerror="window.__ggFail=1"></script>
<script src="${assetUrl(options.base, 'assets/js/banners.js', options.nc)}" onerror="window.__ggFail=1"></script>
<script src="${assetUrl(options.base, 'assets/js/scenes.js', options.nc)}" onerror="window.__ggFail=1"></script>`;
  const crop =
    options.kind === 'lower'
      ? '.vframe{display:none}.stage{aspect-ratio:auto;height:150px;background:transparent;border:0}'
      : options.kind === 'intro' || options.kind === 'outro' || options.kind === 'opener'
        ? 'html,body,#mount{height:100%!important;min-height:100%!important}.stage{width:100%;height:100%;border-radius:0}'
        : '';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
${styles}
<style>
html,body{background:transparent!important;min-height:0!important;height:auto!important;overflow:hidden!important}
body{background:transparent!important}
${crop}
</style>
</head>
<body data-root="${root}">
<div id="mount"></div>
<script type="application/json" id="gg-spec">${spec}</script>
${scripts}
<script>${BRIDGE}</script>
</body>
</html>`;
}

export function publishedCache(): OverlayCacheFiles {
  return INLINE_CACHE;
}
