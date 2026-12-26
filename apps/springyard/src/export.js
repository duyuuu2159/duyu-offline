/* A component export is an inline SVG plus a stylesheet. No animation script. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports)
    module.exports = factory(require('./core.js'), require('./art.js'));
  else root.SpringyardExport = factory(root.Springyard, root.SpringyardArt);
})(globalThis, function (model, art) {
  'use strict';
  const { sample, style, round, validate } = model;
  const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

  // A coarse 24 Hz mesh prevents a whole oscillation from passing unnoticed.
  // Refine only segments with a visible discrepancy from linear interpolation.
  function keyframes(layer, duration) {
    const first = layer.delay, last = first + layer.duration;
    const frames = [];
    const push = (ms, pose) => frames.push({ ms, ...pose });
    const different = (key, actual, a, b, max) =>
      Math.abs(actual[key] - (a[key] + b[key]) / 2) > max;
    // Bound worst-case size for 12-second undamped, high-frequency tracks.
    // Quarter points catch inflections where a midpoint alone can look linear.
    function refine(left, a, right, b, depth = 0) {
      const mid = (left + right) / 2;
      const value = sample(layer, mid);
      const off = (v, p, q) => different('x', v, p, q, .025) || different('y', v, p, q, .025) ||
        different('rotation', v, p, q, .006) || different('scale', v, p, q, .012) ||
        different('opacity', v, p, q, .03);
      const clipped = (a.opacity !== b.opacity && (a.opacity === 0 || b.opacity === 0 || a.opacity === 100 || b.opacity === 100))
        || (a.scale !== b.scale && (a.scale === 1 || b.scale === 1));
      if (depth < (clipped ? 9 : 6) && (off(value,a,b) ||
        off(sample(layer,(left + mid) / 2),a,value) ||
        off(sample(layer,(mid + right) / 2),value,b))) {
        refine(left, a, mid, value, depth + 1);
        refine(mid, value, right, b, depth + 1);
      } else push(right, b);
    }
    if (first > 0) push(0, layer.from);
    push(first, layer.from);
    const n = Math.ceil(layer.duration / 1000 * 24);
    let time = first, value = layer.from;
    for (let i = 1; i <= n; i++) {
      const end = first + layer.duration * i / n;
      const next = sample(layer, end);
      refine(time, value, end, next);
      time = end;
      value = next;
    }
    if (last < duration) push(duration, layer.to);
    return frames;
  }

  function poseCSS(pose) {
    const { transform, opacity } = style(pose);
    return 'transform:' + transform + ';opacity:' + opacity;
  }

  function stylesheet(project) {
    validate(project);
    const { duration, loop } = project;
    const iterations = loop === 'once' ? '1' : 'infinite';
    const direction = loop === 'alternate' ? 'alternate' : 'normal';
    let text = `/* Springyard | paired with inline SVG | 960 × 540 */
.sy-stage { display:block; width:100%; height:auto; overflow:hidden; }
.sy-stage > .sy-part { transform-origin:0 0; transform-box:view-box; }
`;
    for (const layer of project.tracks) {
      if (!layer.visible) continue;
      const key = 'sy-' + layer.id;
      text += `.sy-stage > .${key} {
  ${poseCSS(layer.to)};
  animation:${key} ${duration}ms linear 0ms ${iterations} ${direction} both;
  animation-play-state:var(--sy-play-state, running);
}
@keyframes ${key} {
`;
      for (const frame of keyframes(layer, duration)) {
        text += `  ${round(frame.ms / duration * 100, 7)}% {${poseCSS(frame)}}
`;
      }
      text += '}\n';
    }
    return text + `@media (prefers-reduced-motion: reduce) {
  .sy-stage > .sy-part { animation:none; }
}
`;
  }

  function markup(project) {
    validate(project);
    return art.scene(project).replace('<svg ', () =>
      `<svg role="img" aria-label="${escape(project.name)}" `);
  }

  function html(project, language = 'en') {
    return `<!doctype html>
<html lang="${language === 'zh' ? 'zh-CN' : 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(project.name)}</title>
<style>
body { margin:0; min-height:100vh; display:grid; place-items:center; background:#17181b; }
.sy-stage { max-width:177.777778vh; }
${stylesheet(project)}</style>
</head>
<body>
${markup(project)}
</body>
</html>
`;
  }

  function json(project) { return JSON.stringify(validate(project), null, 2) + '\n'; }

  function filename(project) {
    const base = project.name.trim().normalize('NFC')
      .replace(/[^\p{Letter}\p{Number}_-]+/gu, '-').replace(/^-+|-+$/g, '');
    return 'springyard-' + (base || 'scene');
  }
  return { escape, keyframes, stylesheet, markup, html, json, filename };
});
