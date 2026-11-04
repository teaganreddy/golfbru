# GolfBru

GolfBru ("your pocket caddie, bru") is an iPhone golf app: GPS distances to the green, a
"plays like" distance adjusted for live weather and slope, club suggestions from your own
bag, multi-player scoring (stroke, medal, Stableford, match play) and a World Handicap
System handicap. Two courses are playable so far, both in Cape Town: **King David Mowbray**
and **Durbanville Golf Club**.

Owner: Teagan Reddy (South Africa, plays at King David Mowbray). Not a developer by trade;
explain steps plainly, give exact terminal commands one per block, keep answers short.

Expo/React Native rules for this repo are in AGENTS.md and still apply:
@AGENTS.md

**Keep this file up to date.** Whenever a decision, feature, style rule or fact about the
project changes, update the relevant section here in the same piece of work.

---

## Status (last updated 4 Nov 2026)

- App runs on Teagan's iPhone as a real app (sideloaded, see "Getting it on the phone").
  First on-course test at Mowbray is next; expect fixes to map zoom, hazards and distances.
- Code is on GitHub (private): `https://github.com/teaganreddy/golfbru`, branch `main`.
  Teagan pushes from their own Terminal with `git push`. The phone app only gets code changes
  after a push, a new cloud build and a re-install; Durbanville needs this the first time.
  Target marker tried in Expo Go and feels right; not yet used on the course.
- Social content made: 9 photo posts, 4 Reels, captions (`Social Media/`).
- Not on the App Store; no paid Apple Developer account yet ($99/yr needed for that).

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
  tab) builds an unsigned `GolfBru.ipa` on `macos-26-intel` (arm64 `macos-26` hit capacity cancellations)
  with the newest Xcode 26 (SDK 58 needs
  26.4+), via `expo prebuild` + `pod install` + `xcodebuild` with signing off. Download the
  `GolfBru-ipa` artifact, install with **Sideloadly** using a (spare) free Apple ID.
  Free Apple ID installs expire every **7 days**: re-sign in Sideloadly; data survives.
  Phone needs Developer Mode on and the Apple ID trusted in VPN & Device Management.
