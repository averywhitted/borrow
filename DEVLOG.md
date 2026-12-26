# Dev Log — Borrow

## Resume here
_Updated 2026-12-26 00:43 EST · branch `feat/redesign`, stacked on `chore/expo-58` (PR 29), stacked on `fix/borrow-requests` (PR 28)_

**Project:** Neighborhood book sharing app. Expo 58, React Native, expo-router, TypeScript. Sample data only, no backend.
**Current goal:** Get PRs 28, 29 and the redesign reviewed and merged, in that order. Accounts and a database are a later step Avery has not asked for yet ("everything except making it real").

**Where things stand:**
- Every screen is rebuilt from the approved mockups (https://claude.ai/artifact/Rf7EeqAC2pRA1eLLz7CHiP, "Redesign" page), with iPad layouts and dark mode.
- One loan record (`store/loans.ts`) drives Browse, Book, Library, Messages and the loan page. State lives in memory and resets on launch.
- Real covers are ready but off: `EXPO_PUBLIC_LIVE_COVERS=1` turns on `services/covers.ts`. No live request has been made with it.

**Next steps:**
1. Try the redesign on a real iPhone and iPad (new development build needed) and fix what shows up: keyboard, sheets over modals, VoiceOver, large text.
2. Turn on live covers for one short run and check the images look right.
3. Barcode scanning (camera plus a book lookup). The scan screen says it isn't ready.

**Waiting on the user / open questions:**
- Review and merge of the three PRs.

**Watch out for:**
- The checkout is in an iCloud folder. Install and run from a copy in `~/Library/Caches/Borrow-dev`.
- Keep live Google Books calls to a bare minimum (Avery, 2026-12-26: don't get us rate limited by testing).
- Text inside pastel cards must be black in dark mode too: put it in a `Card tone=` or a `GroundContext` (`components/T.tsx`).
- Only pressable things get a hard shadow (`components/Press.tsx`). Information cards stay flat.
- iOS can't dash a single border; use `Dashes` in `components/graphics.tsx`.
- `Alert.alert` does nothing on web; use `Confirm` in `components/Sheet.tsx`.
- `backup/local-uncommitted-2026-12-26` (local only) and `stash@{0}` hold older uncommitted work from this Mac.

**Key files:** `constants/theme.ts` (colors, type), `components/ui.tsx` (buttons, cards, fields), `store/loans.ts` (loan steps), `lib/loanText.ts` (all wording about loans), `data/catalog.ts` (sample books)
**Run / test:** `npm install`, `npm run typecheck`, `npm test`, `npx expo start --web`

## History
<!-- newest first -->

### 2026-12-26 00:43 — Redesign of every screen
**Asked:** Build the approved neo-brutalist mockups, shared pieces first, then every screen, with iPad layouts. Covers ready for real art, with a designed fallback.
**Done:**
- Shared pieces in `components/`: text, buttons, chips, cards, stamps, burst, dots, sheets, screen frame, tab bar and sidebar. `react-native-svg` added; `@expo/vector-icons` and `expo-linear-gradient` removed.
- `store/loans.ts`: asked, agreed, out, returned. Only the person whose turn it is gets a button. Due dates start at the handoff. Setting up a return and asking for more time are recorded on the loan.
- New screens: `app/loan/[id].tsx`, `app/first-book.tsx`. Book page, conversation and loan page also work as the iPad's right-hand pane.
- Covers: a real image when there is one, over a cover drawn from the title (`lib/cover.ts`). Lookup is one at a time, once per book, and stops when Google says to slow down.
- Block, delete conversation, reminders, wishlist and "notify me" now change something. Dead buttons are gone (Share, Not interested, Rate the app).
**Decisions:**
- Screens say what isn't real yet (sign up, reports, notifications, scanning) instead of pretending.
- "Search by title" is the main button on the first-book screen, not "Scan a barcode" as in the mockup, until scanning works.
- "A short walk away" takes one book per neighbor in turn, so the nearest person doesn't fill the row.
**State:** `tsc` clean, 15 tests pass, `expo-doctor` 20/20 before the version pin below. A web build was clicked through end to end at phone size and looked at from 320 wide to iPad, light and dark. The iPhone app compiles (Release, simulator SDK) but was not run: no simulator or device was opened. Android was not compiled.
**Next:** Try it on real devices.

### 2026-12-26 00:35 — Expo 55 to 58
**Asked:** Move to Expo 58 before the redesign.
**Done:**
- Expo 58.1, React Native 0.88, React 19.3, TypeScript 6. `package-lock.json` was regenerated.
- `SafeAreaView` now comes from `react-native-safe-area-context`; React Native's own is deprecated and iOS only.
- `app.json`: splash settings moved into the `expo-splash-screen` plugin, and `web.output` is pinned to `single` because 58 defaults to a server.
- Pinned `react-native-worklets` 0.13.3 and `react-native-reanimated` 4.7.1, the versions Expo 58 supports. expo-router pulls them in, npm picked newer ones, and the iPhone app then failed to compile.
**State:** `tsc` clean, 4 tests pass, `expo-doctor` run, web build clicked through. Needs a fresh development build on a phone; the App Store's Expo Go may not support 58 yet.

### 2026-12-26 00:20 — Dev log started; critical flow bugs fixed
**Asked:** Fix the Home crash and broken borrow requests found in the audit (https://claude.ai/artifact/9q2xuQjtMmht2u2UJfEiec).
**Done:**
- `store/neighbors.ts` is the one list of neighbors. Book page, request screen and threads each had their own ids, so requests went to the wrong person.
- Book page's bottom button names who it asks and passes the book along; the request screen refuses to send without both.
- Only the person who received a request can answer it (`answerRequest`), and the status line names the right person. Accepting also marks the book as lent.
- Home imports `useIsWishlisted`, so "..." no longer crashes. Adding a book puts it in the library.
- Fixed the duplicate `style` in `components/WheelPicker.tsx`; listed `@expo/vector-icons`.
**State:** `tsc` clean, 4 tests pass (`tests/requests.test.ts`), flows clicked through in a web build with outside requests blocked. Not run on a phone or simulator.
