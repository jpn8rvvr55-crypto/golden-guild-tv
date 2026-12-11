/** Transform and opacity only. The ticker crawl is the one constant-speed loop. */
export const motionCss = `
html[data-gg-reduced="1"] .gg-run,
html[data-gg-reduced="1"] .gg-push,
html[data-gg-reduced="1"] .gg-rise,
html[data-gg-reduced="1"] .gg-score,
html[data-gg-reduced="1"] .gg-wipe,
html[data-gg-reduced="1"] .gg-bar {
  animation: none !important;
  transform: none !important;
  opacity: 1 !important;
}
.gg-ticker-clip { overflow: hidden; width: 100%; }
.gg-ticker-track { display: flex; width: max-content; }
.gg-ticker-track.gg-run { animation: gg-ticker 36s linear infinite; }
.gg-ticker-text {
  font-family: "Barlow Condensed", "Avenir Next Condensed", Impact, sans-serif;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #E8C872;
  padding: 12px 28px;
  white-space: nowrap;
}
@keyframes gg-ticker {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}
.gg-push { animation: gg-push 900ms cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes gg-push {
  from { transform: scale(1.08); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
.gg-rise { animation: gg-rise 700ms cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes gg-rise {
  from { transform: translateY(16px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
.gg-score { animation: gg-score 500ms cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes gg-score {
  from { transform: translateY(12px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
.gg-wipe { transform-origin: left center; animation: gg-wipe 700ms cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes gg-wipe {
  from { transform: scaleX(0); opacity: 0.35; }
  to { transform: scaleX(1); opacity: 1; }
}
.gg-bar { transform-origin: left center; animation: gg-bar 800ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes gg-bar {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}
.gg-hold { opacity: 1; transition: opacity 500ms cubic-bezier(0.16, 1, 0.3, 1); }
.gg-hold.gg-leaving { opacity: 0; }
@media (prefers-reduced-motion: reduce) {
  .gg-run, .gg-push, .gg-rise, .gg-score, .gg-wipe, .gg-bar { animation: none !important; }
  .gg-hold { transition: opacity 150ms ease; }
}
`.trim();
