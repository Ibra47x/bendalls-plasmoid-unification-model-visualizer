# Malcolm Bendall’s Plasmoid Unification Model — Visualizer

**Explore the complete interactive visualizer on the live site:**  
[https://bendallspum.pages.dev/](https://bendallspum.pages.dev/)

The live site is a full browser demo. This repository contains the standalone visualizer source, documentation, tests, and media tour.

![Desktop view of the Plasmoid Unification Model visualizer](docs/media/screenshots/desktop-hero.png)

> **License scope:** MIT covers only original software created for this visualizer. It does not license the scientific theories, cited works, scientific claims, or third-party assets described or shown here. See [License scope](LICENSE-SCOPE.md), [scientific attribution](SCIENTIFIC_ATTRIBUTION.md), and [third-party licenses](THIRD_PARTY_LICENSES.md).

## Visual tour

Watch the [25 fps, 1280×720 feature tour](docs/media/gifs/01-visual-tour.gif), then open the [complete screenshot and interaction guide](docs/visual-tour.md). The guide documents all five visualization modes, element inspection, data panels, controls, camera presets, and responsive layout.

## 05 Unified: all 118 elements

![Unified 118-element view](docs/media/screenshots/11-unified-118.png)

An exploratory view that combines Bendall's tones with Walter Russell's 1926 octave tables on one toroidal spiral. One loop is one octave, each tone keeps one column and one colour, and in-between elements are shown in turquoise and green.

This is the visualizer's own synthesis, not a model published by either author, and neither model is accepted science. Elements 105–118 appear in neither source: their cards separate measured facts (representative long-lived isotopes from [CIAAW](https://ciaaw.org/radioactive-elements.htm)), predictions, and our extrapolated placement. The bracketed numbers on radioactive-element cards are isotope mass numbers, rather than standard atomic weights. Check card details against primary sources before citing them.

**Search** finds any element by name, symbol or number from any view, and the Scientific Monograph follows your selection.

| Search | Monograph |
| --- | --- |
| ![Search](docs/media/screenshots/12-search-any-element.png) | ![Monograph](docs/media/screenshots/13-unified-monograph.png) |

## What the visualizer contains

- **Toroidal spiral table:** a 3D periodic-table interpretation with colored valence sectors, octave positions, element tiles, and an orbiting camera.
- **3-4-5 geometry:** a dedicated harmonic-geometry view and a phase-sweep cutaway control.
- **Russell wavefield:** a cube, octahedron, counter-winding spirals, and projected landmarks.
- **Thunderstorm EVO:** a 3D plasmoid visualization with an animated plasma-burst effect.
- **Element inspection:** focus cards, searchable element data, and model-specific descriptions.
- **Theorem & Data drawer:** Element & ATV, PUM Theorem, and Engine Specs tabs.
- **Interactive controls:** orbit and speed controls, camera presets, exposure and scale sliders, octave filters, visibility toggles, pause, and optional 432 Hz audio.
- **Local runtime assets:** Three.js, fonts, and sky textures are bundled locally. The visualizer does not require a remote API or account.

The screen captures document the model and interface; they are not evidence that the underlying scientific claims have been independently verified.

> The GIF tour predates the 05 Unified view and the new search.

> **Capture note:** The included desktop media was recorded in a software-WebGL capture browser. Its live FPS readout reflects that capture environment, not a performance benchmark for other devices. Try the live demo on your own hardware.

## Run locally

Requirements: a supported Node.js LTS release (24 LTS recommended). The code is compatible with Node.js 18+, but versions 18 and 20 are end-of-life and no longer receive normal security updates.

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000). The app is a standalone static experience served by a small Node.js server; it has no database or install-time dependencies.

Run the server and security regression tests with:

```bash
npm test
```

## Controls

- Drag to orbit; scroll or pinch to zoom; right-drag or Shift-drag to pan.
- Select a table tile or projected landmark to open its focus card; press `Esc` to exit.
- Use the top controls to toggle audio or open Controls and Theorem & Data.
- Use the bottom mode buttons to switch among the five 3D views.
- Use the camera presets, octave filters, and sliders in Controls to change the view.
- Use the phase slider to sweep the toroidal cutaway, and Plasma Burst to run the animated effect.

## Scientific attribution and licensing

This interface visualizes ideas attributed to Malcolm Bendall and Walter Russell. The scientific content, names, source works, and references remain distinct from the software license and retain their respective authors’ or rights holders’ terms. This repository does not claim ownership of those works or scientific theories.

- [Scientific attribution and scope](SCIENTIFIC_ATTRIBUTION.md)
- [License scope](LICENSE-SCOPE.md)
- [Third-party software, font, and image licenses](THIRD_PARTY_LICENSES.md)
- [MIT license for the original visualizer software](LICENSE)

## Repository map

```text
.
├── index.html
├── server.js
├── package.json
├── LICENSE
├── LICENSE-SCOPE.md
├── SCIENTIFIC_ATTRIBUTION.md
├── THIRD_PARTY_LICENSES.md
├── CONTRIBUTING.md
├── SECURITY.md
├── assets/
├── docs/
│   ├── media/
│   │   ├── gifs/
│   │   └── screenshots/
│   └── visual-tour.md
└── test/
```
