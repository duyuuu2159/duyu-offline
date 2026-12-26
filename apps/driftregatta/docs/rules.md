# Replay as the source of truth

The browser paints a replay. It does not run a second, slightly different set of game rules.

## State and time

- Cells are row-major integers `0 … 48`. The map labels them A1 … G7. Headings are clockwise from north: `0,1,2,3`. The engine validates the entire wind vector, including holes in sparse arrays.
- A boat state is `{at, facing, home}`. Frame 0 is the fleet before sailing. A wind overrides the outgoing bearing **at the current cell**. All targets are derived from the same frame.
- A repeated pair (current cell, outgoing bearing) for any moving boat is a loop. Its subsequent path is determined; no other boat can change its bearing. There are at most 196 such pairs. Edge and loop failures keep the last in-bounds frame. A reef, wrong slip or collision includes a terminal impact frame; it awards no stars for that beat.
- A same-beat arrival or a position swap fails. Crossing on different beats is safe. A moored boat stops moving; its lighthouse remains off-limits to other boats. Invalid moves discovered while proposing targets can terminate the tick before collision checks.
- `flashes` stores only the first valid visit to each star. Scrubbing counts visits up to the selected beat. Completion is recorded only after the end of the replay, never for an interrupted win.

## Construction

Corner lists expand into axis-aligned paths. Seeded reflection/rotation of the whole chart preserves timing. Turns become required vanes, extra vanes and rocks come from unused cells, and stars come from interior path cells. Compilation checks that the reference vector collects every star. It is a witness, not proof of uniqueness or minimum edits.

A hint looks at the cells visited by the reference replay and corrects its first mismatching vane, ignoring decorative alternatives. A different perfect route also ends hinting. Hence following only hints converges in at most the number of required vanes.

## Version 1 route codes

`L01:3` is the one-based chart number and a digit per wind, in **chart array order**, not screen order. `L14-42:...` carries an optional unsigned seed. `D20280229:...` selects the date generator. Codes contain no URLs, executable data or scores. They describe a playable position, not a verified result. Do not reorder existing levels or vane arrays without versioning this format.

## Contributions

Keep simulation pure and art independent of input documents. When adding a chart, include a safe witness, test coordinate disjointness, and run the browser test with both the source files and standalone build. Test a narrow screen and keyboard-only play. New text belongs in both language dictionaries.