- Bundle ID `com.golfbru.app`, app name `GolfBru`, scheme `mowbraygolf`, slug `mowbray-golf`.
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
src/components/              HoleMap, KeyboardBar, ScoreBadge, Segmented
src/data/course.ts           Course/Hole/Tee types, playable courses + tee ratings, helpers
src/data/mowbray.json, durbanville.json   Course geometry from OpenStreetMap (scripts/build-course.py)
src/data/za-courses.json     268 SA course names by province (scripts/build-za-courses.py)
src/hooks/useOnDemandLocation.ts   One accurate GPS fix per tap
src/lib/geo.ts               distance, bearing, hazards ahead
src/lib/playsLike.ts         plays-like model, air density, club pick
src/lib/scoring.ts           formats, Stableford, strokes per format, standings, match play
src/lib/handicap.ts          WHS differentials, index, course handicap, net double bogey
src/lib/weather.ts           Open-Meteo current conditions + elevation (cached)
src/state/store.tsx          All app state + AsyncStorage persistence
src/theme.ts                 Colours, radii, type scale
```

Tabs (during a round): Hole · Scorecard · My Bag · Profile. Home is outside the tabs.
Bag and Profile can be opened from Home with `?from=home` (shows a back button).

## Product decisions (what the user asked for)

**Course**
- Playable: King David Mowbray and Durbanville Golf Club only. Add others only when Teagan asks.
  Home starts on the course you last played.
- Course data from OpenStreetMap: 18 holes with par + stroke index, greens, tees, fairways,
  bunkers, water, hole lines. Green elevations from Open-Meteo. Credit
  "© OpenStreetMap contributors (ODbL)". Mowbray is relation 1067677 ("Mowbray Golf Club");
  Durbanville is way 25684758 (hole lengths match the club's website to within ~20 m).
- To add a course: check it has 18 `golf=hole` ways with par + handicap tags, run
  `scripts/build-course.py` (usage in its header; takes Overpass or raw OSM API data, use the
  API when Overpass is busy), add an entry with tees to `courses` in `src/data/course.ts`,
  then draw all 18 holes to check them.
- Tees and ratings are built in (no manual rating entry on Home). **Neither set is checked
  against a club card, and websites disagree; ask Teagan to confirm from the scorecards.**
  - Mowbray ("Re-Rate 1", golfhandicapcalculator.co): Yellow 71.7/124, White 70.0/121 (default),
    Red 67.3/116, Red (ladies) 73.1/124.
  - Durbanville (18birdies.com, the only full set found): White 73.1/123, Blue 69.4/128
    (default), Red 66.6/117, Red (ladies) 72.1/120. GolfPass instead names the tees Yellow,
    White and Red, so even the colours need confirming.

**Home screen (before a round)**
- GolfBru wordmark top-left; bag + profile buttons top-right; "Howzit, <name> · Handicap x".
- Pick course → **Tees** (own section, 2×2 grid with colour dot + rating/slope) →
  **Players** (1–4; player 1 is always you, named from your profile, handicap auto-filled
  as course handicap from your index; others get name + optional handicap) →
  **Format** → **First tee** (Hole 1 or Hole 10) → Start round. "Continue round" if one is in progress.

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
- **Weather pill** (top right of map): wind + temperature; tap to refresh right away.
- Plays-like breakdown is hidden; tap the plays-like number to expand details (wind, aim-off,
  temp/dew point/humidity, pressure, air density, each adjustment, update time).
- Score rows: first tap on − or + fills par, then steps. Coloured score label pops in
  (Hole in one, Albatross, Eagle, Birdie, Par, Bogey, Double/Triple bogey, +n).

**GPS: battery first (important to Teagan)**
- No continuous tracking, no background location, permission is "While Using" only.
- Location updates **only when the user taps "Update GPS"**: GPS turns on, keeps the best
  reading until ≤6 m accuracy (max 10 s), then turns off.
- A fix belongs to the hole it was taken on; changing hole falls back to that hole's tee
  until the next tap. More than 2 km from the green = "not at the course", use the tee.
- Weather fetched automatically at most every 15 min and only while the screen is open, or
  when the weather pill is tapped (Open-Meteo itself only updates about every 15 min).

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
  long-press to delete. Add round: search 268 SA courses (OpenStreetMap + a few well-known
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
- `Reels/reel-01…04.mp4`: 1080×1920, 30 fps, silent (add trending audio when posting):
  01 plays like (14 s), 02 scoring (15 s), 03 one-tap GPS (13 s), 04 full walkthrough (39 s:
  Ben & Josh off 18, match play, holes 1–3, Ben wins 3&2, GPS on-time bars).
- `Captions.md`: captions, hashtags, 3-week posting order, audio ideas.
- Sources in `Social Media/_source/`: `posts.html`, `reels.html`, `reel4.html`, shared
  `common.css`/`common.js` (draws real Mowbray holes from `holes.js`, generated from
  `src/data/mowbray.json`).
  - Photos: headless Chrome `--screenshot --window-size=1080,1350 file://…/posts.html#<n>`.
  - Videos: `swift render-video.swift <page.html> <hash> <out.mp4>` (WKWebView snapshots →
    AVAssetWriter H.264; page defines `window.DURATION` and `window.render(t)`).
  - Stills for checking: `preview.html#<reel>,<t>` or `preview.html#reel4.html,<t>`.
- Rules: keep text in the Reels safe zone (captions top ~170 px, clear of the right-hand
  buttons), phone screens are faithful recreations of the app (vector holes, not satellite
  images), no unverified claims (e.g. no battery % numbers; say "Testing now at King David
  Mowbray", not an App Store date), credit "Map data © OpenStreetMap" on hole art.

## Ideas parked for later

- Shot tracking that learns real club distances; stats and handicap trend.
- More playable courses (OpenStreetMap coverage varies).
- Per-player tees; 95% handicap allowance option; 9-hole rounds.
- Paid Apple account → EAS Build, TestFlight, App Store, widgets.
- Real screen recordings from the phone for extra Reels after the course test.
