# Duyu Offline

[简体中文](README.zh-CN.md)　·　[Download the Chinese edition](https://github.com/duyuuu2159/duyuuu2159/raw/refs/heads/main/downloads/duyu-offline-zh.zip)

26 small apps in one folder. Extract the download, open **index.html** and press **/** to search. For example, try **FramePort** to pick video stills or **LanternLoop** to light a village. No install or server required.

## Image & motion

- [snapfolio](apps/snapfolio/README.md) — Offline photo proofing: share a lightweight selection book without uploading your originals.
- [frameport](apps/frameport/README.md) — Storyboard local video with timecodes, frame grabs, and production notes.
- [inkmotion](apps/inkmotion/README.md) — Draw frame-by-frame animation from a sketch and bring a koi to life.
- [springyard](apps/springyard/README.md) — Tune spring physics to animate playful, responsive entrances.
- [prismpress](apps/prismpress/README.md) — Separate a photo into printmaking color plates and preview ink overprint.
- [gridglyph](apps/gridglyph/README.md) — Draw pixel glyphs and export installable TrueType fonts.
- [lorerail](apps/lorerail/README.md) — Author branching stories and export standalone HTML readers.

## Sound

- [chordharbor](apps/chordharbor/README.md) — Reverse-search guitar chord shapes and assemble smoother progressions.
- [pulseweft](apps/pulseweft/README.md) — Compose expressive drum patterns and export WAV or MIDI.
- [timbregrove](apps/timbregrove/README.md) — Layer reproducible natural and synthesized game sounds in a small sound-design workbench.
- [tracklens](apps/tracklens/README.md) — Audition waveform cut points and split WAV recordings on exact audio-frame boundaries.

## Making & maps

- [foliofold](apps/foliofold/README.md) — Impose pages into duplex-ready booklets and proof PDFs.
- [foldcrate](apps/foldcrate/README.md) — Generate packaging dielines with panels, cut lines, and fold guides from box dimensions.
- [reliefmint](apps/reliefmint/README.md) — Convert photos into watertight relief meshes and export STL or OBJ for 3D printing.
- [topoquilt](apps/topoquilt/README.md) — Create contour-map posters from elevation grids and inspect profile along a route.

## Data & scheduling

- [branchglass](apps/branchglass/README.md) — Human-readable JSON diffs that separate moved records from changed content.
- [flowatlas](apps/flowatlas/README.md) — Sankey diagrams and flow audits that show where every unit goes — and where it leaks.
- [shelfdelta](apps/shelfdelta/README.md) — Compare directory snapshots to spot file growth and shrinkage.
- [stackgarden](apps/stackgarden/README.md) — Compare CPU flamegraphs by full call path to separate self from child time.
- [cuebreeze](apps/cuebreeze/README.md) — Practice timed scripts with a dual-window teleprompter and rehearsal pacing reports.
- [weekwheel](apps/weekwheel/README.md) — Cross-time-zone meeting planner that minimizes late-night work for every participant.

## Puzzles & learning

- [driftregatta](apps/driftregatta/README.md) — A route-planning puzzle where wind markers guide three boats through crossing paths.
- [fridgeflow](apps/fridgeflow/README.md) — Offline-first pantry puzzle that turns use-first sorting into less food waste.
- [lanternloop](apps/lanternloop/README.md) — Draw one closed path to light a mountain village through all four seasons.
- [loomlogic](apps/loomlogic/README.md) — Solve a textile-inspired logic puzzle by aligning ribbons with column counts and ring positions.
- [recallpier](apps/recallpier/README.md) — Review offline flashcards and share decks without sharing study history.

## Develop

Use Python 3.12+ and Node 24. Build to a new ZIP path. Run individual app commands from its own apps/ directory.

    python -B scripts/offline.py check
    python -B scripts/offline.py test
    python -B scripts/offline.py build --out dist/collection.zip

[Origins and revisions](sources.json) · [MIT](LICENSE). Each app retains its own license. [Lucide notices](launcher/licenses/lucide.txt). Nested workflows are preserved for reference; the root workflow runs app tests and builds the ZIP.
