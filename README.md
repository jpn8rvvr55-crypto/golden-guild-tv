# Golden Guild streaming

Standalone streaming scaffold for Golden Guild. The Golden Guild Hockey League (GGHL) and the Golden Guild Basketball League (GGBL) launch together and take equal billing on every screen. This repo is a solo side project, separate from other Golden Guild work. Teammates can start from this README, `docs/ARCHITECTURE.md`, `CONTRIBUTING.md`, and `docs/TODOS.md`.

The slate is **DEMO data only**. Teams are Home and Away. Venues are Venue A and Venue B. Nothing here is a real club, person, or building. Reach, rates, and unset delivery fields are the placeholder **TBD**. Do not invent audience counts or money figures.

## Stack

One Expo SDK 58 app, with `react-native` aliased to `react-native-tvos@0.88.1-0`.

That fork is the React Native TV project Expo documents for Apple TV and Android TV. The same JavaScript also runs on iPhone, iPad, Android phones, and Android tablets. Expo web (React Native for Web) is the browser preview. `EXPO_TV=1` plus `@react-native-tvos/config-tv` is what turns a prebuild into a TV binary. Phone and TV are two build profiles of this one app, not two codebases.

Expo SDK 58 expects React Native 0.88.2. The TV line's stable 0.88 release on 2026-12-11 is `0.88.1-0`, so the alias is pinned there and excluded from `expo install` version checks. Bump both together when a matching TV release ships.

YouTube is not a fifth binary. `packages/youtube` exports channel and live-stream metadata and plans YouTube Data API / Live Streaming API calls. It does not send them. YouTube TV is a pay-TV service with no third-party app store. Carriage is a media-rights deal. See `docs/MEDIA-RIGHTS.md`. Do not submit a YouTube TV app.

## Layout

| Path | Role |
| --- | --- |
| `apps/app` | Expo app: iOS, Android, tvOS, Android TV, web preview |
| `packages/rights` | Rights model, geo stub, clock stub, playback gate |
| `packages/catalog` | DEMO slate. Windows are relative to the clock you pass in |
| `packages/media-kit` | Buyer media kit (JSON + PDF) and feed-delivery JSON |
| `packages/youtube` | YouTube metadata export and API stub |
| `brand files` | `apps/app/assets/brand/*.jpg` approved marks, unmodified |
| `docs/` | Architecture, media rights, open TODOs |

Approved marks, used as provided:

- `GGHL-hockey-logo-FINAL-approved-2026-12-10.jpg` (hockey, Logo 2 version 7)
- `GGBL-basketball-logo-FINAL-approved-2026-12-10.jpg` (basketball, Logo 2 B7, charcoal shadow `#46423D`, cream highlight `#CFC3AC`)

The JPEGs have white backgrounds. The app shows them in equal-size rounded white badges. Do not redraw them.

Navy is `#001D42`. Gold accents are `#C6A15A` and `#E8C872`.

## Quick start

Requires Node 22 or newer.

```bash
npm install
npm test
npm run web
```

`npm test` covers the territory and window gate, the media kit JSON/PDF export, the feed export, the YouTube stub, and a vocabulary check.

`npm run build` typechecks every package and exports the web preview (`apps/app/dist`).

`npm run web` serves the preview on port 8081. There is no hosted preview URL in this scaffold.

First launch opens a seven-step tour (Hook, Connect, Discover, Present, Prove, Reassure, Close) adapted from `docs` and the sales-arc notes in `docs/ARCHITECTURE.md`. Skip lands on Home. Profile has "Replay tour".

## App map

| Screen | Route |
| --- | --- |
| Home | `/` |
| Tour | `/onboarding` |
| Live now, both leagues | `/live` |
| Player and broadcast overlay | `/player/[id]` |
| Schedule | `/schedule` |
| Replays / VOD | `/replays` |
| League hubs | `/leagues/hockey`, `/leagues/basketball` |
| Search | `/search` |
| Profile / settings | `/profile` |
| Rights console (web) | `/admin` |

Touch UI: targets are at least 48px with 8px gaps. Nothing depends on hover. Long-press opens a one-line excerpt. Labels are 18px or larger.

