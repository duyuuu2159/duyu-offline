<img src="./docs/duyu-cover.webp" width="100%" alt="Spring motion">

# Springyard

[简体中文](README.zh-CN.md)　·　**[Try a flight](#start-here)**　·　[Collection ZIP](https://github.com/duyuuu2159/duyu-offline/archive/refs/heads/main.zip)　·　[All projects](https://github.com/duyuuu2159/duyuuu2159/blob/main/PROJECTS.md)

Run the commands below from **apps/springyard/** in the collection.

Draw a motion path, adjust the bounce, and export an animation that plays without JavaScript. Springyard is a local SVG editor for small looping scenes, with a timeline, live spring plot and English / 简体中文 controls.

![Rocket Rally in Springyard: four layers, the rocket’s end position and its spring response](docs/cover.png)

**Language links.** Open `springyard.html?lang=zh-CN` or append `?lang=en` to the editor URL to choose the initial UI language. Without a recognised value the usual default applies. The language switch stays available.

[Examples](examples) · [MIT](LICENSE)

<a name="start-here"></a>

## Try a flight

Open [index.html](index.html) **from the downloaded folder**, keeping `src/` beside it. No server, build, account or package install is needed. If you have the bundled **Springyard.html** editor, that one file is enough.

1. In **Rocket Rally**, select **Rocket → From**, drag the rocket to its launch point, then choose **To** and drag again. The path tool shows both handles. Shift-drag the artwork to move the whole path.
2. Switch **Bouncy** to **Critical**. Drag the curve to inspect the motion: the rocket now approaches the target without overshooting. Lower **Damping** to bring the bounce back.
3. Drag a colored clip to postpone its start, or trim either edge. Editing the total duration by the transport scales clip timing across all layers. Choose **Loop**, **Ping-pong** or **Play once** and press Space.
4. **Save** a JSON project before closing the tab. Work is in memory, not autosaved; after edits, the browser warns before a refresh or close. Reopen it with **Open** or drop it on the editor.

Try [Honey Run](examples/meadow.json) for staggered entrances or [Torque Test](examples/workshop.json) for rotation. In **Scenes**, a preset replaces the project (undoable); **Change background only** preserves your layers. Use a transparent backdrop for overlays. [Mobile layout](docs/mobile.png).

## What to share

| File | Use |
| --- | --- |
| JSON | Editable v1 project, including hidden layers. |
| Standalone HTML | Script-free playback with the vector artwork and animation embedded. This is **not** the editor. |
| Inline SVG + animation CSS | Paste the SVG markup directly into a page and link the CSS in its head. An `<img>` cannot use the page’s animation rules. |

Export uses 1× speed; the preview speed control does not retime the file. With reduced motion enabled, the export displays the final pose. To pause embedded playback, set `--sy-play-state: paused` on a parent. Use a separate document or iframe per export to avoid collisions between SVG IDs and keyframe names.

**Shortcuts** (outside inputs): Space plays/pauses, ←/→ steps 16 ms (Shift: 100 ms), Home/End jumps to the boundaries, F focuses the preview, and ? opens the guide. Ctrl/Cmd + Z undoes, Shift + Ctrl/Cmd + Z redoes, Ctrl/Cmd + D duplicates a layer, and Ctrl/Cmd + S / O saves / opens.

## How motion is built

- A 960 × 540 stage holds 1–16 layers of built-in vector artwork. Each layer has two poses: x/y, rotation in degrees, scale and opacity in percent. The top row is frontmost. Scene length is 250–12,000 ms; a clip is at least 100 ms. JSON files are capped at 128 KiB.
- [The solver](src/core.js) evaluates a zero-velocity unit step directly at the playhead. Stiffness, damping and mass determine the response. A smooth blend over the final 20% lands exactly on the target, even with zero damping. Scrubbing does not depend on the previous frame.
- [The exporter](src/export.js) samples each visible clip on a 24 Hz base grid and subdivides curved intervals. Generated CSS interpolates these keyframes; it approximates the solver rather than shipping a runtime. Very long, lightly damped scenes can produce larger stylesheets.
- The editor uses the bundled 16 shapes. It does not import arbitrary SVG files or render video.

## Develop and verify

Node.js 20+ is only needed for development. The unit suite and bundler have no third-party dependencies.

```sh
npm test
node tools/inline.cjs "$PWD/dist/Springyard.html"
```

The destination must be a **new absolute** HTML path. In PowerShell use `node tools/inline.cjs "$PWD\dist\Springyard.html"`. The bundler embeds the MIT license and refuses to overwrite a file.

For a local Node workflow, run this from the repository root:

```js
const model = require('.');
const output = require('./src/export.js');
const scene = model.validate(require('./examples/orbit.json'));
console.log(model.sample(scene.tracks[0], 680)); // milliseconds
const html = output.html(scene); // standalone playback as a string
```

Optional browser tests need a separately supplied Chromium executable and Playwright Core. For example, in a POSIX shell:

```sh
npm install --prefix "$PWD/.qa/driver" --no-save --ignore-scripts playwright-core@1.66.1
export NODE_PATH="$PWD/.qa/driver/node_modules"
export BROWSER_EXE="$(command -v google-chrome)"
npm run test:browser
STUDIO_PATH="$PWD/dist/Springyard.html" QA_OUT="$PWD/.qa/bundle" npm run test:browser
```

[Browser QA](tests/browser.cjs) opens the files offline, exercises the editor at 11 viewport widths, checks touch input and both languages, reimports JSON, and compares browser-computed SVG transforms and opacity against exported CSS at 33 instants. Screenshots, downloaded files and `summary.json` go to `.qa/browser/` or the absolute directory in `QA_OUT`.

[MIT license](LICENSE) · The package is marked private to prevent unintended registry publication.

---

Explore next　·　[Inkmotion](https://github.com/duyuuu2159/duyu-offline/tree/main/apps/inkmotion) — Flipbooks　·　[Offline toolbox · Chinese UI](https://github.com/duyuuu2159/duyuuu2159/blob/main/README.md#offline)
