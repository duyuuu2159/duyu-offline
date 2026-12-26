/* Optional test dependency: playwright-core. The app itself has zero dependencies. */
"use strict";
const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs");
const {pathToFileURL}=require("node:url"),{chromium}=require("playwright-core");
const S=require("../src/sea.js");
const url=pathToFileURL(path.resolve(process.env.STUDIO_PATH||"index.html")).href;
const dir=process.env.QA_OUT;
if(dir)fs.mkdirSync(dir,{recursive:true});
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE,headless:true});
  try{
    const requests=[],errors=[];
    async function visit(opts={},blocked=false){
      const p=await browser.newPage({viewport:{width:1360,height:850},locale:"zh-CN",...opts});
      p.setDefaultTimeout(4800);
      p.on("pageerror",err=>errors.push(err.message));
      p.on("request",r=>{if(/^https?:/i.test(r.url()))requests.push(r.url())});
      await p.context().setOffline(true);
      if(blocked)await p.addInitScript(()=>Object.defineProperty(window,"localStorage",{get:()=>{throw new Error("storage disabled")}}));
      await p.goto(url);
      await p.waitForSelector("#wind0");
      return p;
    }
    const p=await visit();
    const txt=id=>p.locator("#"+id).innerText();
    const click=id=>p.locator("#"+id).click();
    const shoot=async name=>{if(dir)await p.screenshot({path:path.join(dir,name+".png"),fullPage:true})};
    assert.equal(await txt("heading"),"初照");
    await shoot("first-light");
    await click("sound");assert.equal(await p.getAttribute("#sound","aria-pressed"),"true");
    await click("launch");
    await p.waitForFunction(()=>document.getElementById("boat0").style.transform.includes("150px"));
    await click("launch");
    assert.equal(await txt("home"),"0/1");
    assert.equal(await p.isDisabled("#wind0"),false);
    await click("speed");
    await click("launch");
    await p.waitForSelector('#message[data-kind="error"]');
    assert.match(await txt("message"),/驶出/);
    assert.equal(await txt("beat"),"8/8");
    await p.locator("#frame").fill("1");
    assert.equal(await txt("stars"),"0/1");
    assert.equal(await txt("beat"),"1/8");
    await click("stepBack");assert.equal(await txt("beat"),"0/8");
    assert.ok(await p.isDisabled("#stepBack"));
    await click("stepNext");assert.match(await txt("beatNote"),/B5/);
    await p.locator("#frame").fill("3");assert.match(await txt("beatNote"),/D5.*海星/);
    await p.click("#wind0",{button:"right"});
    assert.match(await p.getAttribute("#wind0","title"),/下/);
    await p.keyboard.press("z");
    assert.match(await p.getAttribute("#wind0","title"),/左/);
    await click("wind0");
    assert.match(await p.getAttribute("#wind0","title"),/上/);
    await click("launch");
    await p.waitForSelector('#message[data-kind="won"]');
    assert.equal(await txt("home"),"1/1");
    assert.equal(await txt("stars"),"1/1");
    await click("launch");assert.equal(await txt("heading"),"沙嘴");
    await click("hint");assert.equal(await txt("turns"),"1");
    await click("undo");assert.equal(await txt("turns"),"0");
    await click("hint");await click("reset");assert.equal(await txt("turns"),"0");
    await click("atlas");
    assert.match(await p.locator("[data-index='0']").getAttribute("aria-label"),/满星/);
    await p.click("[data-index='13']");
    await click("lang");
    await shoot("three-boats");
    assert.equal(await txt("heading"),"Third sail");
    await click("help");assert.equal(await p.locator(".legend").count(),5);
    await p.keyboard.press("Escape");
    await click("share");
    const route=await p.inputValue("#route");
    assert.equal(route,S.stamp(S.level(13),S.level(13).initial));
    await p.fill("#route","L01:999");await click("load");
    assert.match(await txt("feedback"),/Invalid/);
    await p.fill("#route",route);await p.press("#route","Enter");
    assert.equal(await txt("heading"),"Third sail");
    await click("daily");assert.equal(await txt("heading"),"Daily");
    await click("share");assert.match(await p.inputValue("#route"),/^D\d{8}:[0-3]+$/);
    await click("close");await click("next");assert.equal(await txt("heading"),"First light");
    await p.reload();await p.waitForSelector("#wind0");
    assert.equal(await txt("heading"),"First light");
    await click("atlas");assert.match(await txt("contents"),/1 \/ 18/);
    await p.click("[data-index='17']");
    const sizes=[[320,640],[360,720],[375,800],[390,844],[412,915],[540,780],[660,820],
                 [661,790],[768,1024],[890,920],[891,1050],[960,710],[1024,768],[1280,720],[1536,864]];
    for(const [width,height] of sizes){
      await p.setViewportSize({width,height});
      const issues=await p.evaluate(()=>{
        const bad=[];
        if(document.documentElement.scrollWidth>innerWidth)bad.push("body");
        const board=document.getElementById("sea").getBoundingClientRect();
        if(board.left<0||board.right>innerWidth||Math.abs(board.width-board.height)>1)bad.push("chart");
        for(const el of document.querySelectorAll("main button,header button")){
          if(el.closest("[hidden]"))continue;
          const r=el.getBoundingClientRect();
          if(r.right>innerWidth+1||r.left<0||r.width<28||r.height<28||el.scrollWidth>el.clientWidth+3)bad.push(el.id);
        }
        return bad;
      });
      assert.deepEqual(issues,[],width+": "+issues.join());
    }
    await click("speed");
    assert.match(await txt("speed"),/Instant/);
    for(const [index] of S.names.entries()){
      const c=S.level(index);
      await p.evaluate(code=>{
        document.querySelector("#share").click();
        document.querySelector("#route").value=code;
        document.querySelector("#load").click();
        document.querySelector("#launch").click();
      },S.stamp(c,c.solution));
      assert.equal(await p.getAttribute("#message","data-kind"),"won");
      assert.equal(await txt("stars"),c.stars.length+"/"+c.stars.length);
    }
    await click("launch");assert.match(await txt("contents"),/18 \/ 18/);
    const q=await visit({viewport:{width:390,height:844},hasTouch:true,reducedMotion:"reduce"},true);
    await q.tap("#atlas");assert.match(await q.locator("#contents").innerText(),/存储不可用/);
    await q.tap("[data-index='0']");
    await q.tap("#wind0");await q.tap("#launch");
    assert.equal(await q.getAttribute("#message","data-kind"),"won");
    await q.tap("#stepBack");assert.match(await q.innerText("#beatNote"),/E3/);
    await q.tap("#stepNext");assert.ok(await q.isDisabled("#stepNext"));
    if(dir)await q.screenshot({path:path.join(dir,"touch.png"),fullPage:true});
    assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
    console.log("PASS: 18/18 full-star routes, real sail/stop, failure scrub, backturn, hints, daily, code, progress, touch without storage; "+sizes.length+" viewports; no HTTP requests or page exceptions.");
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
