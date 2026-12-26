'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const M = require('../src/core.js');

test('every scene and portable example is a valid v1 project', () => {
  for (const id of ['orbit','meadow','workshop','paper']) {
    const scene = M.preset(id);
    assert.equal(M.validate(scene), scene);
    assert.deepEqual(M.parse('\uFEFF' + JSON.stringify(scene)),scene);
    assert.notEqual(scene.tracks[0],M.preset(id).tracks[0]);
    if (id === 'paper') continue;
    if (id === 'workshop') scene.loop = 'alternate';
    const data = fs.readFileSync(path.join(__dirname,'..','examples',id + '.json'),'utf8');
    assert.deepEqual(M.parse(data),scene);
  }
});

test('exact undamped half- and full-period solutions', () => {
  const config = {stiffness:100, damping:0, mass:1};
  assert.equal(M.response(config,0),0);
  assert.equal(M.response(config,Math.PI / 10),2);
  assert.equal(M.response(config,2 * Math.PI / 10),0);
});

test('critical solution and continuity on either side', () => {
  const c = M.springs.critical;
  const expected = 1 - 2 * Math.exp(-1);
  assert.ok(Math.abs(M.response(c,1/12)-expected) < 1e-12);
  for (const offset of [-1e-5,1e-5]) {
    const value = M.response({...c,damping:c.damping+offset},1/12);
    assert.ok(Math.abs(value-expected) < 1e-6);
  }
});

test('overdamped extremes stay finite and approach the destination without overshoot', () => {
  const c = {mass:.2, stiffness:5, damping:60};
  let previous = 0;
  for (const t of [0,.001,.1,1,5,12,300]) {
    const result = M.response(c,t);
    assert.ok(result >= previous && result <= 1);
    previous = result;
  }
  assert.ok(previous > .999);
});

test('all five channels share a clock; before and after a clip are exact holds', () => {
  const layer = M.track('t1','disc', M.pose(5,12,20,20,0), M.pose(105,112,120,120,100),150,900);
  for (const ms of [-1,0,149,150]) assert.deepEqual(M.sample(layer,ms),layer.from);
  for (const ms of [1050,1100,2500]) assert.deepEqual(M.sample(layer,ms),layer.to);
  const factor = M.response(layer,.08);
  const pose = M.sample(layer,230);
  for (const key of M.channels) assert.equal(pose[key],layer.from[key]+factor*100);
});

test('overtravel remains visible but never creates negative scale or invalid alpha', () => {
  const layer = {...M.track('t1','gear',M.pose(0,0,0,100,100),M.pose(100,100,360,5,0)),damping:0,stiffness:100};
  const p = M.sample(layer,Math.PI * 100);
  assert.deepEqual(p,{x:200,y:200,rotation:720,scale:1,opacity:0});
  assert.ok(Math.abs(M.progress(layer,layer.duration-.01)-1) < 1e-7);
  assert.deepEqual(M.sample(layer,layer.duration),layer.to);
});

test('transport handles loop seams, ping-pong turns and play-once completion', () => {
  assert.deepEqual(M.clock(2400,2400,'repeat'),{time:0,done:false});
  assert.deepEqual(M.clock(8800,2400,'alternate'),{time:800,done:false});
  assert.deepEqual(M.clock(2400,2400,'alternate'),{time:2400,done:false});
  assert.deepEqual(M.clock(9999,2400,'once'),{time:2400,done:true});
});

test('clip movement, trimming and duration edits preserve a valid interval', () => {
  assert.deepEqual(M.trim(200,900,'move',9999,1800),{delay:900,duration:900});
  assert.deepEqual(M.trim(200,900,'left',-900,1800),{delay:0,duration:1100});
  assert.deepEqual(M.trim(200,900,'right',-900,1800),{delay:200,duration:100});
  for (let length=250; length<=12000; length+=73) {
    const p = M.preset();
    M.retime(p,length);
    M.validate(p);
    for (const t of p.tracks) {
      for (const mode of ['left','right','move']) {
        for (const distance of [-20000,53.5,20000]) {
          const result = M.trim(t.delay,t.duration,mode,distance,length);
          assert.ok(result.delay >= 0 && result.duration >= 100 && result.delay + result.duration <= length);
        }
      }
    }
  }
});

test('new IDs do not collide with imported tracks and fill gaps', () => {
  assert.equal(M.nextId([{id:'t1'},{id:'t5'},{id:'t3'}]),'t2');
});

test('reject oversized, mixed-format, unknown, poisoned and malformed inputs atomically', () => {
  const cases = [
    p => {p.version = 2;}, p => {p.format='other';}, p => {p.loop='forever';},
    p => {p.background='https://example.invalid/';}, p => {p.tracks[0].asset='raw';},
    p => {p.tracks[0].id='x" style="';}, p => {p.tracks[1].id=p.tracks[0].id;},
    p => {p.tracks[0].delay=-1;}, p => {p.tracks[0].duration=p.duration;},
    p => {p.tracks[0].duration=80;}, p => {p.tracks[0].delay=.1;},
    p => {p.tracks[0].mass=0;}, p => {p.tracks[0].stiffness=Infinity;},
    p => {p.tracks[1].from.opacity=101;}, p => {p.tracks[2].to.x='11';},
    p => {p.tracks[1].visible='true';}, p => {p.tracks[1].to.scale=0;},
    p => {p.name='x\nbad';}, p => {p.name='   ';}, p => {p.name='a'.repeat(49);},
    p => {p.tracks=[];}, p => {p.tracks=Array(17).fill(p.tracks[0]);},
    p => {p.extra=1;}, p => {delete p.tracks[1].to.y;}
  ];
  for (const makeBad of cases) {
    const p = M.preset();
    makeBad(p);
    assert.throws(() => M.parse(JSON.stringify(p)), /Invalid/);
  }
  assert.throws(() => M.parse('{"__proto__":{}}'),/schema/);
  assert.throws(() => M.parse(' ' .repeat(M.MAX_BYTES) + '{}'), /file size/);
  assert.throws(() => M.parse('坏'.repeat(50000)),/file size/);
  assert.throws(() => M.parse('{'), SyntaxError);
});
