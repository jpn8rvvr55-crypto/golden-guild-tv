# Architecture

Golden Guild streaming is one Expo application plus four plain TypeScript packages. Phone, tablet, Apple TV, and Android TV share the UI. The web preview uses the same screens through React Native for Web. YouTube is a distribution package, not a target device.

```mermaid
flowchart LR
  subgraph app [apps/app]
    Screens
    Broadcast
    Player
    Console[Rights console]
  end
  Screens --> Catalog
  Player --> Gate
  Console --> Gate
  Console --> Kit
  Console --> YouTube
  Catalog --> Rights
  Gate --> Rights
  Kit --> Rights
  YouTube --> Rights
  subgraph packages [packages]
    Rights["@gg/rights"]
    Catalog["@gg/catalog"]
    Kit["@gg/media-kit"]
    YouTube["@gg/youtube"]
  end
```

## Why this stack

Expo SDK 58 with `react-native-tvos` is the documented way to cover iOS, Android, tvOS, and Android TV from one component tree. The TV config plugin flips the native projects when `EXPO_TV=1`. EAS profiles `production` and `production_tv` build those two binaries from the same source. Expo web is included so a browser can review layout without Xcode or Android Studio.

A second native toolkit would split focus behavior, the rights gate, and the broadcast overlay. Flutter TV and separate native apps were set aside for that reason.

`packages/*` stay free of React Native so `vitest` can run the gate and the media kit without a device.

## Navigation

Expo Router files in `apps/app/app` map to the screens in `apps/app/src/screens`. `AppShell` adds the rail (wide) or the scrolling tab row (narrow) and hides that chrome on the tour and the player.

`src/tv/buildTarget.ts` is the phone module. Metro loads `buildTarget.tv.ts` only when `EXPO_TV=1`, because `metro.config.js` prefers `*.tv.ts` in that mode. Runtime TV detection is `Platform.isTV` via `src/tv/runtime.ts`.

Profile → Remote turns on the same focus model in the browser. Arrow keys move a gold ring. Enter activates the focused control. On device, the TV focus engine drives `onFocus` and the ring. Touch mode does not require the ring. Long-press is the touch stand-in for anything a pointer would have revealed.

## Rights path

1. `buildDemoCatalog(now)` stamps windows relative to `now`.
2. The app keeps a session clock and a territory override (geo stub, default `US`).
3. Saved edits live in `localStorage` under `gg-rights-overrides-v1` on web. Native persistence is an owner TODO.
4. `gatePlayback` checks the item grant and, when the title sits in a package, the package grant too.
5. The player either mounts the HLS view or the unavailable screen.

Package rules: platforms are the intersection, territories must pass both policies, and a non-empty package window list must also be open. An empty package window list does not add a time limit. Blackouts are checked only on windows that are open at the clock instant. Window start is inclusive. Window end is exclusive.

## Broadcast seam

`apps/app/src/broadcast/overlay.tsx` exports:

| Component | Role |
| --- | --- |
| `ScoreTicker` | Crawl of DEMO lines |
| `ScoreboardBanner` | One-league score bug |
| `MasterBoard` | Golden Guild board, both leagues, equal width |
| `FullBoard` | Single-game board |
| `LowerThird` | Name and venue line |
| `BroadcastMotion` | Intro, outro, and segment opener |
| `ScoreValue` | Score tick, transform + opacity |

The web frame loads `core.js`, `banners.js`, `scenes.js`, and `gg.css` from the live site (`LIVE_SCOREBOARD_URL`, overridable, optional commit pin). `loadScoreboardModel` reads `GG.BOARDS` for native fallbacks and for tests. A failed fetch uses `FALLBACK_BOARDS` plus the inlined scripts in `inlineCache.ts`.

Motion: transform and opacity only, 400–900ms, `cubic-bezier(0.16, 1, 0.3, 1)`. The ticker crawl is linear because a looping crawl cannot ease without a surge. `prefers-reduced-motion` and the Profile switch set `data-gg-reduced` and drop the transform animations to a short opacity fade.

## Player

`HlsVideo.web.tsx` uses `hls.js`, or native HLS on Safari. `HlsVideo.tsx` uses `expo-video` for iOS and Android, including TV where Expo lists `expo-video` as supported. The manifest constant is `DEMO_HLS_URL` in `@gg/catalog`. Playback waits until the intro motion calls `onDone`. End runs the outro. Tick changes the home score locally so the score transition can be seen without a live stats feed.

## Rights console

`/admin` is the web console. It edits every grant field, runs the same gate against the viewer region and clock, and exports:

- media kit JSON
- media kit PDF (both marks, or neither)
- feed-delivery JSON
- YouTube metadata JSON

Downloads use the browser. On a phone build the same screen renders, and the note says to open the web preview to download.

## YouTube

`@gg/youtube` builds a `youtube#liveBroadcast-stub` payload and `planLiveBroadcastInsert` / `planLiveStreamInsert`. `YouTubeLiveStub` resolves `{ mode: 'stub', executed: false }` and does not call `fetch`. Wiring the POST is `TODO(youtube)` after the owner adds OAuth.

## Sales arc on the tour and home

The front-end arc is Hook, Connect, Discover, Present, Prove, Reassure, Close. The tour uses it in order. Home repeats the beats without a prose page: logos and "Built to move up" (Hook, Connect), the ticker and live pair (Present), the master board (Prove), "Find a game" (Discover), slate chips (Present), and the closing "Watch live" band (Close). Profile and the unavailable screen are the Reassure beat: region, window, clearance, contract. Copy stays in short labels. Chips are 3–5 words. Long-press opens one line and More.

Data steps (Discover, Prove, Reassure) sit on the light paper `#F4F0E6`. Brand steps sit on navy `#001D42`.

## What is working and what is stubbed

Working in this scaffold:

- Web preview of every screen
- DEMO catalog, equal-billing layout, approved JPEG badges
- Broadcast overlay components and reduced-motion path
- Territory, window, blackout, and platform gate
- Rights editor with on-device save in the browser
- Media kit JSON and PDF, feed JSON
- YouTube metadata file and a no-network API stub
- Unit tests for the gate and the exports

Stubbed or owner-blocked:

- Real geo lookup (the stub defaults to US)
- Rights service and auth on the console
- Native store binaries, certificates, and listings
- Final TV and store icon art (plates only)
- Scoreboard package sync
- YouTube network calls and YouTube TV carriage
- A real league HLS origin (public test stream only)
- Audience and rate figures (left as TBD on purpose)
