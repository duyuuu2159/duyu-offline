<img src="./docs/duyu-cover.webp" width="100%" alt="Wind & sails">

# Drift Regatta

[简体中文](README.zh-CN.md)　·　**[Play](#start-here)**　·　[Collection ZIP](https://github.com/duyuuu2159/duyu-offline/archive/refs/heads/main.zip)　·　[All projects](https://github.com/duyuuu2159/duyuuu2159/blob/main/PROJECTS.md)

Run the commands below from **apps/driftregatta/** in the collection.

**Turn the wind, not the boats.** Bring a fleet through an archipelago on a 7 × 7 chart. A safe crossing at one beat can be a collision at the next.

![Three sails crossing a hand-drawn chart](docs/three-boats.png)

[Simulation notes](docs/rules.md) · [MIT](LICENSE)

<a name="start-here"></a>

## Play

Open **index.html** in a modern browser, or open the standalone **driftregatta.html** if you have a release. No server, installation, account, external font or network access. Choose **EN** at the top for English.

1. The small white triangle is a boat's starting direction. Tap a gold vane to rotate it clockwise. Right-click or Shift-click for counterclockwise.
2. **Set sail** advances every moving boat one square per beat. Entering a vane changes the *next* move. A matching lighthouse takes that boat out of play.
3. Collect all stars for a perfect result. If you run into land, another slip, a collision, the edge or a loop, scrub the replay to see why. Use the arrows beside the slider to step one beat at a time. The readout shows each boat’s position, heading, turns, stars and docking. Each hint changes one useful vane and can be undone.

Try `L01:3` in **Route code**. It recreates the first chart. One clockwise tap should bring the boat home. Share a code to reproduce a layout and wind settings, not a score. The daily chart uses the device's local calendar date, not a remote service.

**Keyboard:** Tab between vanes, Space or Enter activates a focused button. Outside controls, Space starts or stops; Esc stops a voyage or dismisses a dialog. Z undoes, H hints and R resets. Use 1×, 2× or instant playback. Reduced motion starts on instant. Sails and ports have matching symbols as well as colors. Sound is synthesized locally and off by default.

There are 18 progressively denser courses. Completion, language, sound and speed are saved locally when available. Blocking storage does not block play. Different file paths or browsers need not share storage. The current unsaved board is not restored on reload: copy a route code before leaving.

## Build and test

Node 20+ for development. No dependency install for the engine or build.

```sh
npm test
node tools/inline.cjs driftregatta.html
```

The builder only creates a new HTML file and refuses to overwrite one. The optional browser test requires `playwright-core` available to Node and a Chromium-based executable. Run `node tests/browser.cjs` with `BROWSER_EXE` set to that executable. Optionally set `STUDIO_PATH` to the standalone HTML, and `QA_OUT` to a screenshot directory. The test blocks network access.

## As a library

```js
const { level, turn, simulate, stamp, readStamp } = require("./src/sea.js");
const course = level(0);
const wind = turn(course, course.initial, 0);
const result = simulate(course, wind);
console.log(result.perfect, result.frames.length); // true 8
console.log(readStamp(stamp(course, wind)).headings); // [0]
```

The library is deterministic. `level(index, seed)` supports indices 0–17 and an optional unsigned 32-bit seed. `daily("2028-02-29")` selects a transformed chart. `hint(chart, headings)` returns a vane index or -1. These are logic puzzles, not a wind simulator. The daily generator varies layouts around the same 18 route families.

All SVG illustrations, the puzzle layouts and the sound code live in the repository under the MIT license.

---

Explore next　·　[LanternLoop](https://github.com/duyuuu2159/duyu-offline/tree/main/apps/lanternloop) — One loop　·　[Offline toolbox · Chinese UI](https://github.com/duyuuu2159/duyuuu2159/blob/main/README.md#offline)
