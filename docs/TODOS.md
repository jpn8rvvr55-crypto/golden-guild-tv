# TODOs

Ordered for the next teammate. Owner items need accounts or secrets this scaffold must not invent.

## Owner

- Apple Developer Program, distribution certificate, iOS provisioning profile
- tvOS provisioning profile, kept separate from the iOS profile, plus a bundle-id decision
- Google Play Console account, Play App Signing, upload key
- YouTube channel, Data API, Live Streaming API, OAuth client id in `.env`, secret outside git
- EAS project id in `apps/app/app.json` (`TODO-owner-eas-project-id`)
- Privacy policy URL, age ratings, App Store Connect and Play listing copy
- Final store icon and TV art. Current PNGs are navy/gold plates, not the approved marks
- Decide whether phone and TV share `com.goldenguild.streaming` or the TV binary gets its own id

## Product

- Refresh `packages/scoreboards/cache` when the offline snapshot should move past commit `b37c66d`. The running app already reads the live site without an app change. The master-board layout and lower-third icons were still the published versions on 2026-12-11.
- Replace `DEMO_HLS_URL` with a league origin, still behind the rights gate
- Replace `geoStub` with a real region lookup. Keep the override for the console
- Persist rights on a service. Browser `localStorage` is the DEMO store
- Protect `/admin` with an owner role
- Optional: treat music or talent clearance `blocked` as a gate failure
- YouTube TV carriage, if it happens, is a contract and a feed file, not an app
- TODO(youtube): send `planLiveBroadcastInsert` only after OAuth exists. The stub must keep refusing to call the network until that work is explicit

## Engineering

- Run `prebuild:mobile` and `prebuild:tv` on a Mac and an Android TV emulator and fix whatever the native projects surface
- Confirm `expo-video` focus behavior on tvOS and Android TV
- Add a persistent settings store for native (the web preview uses `localStorage`)
- Add screenshot baselines for Home, the player overlay, and the rights console if visual regressions become painful
- Bump `react-native-tvos` when an 0.88 build matches Expo's exact React Native patch, or when both move to the next SDK together
