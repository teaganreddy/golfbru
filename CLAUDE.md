# GolfBru

GolfBru ("your pocket caddie, bru") is an iPhone golf app: GPS distances to the green, a
"plays like" distance adjusted for live weather and slope, club suggestions from your own
bag, multi-player scoring (stroke, medal, Stableford, match play) and a World Handicap
System handicap. 21 courses are playable (Western Cape, Gauteng, KZN), starting with
**King David Mowbray** and **Durbanville Golf Club** in Cape Town.

Owner: Teagan Reddy (South Africa, plays at King David Mowbray). Not a developer by trade;
explain steps plainly, give exact terminal commands one per block, keep answers short.

Expo/React Native rules for this repo are in AGENTS.md and still apply:
@AGENTS.md

**Keep this file up to date.** Whenever a decision, feature, style rule or fact about the
project changes, update the relevant section here in the same piece of work.

---

## Status (last updated 4 Dec 2026)

- **Last commit `f6525ca` (pushed 3 Dec 2026):** all 20 courses (incl. Kloof, The Woods and the
  4 KZN courses), saved scorecards, Apple Maps logo fix (`mapPadding`), bag re-order fix.
  The phone only gets these after a new cloud build + re-install (not confirmed done yet).
  Still untested on the phone: saved scorecards, the bag re-order fix. Commit/push only when
  Teagan asks.
- **Not committed yet (4 Dec 2026):** Southbroom (`src/data/southbroom.json`, `course.ts`), Reel 05 (`Social Media/Reels/reel-05-…mp4`,
  `_source/reel5.html`, `zimbali-hole3.js`, `zimbali-h3-map*.png`), `Captions.md`, the Apple
  Watch test app (`targets/watch/`, `app.json`, `package.json`, `package-lock.json`,
  `.gitignore`, `.github/workflows/ios-unsigned.yml`) and these `CLAUDE.md`/`PROMPT.md` edits.
- **Next for the watch:** commit + push, run the cloud build, install with Sideloadly, then try
  installing GolfBru from the iPhone's Watch app (details under "Apple Watch" below and in
  "Running and shipping"). The first cloud build may fail on something untestable without Xcode:
  read the log and fix.
- **Southbroom (KZN) added 4 Dec 2026** (21st course, not committed). Not tried in Expo Go yet.
- **Check:** Teagan's 3 Dec screenshot of Zimbali hole 3 seemed to show the Apple Maps logo and
  the OSM credit partly under the white sheet again (gap above the sheet ~15 pt, not 26). Not
  investigated; ask Teagan whether it looks covered on the phone.
- Small OSM tidy-ups still open: Zimbali holes 2 and 18 lines start ~30–40 m short of the
  yellow tee; Bluff holes 8 (129 m vs 170) and 11 (458 m vs 405) differ from the card; Durban CC
  hole 11 still carries hole 10's `dist:*` tags.
- **Royal Durban's built-in ratings (Hole19) differ from GolfRSA's sheet** (Yellow 72.5/131,
  White 71.6/128, Blue 68.9/121, Pink ladies 73.0/131); not changed yet.
- **Reminder:** host `website/` (Netlify Drop or a separate public GitHub repo) so the App
  Store has support + privacy URLs. Teagan asked to be reminded (first due 30 Nov).
- App runs on Teagan's iPhone as a real app (sideloaded, see "Running and shipping").
  First on-course test at Mowbray is next; expect fixes to map zoom, hazards and distances.
  Target marker tried in Expo Go and feels right; not yet used on the course.
- Code is on GitHub (private): `https://github.com/teaganreddy/golfbru`, branch `main`.
  Teagan pushes from their own Terminal with `git push` (Claude can push when asked).
- Social content made: 9 photo posts, 5 Reels, captions (`Social Media/`).
- Not on the App Store; no paid Apple Developer account yet ($99/yr needed for that).
- **Apple Watch (started 4 Dec 2026):** plan approved by Teagan. Step 1 is a test "Howzit, bru" watch
  app (`targets/watch/`) to find out whether Sideloadly + a free Apple ID will install a watch
  app at all (reports online disagree; Sideloadly may strip it). Not built in the cloud or
  tried yet. If it installs, v1 is **one screen only** (Teagan, 4 Dec: keep it simple): hole + par, distance to
  middle, plays like, club, Update GPS button (watch GPS, one fix), prev/next hole. No scores on
  the watch; scoring stays on the phone. It only runs alongside a phone
  round, synced over WatchConnectivity (`react-native-watch-connectivity`). The phone sends
  hole, green, weather and bag; the watch does the maths in Swift. If it won't install, the
  route is the paid Apple account + EAS/TestFlight.

