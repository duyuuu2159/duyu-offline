"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const {N,cell,xy,next,level,names,daily,turn,hint,simulate,review,stamp,readStamp}=require("../src/sea.js");
function example(overrides={}) {
  return {boats:[{start:0,facing:1,dock:5}],rocks:[],vanes:[],stars:[],initial:[],...overrides};
}
test("index and inverse agree on all cells",()=>{
  for(let i=0;i<N*N;i++)assert.equal(cell(...xy(i)),i);
});
test("no horizontal wrapping across the seam",()=>{
  for(let row=0;row<N;row++){
    assert.equal(next(cell(0,row),3),-1);
    assert.equal(next(cell(6,row),1),-1);
    assert.equal(next(cell(row,0),0),-1);
    assert.equal(next(cell(row,6),2),-1);
  }
});
test("neighbors round-trip in all directions",()=>{
  for(let id=0;id<N*N;id++) for(let d=0;d<4;d++){
    const j=next(id,d);
    if(j>=0)assert.equal(next(j,(d+2)%4),id);
  }
});
test("a single clockwise tap solves the opening puzzle",()=>{
  const c=level(0);
  assert.equal(c.vanes.length,1);
  const original=JSON.stringify(c), result=simulate(c,turn(c,c.initial,0));
  assert.equal(result.perfect,true);
  assert.equal(result.frames.length,8);
  assert.equal(JSON.stringify(c),original);
  assert.deepEqual(result.flashes,[{at:31,tick:3}]);
});
test("replay reports star, turn and docking only when they happen",()=>{
  const c=level(0),run=simulate(c,c.solution),before=JSON.stringify(run);
  assert.equal(review(run,0)[0].turned,false);
  assert.equal(review(run,3)[0].star,true);
  assert.equal(review(run,4)[0].star,false);
  assert.equal(review(run,4)[0].turned,false);
  assert.equal(review(run,5)[0].turned,true);
  assert.equal(review(run,7)[0].home,true);
  assert.equal(JSON.stringify(run),before);
});
test("a collision awards no star and each boat is separately described",()=>{
  const run=simulate(example({boats:[{start:0,facing:1,dock:5},{start:2,facing:3,dock:7}],stars:[1]}));
  assert.deepEqual(review(run,1).map(b=>[b.at,b.facing,b.star]),[[1,1,false],[1,3,false]]);
});
test("replay rejects nonexistent frames and never mutates boat data",()=>{
  const run=simulate(level(0));
  for(const n of [-1,0.5,"1",NaN,run.frames.length])assert.throws(()=>review(run,n),RangeError);
  review(run,0)[0].at=99;
  assert.notEqual(run.frames[0][0].at,99);
});
test("undo turns and a full rotation restore input",()=>{
  const c=level(6), a=turn(c,c.initial,1);
  assert.deepEqual(turn(c,a,1,false),c.initial);
  assert.deepEqual([1,2,3].reduce(h=>turn(c,h,1),a),c.initial);
  assert.notEqual(a,c.initial);
});
test("invalid chart, index and angle inputs are rejected",()=>{
  for(const i of [-1,18,1.2,"0",null])assert.throws(()=>level(i),RangeError);
  const c=level(0);
  for(const j of [-2,0.5,1])assert.throws(()=>turn(c,c.initial,j));
  for(const bad of [null,[],[1,2],[4],[-1],[NaN],[0.5],["2"],Array(1)]){
    assert.throws(()=>simulate(c,bad),RangeError);
    assert.throws(()=>turn(c,bad,0),RangeError);
  }
});
test("arriving home and collecting all stars are distinct goals",()=>{
  const r=simulate(example({stars:[3,20]}));
  assert.equal(r.won,true);
  assert.equal(r.perfect,false);
  assert.equal(r.stars,1);
});
test("reefs end a run at the offending cell",()=>{
  const r=simulate(example({rocks:[2],stars:[1,3]}));
  assert.equal(r.reason,"reef");
  assert.equal(r.place,2);
  assert.equal(r.frames.length,3);
  assert.equal(r.stars,1);
});
test("off-chart movement has no invalid frame",()=>{
  const r=simulate(example({boats:[{start:6,facing:1,dock:7}]}));
  assert.equal(r.reason,"edge");assert.equal(r.place,6);
  assert.equal(r.frames.length,1);
});
test("a reflection loop is bounded and only credits the star once",()=>{
  const r=simulate(example({vanes:[0,3],initial:[1,3],stars:[2]}));
  assert.equal(r.reason,"loop");assert.equal(r.place,0);
  assert.equal(r.frames.length,7);assert.equal(r.stars,1);
});
test("a different slip is not a safe harbor",()=>{
  const r=simulate(example({boats:[{start:0,facing:1,dock:5},{start:16,facing:0,dock:1}]}));
  assert.equal(r.reason,"port");assert.equal(r.place,1);
});
test("a collision on a star does not award it",()=>{
  const r=simulate(example({boats:[{start:0,facing:1,dock:5},{start:2,facing:3,dock:7}],stars:[1]}));
  assert.equal(r.reason,"crash");assert.equal(r.place,1);assert.equal(r.stars,0);
});
test("head-on swaps also count as collisions",()=>{
  const r=simulate(example({boats:[{start:0,facing:1,dock:5},{start:1,facing:3,dock:8}]}));
  assert.equal(r.reason,"crash");
});
test("crossing a wake on the next beat is safe",()=>{
  const r=simulate(example({boats:[{start:7,facing:1,dock:12},{start:22,facing:0,dock:1}]}));
  assert.equal(r.reason,"home");assert.equal(r.frames.length,6);
  assert.equal(r.frames[4][1].home,true);
});
test("an empty dock still belongs to its own boat",()=>{
  const r=simulate(example({boats:[{start:7,facing:1,dock:8},{start:22,facing:0,dock:1}]}));
  assert.equal(r.reason,"port");assert.equal(r.place,8);
});
test("same cell with a different heading does not terminate the run",()=>{
  const r=simulate(example({boats:[{start:7,facing:1,dock:16}],vanes:[10,3,2],initial:[0,3,2]}));
  assert.equal(r.reason,"home");
  assert.deepEqual(r.frames.map(row=>row[0].at),[7,8,9,10,3,2,9,16]);
});
function certify(c){
  const ids=[...c.rocks,...c.stars,...c.vanes,...c.boats.flatMap(b=>[b.start,b.dock])];
  assert.equal(ids.length,new Set(ids).size);
  assert.ok(ids.every(i=>i>=0&&i<N*N));
  assert.equal(simulate(c).won,false);
  const result=simulate(c,c.solution);
  assert.equal(result.perfect,true);
  assert.ok(result.frames.at(-1).every((x,i)=>x.home&&x.at===c.boats[i].dock));
  assert.equal(result.stars,c.stars.length);
}
for(const [index,[name]] of names.entries()){
  test("course "+(index+1)+": "+name+" • disjoint markers, reachable stars, convergent hints",()=>{
    const c=level(index);certify(c);
    const a=c.initial.slice(),seen=new Set();
    for(;;){
      const n=hint(c,a);
      if(n===-1)break;
      assert.ok(!seen.has(n));seen.add(n);
      a[n]=c.solution[n];
    }
    assert.ok(simulate(c,a).perfect);
    assert.deepEqual(level(index),c);
  });
}
test("each transformed route remains safe across 1,800 seeded layouts",()=>{
  for(let i=0;i<18;i++)for(let k=1;k<=100;k++)certify(level(i,123456*k));
});
test("the same calendar day produces the same chart, including leap day",()=>{
  const a=daily("2028-02-29");
  assert.deepEqual(a,daily("2028-02-29"));
  assert.notDeepEqual(a.vanes,daily("2028-03-01").vanes);
  certify(a);
});
test("invalid calendar dates and loose formats fail closed",()=>{
  for(const day of [null,"2026-02-29","2026-12-32","2026-2-1","yesterday","2026-00-00"]){
    assert.throws(()=>daily(day));
  }
});
test("a whole year of daily charts compiles, including December 31",()=>{
  const patterns=new Set();
  for(let i=0;i<365;i++){
    const c=daily(new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10));
    certify(c);patterns.add(JSON.stringify([c.rocks,c.stars,c.vanes]));
  }
  assert.ok(patterns.size>340);
});
test("invalid or out-of-range seeds cannot silently wrap",()=>{
  for(const n of [-1,0.1,"0",NaN,Infinity,4294967296])assert.throws(()=>level(1,n),RangeError);
  assert.throws(()=>readStamp("L01-4294967296:1"));
});
test("a short route code restores the precise heading sequence offline",()=>{
  for(const c of [level(0),level(8),level(17),level(13,42),level(3,4294967295),daily("2026-12-19")]){
    for(const a of [c.initial,c.solution]){
      const text=stamp(c,a);
      assert.deepEqual(readStamp(text),{chart:c,headings:a});
      assert.deepEqual(readStamp("  "+text.toLowerCase()+" "),{chart:c,headings:a});
    }
  }
});
test("malformed or wrong-length route codes never silently open a different voyage",()=>{
  for(const text of ["","L99:1","L00:0","L01:44","L18:000","D20260431:002","L01:3+","L01:0<script>",null])assert.throws(()=>readStamp(text));
});
test("vane turns require an explicit boolean direction",()=>{
  const chart=level(0),forward=turn(chart,chart.initial,0,true);
  assert.deepEqual(turn(chart,chart.initial,0),forward);
  assert.notDeepEqual(turn(chart,chart.initial,0,false),forward);
  for(const direction of ["false",0,1,null])
    assert.throws(()=>turn(chart,chart.initial,0,direction),TypeError);
});
