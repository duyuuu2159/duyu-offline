/* The rules, the chart generator and replay are independent of the renderer. */
(function(root,make){
  const api=make();
  if(typeof module==="object" && module.exports) module.exports=api;
  else root.Sea=api;
})(globalThis,function(){
  "use strict";
  const N=7;
  const dir=[[0,-1],[1,0],[0,1],[-1,0]];
  const names=[
    ["First light","初照"],["The spit","沙嘴"],["Tangerine","橘子湾"],
    ["Two bells","双钟"],["Low water","退潮"],["Twin capes","双岬"],
    ["Cloudbreak","云隙"],["The crossing","交会"],["Sea glass","海玻璃"],
    ["Night watch","夜航"],["Parcel post","海邮"],["Wind farm","风塔"],
    ["Reef runners","穿礁"],["Third sail","三帆"],["Paper chase","纸鸢"],
    ["Blue hour","蓝调时刻"],["Signal hill","信号山"],["Grand regatta","大帆赛"]
  ].map(row=>Object.freeze(row));
  Object.freeze(names);
  function rng(seed) {
    let x=seed>>>0;
    return function(max) {
      x=(Math.imul(x,1664525)+1013904223)>>>0;
      return Math.floor((x/4294967296)*max);
    };
  }
  function shuffle(list,r) {
    for(let k=list.length-1;k>0;k--) {
      const n=r(k+1);
      [list[n],list[k]]=[list[k],list[n]];
    }
    return list;
  }
  const cell=(x,y)=>x+y*N;
  const xy=i=>[i%N,Math.floor(i/N)];
  function next(i,heading) {
    const [x,y]=xy(i),[dx,dy]=dir[heading];
    if(x+dx<0||x+dx>=N||y+dy<0||y+dy>=N)return -1;
    return cell(x+dx,y+dy);
  }
  function bearing(a,b) {
    const heading=dir.findIndex((_,i)=>next(a,i)===b);
    if(heading<0)throw new Error("Path contains a jump");
    return heading;
  }
  // A corner is a wind vane, whereas straight segments carry momentum.
  // Boats at their own dock leave the water before the next tick.
  function validate(chart,headings) {
    if(!Array.isArray(headings)||headings.length!==chart.vanes.length ||
        Array.from(headings).some(v=>!Number.isInteger(v)||v<0||v>3))
      throw new RangeError("Invalid vane headings");
  }
  function simulate(chart,headings=chart.initial) {
    validate(chart,headings);
    const winds=new Map(chart.vanes.map((v,i)=>[v,headings[i]]));
    const rocks=new Set(chart.rocks);
    let boats=chart.boats.map(({start,facing})=>({at:start,facing,home:false}));
    const frames=[boats],flashes=[];
    const collected=new Set();
    const result=(reason,place=null)=>({
      won:reason==="home",reason,frames,flashes,place,stars:collected.size,
      perfect:reason==="home" && collected.size===chart.stars.length
    });
    // At most 4*N*N unique cell+heading pairs for any moving boat. No
    // vane changes during a voyage, so a repeated state cannot reach a port.
    const seen=boats.map(()=>new Set());
    for(let tick=1;tick<=4*N*N+1;tick++) {
      const target=[];
      for(const [i,b] of boats.entries()){
        if(b.home){target.push(b);continue;}
        const facing=winds.get(b.at)??b.facing;
        const key=b.at*4+facing;
        if(seen[i].has(key)) return result("loop",b.at);
        seen[i].add(key);
        const at=next(b.at,facing);
        if(at<0) return result("edge",b.at);
        target.push({at,facing,home:chart.boats[i].dock===at});
      }
      let failure=null;
      for(const [i,b] of target.entries()){
        if(boats[i].home) continue;
        if(rocks.has(b.at)) failure??=["reef",b.at];
        if(chart.boats.some((other,j)=>j!==i&&other.dock===b.at)) failure??=["port",b.at];
        for(let j=0;j<i;j++){
          if(boats[j].home)continue;
          if(target[j].at===b.at || (target[j].at===boats[i].at && b.at===boats[j].at))
            failure=["crash",b.at];
        }
      }
      frames.push(target);
      if(failure)return result(...failure);
      for(const b of target){
        if(chart.stars.includes(b.at)&&!collected.has(b.at)){
          collected.add(b.at);flashes.push({at:b.at,tick});
        }
      }
      boats=target;
      if(boats.every(b=>b.home))return result("home");
    }
    return result("loop");
  }
  // A replay is read-only. Report only events earned on this beat, not
  // stars passed earlier or turns the boat has not taken yet.
  function review(run,tick) {
    if(!Number.isInteger(tick)||tick<0||tick>=run.frames.length)throw new RangeError("Invalid beat");
    const previous=run.frames[tick-1];
    return run.frames[tick].map(({at,facing,home},i)=>({
      at,facing,home,
      turned:!!previous&&previous[i].facing!==facing,
      star:run.flashes.some(f=>f.tick===tick&&f.at===at)
    }));
  }
  function pathFrom(points) {
    const result=[cell(...points[0])];
    for(let i=1;i<points.length;i++) {
      const [x,y]=points[i], [a,b]=points[i-1];
      if(x!==a&&y!==b)throw new Error("Only right angles are allowed");
      const count=Math.abs(x-a)+Math.abs(y-b);
      for(let k=1;k<=count;k++) result.push(cell(a+Math.sign(x-a)*k,b+Math.sign(y-b)*k));
    }
    return result;
  }
  const scripts=[
    [[[0,4],[4,4],[4,1]]],
    [[[0,5],[2,5],[2,1],[6,1]]],
    [[[1,0],[1,4],[5,4],[5,2],[3,2]]],
    [[[0,1],[4,1],[4,3]],[[6,5],[2,5],[2,3]]],
    [[[0,5],[3,5],[3,2],[5,2]],[[1,0],[1,3],[2,3]]],
    [[[0,0],[5,0],[5,4],[3,4]],[[6,6],[1,6],[1,2],[3,2]]],
    [[[0,4],[2,4],[2,1],[6,1]],[[5,6],[5,3],[0,3]]],
    [[[0,1],[4,1],[4,5],[6,5]],[[2,6],[2,3],[6,3]]],
    [[[0,5],[5,5],[5,2],[2,2],[2,0]],[[0,0],[0,3],[4,3],[4,6]]],
    [[[0,0],[4,0],[4,2],[1,2],[1,5]],[[6,6],[3,6],[3,3],[6,3]]],
    [[[1,6],[1,1],[5,1],[5,5],[3,5]],[[6,3],[0,3],[0,0]]],
    [[[0,6],[2,6],[2,2],[0,2],[0,0]],[[6,0],[4,0],[4,4],[6,4],[6,6]]],
    [[[0,0],[3,0],[3,4],[1,4],[1,6]],[[6,6],[5,6],[5,1],[0,1]]],
    [[[0,0],[2,0],[2,3],[0,3]],[[6,6],[4,6],[4,3],[6,3]],[[0,5],[3,5],[3,1],[6,1]]],
    [[[0,3],[3,3],[3,0],[0,0]],[[6,6],[2,6],[2,4],[0,4]],[[6,0],[5,0],[5,5],[4,5]]],
    [[[6,0],[1,0],[1,2],[3,2]],[[0,5],[4,5],[4,1],[6,1]],[[6,6],[5,6],[5,3],[2,3]]],
    [[[0,6],[0,2],[2,2],[2,0],[4,0]],[[6,0],[6,3],[3,3],[3,6]],[[6,5],[1,5],[1,4],[5,4]]],
    [[[0,0],[3,0],[3,1],[1,1],[1,5],[0,5]],[[6,6],[4,6],[4,2],[6,2],[6,0]],[[0,3],[2,3],[2,4],[5,4],[5,5]]]
  ];
  function compile(paths,index,rand) {
    const occupied=new Set(paths.flat()), vanes=[],solution=[];
    const boats=paths.map(path=>{
      for(let i=1;i<path.length-1;i++){
        const d=bearing(path[i],path[i+1]);
        if(bearing(path[i-1],path[i])!==d){vanes.push(path[i]);solution.push(d);}
      }
      return {start:path[0],facing:bearing(path[0],path[1]),dock:path.at(-1)};
    });
    const open=shuffle(Array.from({length:N*N},(_,i)=>i).filter(i=>!occupied.has(i)),rand);
    const rocks=open.splice(0,Math.min(open.length,3+Math.floor(index/3)));
    const starOptions=shuffle([...occupied].filter(id=>!vanes.includes(id)&&
      !boats.some(b=>b.dock===id||b.start===id)),rand);
    const stars=starOptions.slice(0,Math.min(3,1+Math.floor(index/5)));
    for (let k=0;k<Math.floor(index/4)&&open.length;k++) {
      vanes.push(open.shift());solution.push(rand(4));
    }
    const initial=solution.map((d,i)=>(d+1+rand(3))%4);
    // A single tap solves the tutorial; new charts must start unsolved.
    if(index===0)initial[0]=(solution[0]+3)%4;
    const chart={boats,rocks,vanes,stars,initial,solution,index};
    if(!simulate(chart,solution).perfect) throw new Error("Unreachable route "+(index+1));
    if(simulate(chart).won) {
      const at=vanes.indexOf(paths[0].find(id=>vanes.includes(id)));
      initial[at]=(boats[0].facing+2)%4;
    }
    return chart;
  }
  function transform(id,mode) {
    let [x,y]=xy(id);
    if(mode&4) x=N-1-x;
    for(let k=0;k<(mode&3);k++) [x,y]=[N-1-y,x];
    return cell(x,y);
  }
  function level(index,seed=0) {
    if(!Number.isInteger(index)||index<0||index>=scripts.length)throw new RangeError("Unknown chart");
    if(!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw new RangeError("Invalid seed");
    const random=rng(seed+index*8191+173);
    const mode=seed?random(8):0;
    const paths=scripts[index].map(points=>pathFrom(points).map(id=>transform(id,mode)));
    return {...compile(paths,index,random),seed};
  }
  function daily(day) {
    if(!/^\d{4}-\d\d-\d\d$/.test(day)) throw Error("Use YYYY-MM-DD");
    const date=new Date(day+"T00:00:00Z");
    if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==day)throw Error("Invalid calendar day");
    const seed=Number(day.replaceAll("-",""));
    const chart=level(3+rng(seed*99991)(scripts.length-3),seed);
    return {...chart,day};
  }
  function turn(chart,headings,index,clockwise=true) {
    if(typeof clockwise!=="boolean")throw new TypeError("Invalid direction");
    if(!Number.isInteger(index)||index<0||index>=chart.vanes.length)throw Error("Unknown vane");
    validate(chart,headings);
    const fresh=headings.slice();
    fresh[index]=(fresh[index]+(clockwise?1:3))%4;
    return fresh;
  }
  // Reveal the first incorrect wind that the known safe routes actually use.
  // Distractors are irrelevant to the canonical fleet.
  function hint(chart,headings) {
    if(simulate(chart,headings).perfect)return -1;
    const needed=new Set(simulate(chart,chart.solution).frames.flatMap(row=>row.map(b=>b.at)));
    return chart.vanes.findIndex((v,i)=>needed.has(v)&&headings[i]!==chart.solution[i]);
  }
  function stamp(chart,headings) {
    validate(chart,headings);
    const key=chart.day?"D"+chart.day.replaceAll("-",""):"L"+String(chart.index+1).padStart(2,"0")+(chart.seed?"-"+chart.seed:"");
    return key+":"+headings.join("");
  }
  function readStamp(text) {
    const match=/^(L\d{2}(?:-\d{1,10})?|D\d{8}):([0-3]{1,49})$/.exec(String(text).trim().toUpperCase());
    if(!match) throw Error("Invalid route code");
    const [,key,digits]=match;
    const chart=key[0]==="D"
      ?daily(key.slice(1,5)+"-"+key.slice(5,7)+"-"+key.slice(7))
      :level(Number(key.slice(1,3))-1,Number(key.slice(4)));
    const headings=Array.from(digits,Number);
    validate(chart,headings);
    return {chart,headings};
  }
  return Object.freeze({N,names,xy,cell,next,turn,hint,level,daily,simulate,review,stamp,readStamp});
});