TV UI: the same screens. On a TV device, React Native TV focus drives a 4px gold focus ring (scale 1.04). That ring is the TV equivalent of the 48px touch target. On the web preview, Profile → Control → Remote uses arrow keys and Enter the same way. D-pad order is row/column, not a hover state.

Motion uses transform and opacity, 400–900ms, cubic-bezier ease-out. The score ticker is the one constant-speed crawl. Reduced motion (device setting or Profile) swaps that motion for a short fade.

## Per-platform builds

Native builds need the owner machine. This Linux scaffold verifies the web export and the unit tests. iOS and tvOS need macOS with Xcode 16 or later. Android and Android TV need Android Studio with a phone image and an Android TV system image (API 31 or later).

Phone and TV prebuilds overwrite `apps/app/ios` and `apps/app/android`. Run the prebuild that matches the binary you are about to compile. Those folders are gitignored.

### Web preview

```bash
npm run web
npm run build
```

The build writes a static web bundle to `apps/app/dist`.

### iOS (App Store, iPhone and iPad)

```bash
npm run prebuild:mobile --workspace @gg/app
npm run ios --workspace @gg/app
```

`ios.supportsTablet` is already true. Bundle id: `com.goldenguild.streaming`.

Store build, after the owner fills the EAS project id in `apps/app/app.json`:

```bash
npx eas-cli@latest build --profile production --platform ios
npx eas-cli@latest submit --profile production --platform ios
```

### Android (Google Play, phone and tablet)

```bash
npm run prebuild:mobile --workspace @gg/app
npm run android --workspace @gg/app
```

Package name: `com.goldenguild.streaming`.

```bash
npx eas-cli@latest build --profile production --platform android
npx eas-cli@latest submit --profile production --platform android
```

`production` builds an Android App Bundle.

### Apple TV (tvOS)

```bash
npm run prebuild:tv --workspace @gg/app
cd apps/app && npx expo run:ios
```

`EXPO_TV=1` (set by `prebuild:tv`) makes `@react-native-tvos/config-tv` target tvOS: Podfile, Xcode SDK, Top Shelf images, and the TV icon set under `apps/app/assets/tv`. Install the tvOS SDK (`xcodebuild -downloadAllPlatforms`) if Xcode does not list it. Minimum documented by Expo: Xcode 16, tvOS SDK 17.

Store build:

```bash
cd apps/app && npx eas-cli@latest build --profile production_tv --platform ios
```

tvOS uses the same distribution certificate as iOS and a **separate** provisioning profile (`TVOS_APP_STORE`). Expo's credential store keeps one profile per bundle id and distribution type. Use a distinct bundle id for TV, or local credentials, so the tvOS profile does not overwrite the iOS profile. That choice is an owner TODO.

### Google TV / Android TV

```bash
npm run prebuild:tv --workspace @gg/app
cd apps/app && npx expo run:android
```

Create an Android TV emulator (API 31+, ARM64 on Apple silicon, x86_64 otherwise) before `run:android`. The TV prebuild adds the leanback intent and the banner image.

```bash
cd apps/app && npx eas-cli@latest build --profile production_tv --platform android
```

Ship phone and TV as separate build profiles. Do not upload a TV-prebuilt binary to the phone track.

### YouTube module

No store binary.

```bash
npm test -- packages/youtube
```

From the rights console (`/admin`), pick an item and press YouTube. The app writes `youtube-<id>.json` and a stub id. `YouTubeLiveStub.createBroadcast` plans `liveBroadcasts.insert` and does not call the network, even if a token is present.

Owner TODO: create a YouTube Data API OAuth client for the Golden Guild channel. Put only the client id in `EXPO_PUBLIC_YOUTUBE_CLIENT_ID` (see `.env.example`). Keep the client secret out of git.

## Store submission checklists

Accounts, certificates, and keys below are **owner TODOs**. Do not commit secrets, `.p12`, `.p8`, `.mobileprovision`, or keystores.

### Apple App Store (iPhone and iPad)

