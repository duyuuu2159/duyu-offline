/* Springyard | MIT | Identical solver in the file-based studio and in Node. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Springyard = factory();
})(globalThis, function () {
  'use strict';

  const MAX_TRACKS = 16;
  const MAX_BYTES = 128 * 1024;
  const MAX_MS = 12000;
  const MIN_SPAN = 100;
  const backgrounds = ['orbit', 'meadow', 'workshop', 'paper', 'transparent'];
  const assets = [
    'rocket', 'stars', 'saturn', 'moon',
    'bee', 'daisy', 'pollen', 'cloud',
    'cog', 'dial', 'bolt', 'gear',
    'disc', 'box', 'diamond', 'heart'
  ];
  const bounds = {
    x: [-1440, 2400], y: [-1080, 1620], rotation: [-1440, 1440],
    scale: [1, 400], opacity: [0, 100],
    stiffness: [5, 500], damping: [0, 60], mass: [0.2, 5]
  };
  const springs = {
    bouncy: { stiffness: 165, damping: 10, mass: 1 },
    gentle: { stiffness: 62, damping: 15, mass: 1.2 },
    snappy: { stiffness: 362, damping: 26, mass: 0.75 },
    floaty: { stiffness: 80, damping: 7, mass: 2 },
    critical: { stiffness: 144, damping: 24, mass: 1 }
  };
  const channels = ['x', 'y', 'rotation', 'scale', 'opacity'];
  const dynamics = ['stiffness', 'damping', 'mass'];
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const round = (n, digits = 2) => +n.toFixed(digits);
  const pose = (x, y, rotation = 0, scale = 100, opacity = 100) =>
    ({ x, y, rotation, scale, opacity });

  function track(id, asset, from = pose(324, 336, -36, 50, 20), to = pose(480, 270),
    delay = 0, duration = 1600, style = 'bouncy') {
    return {
      id, asset, name: '', visible: true, delay, duration,
      ...springs[style], from, to
    };
  }

  // Frontmost first. Scene geometry is in 960 x 540 design units.
  function preset(background = 'orbit') {
    const scenes = {
      orbit: ['Rocket Rally', [
        track('t1', 'rocket', pose(226, 431, 10, 53, 100), pose(516, 237, 46, 98), 100, 2000),
        track('t2', 'stars', pose(487, 230, -12, 65, 0), pose(487, 230), 390, 1520, 'snappy'),
        track('t3', 'saturn', pose(124, 58, 24, 44, 30), pose(181, 147, -17, 100), 160, 1880, 'gentle'),
        track('t4', 'moon', pose(916, 398, 66, 70), pose(820, 291, -17, 96), 260, 2070, 'bouncy')
      ]],
      meadow: ['Honey Run', [
        track('t1', 'bee', pose(148, 299, -45, 62), pose(522, 218, 9, 110), 140, 2090, 'bouncy'),
        track('t2', 'pollen', pose(300, 300, -30, 60, 0), pose(493, 248), 480, 1650, 'snappy'),
        track('t3', 'daisy', pose(814, 523, 67, 34, 15), pose(777, 351, -22, 123), 0, 1900, 'bouncy'),
        track('t4', 'cloud', pose(353, 100, 4, 80), pose(198, 117, -5, 89), 40, 2100, 'gentle')
      ]],
      workshop: ['Torque Test', [
        track('t1', 'dial', pose(480, 267, -126, 55), pose(480, 267, 42, 111), 420, 1810, 'bouncy'),
        track('t2', 'cog', pose(480, 267, -160, 50), pose(480, 267, 31, 122), 200, 2140, 'snappy'),
        track('t3', 'gear', pose(159, 107, 195, 70), pose(211, 180, -26), 60, 2220, 'gentle'),
        track('t4', 'bolt', pose(837, 483, 22, 34, 0), pose(765, 331, 13, 104), 320, 1910, 'floaty')
      ]],
      paper: ['Untitled', [track('t1', 'disc')]]
    };
    const [name, tracks] = scenes[background] || scenes.paper;
    return { format: 'springyard', version: 1, name, background: scenes[background] ? background : 'paper',
      duration: 2400, loop: 'repeat', tracks };
  }

  // Unit step, zero initial velocity: m x'' + c x' + k(x - 1) = 0.
  // Using the two real roots directly avoids an overflowing cosh for stiff systems.
  function response({ stiffness: k, damping: c, mass: m }, seconds) {
    if (seconds <= 0) return 0;
    const a = c / (2 * m);
    const delta = k / m - a * a;
    if (Math.abs(delta) < 1e-8) return 1 - (1 + a * seconds) * Math.exp(-a * seconds);
    const w = Math.sqrt(Math.abs(delta));
    if (delta > 0) {
      const phase = w * seconds;
      return 1 - Math.exp(-a * seconds) * (Math.cos(phase) + a * Math.sin(phase) / w);
    }
    const slow = -(k / m) / (a + w);
    const fast = -a - w;
    return 1 - (fast * Math.exp(slow * seconds) - slow * Math.exp(fast * seconds)) / (fast - slow);
  }

  function progress(layer, ms) {
    const t = ms - layer.delay;
    if (t <= 0) return 0;
    if (t >= layer.duration) return 1;
    const raw = response(layer, t / 1000);
    // A smooth envelope ends even an undamped wave at the requested pose.
    const u = clamp((t / layer.duration - 0.8) * 5, 0, 1);
    return raw + (1 - raw) * u * u * (3 - 2 * u);
  }

  function sample(layer, ms) {
    if (ms <= layer.delay) return { ...layer.from };
    if (ms >= layer.delay + layer.duration) return { ...layer.to };
    const u = progress(layer, ms);
    const values = {};
    for (const key of channels) {
      values[key] = layer.from[key] + (layer.to[key] - layer.from[key]) * u;
    }
    values.opacity = clamp(values.opacity, 0, 100);
    values.scale = Math.max(1, values.scale);
    return values;
  }

  function style(p) {
    return {
      transform: 'translate(' + round(p.x, 5) + 'px,' + round(p.y, 5) + 'px) rotate(' +
        round(p.rotation, 5) + 'deg) scale(' + round(p.scale / 100, 7) + ')',
      opacity: String(round(p.opacity / 100, 7))
    };
  }

  // 'phase' is elapsed time on the transport, not the sampled playhead.
  function clock(phase, duration, loop) {
    if (loop === 'once') return { time: Math.min(phase, duration), done: phase >= duration };
    const residue = phase % (loop === 'alternate' ? 2 * duration : duration);
    return { time: residue > duration ? 2 * duration - residue : residue, done: false };
  }

  function retime(scene, ms) {
    const next = clamp(Math.round(ms), 250, MAX_MS);
    const ratio = next / scene.duration;
    for (const layer of scene.tracks) {
      const start = Math.min(Math.round(layer.delay * ratio), next - MIN_SPAN);
      const end = Math.round((layer.delay + layer.duration) * ratio);
      layer.delay = start;
      layer.duration = clamp(end - start, MIN_SPAN, next - start);
    }
    scene.duration = next;
  }

  function trim(start, span, action, change, length) {
    const end = start + span;
    const delta = Math.round(change);
    if (action === 'left') {
      const next = clamp(start + delta, 0, end - MIN_SPAN);
      return { delay: next, duration: end - next };
    }
    if (action === 'right') return { delay: start, duration: clamp(span + delta, MIN_SPAN, length - start) };
    return { delay: clamp(start + delta, 0, length - span), duration: span };
  }

  function nextId(tracks) {
    let n = 1;
    while (tracks.some(t => t.id === 't' + n)) n++;
    return 't' + n;
  }

  function check(condition, label) {
    if (!condition) throw new Error('Invalid ' + label);
  }
  function record(value, keys, label) {
    check(value && typeof value === 'object' && !Array.isArray(value)
      && Object.keys(value).length === keys.length && keys.every(k => Object.hasOwn(value, k)), label);
  }
  function validName(value) {
    return typeof value === 'string' && value.length <= 48 && !/[\u0000-\u001f\u007f]/u.test(value);
  }
  function number(n, min, max, key) {
    check(Number.isFinite(n) && n >= min && n <= max, key);
  }

  function validate(project) {
    record(project, ['format', 'version', 'name', 'background', 'duration', 'loop', 'tracks'], 'schema');
    check(project.format === 'springyard' && project.version === 1, 'version');
    check(validName(project.name) && project.name.trim().length > 0, 'name');
    check(backgrounds.includes(project.background), 'background');
    check(['repeat', 'once', 'alternate'].includes(project.loop), 'loop');
    check(Number.isInteger(project.duration), 'duration');
    number(project.duration, 250, MAX_MS, 'duration');
    check(Array.isArray(project.tracks) && project.tracks.length > 0 &&
      project.tracks.length <= MAX_TRACKS, 'tracks');
    const ids = new Set();
    for (const layer of project.tracks) {
      record(layer, ['id', 'asset', 'name', 'visible', 'delay', 'duration', 'from', 'to', ...dynamics], 'track');
      check(typeof layer.id === 'string' && /^t[1-9][0-9]{0,4}$/.test(layer.id)
        && !ids.has(layer.id), 'track id');
      ids.add(layer.id);
      check(assets.includes(layer.asset), 'asset');
      check(validName(layer.name) && typeof layer.visible === 'boolean', 'label');
      check(Number.isInteger(layer.delay) && Number.isInteger(layer.duration)
        && layer.delay >= 0 && layer.duration >= MIN_SPAN
        && layer.delay + layer.duration <= project.duration, 'timing');
      for (const key of dynamics) number(layer[key], ...bounds[key], key);
      for (const side of ['from', 'to']) {
        record(layer[side], channels, side);
        for (const key of channels) number(layer[side][key], ...bounds[key], key);
      }
    }
    return project;
  }

  function parse(json) {
    if (typeof json !== 'string' || new TextEncoder().encode(json).byteLength > MAX_BYTES)
      throw new Error('Invalid file size');
    return validate(JSON.parse(json.replace(/^\uFEFF/, '')));
  }

  return { MAX_TRACKS, MAX_BYTES, MAX_MS, MIN_SPAN, backgrounds, assets, springs, bounds, channels,
    dynamics, clamp, round, pose, track, preset, response, progress, sample, style, clock, retime,
    trim, nextId, validate, parse };
});
