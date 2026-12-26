'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const M = require('../src/core.js');
const art = require('../src/art.js');
const E = require('../src/export.js');

test('all built-in clips approximate the solver between keyframes', () => {
  for (const bg of ['orbit','meadow','workshop','paper']) {
    const { tracks, duration } = M.preset(bg);
    for (const t of tracks) {
      const frames = E.keyframes(t,duration);
      assert.equal(frames[0].ms,0);
      assert.equal(frames.at(-1).ms,duration);
      assert.ok(frames.some(p => p.ms === t.delay));
      assert.ok(frames.some(p => p.ms === t.delay + t.duration));
      assert.ok(frames.length < 900);
      for (let i=1; i<frames.length; i++) {
        const a = frames[i-1], b = frames[i];
        assert.ok(b.ms > a.ms);
        for (const u of [.14,.37,.5,.77,.93]) {
          const expected = M.sample(t,a.ms + (b.ms-a.ms)*u);
          for (const key of M.channels) {
            const delta = Math.abs(a[key]+(b[key]-a[key])*u - expected[key]);
            assert.ok(delta < (key === 'rotation' ? .01 : .055),t.asset + ' ' + key + ' drift ' + delta);
          }
        }
      }
    }
  }
});

test('extreme undamped tracks have a bounded keyframe budget', () => {
  const t = M.track('t9','disc',M.pose(-1440,-1080,-1440,1,0),M.pose(2400,1620,1440,400,100),0,12000);
  Object.assign(t,{stiffness:500,damping:0,mass:.2});
  const frames = E.keyframes(t,12000);
  assert.ok(frames.length <= 24*12*64+2000);
  assert.equal(frames.at(-1).rotation,1440);
});

test('CSS and HTML exports carry playback mode, no script, no links or motion for hidden layers', () => {
  for (const [mode,expected] of [['alternate','infinite alternate'],['repeat','infinite normal'],['once','1 normal']]) {
    const p = M.preset();
    p.loop = mode;
    p.tracks[1].visible = false;
    const html = E.html(p,'zh');
    const css = E.stylesheet(p);
    assert.ok(css.includes('2400ms linear 0ms ' + expected + ' both'));
    assert.ok(html.includes(css));
    assert.ok(html.includes(E.markup(p)));
    assert.match(html,/lang="zh-CN"/);
    assert.match(css,/prefers-reduced-motion: reduce/);
    assert.doesNotMatch(css,/@keyframes sy-t2\b/);
    assert.match(html,/sy-t2" display="none"/);
    assert.doesNotMatch(html,/<script|<link|src=|href=|NaN|Infinity|undefined|url\((?!#)/i);
    assert.equal((css.match(/@keyframes /g)||[]).length,3);
  }
});

test('project and layer names stay text, IDs and styles come from the schema', () => {
  const p = M.preset();
  p.name = '</title><script>alert("a")</script> 雪';
  p.tracks[0].name = '"><image href="http://example.invalid">';
  assert.doesNotMatch(E.html(p), /<script|<image|onload=|http:\/\/example/);
  assert.ok(E.html(p).includes('&lt;script&gt;'));
  assert.match(E.filename(p),/^springyard-[\p{Letter}\p{Number}_-]+$/u);
  assert.deepEqual(M.parse(E.json(p)),p);
  p.tracks[0].id = 't1{';
  assert.throws(() => E.html(p), /track id/);
  assert.throws(() => E.stylesheet(p), /track id/);
});

test('each part is local vector geometry and multiple scenes use separate paint servers', () => {
  const p = M.preset();
  p.tracks = M.assets.map((asset,i) => M.track('t' + (i+1),asset));
  const svg = art.scene(p,'one') + art.scene(p,'two');
  const ids = Array.from(svg.matchAll(/\sid="([^"]+)"/g),m => m[1]);
  assert.equal(ids.length,new Set(ids).size);
  for (const [,ref] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(ref));
  assert.equal((svg.match(/data-track=/g) || []).length,32);
  assert.doesNotMatch(svg,/undefined|foreignObject|<image|script/);
  for (const asset of M.assets) assert.match(art.thumbnail(asset,'thumb'),/<(?:path|circle|rect)/);
  const markup = E.markup(p);
  assert.ok(markup.indexOf('data-track="t1"') > markup.indexOf('data-track="t16"'));
});
