# Contributing

Golden Guild streaming is a solo project that will add teammates later. Keep changes small, tested, and obvious in review.

## Setup

Node 22 or newer. From the repo root:

```bash
npm install
npm test
npm run web
```

`npm run typecheck` checks the four packages and the Expo app. `npm run build` also exports the web bundle.

Do not commit `node_modules`, `ios`, `android`, `.env`, certificates, provisioning profiles, or API secrets.

## Where to work

| Task | Start here |
| --- | --- |
| New screen | `apps/app/app/<route>.tsx` plus `apps/app/src/screens` |
| Rights rule | `packages/rights/src/gate.ts` and `gate.test.ts` |
| DEMO title | `packages/catalog/src/demo.ts` |
| Buyer PDF or feed | `packages/media-kit` |
| YouTube payload | `packages/youtube` |
| Broadcast look | `apps/app/src/broadcast/overlay.tsx` |
| TV vs phone split | `apps/app/src/tv/buildTarget.ts` and `buildTarget.tv.ts` |

Packages import `@gg/rights` through the workspace. Keep React Native out of `packages/*` so unit tests stay on Node.

## Product rules

- GGHL and GGBL stay on screen together at the same badge size, except a league hub may feature its own board while the other league's badge remains the same pixel size.
- DEMO data only until a real slate exists. Teams stay Home and Away. Venues stay Venue A and Venue B. No real people.
- Touch: 48px minimum, 8px gaps, no hover-only behavior. Long-press carries the one-line excerpt.
- TV: gold focus ring, D-pad or arrow keys, same 48px minimum. Document the ring as the TV equivalent of the touch target when you add a control.
- Type: 18px minimum on labels. No prose blocks. One-line excerpts live in pop-ups.
- Motion: transform and opacity, ease-out, 400–900ms. Honor reduced motion.
- Rights: new content needs a grant. Do not special-case playback around `gatePlayback`.
- Platform reach, rates, latency, and similar unknowns stay the literal `TBD`. No audience counts. No money figures.
- Approved JPEG marks are copied, not redrawn. Store plates in `assets/tv` and `icon-1024.png` are placeholders.

## Checks

```bash
npm test
npm run typecheck
```

Add or extend a unit test when you change the gate, the kit, the feed, or the YouTube payload. UI changes need a pass on the web preview at a tablet width and a phone width, plus Remote mode if the control is focusable.

## Vocabulary

<!-- vocab-list:start -->
Keep these out of docs, comments, UI strings, and exports. The code keyword that leaves a function is allowed in source and is not a product word. The test skips this list.

- bonus
- return
- investment
- equity
- shares
- stock
- royalty
- profit share
- passive income
- your cut
<!-- vocab-list:end -->

Venue concession revenue share is a venue concession split and is outside the media-rights model. Do not use that phrase for anything else.

`npm test` runs `tests/vocabulary.test.ts`.

## Open work

See `docs/TODOS.md`. Leave new TODOs in that file or as `TODO(topic):` in code. Topics already in use: `scoreboards`, `youtube`, `owner`.

## Review shape

Say what changed for a viewer, which platforms you actually ran, and which checks passed. Call out anything still stubbed.