## Tech stack

- Expo SDK 58, React Native 0.88, React 19.3, TypeScript, Expo Router (routes in `src/app/`).
- Always check the SDK 58 docs before touching Expo APIs (see AGENTS.md). Install packages
  with `npx expo install`. Before calling anything done: `npx tsc --noEmit` and `npx expo lint`
  (both currently clean; React Compiler lint rules are on).
- Native modules in use (all included in Expo Go): expo-location, react-native-maps,
  @react-native-async-storage/async-storage, expo-image-picker, expo-file-system,
  @react-native-community/datetimepicker, @expo/vector-icons (Ionicons), expo-font.
- `react-dom` is pinned to 19.3.0 to stop npm pulling 19.3.1 (peer conflict via expo-router).
- No backend. All data is on the phone (AsyncStorage). Network is only Open-Meteo
  (weather + elevation, free, no key).

### Teagan's Mac (constraints)

- 2018 MacBook Air, Intel i5, 8 GB RAM, macOS 14.7 (newest it supports). **Disk is nearly full**
  (often 1–3 GB free): avoid big installs, clear caches, warn before anything heavy.
- No Xcode (can't run a new enough one). Homebrew can't install `gh` (no bottles for macOS 14;
  compiling Go ran out of disk). Git pushes use a GitHub personal access token (classic,
  scopes `repo` + `workflow`) stored in the macOS keychain.
- Google Chrome and Python 3.9 (with Pillow) are available; Swift 6 command-line tools work.

## Running and shipping

- Dev: `npx expo start` in this folder, scan the QR with the iPhone camera, opens in Expo Go
  (signed in as `teaganreddy` on phone and CLI). Phone and Mac must share Wi-Fi.
- Real app on the phone (free, no App Store): GitHub Actions workflow
  `.github/workflows/ios-unsigned.yml` ("iOS build (unsigned)", run manually from the Actions
  tab) builds an unsigned `GolfBru.ipa` on `macos-26` (Apple Silicon, faster; switched back from
  `macos-26-intel` on 4 Dec 2026 at Teagan's request; arm64 runners once hit capacity cancellations, so
  go back to `macos-26-intel` if that happens again)
  with Node 24 (npm 11, like the Mac; npm 10 rejects our lock file) and the newest Xcode 26 (SDK 58 needs
  26.4+), via `expo prebuild` + `pod install` + `xcodebuild` with signing off. Download the
  `GolfBru-ipa` artifact, install with **Sideloadly** using a (spare) free Apple ID.
  Free Apple ID installs expire every **7 days**: re-sign in Sideloadly; data survives.
  Phone needs Developer Mode on and the Apple ID trusted in VPN & Device Management.
- Bundle ID `com.golfbru.app`, app name `GolfBru`, scheme `mowbraygolf`, slug `mowbray-golf`.
- **Apple Watch app:** SwiftUI target in `targets/watch/` (config in `expo-target.config.js`),
  added at prebuild by the `@bacons/apple-targets` plugin (v5, dev dependency). Bundle ID
  `com.golfbru.app.watchkitapp`, watchOS 10+, embedded in `GolfBru.app/Watch/`. Expo Go can't
  run it. The workflow tries to download the watchOS platform (3 tries, never fails the build: on 4 Dec the
  first run failed there with "Unable to connect to simulator", exit 70) and no longer passes `-sdk iphoneos`
  (that would force the watch target onto the iPhone SDK); the "Package .ipa" step lists the
  Watch folder. Prebuild warns "missing ios.appleTeamId"; harmless for the unsigned build.
  Install test: in Sideloadly's log, look for a line saying Watch apps will be stripped; after
  installing, open the iPhone's Watch app → My Watch → scroll to Available Apps → GolfBru →
  Install. Free Apple IDs allow 3 sideloaded apps and 10 App IDs per 7 days; the watch app
  needs its own App ID.
- Later: paid Apple account → EAS Build + TestFlight/App Store.

## App structure

```
src/app/_layout.tsx          Stack + StoreProvider + KeyboardBarHost
src/app/index.tsx            Home: logo, course, tees, players, format, first tee, Start round
src/app/(tabs)/hole.tsx      Hole screen: map, distances, plays like, club, hazards, scores, nav
src/app/(tabs)/scorecard.tsx Leaderboard / match status + hole-by-hole card, Finish round
src/app/(tabs)/bag.tsx       My Bag: club distances, drag to reorder
src/app/(tabs)/profile.tsx   Name, photo, handicap index, round history
src/app/add-round.tsx        Modal: log a past round (SA course search)
src/app/round/[id].tsx       A saved scorecard (read-only), opened from Profile
src/components/              HoleMap, KeyboardBar, ScoreBadge, Segmented, ScorecardTable (leaderboard + nines, shared)
src/data/course.ts           Course/Hole/Tee types, playable courses + tee ratings, helpers
src/data/<course>.json       Course geometry from OpenStreetMap (scripts/build-course.py), one per course
src/data/za-courses.json     268 SA course names by province (scripts/build-za-courses.py)
src/hooks/useOnDemandLocation.ts   One accurate GPS fix per tap
src/lib/geo.ts               distance, bearing, hazards ahead
src/lib/playsLike.ts         plays-like model, air density, club pick
src/lib/scoring.ts           formats, Stableford, strokes per format, standings, match play
src/lib/handicap.ts          WHS differentials, index, course handicap, net double bogey
src/lib/weather.ts           Open-Meteo current conditions + elevation (cached)
src/state/store.tsx          All app state + AsyncStorage persistence
src/theme.ts                 Colours, radii, type scale
website/                     Support page (index.html) + privacy policy (privacy.html) for the App Store
scripts/check-osm-course.py  Checks a course being mapped on OpenStreetMap (holes, greens, tees) + PNG
targets/watch/               Apple Watch app (SwiftUI); built in at prebuild by @bacons/apple-targets
PROMPT.md                    Starter prompt for a fresh Claude chat
```

Tabs (during a round): Hole · Scorecard · My Bag · Profile. Home is outside the tabs.
Bag and Profile can be opened from Home with `?from=home` (shows a back button).

## Product decisions (what the user asked for)

**Course**
- Playable (21), each with `province` for grouping on Home:
  - Western Cape: King David Mowbray, Durbanville, Rondebosch, Bellville, Parow, Stellenbosch GC,
    De Zalze.
  - Gauteng: Reading CC (Alberton), Royal Oak CC and State Mines CC (both Brakpan; State Mines
    is unnamed on the map, way 26711803, matched by location to Hole19).
  - KZN: Royal Durban, Durban CC Beachwood course, Mount Edgecombe The Lakes, Umkomaas, and
    (3 Dec 2026) Zimbali, Durban CC Championship (`dcc-championship`), Windsor Park, Bluff
    National Park; Kloof CC; Mount Edgecombe The Woods; (4 Dec 2026) Southbroom. Durban CC and Windsor Park share a bounding box with Beachwood: their data
    was filtered to golf features inside each course outline (way 25744060 / 25744061) first.
  Add others only when Teagan asks. Home starts on the course you last played.
- Course data from OpenStreetMap: 18 holes with par + stroke index, greens, tees, fairways,
  bunkers, water, hole lines. Green elevations from Open-Meteo. Credit
  "© OpenStreetMap contributors (ODbL)". Mowbray is relation 1067677 ("Mowbray Golf Club");
  Durbanville is way 25684758 (hole lengths match the club's website to within ~20 m).
- To add a course: check it has 18 `golf=hole` ways with par + handicap tags, run
  `scripts/build-course.py` (usage in its header; takes Overpass or raw OSM API data, use the
  API when Overpass is busy), add an entry with tees to `courses` in `src/data/course.ts`,
  then draw all 18 holes to check them. Check: hole numbers and stroke indexes 1–18 once each,
  par and total length against the card, every green middle inside its green, no two holes
  sharing a green. Neighbouring courses (Rondebosch/Mowbray) share a bounding box: drop the
  other course's holes first. Overpass area queries fail for unnamed courses; use the OSM API
  with the course's Nominatim bounding box instead.
- The green "middle" is the polygon centroid. Before 9 Nov 2026 the build script's centroid
  maths lost precision and put middles up to ~18 m off (Mowbray up to 11 m, Durbanville 8 m);
  fixed in the script and all course files were recalculated.
- Tees and ratings are built in (no manual rating entry on Home). **None are checked against a
  club card, and websites disagree; ask Teagan to confirm from the scorecards.**
  - The 12 courses added 9 Nov use Hole19's course pages (hole19golf.com/courses/<slug>), which
    match the Mowbray figures exactly. Men's tees plus "Red (ladies)"; White is the default.
    Hole19 gives Durbanville slightly different numbers (White 71.7/128, Blue 69.4/124,
    Red 66.7/112, Red ladies 72.0/123); not changed yet.
  - KZN courses added 3 Dec: Zimbali from the club's official card (men's tees + Red ladies);
    Durban CC Championship, Windsor Park and Bluff from GolfRSA's course rating sheet
    (golfrsa.com/wp-content/uploads/2018/06/Copy-of-Course-Ratings-Sheet1.pdf, Jan 2021).
    Bluff has no Yellow rating there, so it has White/Blue/Red/Red ladies only. Par, stroke
    index and lengths were checked against scorecards Teagan sent (GolfPass-style cards).
    GolfRSA's sheet is the best source found for SA ratings; prefer it over Hole19/18birdies.
  - Mowbray ("Re-Rate 1", golfhandicapcalculator.co): Yellow 71.7/124, White 70.0/121 (default),
    Red 67.3/116, Red (ladies) 73.1/124.
  - Durbanville (18birdies.com, the only full set found): White 73.1/123, Blue 69.4/128
    (default), Red 66.6/117, Red (ladies) 72.1/120. GolfPass instead names the tees Yellow,
    White and Red, so even the colours need confirming.

**Home screen (before a round)**
- GolfBru wordmark top-left; bag + profile buttons top-right; "Howzit, <name> · Handicap x".
- Pick course (shows the chosen course; "Change" opens all courses grouped by province) → **Tees** (own section, 2×2 grid with colour dot + rating/slope) →
  **Players** (1–4; player 1 is always you, named from your profile, handicap auto-filled
  as course handicap from your index; others get name + optional handicap) →
  **Format** → **First tee** (Hole 1 or Hole 10) → Start round. "Continue round" if one is in progress;
  "Start new round" then asks first, because it wipes the round in progress.

**Hole screen**
- Satellite map (Apple Maps via react-native-maps) is 68% of the screen, rotated tee at
  bottom / green at top; outlines tee boxes, fairway, bunkers (sand), water (blue), green,
  line of play, "TEE" label, distance flag on the green, your blue dot + dashed line.
- Under the map: **distance to middle of green | plays-like distance side by side**, then the
  **club card** beside a **Hazards tab** showing a count; tap it to open the list of all hazards
  ahead ("Bunker left · 128 m reach · 139 m carry"), closed by default on each hole. Then GPS
  status, live standings, score rows, big prev/next hole buttons. The hazard list stays
  hidden so the screen stays clean.
- Distances are to the **middle of the green** (labelled) unless a target is set.
- **Target marker:** tap the map to drop a crosshair. While it's set, a touch layer covers the
  map: dragging anywhere moves the crosshair (relative, so the finger doesn't hide it), a tap
  jumps it, and the map can't pan or zoom until "Back to flag" (zoom first, then tap). The line bends
  you → target → flag with a distance tag on each leg. Distance, plays like (wind along that
  line, slope to the target's height), club and hazards all switch to the target ("To target").
  "× Back to flag" clears it, as does changing hole. It uses no GPS: it measures from the last
  fix, or the tee. Numbers update live during a drag; slope is added on release.
- **Map credit** bottom-right of the map: "Course data © OpenStreetMap contributors" (ODbL
  requires it); tapping opens openstreetmap.org/copyright. The white sheet under the map
  overlaps it by 20 px, so anything pinned to the map's bottom must sit above that: the credit
  is at bottom 26, Apple's logo and Legal link are lifted with `mapPadding` bottom 20 (`legalLabelInsets` only moved the link, not the logo); confirmed in Expo Go 3 Dec 2026, and the GPS /
  "Tap the map" buttons are at bottom 46 (fixed 3 Dec 2026; the credit was hidden before).
- **Weather pill** (top right of map): wind + temperature; tap to refresh right away.
- Plays-like breakdown is hidden; tap the plays-like number to expand details (wind, aim-off,
  temp/dew point/humidity, pressure, air density, each adjustment, update time).
- Score rows: first tap on − or + fills par, then steps. Coloured score label pops in
  (Hole in one, Albatross, Eagle, Birdie, Par, Bogey, Double/Triple bogey, +n).

**GPS: battery first (important to Teagan)**
- No continuous tracking, no background location, permission is "While Using" only.
- Location updates **only when the user taps "Update GPS"**: GPS turns on, keeps the best
  reading until ≤6 m accuracy (max 10 s), then turns off.
- If Location Services are off for the whole phone, Update GPS stops at once and the hole
  screen shows a banner saying where to turn them on; GPS errors end the fix early.
- A fix belongs to the hole it was taken on; changing hole falls back to that hole's tee
  until the next tap. More than 2 km from the green = "not at the course", use the tee.
- Weather fetched automatically at most every 15 min and only while the screen is open, or
  when the weather pill is tapped (Open-Meteo itself only updates about every 15 min).
  A failed automatic fetch (no signal) is retried after a minute.
- Round dates are saved in the phone's local time (`localDate` in the store), not UTC.

**Plays like** (`src/lib/playsLike.ts`)
- Shot direction = bearing from player to middle of green (on the tee, the hole's line).
- Live Open-Meteo: temperature, humidity, dew point, surface pressure, wind speed/direction/gusts.
- Elevation 1:1 (1 m up = +1 m). Air density from pressure, temperature and dew point
  (humid air is thinner → slightly longer); carry changes ~0.6% per 1% density vs a
  reference day of 20 °C, 1013.25 hPa, 50% RH. Headwind +0.62%/km/h, tailwind −0.31%/km/h.
  Crosswind → aim-off ~0.33 m per km/h per 100 m.
- Club = closest club in My Bag to the plays-like number. Club distances are **total
  distance** (carry + roll). Checked: Johannesburg altitude 150 m plays ~135 m.

**My Bag**
- 13 default clubs with blank distances; add custom clubs; Edit mode = drag ≡ to reorder,
  − to delete, "Sort longest to shortest". Done/Next bar above the number pad.
- Fixed 3 Dec 2026 (Teagan saw clubs vanish after removing, adding and re-ordering): row slide
  animations now use the JS driver (they're reset from JS on re-order; native-driven offsets
  could keep their old slide and stack rows), and the drag target is kept in a ref so a fast
  release uses the last move. Not yet confirmed on the phone.

**Scoring formats** (`src/lib/scoring.ts`)
- Stroke play (gross, no handicaps), Medal (net), Stableford (2 pts net par, ±1 per shot,
  min 0), Match play (exactly 2 players; higher handicap gets the difference in shots on the
  lowest stroke-index holes). Handicaps at 100% (no 95% allowance yet).
- Hole screen shows live standings; scorecard shows leaderboard or match result
  ("Sam wins 3&2", "All square", "dormie"), points/winner dots, • on holes where shots are given.

**Handicap** (`src/lib/handicap.ts`)
- WHS: differential = 113/slope × (adjusted gross − course rating); index = average of the
  lowest differentials from the last 20 rounds (1 of 3 −2.0 … 8 of 20), max 54.
  Course handicap = index × slope/113 + (rating − par).
- Finished 18-hole in-app rounds are saved with net double bogey caps (par+5 cap if no
  handicap yet). Partial rounds don't count. Not modelled: PCC, soft/hard caps,
  exceptional score reduction, 9-hole rounds.
- Profile: photo (copied into app documents), name, index, round list ("Counts" tags),
  long-press to delete. **Scorecards** (added 3 Dec 2026): "Finish round" keeps the full card
  (all players, hole-by-hole, result) whenever any score was entered, even part rounds, in
  AsyncStorage `savedRounds` (holes copied in, same id as the handicap entry). Profile lists them
  above Rounds; tap opens `round/[id]`, long-press deletes the card only (handicap unchanged).
  After finishing, the app opens Profile. Add round: search 268 SA courses (OpenStreetMap + a few well-known
  additions) or type any name; ratings remembered per course + tee from history.

## Design system (app and social)

Minimal, white, modern, "not Claude-generated". Light theme only.

- Colours: background `#FFFFFF`, surface `#F4F4F5`, lines `#E8E8EA`, text `#0A0A0B`,
  muted `#8A8A8F`, primary buttons black `#0A0A0B` with white text, **accent green `#12A150`**
  (plays like, under par, selected/positive), water `#2F7DF6`, sand `#D9A441`,
  danger `#E5484D`, warning bg `#FFF6E5` / text `#8A5A00`.
- Score label colours: Birdie bg `#E4F6EA` text `#0B7A3B`; Par `#F0F0F2`/`#3F3F46`;
  Bogey `#FFF0E0`/`#B54708`; Double `#FDE8E8`/`#C0262D`; Eagle solid green; Hole in one gold.
- Type: system font (SF), big tight-tracked numbers (`letterSpacing` negative, tabular nums),
  titles 32/700, labels 13/500 muted. No uppercase letter-spaced labels everywhere.
- Shapes: radius 10/14/20, surfaces instead of borders, hairline dividers, soft shadows only
  on floating map controls. Segmented controls with a white raised selected pill.
- Copy tone: short, friendly, South African ("Howzit", "bru"), metres everywhere.

## Brand

- Name **GolfBru**. Wordmark "golfbru" in Helvetica Neue Bold (outlined to paths) where the
  full stop is a **hole and flag** (black cup + stick, **green flag** is the main version;
  a red-flag version exists). Earlier versions with a green dot are in `branding/`.
- App icon: just the flag-in-hole mark on white (`assets/icon.png`, source
  `branding/golfbru-app-icon.svg`). Home screen uses `assets/golfbru-wordmark.png`.
- Profile pictures for Instagram/TikTok: `Social Media/golfbru-flag-*-profile*.png`.
- Bios (IG ≤150, TikTok ≤80 chars), e.g. IG: "Your caddie in your pocket ⛳ / GPS distances,
  plays-like metres & club picks / Built in Cape Town · Coming soon"; TikTok: "Your pocket
  caddie, bru ⛳ GPS distances + smart club picks. Coming soon."

## Social media (`Social Media/`)

- `Posts/post-01…09.png`: 1080×1350 (4:5) feed posts: intro, 142→156 plays like, stop
  guessing your club, Hole 4 line art, Birdie, handicap 12.6, GPS when you tap, Driver or
  3 wood (A/B comments), tag the mate who asks "how far is it?".
- `Reels/reel-01…05*.mp4`: 1080×1920, 30 fps, silent (add trending audio when posting):
  01 plays like (14 s), 02 scoring (15 s), 03 one-tap GPS (13 s), 04 full walkthrough (39 s:
  Ben & Josh off 18, match play, holes 1–3, Ben wins 3&2, GPS on-time bars); 05 (29 s, 3 Dec 2026):
  20 courses by province, course picker scroll to KZN, Zimbali hole 3, weather pill refresh, target
  marker drop + drag (distances, club and hazards computed from the real OSM hole). Its map is
  Teagan's own screenshot of the app (`_source/zimbali-h3-map*.png`, Apple Maps satellite) with
  the changing parts drawn on top; the screenshot was fitted to the OSM bunkers (1.40 px/m).
- `Captions.md`: captions, hashtags, 3-week posting order, audio ideas.
- Sources in `Social Media/_source/`: `posts.html`, `reels.html`, `reel4.html`, shared
  `common.css`/`common.js` (draws real Mowbray holes from `holes.js`, generated from
  `src/data/mowbray.json`); `reel5.html` uses `zimbali-hole3.js` (from `src/data/zimbali.json`).
  - Photos: headless Chrome `--screenshot --window-size=1080,1350 file://…/posts.html#<n>`.
  - Videos: `swift render-video.swift <page.html> <hash> <out.mp4>` (if the Swift interpreter
    crashes, compile it with `swiftc` first; pass an absolute page path and a non-empty hash) (WKWebView snapshots →
    AVAssetWriter H.264; page defines `window.DURATION` and `window.render(t)`).
  - Stills for checking: `preview.html#<reel>,<t>` or `preview.html#reel4.html,<t>`.
- Rules: keep text in the Reels safe zone (captions top ~170 px, clear of the right-hand
  buttons), phone screens are faithful recreations of the app (vector holes; satellite only from
  Teagan's own app screenshots/recordings, with Apple's logo and Legal link left as they are, never
  downloaded imagery), no unverified claims (e.g. no battery % numbers; say "Testing now at King David
  Mowbray", not an App Store date), credit "Map data © OpenStreetMap" on hole art.

## Courses we could make playable (OpenStreetMap survey, 9 Nov 2026)

Counts came from matching holes to the nearest course, so neighbours can borrow holes: check
every hole when adding one. Each still needs tee ratings confirmed from its scorecard.

- **Added 9 Nov 2026:** the 12 listed under "Course" above.
- **Looked ready but the map data is wrong (not added):**
  - Milnerton: hole 17's green isn't mapped (its line ends 78 m short of the nearest green, which
    is hole 1's), and hole 6 is par 4 on the map but par 5 on Hole19.
  - Malmesbury (relation 8259804): stroke index 9 used twice and 2 missing, and the pars don't
    line up with the 18birdies card. Needs the club scorecard to fix on OpenStreetMap.
- **Missing stroke indexes (quick with a scorecard):** Steenberg, Erinvale, Hazendal,
  Kuilsrivier, Somerset West; Glenvista, Eagle Canyon; Amanzimtoti, Port Shepstone.
- **KZN re-survey (3 Dec 2026, Overpass, holes grouped by nearest course):**
  - **Kloof Country Club (way 19982362): added 3 Dec 2026.** Mapped by "Russell Cloran"
    22 Nov 2026. Par 70 and SI match the club card (Teagan's screenshot); lengths within 22 m.
    Card tees: Yellow 5813, White 5657, Red 5248, Green 5033 m. Ratings from GolfRSA by tee
    name: Yellow 71.0/130, White 70.0/129, Red 66.5/119, Red ladies 72.7/131. GolfRSA also
    lists Blue 67.2/122, which isn't on the card, and has no Green; confirm with the club.
  - Port Shepstone: 18 holes + greens + par, no stroke indexes (GolfRSA ratings exist).
  - Amanzimtoti: 16 holes, no stroke indexes. Eshowe Hills: 18 hole lines only (no par, SI or
    greens). Maidstone: 9 of 18. Mzingazi: 9-hole course (app has no 9-hole rounds).
  - Zimbali's outline isn't tagged `leisure=golf_course`, so it doesn't show in this survey.
- **Mount Edgecombe The Woods (relation 14634796): added 3 Dec 2026.** The OSM numbering was
  the old (2022) routing; Teagan renumbered all holes to the club card and reversed old hole 7
  (now 5). Par and SI match the card; lengths within 30 m except 14 (514 vs 545) and 16 (376
  vs 408). Ratings from the club card (men's tees + Red ladies). Built after dropping golf
  features outside the relation outline (The Lakes is next door).
  Club card: par 4 4 3 4 3 4 4 5 3 | 4 3 5 4 5 3 4 4 4 = 70; SI 10 6 16 18 8 2 4 14 12 |
  7 9 15 5 13 17 1 11 3; Yellow (m) 310 332 155 268 176 370 427 508 190 | 367 193 527 351
  545 165 408 335 381 = 6008. Ratings: Yellow 71.8/125, White 70.1/123, Blue 67.7/121,
  Red 66.2/117; ladies Yellow 79.3/145, White 77.2/138, Blue 74.1/131, Red 72.0/124.
- **Mount Edgecombe The Lakes** ratings now from the club card (3 Dec 2026): Yellow 72.6/128,
  White 70.4/121, Blue 68.5/115, Red 66.5/110, Red ladies 71.5/117 (ladies Yellow 79.6/140,
  White 77.1/134, Blue 73.6/121). Par and SI match the map; hole 9's line is ~30 m short.
- **Holes but missing greens:** Wellington, Clanwilliam, Greenways, Kingswood.
- **Too few holes mapped:** Fancourt (both), George, Metropolitan, Strand, Worcester, Plett,
  Knysna; Royal Johannesburg & Kensington, Huddle Park, CC Johannesburg, Silver Lakes, Kimiad;
  Maidstone. (Durban CC main course and Windsor Park turned out complete; added 3 Dec.)
- **Bluff National Park:** Teagan completed the mapping on 3 Dec (14th green was tagged as a
  tee; fixed). Added 3 Dec.
- **Zimbali Country Club (Teagan mapped it on OSM as user "GolfBru", 2–3 Dec 2026):**
  all 18 holes checked and added to the app on 3 Dec.
  Check with `scripts/check-osm-course.py` (bbox in its header), then look at the PNG: each
  hole line should run tee → its own green, with tees, fairway and bunkers beside it.
  Club scorecard (from Teagan's PDF, official):
  - Par: 4 4 5 4 3 5 4 4 3 | 4 3 5 4 3 4 4 5 4 = 72. Stroke index: 6 18 14 2 16 8 4 10 12 |
    7 13 5 9 17 1 11 15 3.
  - Yellow (m): 381 329 478 409 191 456 361 370 219 | 369 191 526 377 159 397 370 441 443 = 6467.
  - Ratings (rating/slope): Yellow 75.0/130, White 72.2/129, Blue 69.4/129, Red 67.5/117;
    ladies Yellow 82.4/155, White 79.3/145, Blue 76.0/136, Red 73.4/127.
- **Mapping on OpenStreetMap (how it went with Zimbali):**
  - Teagan edits in the iD editor (openstreetmap.org → Edit) as "GolfBru"; Teagan always
    reviews and clicks Save. Claude never saves or uploads, and never types the password.
  - Claude in Chrome can draw greens, bunkers and hole lines while Teagan watches; Teagan
    knows where the tees are. Alt-click stops a point snapping to nearby features. Don't move
    the map while Claude draws (clicks land in the wrong place); re-screenshot before each click.
  - New OSM accounts are rate-limited on uploads ("Upload has been blocked due to rate
    limiting"): wait about an hour with the tab open, then Save again.
  - Tags: hole line `golf=hole` + `ref`, `par`, `handicap` (stroke index), drawn tee → green;
    areas `golf=green`, `golf=tee`, `golf=fairway`, `golf=bunker`, `natural=water`.
- **Southbroom Golf Club (KZN, way 702292952): added 4 Dec 2026.** Teagan mapped it on OSM as
  "GolfBru" (4 Dec). Check bbox: 30.3110,-30.9300,30.3300,-30.9130. Par 72 and SI match the club
  website's card; OSM lines are 0–33 m shorter than the White lengths (hole 5: 214 vs 247 m).
  Club card (White, m): par 4 4 4 3 4 5 4 3 5 | 4 3 4 4 3 4 4 5 5; SI 13 5 1 17 15 11 3 9 7 |
  12 10 18 4 8 16 2 14 6; 340 342 367 113 247 434 378 159 413 | 282 150 293 311 186 327 358 444
  427 = 5571. Club lists White 5571 m/129, Blue 5179/126 (men), Red 4971/132, Grey 4651/127
  (ladies). Ratings from GolfRSA's sheet, matched by slope: White 70.0, Blue 67.8, Red ladies
  72.1 (GolfRSA "Yellow(w)"), Grey ladies 69.7 (GolfRSA "Red(w)"). GolfRSA also has men's Red
  64.8/117 and Yellow 66.7/121, not on the club page. New tee colour Grey `#9A9AA0`.
- **Not mapped at all:** Zimbali Lakes and Prince's Grant (KZN), among
  many others. Options: map them on OpenStreetMap, or build an in-app "map a course" mode.

## App Store launch (prep started 29 Nov 2026)

- Support + privacy pages are in `website/` (plain HTML + `style.css`, matching the app's
  design). Support email: golfbru123@gmail.com.
  Not hosted yet; Apple needs public URLs (GitHub Pages needs a public repo or paid plan, so
  a separate public repo or Netlify Drop are the free options).
- Privacy policy facts (keep true if the app changes): no accounts, no analytics/ads; all data
  in AsyncStorage on the phone; location "While Using" only, on tap; location is never saved.
  Sent off the phone: tee coordinates (weather) and your position / tapped target (elevation)
  to Open-Meteo; Apple Maps loads tiles. App Store privacy label: "Data Not Collected" (Open-
  Meteo only serves the request in real time).
- Still to do before launch: paid Apple account, Open-Meteo commercial plan if GolfBru earns
  money, tee ratings from club cards/GolfRSA (not Hole19/18birdies), call the handicap an
  estimate in the app, store listing + screenshots, Mowbray on-course test, onboarding,
  offline check, edit finished rounds, 9-hole rounds, crash reporting.

## Ideas parked for later

- Shot tracking that learns real club distances; stats and handicap trend.
- More playable courses (OpenStreetMap coverage varies).
- Per-player tees; 95% handicap allowance option; 9-hole rounds.
- Paid Apple account → EAS Build, TestFlight, App Store, widgets.
- Real screen recordings from the phone for extra Reels after the course test.
