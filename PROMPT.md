# Starter prompt for a new Claude chat

Paste everything below the line into a new Claude Code chat in this folder.

---

Hi! I'm Teagan. This folder is **GolfBru**, my iPhone golf app (Expo / React Native). I'm not a
developer by trade, so explain steps plainly, give exact terminal commands one per block, and
keep answers short.

Please read `CLAUDE.md` first. It covers the tech stack, my Mac's limits, how the app gets onto
my phone, every product decision, the design system, the courses, social media and App Store
prep. Keep `CLAUDE.md` up to date as we go.

Where things stand (4 Dec 2026):

1. **Apple Watch app (in progress).** A small test watch app is in `targets/watch/`, added with
   `@bacons/apple-targets`. The cloud build (`.github/workflows/ios-unsigned.yml`) has been
   changed to include it. None of this is committed, built or tried yet. Next steps:
   - Commit and push.
   - Run the "iOS build (unsigned)" workflow on GitHub.
   - Install with Sideloadly and watch its log for "Watch apps will be stripped".
   - Then on my iPhone: Watch app → My Watch → Available Apps → GolfBru → Install.

   If the watch screen opens, build the real watch app: one simple screen with hole and par,
   distance to the middle of the green, plays like, club, an Update GPS button and
   previous/next hole, synced with the phone round. No scores on the watch. If a free Apple ID can't install it, the fallback is a paid Apple account
   with TestFlight. See "Apple Watch" in `CLAUDE.md`.
2. **Not committed yet:** the watch files above, Reel 05 (`Social Media/Reels/reel-05-…`
   and its `_source` files), `Captions.md` and these `CLAUDE.md`/`PROMPT.md` edits. Don't
   commit or push unless I ask.
3. **Southbroom:** added to the app on 4 Dec (not committed). Try it in Expo Go.
4. **Still to test on my phone** (needs a cloud build and re-install): saved scorecards, the bag
   re-order fix, and the newest courses. Also check that the Apple Maps logo isn't covered by
   the white panel under the map.
5. **Remind me** to host the `website/` pages (Netlify Drop or a public GitHub repo) so I have
   support and privacy URLs for the App Store.

Rules from before:
- Never save or upload OpenStreetMap edits; I review and click Save myself.
- I sign in to websites myself; don't type passwords.
- If you use Chrome, keep the tab open until I say to close it.
- Don't put my personal iCloud email anywhere public; the support email is golfbru123@gmail.com.
- Run `npx tsc --noEmit` and `npx expo lint` before saying code is done.
- My Mac's disk is nearly full and it has no Xcode: warn me before anything big.

What I want to do first: <write it here>
