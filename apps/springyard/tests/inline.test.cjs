'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { bundle, inline } = require('../tools/inline.cjs');

test('one HTML contains the MIT license, stylesheet and all executable sources exactly once', () => {
  const html = bundle();
  assert.match(html,/MIT License[\s\S]+THE SOFTWARE IS PROVIDED/);
  assert.doesNotMatch(html,/<script src=|<link rel="stylesheet"/);
  assert.equal((html.match(/<script>/g)||[]).length,5);
  assert.equal((html.match(/<\/script>/g)||[]).length,5);
  for (const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))
    assert.doesNotThrow(() => new Function(script));
});

test('bundle output is reproducible, supports Unicode and refuses relative paths or replacement', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'springyard-test-'));
  const target = path.join(dir,'离线 editor.html');
  try {
    assert.throws(() => inline('studio.html'), /absolute/);
    assert.throws(() => inline(path.join(dir,'app.js')),/absolute/);
    const size = inline(target);
    const result = fs.readFileSync(target,'utf8');
    assert.equal(size,Buffer.byteLength(result));
    assert.equal(result,bundle());
    assert.throws(() => inline(target), { code:'EEXIST' });
    assert.equal(fs.readFileSync(target,'utf8'),result);
  } finally {
    fs.rmSync(target,{force:true});
    fs.rmdirSync(dir);
  }
});
