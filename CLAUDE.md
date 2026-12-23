# LandArea

Project memory for Claude Code. This file is loaded into context at the start of every session in this directory.

## Project overview

Expo (React Native) app for Android and iOS. The user splits a plot of land into triangles, enters the three sides of each, and the app sums the areas (Heron's formula) and shows the total in sq ft, sq m, Ropani-Aana-Paisa-Daam and Bigha-Kattha-Dhur.

- `App.js` — the single screen and all UI.
- `src/area.js` — pure maths (parsing, Heron's formula, unit conversion). No React Native imports; keep it that way so it stays testable.
- `src/layout.js` — pure maths that positions the triangles for the figure. A triangle is joined to an open edge of the same length (within 0.5%); otherwise it is drawn apart. Each triangle's `place` number picks among its possible positions (every matching open edge, both mirror images, then apart); the ↻ button and tapping the figure increment it.
- `src/FigureView.js` — draws the figure with `react-native-svg`; pinned above the scrolling list.
- `src/strings.js` — every on-screen string in English and Nepali, plus triangle letter names. New text goes here in both languages, never hard-coded in components.
- `src/theme.js` — light and dark colours. Components take colours from the theme, never hard-coded.
- `src/*.test.mjs` — tests for the maths.
- File names must differ by more than letter case (macOS treats `Figure.js` and `figure.js` as one file).

## Commands

- `npm install` — install dependencies (needs Node.js).
- `npx expo start` — start the dev server; scan the QR code with Expo Go on a phone.
- `npx expo run:ios` — native build: compiles the Xcode project in `ios/` and installs "Land Area" in the simulator. `ios/` is generated from `app.json` and git-ignored; change `app.json`, not the generated project.
- Play Store bundle: in `android/`, run `./gradlew bundleRelease` with the four `-Pandroid.injected.signing.*` properties pointing at `keys/upload.keystore` (alias `upload`, password in `keys/upload-password.txt`). Needs `JAVA_HOME=/opt/homebrew/opt/openjdk@17` and `ANDROID_HOME=/opt/homebrew/share/android-commandlinetools`. Raise `android.versionCode` in `app.json` and re-run `npx expo prebuild -p android` before every new upload. Never print, commit or replace the files in `keys/`.
- `npm test` — run the maths tests.

## Conventions

- Plain JavaScript, no TypeScript.
- Dependency versions must match the Expo SDK (currently 58); add packages with `npx expo install <name>`, not `npm install <name>`.

## Imported files

Files listed here with an `@` prefix are pulled into memory alongside this file. Paths are relative to this file; `~/` paths also work.

<!-- Add one import per line below, outside of any code block, for example:

@docs/architecture.md

-->
