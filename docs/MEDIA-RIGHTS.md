# Media rights

Playback and buyer documents read one grant shape. Item grants add `contentId` and `contentType`. Package grants are the same deal fields without a content type. The default rights holder on every DEMO row is `Golden Guild League`. That string is a placeholder field. Edit it in the rights console.

Venue concession revenue share is a venue concession split and is outside this media-rights model.

## Fields

| Field | Values |
| --- | --- |
| Rights holder | Free text. Default `Golden Guild League` |
| Licensor | Free text. DEMO: `Golden Guild League` |
| Licensee | Free text. DEMO: `Golden Guild Streaming` |
| Content type | `live`, `replay`, `highlight`, `clip` (items only) |
| License type | `exclusive` or `non-exclusive` |
| Territories | ISO 3166-1 alpha-2 or ISO 3166-2. `include` empty means worldwide except `exclude`. A country code covers its subdivisions (`US` covers `US-NY`). A subdivision does not cover the country. Exclude wins if a code is on both lists |
| Windows | `live`, `delayed`, or `vod`. `start` inclusive, `end` exclusive, ISO instants |
| Blackouts | Per window. Territory list plus its own start and end |
| Platforms | `mobile`, `ctv`, `youtube`, `partner`. `youtube` means the YouTube distribution module, not a YouTube TV app. `ctv` means Apple TV and Google TV / Android TV |
| Sublicensing | Boolean |
| Sponsor rights | Boolean. Score bug, lower third, and related slots |
| Ad insertion rights | Boolean. Avail counts stay TBD |
| Music clearance | `clear`, `pending`, `blocked`, `not_required` |
| Talent clearance | Same four |
| Contract reference | Free text. DEMO ids look like `GG-DEMO-1001` |

## Enforcement

`gatePlayback` in `@gg/rights`:

1. Missing item grant → Rights missing
2. Platform not in the item list, or not in the intersection with the package → Not on this platform
3. Territory fails the item or the package → Not available in your region / window (detail: Region)
4. No open window of the requested kind (or any kind, if the caller omits kind) → Not available in your region / window (detail: Window)
5. An open window has a blackout that matches the territory and the clock → Not available in your region / window (detail: Blackout)
6. Otherwise the first open item window id is allowed

The app builds the request from:

- Geo stub: Profile region chips, default `US`. Invalid text falls back to `US`. This is not a network geo lookup. TODO: replace `geoStub` with a real provider.
- Clock stub: session start, unless Profile sets an override (`Upcoming slot`, `Old clock`, or a typed ISO instant in the grant windows). `clockStub` ignores an unparseable override and uses the session clock.
- Platform: Auto is `mobile` on touch and `ctv` when the binary is TV or Profile is set to Remote. The override can force `youtube` or `partner` so the console can preview those gates.

The unavailable screen shows the gate title and a one-word detail. It does not play the manifest.

DEMO rows to try:

| Title | What a US viewer sees at session start | Try |
| --- | --- | --- |
| `live-gghl` | Open on mobile and CTV | Set region to CA: still open. GB: closed |
| `live-ggbl` | Open in the US | Set region to CA: Region |
| `upcoming-gghl` | Window closed | Profile → Upcoming slot, region US: open. Same clock, region GB: Region, because the live package is US/CA/MX while the item itself is worldwide |
| `highlight-gghl` | Window closed | Old clock does not reopen it; the window is a past range |
| `clip-ggbl` | Platform closed on mobile | Platform check → YouTube: open in US/CA |
| `clip-gghl-blackout` | Blackout in the US | Region CA: open |
| `replay-gghl` | Open in the US | Region GB: Region (item exclude) |

## Packages

| Id | Name | What it narrows |
| --- | --- | --- |
| `pkg-live` | Live slate | Territories US, CA, MX. A wide live window. All four platforms |
| `pkg-library` | Library slate | Worldwide. A wide VOD window. Sublicensing on. Member items still carry their own windows and platform lists |

Editing a package does not rewrite member items. The gate applies both at playback.

## Rights console

`/admin` on the web preview.

- Items and Packages lists
- Edit holder, licensor, licensee, contract, license type, content type (items), include/exclude, platforms, sublicensing, sponsor rights, ad insertion, music clearance, talent clearance, and windows
- Save writes the grant into browser storage
- Reset demo drops those overrides. The next session clock rebuilds relative windows
- The banner uses the current region, clock, and platform check
- Validation blocks save on an empty holder, a bad territory code, or a window whose end is not after its start

There is no login. TODO: put the console behind an owner role before any real grant is stored.

## Media kit

`buildMediaKit` writes a buyer document:

- Brand: both leagues, approved file names, navy `#001D42`, gold `#C6A15A`, charcoal shadow `#46423D`, cream highlight `#CFC3AC`
- Inventory: id, league, type, Home vs Away, venue, contract
- Rights availability for every item and every package: territories, windows, platforms, license, clearances, sublicensing, sponsor and ad flags
- Platform reach: `mobile`, `ctv`, `youtube`, and `partner` are each the literal `TBD`
- Ad and sponsor inventory: score bug, lower third, interstitial, YouTube slate. Rate and rate card are `TBD`. Ad insertion is `TBD`
- Tech specs: protocol `HLS`. Ladder, latency, captions, DRM, and SCTE-35 are `TBD`

`renderMediaKitPdf` draws that text. Both JPEG marks are embedded at the same size, or neither is embedded. One mark alone is refused so the PDF cannot drop a league.

The console buttons download `golden-guild-media-kit.json` and `golden-guild-media-kit.pdf`.

## Feed delivery

`exportFeedDocument` is the JSON a rights buyer can take with the kit. Each row has the content id, HLS protocol, manifest URL (the DEMO test stream or null), contract, territories, windows, item platforms, package platforms, and TBD for ladder, latency target, captions, DRM, and SCTE-35.

File name from the console: `golden-guild-feed.json`.

## YouTube distribution

`toYouTubeMetadata` maps a title to a live-broadcast stub: title `GGHL Home vs Away` or `GGBL Home vs Away`, unlisted, not made for kids, contract reference attached.

`planLiveBroadcastInsert` targets `https://www.googleapis.com/youtube/v3/liveBroadcasts`. `planLiveStreamInsert` targets `liveStreams`. Nothing is sent. `YouTubeLiveStub.createBroadcast` returns `{ mode: 'stub', executed: false }`.

YouTube TV carriage is not an API and not an app. If a carriage conversation starts, record it as a contract reference and a territory/window grant on the package. The feed JSON is the technical schedule to hand across. There is no YouTube TV SDK in this repo.

## Clearance and ads

Pending music or talent clearance does not by itself block the DEMO player. The flags travel with the grant so a buyer can see them. A later TODO can make `blocked` fail the gate. Sponsor and ad-insertion flags describe whether a slot may be sold. They are not a rate card. Rates stay TBD.

## Tests

`packages/rights/src/gate.test.ts` covers include, exclude, subdivisions, window edges, blackout, platform, window kind, and package narrowing.

`packages/media-kit/src/kit.test.ts` covers the kit sections, the TBD reach and rate fields, a PDF header, equal-mark embedding, and the feed file.

`packages/catalog/src/demo.test.ts` checks the DEMO slate against the gate.

`tests/vocabulary.test.ts` blocks a finance denylist in product copy. The denylist is spelled out in `CONTRIBUTING.md`.
