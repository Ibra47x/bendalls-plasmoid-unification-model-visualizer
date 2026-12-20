# Contributing

Bug fixes, performance improvements, accessibility improvements, and visual refinements are welcome. Please keep changes focused and document any visible or behavioral change.

## Set up

1. Install Node.js 18 or newer.
2. Run `npm start` and open `http://localhost:3000`.
3. Run `npm test` before opening a pull request.

The visualizer is a single-page WebGL application. Rendering, geometry, shaders, and most UI behavior live in `index.html`; the standalone static server is in `server.js`.

## Contribution guidelines

- Test desktop and touch layouts, including orbit, zoom, pan, element focus, search, drawer tabs, slider reset, and Plasma Burst when relevant.
- Preserve the app’s CSP hash when changing inline JavaScript. Update both the HTML CSP and the server regression test expectations if the inline script changes.
- Keep the rendering path lightweight. Measure frame behavior on more than one device when changing per-frame work or shader complexity.
- Do not add runtime network dependencies without documenting the reason and privacy impact.
- Record every new bundled font, library, texture, or other external asset and its exact license in `THIRD_PARTY_LICENSES.md`.
- Add screenshots or a smooth screen recording for UI and rendering changes.
- Keep the scientific and source-work attribution boundary intact. Do not add quotations or source material without checking reuse rights; the MIT license is for original visualizer software only.

## Pull requests

Include:

- The problem and intended behavior.
- The devices and browsers tested.
- Before/after screenshots or a short screen recording for visual changes.
- Any performance or asset-size impact.
- License and attribution details for new third-party materials.