- [ ] Owner TODO: enroll in the Apple Developer Program
- [ ] Owner TODO: create the App ID `com.goldenguild.streaming`
- [ ] Owner TODO: create the Apple Distribution certificate and the iOS App Store provisioning profile (or let EAS create them)
- [ ] Create the App Store Connect record
- [ ] Privacy nutrition labels and a privacy policy URL
- [ ] Age rating questionnaire
- [ ] Export compliance (encryption) answers
- [ ] iPhone and iPad screenshots at the sizes App Store Connect asks for
- [ ] Tablet screenshots in portrait and landscape
- [ ] Replace `apps/app/assets/brand/icon-1024.png` (navy/gold placeholder plate) with a store icon that shows both leagues at equal size, using the approved JPEG marks rather than a redraw
- [ ] TestFlight pass on a phone and an iPad, touch only, no hover

### Apple TV

- [ ] Same Apple Developer account as iOS
- [ ] Owner TODO: tvOS provisioning profile (`TVOS_APP_STORE`), kept apart from the iOS profile
- [ ] Owner TODO: confirm bundle id strategy (shared id with local credentials, or a `.tv` id)
- [ ] Top Shelf and TV icon art. The files in `apps/app/assets/tv` are placeholder plates, not final art
- [ ] App Store Connect tvOS screenshots
- [ ] Focus-engine pass: every control reachable by the Siri Remote, gold focus ring visible, no hover-only actions
- [ ] Privacy and age rating answers cover the TV binary

### Google Play (phone and tablet)

- [ ] Owner TODO: create the Play Console account and pay the registration fee
- [ ] Owner TODO: enroll in Play App Signing and create the upload key
- [ ] Data safety form
- [ ] Content rating questionnaire
- [ ] Phone and 7-inch / 10-inch tablet screenshots
- [ ] Store listing copy with no audience counts and no money figures
- [ ] Internal testing track before production

### Google TV / Android TV

- [ ] Same Play listing, TV form factor, **separate** AAB from the phone profile (`production_tv`)
- [ ] TV banner 320×180 (the repo banner is the plugin's 400×240 plate until final art)
- [ ] Leanback / D-pad pass on an Android TV emulator and a Google TV device
- [ ] Declare TV support in Play Console and add TV screenshots
- [ ] Confirm the phone binary was **not** built with `EXPO_TV=1`

### YouTube

- [ ] Owner TODO: channel ownership on the Golden Guild brand account
- [ ] Owner TODO: enable the YouTube Data API and YouTube Live Streaming API
- [ ] Owner TODO: OAuth client. Client id in `.env`. Secret stays in the owner password manager
- [ ] Live streaming enabled on the channel
- [ ] Metadata export reviewed against the rights gate before any real upload
- [ ] Privacy status in the stub is `unlisted` until the owner chooses otherwise

### YouTube TV

YouTube TV is not an app target. There is no submission checklist and no binary. A buyer conversation for carriage is a rights deal: territory, window, license type, and the feed-delivery JSON from the rights console. Track it as a contract reference on the package grant. Do not add a YouTube TV scheme, store listing, or fake SDK.

## Rights

Every DEMO title carries a full rights grant. Playback runs `gatePlayback` (territory, window, blackout, platform) with a geo stub (default US) and a session clock. Failures open the "Not available in your region / window" screen. The web rights console edits item and package grants and exports the media kit and the feed file.

Details: `docs/MEDIA-RIGHTS.md`.

## Broadcast graphics

Scoreboard display loads the live package at `https://jpn8rvvr55-crypto.github.io/golden-guild-scoreboards/` (`EXPO_PUBLIC_SCOREBOARD_BASE_URL` overrides it). Web overlays call that package's scripts and CSS, so a later publish shows up without an app change. `EXPO_PUBLIC_SCOREBOARD_PIN` optionally pins a commit through jsDelivr. If the site is unreachable, the app uses the snapshot in `packages/scoreboards/cache` (published commit `b37c66d`). The component props in `apps/app/src/broadcast/overlay.tsx` stay the same. Native and TV paint the fallback views with the same board data.

The player uses a public HLS test stream (`https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8`). It is DEMO picture, not league footage. The web player starts muted so autoplay is allowed. If the stream host is blocked, the overlay still renders and the label "Stream stub offline" shows.

## More docs

- `docs/ARCHITECTURE.md`
- `docs/MEDIA-RIGHTS.md`
- `docs/TODOS.md`
- `CONTRIBUTING.md`
