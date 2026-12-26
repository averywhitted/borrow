# Dev Log — Borrow

## Resume here
_Updated 2026-12-26 10:20 EST · branch `feat/redesign`, stacked on `chore/expo-58` (PR 29), stacked on `fix/borrow-requests` (PR 28)_

**Project:** Neighborhood book sharing app. Expo 58, React Native, expo-router, TypeScript. Sample data only, no backend.
**Current goal:** Get PRs 28, 29 and the redesign reviewed and merged, in that order. Accounts and a database are a later step Avery has not asked for yet ("everything except making it real").

**Where things stand:**
- Every screen is rebuilt from the approved mockups (https://claude.ai/artifact/Rf7EeqAC2pRA1eLLz7CHiP, "Redesign" page), with iPad layouts and dark mode.
- One loan record (`store/loans.ts`) drives Browse, Book, Library, Messages and the loan page. State lives in memory and resets on launch.
- Avery ran it on his iPhone on 2026-12-26 and likes the look. His first round of notes is done (top History entry).
- Book pages have blurbs, facts, reviews and comments. All of it is sample data in `data/bookDetails.ts` and `store/reviews.ts`.
- Real covers are ready but off: `EXPO_PUBLIC_LIVE_COVERS=1` turns on `services/covers.ts`. No live request has been made with it.

**Next steps:**
1. Check on a real iPhone: status bar text color on every screen, taking and choosing a photo in a conversation. Then iPad, VoiceOver, large text.
2. Turn on live covers for one short run and check the images look right.
3. Barcode scanning (camera plus a book lookup). The scan screen says it isn't ready.

**Waiting on the user / open questions:**
- Review and merge of the three PRs.
- How suggested meeting places should work. Avery asked; nothing gets built for it until he decides.

**Watch out for:**
- The checkout is in an iCloud folder. Install and run from a copy in `~/Library/Caches/Borrow-dev`.
- Keep live Google Books calls to a bare minimum (Avery, 2026-12-26: don't get us rate limited by testing).
- Text inside pastel cards must be black in dark mode too: put it in a `Card tone=` or a `GroundContext` (`components/T.tsx`).
- Only pressable things get a hard shadow (`components/Press.tsx`). Information cards stay flat.
- iOS can't dash a single border; use `Dashes` in `components/graphics.tsx`.
- `Alert.alert` does nothing on web; use `Confirm` in `components/Sheet.tsx`.
- Dark mode is nearly black, so shadows and dividing lines come from the palette (`shadow`, `line`), not `Ink`. On bright grounds the shadow stays black through `GroundContext`.
- Horizontal `ScrollView`s need `flexGrow: 0`, or they stretch to fill spare height.
- Status bar text color comes from the root stack. A screen with a bright top calls `useStatusBar` (`store/theme.ts`).
- iOS won't open a sheet while another closes. Change the contents of one sheet instead (`components/Conversation.tsx`).
- `ios/` is generated and not in git. After a plugin or permission change in `app.json`, run `npx expo prebuild -p ios`.

**Key files:** `constants/theme.ts` (colors, type), `components/ui.tsx` (buttons, cards, fields), `store/loans.ts` (loan steps), `lib/loanText.ts` (all wording about loans), `data/catalog.ts` (sample books)
**Run / test:** `npm install`, `npm run typecheck`, `npm test`, `npx expo start --web`

## History
<!-- newest first -->

### 2026-12-26 10:20 — Fixes from Avery's iPhone test
**Asked:** Filter buttons sometimes change size. Dark mode should be a lot darker, purple only if it can be. More on book pages: reviews, comments, full blurbs. The message button was meant for attachments, or maybe just offering a book.
**Done:**
- Filters: the chip row no longer grows when there are few results; "Look further" is its own size.
- Dark mode: near black with a purple tint, purple shadows and lines. Status bar text now follows the app's theme.
- Book pages: `components/AboutBook.tsx` (blurb, facts, more by the author) and `components/Reviews.tsx` (rating, reviews, comments; you can write, edit and delete your own). Blocked people are hidden.
- Message button: take a photo, choose a photo, or offer a book (`expo-image-picker`, `lib/photo.ts`).
- Returns can't be planned past the due date (`returnDays` in `lib/loanText.ts`). Late books get the next seven days.
**Decisions:**
- Both photos and offering a book, since Avery wasn't sure. Easy to drop one.
- Blurbs are our own words, not the publisher's. No ISBN or publisher, because those belong to an edition and we have no lookup.
- Photos stay on the phone, like the rest of the sample conversation.
**State:** `tsc` clean, 18 tests pass, `expo-doctor` 20/20, web build clicked through end to end. The iPhone app compiles (simulator SDK) but these changes have not been run on a device. Android not compiled.
**Next:** Avery tries the new build.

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
