# Dev Log — Borrow

## Resume here
_Updated 2026-12-26 00:35 EST · branch `chore/expo-58`, stacked on `fix/borrow-requests` (PR 28)_

**Project:** Neighborhood book sharing app. Expo, React Native, expo-router, TypeScript. Sample data only, no backend.
**Current goal:** Fix the broken flows, upgrade Expo 55 to 58, then build the approved redesign. Accounts and a database are a later step Avery has not asked for yet.

**Next steps:**
1. Build the redesign on `feat/redesign`: https://claude.ai/artifact/Rf7EeqAC2pRA1eLLz7CHiP ("Redesign" page).

**Watch out for:**
- The checkout is in an iCloud folder. Install and run from a copy in `~/Library/Caches/Borrow-dev`.
- Keep live Google Books calls to a bare minimum (Avery, 2026-12-26: don't get us rate limited by testing).
- `backup/local-uncommitted-2026-12-26` (local only) and `stash@{0}` hold older uncommitted work from this Mac.

**Run / test:** `npm install`, `npm run typecheck`, `npm test`, `npx expo start --web`

## History
<!-- newest first -->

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
