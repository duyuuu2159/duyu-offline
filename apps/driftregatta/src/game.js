(function() {
  "use strict";
  const S=globalThis.Sea, A=globalThis.Art;
  const $=id=>document.getElementById(id);
  const zh={
    atlas:"海图册",daily:"每日航线",help:"玩法",sound:"音效",close:"关闭",lang:"English",
    prev:"上一张海图",next:"下一张海图",sail:"扬帆出发",boats:"靠岸",turns:"调整",
    stars:"海星",undo:"撤销",reset:"重置",hint:"提示",code:"航线码",replay:"回放",
    stop:"停止航行",again:"再试一次",forward:"下一张海图",open:"打开航线",copy:"复制",
    copied:"已复制",bad:"航线码无效，请检查编号和方向。",manual:"请选中并手动复制航线码。",
    tip0:"点一下金色风标，让箭头朝上。扬帆后，小船会在风标处转弯，驶向红色灯塔。",
    ready:"风标已调整。扬帆后，小船会沿箭头方向转弯。",
    tip1:"每次点按让风标顺时针转 90°。经过海星，再把帆船送到同色的灯塔。",
    tip2:"所有帆船同时出发。驶向对应的灯塔，可以错时交叉，但要避免相撞。",
    loop:"小船绕圈了。改变重复经过的风标，让它驶出回路。",
    edge:"驶出海图。试着在靠近边缘前转弯。",reef:"触礁了！请绕过岛屿和岩石。",
    port:"走错了港口。船帆和灯塔的颜色、标记应该一致。",
    crash:"船只相撞！避开同时交会或迎面交换位置。",
    perfect:"满星归港！所有船只安全靠岸。",won:"全员归港。还可以调整航线，沿途收集全部海星。",
    sailing:"船队正在航行……",set:"航向已就绪，试着扬帆吧。",
    setup:"同一航线码在另一台设备上也能恢复海图与风标。粘贴收到的航线码，或复制当前这一组。",
    legend1:"小船按白色三角指向出发，每拍前进一格，遇到风标就按箭头转向。",
    legend2:"点击风标顺时针旋转，右击或 Shift + 点击逆转。调整好后，选择「扬帆出发」。",
    legend3:"把船送到同色、同符号的灯塔。船只不能相撞，也不能在同一拍互换位置。",
    legend4:"绕开岛礁，不要驶出海图。航行结束后拖动回放条，或用两侧箭头逐拍查看船位和转向。",
    menu:"游戏菜单",stepBack:"上一拍",stepNext:"下一拍",atBeat:(i,n)=>"第 "+i+" 拍，共 "+n+" 拍",
    review:(where,d,home,turned,star)=>where+" "+(home?"已靠岸":(turned?"转向":"向")+d)+(star?" · 拾到海星":""),
    legend5:"所有船只靠岸即可过关。途中收集全部海星，可获得满星记录。",
    keys:"快捷键：空格扬帆 / 停止，Z 撤销，H 提示，R 重置。可切换为快速或即时回放。",
    saved:"进度保存在本机浏览器。",unsaved:"存储不可用，本次记录仅保留至页面关闭。",
    speed:"航行速度",instant:"即时",times:" 倍速",boat:"帆船",dock:"灯塔",vane:"风标",rocks:"礁石",
    direction:["上","右","下","左"],marks:["红圆","紫菱","黄三角"],
    route:"海图",day:"每日",done:"已过关",fine:"满星",waiting:"未过关",selected:"当前",
    succeed:"全航线完成！",check:"查看海图册",today:"本地日期",access:"七乘七海图",
    correct:(where,to)=>"已将 "+where+" 的风标转向"+to+"。可以撤销，也可以继续获取提示。",
    count:(n,k)=>"已完成 "+n+" / "+S.names.length+"，其中 "+k+" 张满星。"
  };
  const en={
    atlas:"Charts",daily:"Daily",help:"How to play",sound:"Sound",close:"Close",lang:"中文",
    prev:"Previous chart",next:"Next chart",sail:"Set sail",boats:"Home",turns:"Edits",
    stars:"Stars",undo:"Undo",reset:"Reset",hint:"Hint",code:"Route code",replay:"Replay",
    stop:"Stop voyage",again:"Try again",forward:"Next chart",open:"Load route",copy:"Copy",
    copied:"Copied",bad:"Invalid route. Check the number and directions.",manual:"Select the route code and copy it manually.",
    tip0:"Tap the gold vane once so it points up. Set sail to turn at the vane and reach the red lighthouse.",
    ready:"Vane adjusted. Set sail to follow the arrow at the turn.",
    tip1:"Tap to rotate each vane clockwise. Sail over the stars and reach the matching lighthouse.",
    tip2:"All boats set off together. Match each sail to its lighthouse. Cross paths at different times.",
    loop:"Caught in a loop. Change a vane along the repeated route.",
    edge:"Off the chart. Turn before you reach the edge.",reef:"Aground! Sail around the islands and reefs.",
    port:"Wrong port. Match each sail to its light by color and symbol.",
    crash:"Collision! Avoid simultaneous arrivals and head-on swaps.",
    perfect:"All stars collected. The fleet is safely home!",won:"Fleet home! You can still adjust the route to collect every star.",
    sailing:"The fleet is under way…",set:"The route is ready. Set sail!",
    setup:"This code recreates the chart and winds on another device. Copy yours, or paste one you received.",
    legend1:"The white triangle shows the initial direction. Each boat moves one square per beat, turning at vanes.",
    legend2:"Tap a vane to rotate clockwise. Right-click or Shift + click to reverse it. Then set sail.",
    legend3:"Match each boat to its own lighthouse. Boats may not meet or swap places on the same beat.",
    legend4:"Stay clear of land and the edges. After sailing, drag the slider or use its arrows to review positions and turns beat by beat.",
    menu:"Game menu",stepBack:"Previous beat",stepNext:"Next beat",atBeat:(i,n)=>"Beat "+i+" of "+n,
    review:(where,d,home,turned,star)=>where+" "+(home?"docked":(turned?"turned ":"heading ")+d)+(star?" · star collected":""),
    legend5:"Bring the fleet home to win. Visit every star along the way for a perfect voyage.",
    keys:"Keys: Space sails or stops. Z undoes, H hints, R resets. Speed can be set to fast or instant.",
    saved:"Progress is saved in this browser.",unsaved:"Storage unavailable. Progress lasts until you close this page.",
    speed:"Speed",instant:"Instant",times:"× speed",boat:"boat",dock:"light",vane:"vane",rocks:"land",
    direction:["north","east","south","west"],marks:["red circle","purple diamond","gold triangle"],
    route:"CHART",day:"DAILY",done:"Cleared",fine:"All stars",waiting:"Unsolved",selected:"Current",
    succeed:"All charts cleared!",check:"Open charts",today:"Local date",access:"Seven by seven chart",
    correct:(where,to)=>"Set "+where+" to face "+to+". Undo it or ask for another hint.",
    count:(n,k)=>n+" / "+S.names.length+" charts cleared, "+k+" with every star."
  };
  const pref=matchMedia("(prefers-reduced-motion: reduce)");
  const pad=n=>String(n).padStart(2,"0");
  const point=i=>S.xy(i).map(n=>n*100+50);
  const coord=i=>String.fromCharCode(65+i%7)+(Math.floor(i/7)+1);
  const day=()=>{
    const d=new Date();
    return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
  };
  const key="drift-regatta:v1";
  let storage=true,book={};
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(saved&&typeof saved==="object"&&!Array.isArray(saved))book=saved;
    localStorage.setItem(key,JSON.stringify(book));
  }catch{storage=false}
  const save=()=>{
    try{localStorage.setItem(key,JSON.stringify(book))}catch{storage=false}
  };
  const linkedLocale = new URLSearchParams(location.search).get('lang')?.toLowerCase();
  let t=linkedLocale === 'zh' || linkedLocale === 'zh-cn' ? zh : linkedLocale === 'en' ? en : (book.lang==="en"?en:zh), sound=book.sound===true, audio;
  let speed=pref.matches?2:([0,1,2].includes(book.speed)?book.speed:0);
  let chart,headings,history,angles,run=null,beat=0,playing=false,timer,notice="",advised=-1;
  let voyageId=0;
  function note(hz,duration=.12,delay=0){
    if(!sound)return;
    try{
      audio??=new AudioContext();
      if(audio.state==="suspended")audio.resume().catch(()=>{});
      const oscillator=audio.createOscillator(),amp=audio.createGain(),time=audio.currentTime+delay;
      oscillator.type="sine";oscillator.frequency.value=hz;
      amp.gain.setValueAtTime(.001,time);
      amp.gain.exponentialRampToValueAtTime(.09,time+.01);
      amp.gain.exponentialRampToValueAtTime(.001,time+duration);
      oscillator.connect(amp);amp.connect(audio.destination);oscillator.start(time);
      oscillator.stop(time+duration+.01);
    }catch{sound=false}
  }
  function label(id,text){
    $(id).setAttribute("aria-label",text);
    $(id).title=text;
  }
  function showSettings(){
    $("sound").innerHTML=A.icon(sound?"on":"off");
    $("sound").setAttribute("aria-pressed",String(sound));
    label("sound",t.sound);
    $("speed").textContent=t.speed+" · "+["1×","2×",t.instant][speed];
  }
  function localize(){
    document.documentElement.lang=t===zh?"zh-CN":"en";
    document.title=t===zh?"风帆小径 · Drift Regatta":"Drift Regatta";
    document.querySelectorAll("[data-t]").forEach(el=>{
      if(el.tagName==="SPAN"&&el.dataset.icon)el.innerHTML=A.icon(el.dataset.icon)+t[el.dataset.t];
      else el.textContent=t[el.dataset.t];
    });
    document.querySelector("nav").setAttribute("aria-label",t.menu);
    for(const id of ["atlas","daily","help","prev","next","close","frame","lang","stepBack","stepNext"])label(id,id==="frame"?t.replay:t[id]);
    $("lang").textContent=t===zh?"EN":"中文";
    showSettings();
  }
  function describe(){
    const parts=[];
    chart.boats.forEach((b,i)=>parts.push(t.marks[i]+" "+t.boat+" "+coord(b.start)+" "+t.direction[b.facing]+" → "+t.dock+" "+coord(b.dock)));
    parts.push(t.rocks+" "+chart.rocks.map(coord).join(", "),t.stars+" "+chart.stars.map(coord).join(", "));
    return parts.join(". ");
  }
  function draw(){
    const c=chart;
    $("number").textContent=c.day?c.day:t.route+" "+pad(c.index+1)+" / "+S.names.length;
    $("heading").textContent=c.day?t.daily:S.names[c.index][t===zh?1:0];
    $("prev").disabled=!c.day&&c.index===0;
    $("next").disabled=!c.day&&c.index===S.names.length-1;
    $("sea").innerHTML=`<title id="mapTitle">${t.access}</title><desc id="mapDesc">${describe()}</desc>`+
      A.water+c.rocks.map(at=>A.placed(at,A.rock(at))).join("")+
      c.stars.map(at=>A.placed(at,A.star,'id="s'+at+'"')).join("")+
      c.boats.map((b,i)=>A.placed(b.dock,A.dock(i))).join("")+'<g id="wakes"></g>';
    const fragment=document.createDocumentFragment();
    [...c.vanes.keys()].sort((a,b)=>c.vanes[a]-c.vanes[b]).forEach(i=>{
      const [x,y]=S.xy(c.vanes[i]),button=document.createElement("button");
      button.id="wind"+i;
      button.dataset.vane=i;
      button.style.left=x*(100/7)+"%";
      button.style.top=y*(100/7)+"%";
      button.innerHTML=A.vane;
      button.addEventListener("click",e=>adjust(i,!e.shiftKey));
      button.addEventListener("contextmenu",e=>{e.preventDefault();adjust(i,false)});
      fragment.append(button);
    });
    $("arrows").replaceChildren(fragment);
    $("fleet").innerHTML=c.boats.map((b,i)=>'<g id="boat'+i+'"></g>').join("")+'<g id="alert"></g>';
    syncWinds();update();
  }
  function syncWinds(){
    chart.vanes.forEach((pos,i)=>{
      const btn=$("wind"+i);
      btn.disabled=playing;
      label(btn.id,t.vane+" "+coord(pos)+" · "+t.direction[headings[i]]);
      btn.querySelector(".needle").style.transform="rotate("+angles[i]*90+"deg)";
      btn.classList.toggle("advised",i===advised);
    });
  }
  function start(c,a=c.initial){
    clearTimeout(timer);voyageId++;
    chart=c;headings=a.slice();angles=a.slice();history=[];notice="";advised=-1;
    playing=false;run=null;beat=0;
    draw();
  }
  function cancel(){
    clearTimeout(timer);voyageId++;
    playing=false;run=null;beat=0;notice="";advised=-1;
  }
  function adjust(i,clockwise){
    if(playing)return;
    cancel();history.push({headings,angles:angles.slice()});
    angles[i]+=clockwise?1:-1;
    headings=S.turn(chart,headings,i,clockwise);
    note(347+headings[i]*65);syncWinds();update();
  }
  function hint(){
    if(playing)return;
    cancel();
    const i=S.hint(chart,headings);
    if(i<0)notice="set";
    else{
      history.push({headings,angles:angles.slice()});
      headings=headings.slice();
      const delta=(chart.solution[i]+4-headings[i])%4;
      angles[i]+=delta===3?-1:delta;
      headings[i]=chart.solution[i];
      advised=i;
      note(659,.18);
    }
    syncWinds();update();
  }
  function undo(){
    if(playing||history.length===0)return;
    cancel();({headings,angles}=history.pop());note(310);syncWinds();update();
  }
  function reset(){
    if(playing)return;
    start(chart);note(262);
  }
  const initialFrame=()=>chart.boats.map(b=>({at:b.start,home:false,facing:b.facing}));
  function replay(){
    const row=run?run.frames[beat]:initialFrame();
    const earned=new Set(run?run.flashes.filter(f=>f.tick<=beat).map(f=>f.at):[]);
    chart.stars.forEach(at=>$("s"+at).style.opacity=earned.has(at)?".18":"1");
    $("home").textContent=row.filter(b=>b.home).length+"/"+row.length;
    $("stars").textContent=earned.size+"/"+chart.stars.length;
    $("turns").textContent=history.length;
    const traces=[];
    row.forEach((b,i)=>{
      const el=$("boat"+i),[x,y]=point(b.at);
      el.style.transition=playing&&beat&&!pref.matches?"transform "+(speed===0?240:115)+"ms ease-in-out":"none";
      el.style.transform="translate("+x+"px,"+y+"px)";
      el.innerHTML=b.home
        ?'<circle cx="20" cy="-18" r="17" fill="#fff4c9" stroke="#174150" stroke-width="2"/><path d="M12 -18l5 6 11 -12" stroke="#166254" stroke-width="4.5" fill="none"/>'
        :A.vessel(i,b.facing);
      if(run&&beat>0){
        const points=run.frames.slice(0,beat+1).map(r=>point(r[i].at).join(",")).join(" ");
        traces.push(`<polyline points="${points}" fill="none" stroke="#103949" stroke-width="9" stroke-opacity=".42" stroke-linecap="round"/><polyline points="${points}" fill="none" stroke="${A.colors[i]}" stroke-width="5" stroke-linecap="round" stroke-dasharray="6 12"/>`);
      }
    });
    $("wakes").innerHTML=traces.join("");
    $("alert").innerHTML=run&&!run.won&&!playing&&beat===run.frames.length-1&&run.place!=null?
      A.placed(run.place,'<circle r="46" fill="#e1513326" stroke="#ffdf8e" stroke-width="6" stroke-dasharray="10 6"/><circle cx="25" cy="-25" r="17" fill="#ac321b" stroke="#fff3d0" stroke-width="3"/><path d="M18 -32L32 -18M18 -18L32 -32" stroke="#fff3d0" stroke-width="4" stroke-linecap="round"/>'):"";
    $("replay").hidden=!run||playing||run.frames.length<2;
    if(!$("replay").hidden){
      const last=run.frames.length-1;
      $("frame").max=last;
      $("frame").value=beat;
      $("frame").setAttribute("aria-valuetext",t.atBeat(beat,last));
      $("beat").textContent=beat+"/"+last;
      $("stepBack").disabled=beat===0;
      $("stepNext").disabled=beat===last;
      $("beatNote").textContent=S.review(run,beat).map((b,i)=>
        t.marks[i]+" "+t.review(coord(b.at),t.direction[b.facing],b.home,b.turned,b.star)
      ).join("  /  ");
    }
  }
  function update(){
    replay();
    const won=run?.won&&!playing,failed=run&&!run.won&&!playing;
    const guide=chart.boats.length>1?"tip2":chart.index?"tip1":headings[0]===chart.initial[0]?"tip0":"ready";
    const message=playing?t.sailing:won?(run.perfect?t.perfect:t.won):failed?t[run.reason]:
        advised>=0?t.correct(coord(chart.vanes[advised]),t.direction[headings[advised]]):t[notice||guide];
    const status=$("message");
    status.dataset.kind=won?"won":failed?"error":"info";
    if(status.textContent!==message)status.textContent=message;
    const launch=$("launch");
    launch.className="primary"+(playing?" run":won?" done":"");
    const last=chart.day||chart.index===S.names.length-1;
    launch.innerHTML=A.icon(playing?"stop":won?"go":"wind")+"<span>"+(playing?t.stop:won?(last?t.check:t.forward):failed?t.again:t.sail)+"</span>";
    $("undo").disabled=playing||!history.length;
    $("reset").disabled=playing;
    $("hint").disabled=playing;
    $("speed").disabled=playing;
    for(const id of ["daily","atlas","share","help","lang"])$(id).disabled=playing;
    $("prev").disabled=playing||(!chart.day&&chart.index===0);
    $("next").disabled=playing||(!chart.day&&chart.index===S.names.length-1);
  }
  function remember(){
    const value=run.perfect?2:1;
    if(chart.day){
      if(book.day!==chart.day)book.dayScore=0;
      book.day=chart.day;
      book.dayScore=Math.max(value,book.dayScore===2?2:0);
    }else{
      const k="c"+chart.index;
      book[k]=Math.max(value,score(chart.index));
    }
    save();
  }
  function launch(){
    if(playing){cancel();syncWinds();update();return}
    if(run?.won){
      if(chart.day||chart.index===S.names.length-1)atlas();
      else start(S.level(chart.index+1));
      return;
    }
    cancel();playing=true;
    const id=voyageId;
    run=S.simulate(chart,headings);syncWinds();update();note(440);
    const delay=[365,180,0][speed];
    function advance(){
      if(id!==voyageId)return;
      if(beat===run.frames.length-1){
        playing=false;
        if(run.won){
          remember();
          [523,659,784,1046].forEach((f,i)=>note(f,.23,i*.094));
        }else note(156,.28);
        syncWinds();update();
        return;
      }
      beat++;
      if(run.flashes.some(f=>f.tick===beat))note(891,.18);
      replay();
      timer=setTimeout(advance,delay);
    }
    if(!delay){beat=run.frames.length-1;advance()}
    else timer=setTimeout(advance,delay*.7);
  }
  function open(title,html){
    $("dialogTitle").textContent=title;
    $("contents").innerHTML=html;
    $("dialog").showModal();
    $("dialog").scrollTop=0;
  }
  const score=i=>[1,2].includes(book["c"+i])?book["c"+i]:0;
  function atlas(){
    const completed=S.names.filter((_,i)=>score(i)>0).length;
    const perfect=S.names.filter((_,i)=>score(i)===2).length;
    const buttons=S.names.map((names,i)=>{
      const state=score(i),title=names[t===zh?1:0];
      return `<button data-index="${i}" ${!chart.day&&i===chart.index?'aria-current="true"':""} aria-label="${i+1} · ${title} · ${[t.waiting,t.done,t.fine][state]}"><b>${pad(i+1)}</b>${title}<em aria-hidden="true">${["","✓","★"][state]}</em></button>`;
    }).join("");
    const dailyScore=book.day===day()&&[1,2].includes(book.dayScore)?book.dayScore:0;
    open(t.atlas,`<p>${completed===S.names.length?t.succeed+" ":""}${t.count(completed,perfect)}</p><div class="course">${buttons}</div>
    <button id="playDay" class="primary">${t.daily} · ${day()} ${["","✓","★"][dailyScore]}</button>
    <p>${storage?t.saved:t.unsaved}</p>`);
    $("contents").querySelectorAll("[data-index]").forEach(b=>b.onclick=()=>{
      $("dialog").close();start(S.level(Number(b.dataset.index)));
    });
    $("playDay").onclick=()=>{$("dialog").close();start(S.daily(day()))};
  }
  function help(){
    const samples=[A.vessel(0,1),A.vane,A.dock(0),A.rock(1),A.star];
    open(t.help,samples.map((art,i)=>
      `<div class="legend">${i===1?art:'<svg viewBox="-50 -50 100 100" aria-hidden="true">'+art+'</svg>'}<p>${t["legend"+(i+1)]}</p></div>`
    ).join("")+"<p>"+t.keys+"</p>");
  }
  function share(){
    open(t.code,`<p>${t.setup}</p><input id="route" aria-label="${t.code}" autocomplete="off" spellcheck="false" maxlength="65">
      <div class="line"><button id="copy">${t.copy}</button><button id="load" class="primary">${t.open}</button></div><p class="error" role="status" id="feedback"></p>`);
    const field=$("route"),feedback=$("feedback");
    field.value=S.stamp(chart,headings);
    field.select();
    $("copy").onclick=async()=>{
      const copy=$("copy");
      field.select();
      try{await navigator.clipboard.writeText(field.value);copy.textContent=t.copied}
      catch{feedback.textContent=t.manual}
    };
    $("load").onclick=()=>{
      try{
        const parsed=S.readStamp(field.value);
        $("dialog").close();start(parsed.chart,parsed.headings);
      }catch{feedback.textContent=t.bad;field.focus()}
    };
    field.oninput=()=>{feedback.textContent="";$("copy").textContent=t.copy};
    field.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();$("load").click()}};
  }
  document.querySelectorAll("[data-icon]").forEach(el=>el.insertAdjacentHTML("afterbegin",A.icon(el.dataset.icon)));
  document.querySelector(".art").innerHTML=A.vista;
  $("arrows").insertAdjacentHTML("afterend",'<svg id="fleet" viewBox="0 0 700 700" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"></svg>');
  $("atlas").onclick=atlas;
  $("daily").onclick=()=>start(S.daily(day()));
  $("share").onclick=share;
  $("help").onclick=help;
  $("close").onclick=()=>$("dialog").close();
  $("dialog").addEventListener("click",e=>{
    if(e.target!==$("dialog"))return;
    const r=e.target.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();
  });
  $("sound").onclick=()=>{sound=!sound;note(523);book.sound=sound;save();showSettings()};
  $("lang").onclick=()=>{t=t===zh?en:zh;book.lang=t===zh?"zh":"en";save();localize();draw()};
  $("speed").onclick=()=>{speed=(speed+1)%3;book.speed=speed;save();showSettings()};
  $("prev").onclick=()=>start(S.level(chart.day?S.names.length-1:chart.index-1));
  $("next").onclick=()=>start(S.level(chart.day?0:chart.index+1));
  function seek(tick){
    if(!run||playing||tick<0||tick>=run.frames.length)return;
    beat=tick;replay();
  }
  $("frame").oninput=()=>seek(Number($("frame").value));
  $("stepBack").onclick=()=>seek(beat-1);
  $("stepNext").onclick=()=>seek(beat+1);
  $("undo").onclick=undo;
  $("reset").onclick=reset;
  $("hint").onclick=hint;
  $("launch").onclick=launch;
  document.addEventListener("keydown",e=>{
    if($("dialog").open||e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.target.tagName==="INPUT")return;
    if(e.code==="Space"){
      if(e.target.tagName==="BUTTON"&&e.target!==$("launch"))return;
      e.preventDefault();launch();
    }else if(e.key==="Escape"&&playing)launch();
    else if(e.key.toLowerCase()==="z")undo();
    else if(e.key.toLowerCase()==="h")hint();
    else if(e.key.toLowerCase()==="r")reset();
  });
  localize();
  start(S.level(0));
})();
