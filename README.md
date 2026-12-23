# Land Area

A small Android and iOS app that works out the area of a plot of land from triangles.

Split the plot into triangles, enter the three sides of each one, and the app adds up the areas and draws the figure as you go.

## Features

- Any number of triangles; each area is calculated with Heron's formula.
- Enter sides in feet and inches, decimal feet, or metres.
- Total shown in square feet, square metres, Ropani-Aana-Paisa-Daam and Bigha-Kattha-Dhur.
- A scale drawing with a letter in each triangle and the length on each side. Triangles that share a side length are joined; tap a triangle to move it to another matching side.
- English and Nepali, light and dark mode. Both follow the phone's settings by default.
- Works offline and collects no data. See the [privacy policy](docs/privacy-policy.html).

## Run it

You need [Node.js](https://nodejs.org) 20 or newer.

```sh
npm install
npx expo start
```

Scan the QR code with [Expo Go](https://expo.dev/go) on a phone, or press `i` / `a` for an iOS simulator or Android emulator.

For a native build:

```sh
npx expo run:ios       # needs Xcode and CocoaPods
npx expo run:android   # needs a JDK and the Android SDK
```

## Tests

The calculations and the figure layout are plain JavaScript with no React Native imports, so they run directly in Node:

```sh
npm test
```

## Project layout

| Path | What it holds |
|---|---|
| `App.js` | The single screen |
| `src/area.js` | Parsing, Heron's formula, unit conversion |
| `src/layout.js` | Where each triangle is drawn in the figure |
| `src/FigureView.js` | The figure, drawn with `react-native-svg` |
| `src/strings.js` | All text, in English and Nepali |
| `src/theme.js` | Light and dark colours |
| `src/FlagIcons.js` | Sun and moon icons from the flag of Nepal |

## Units

| Unit | Square feet |
|---|---|
| 1 Ropani = 16 Aana | 5,476 |
| 1 Aana = 4 Paisa | 342.25 |
| 1 Paisa = 4 Daam | 85.5625 |
| 1 Bigha = 20 Kattha | 72,900 |
| 1 Kattha = 20 Dhur | 3,645 |

## Licence

[MIT](LICENSE)
