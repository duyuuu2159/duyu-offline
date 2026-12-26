#!/usr/bin/env node
'use strict';

/* Optional real-browser QA. Playwright Core is supplied by the QA host; the
 * editor itself is tested from file: with the entire context offline. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
const model = require('../src/core.js');
const root = path.resolve(__dirname,'..');
const studio = process.env.STUDIO_PATH || path.join(root,'index.html');
const out = process.env.QA_OUT || path.join(root,'.qa','browser');
const executablePath = process.env.BROWSER_EXE;
const artifact = name => path.join(out,name);
const errors = [], remote = [], samples = [], saved = [], widths = [];
const local = file => pathToFileURL(path.resolve(file)).href;

function observe(page) {
  page.on('pageerror', err => errors.push(err.message));
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('request', request => {
    // Edge opens its own downloads hub in a separate page on the first save.
    // Exclude that internal UI only; still flag any network request or popup.
    const url = new URL(request.url());
    if (url.protocol === 'edge:' && ['downloads-hub','fileicon','resources'].includes(url.hostname)) return;
    if (!['file:','blob:','data:'].includes(url.protocol))
      remote.push(request.resourceType() + ' ' + url.protocol + '//' + url.hostname);
  });
  page.setDefaultTimeout(6400);
}

async function readPose(page, selector) {
  return page.locator(selector).evaluateAll(nodes => nodes.map(node => {
    const style = getComputedStyle(node);
    const m = new DOMMatrixReadOnly(style.transform);
    return { id:node.dataset.track, x:m.e, y:m.f, a:m.a, b:m.b, c:m.c, d:m.d, opacity:Number(style.opacity) };
  }));
}

async function seek(page, time) {
  await page.locator('#seek').evaluate((el,ms) => {
    el.value = String(ms);
    el.dispatchEvent(new Event('input',{bubbles:true}));
  },time);
}

// Do not compare two calls to the solver. Read actual computed matrices from
// the studio SVG and from browser-interpolated CSS on a separate file page.
async function compare(page, output, project, file, instants) {
  await output.goto(local(file));
  const count = project.tracks.filter(t => t.visible).length;
  assert.equal(await output.locator('script').count(),0);
  assert.equal(await output.evaluate(() => document.getAnimations().length),count);
  for (const ms of instants) {
    const time = model.clock(ms,project.duration,project.loop).time;
    await seek(page,time);
    await output.evaluate(async moment => {
      for (const a of document.getAnimations()) { a.pause(); a.currentTime = moment; }
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    },ms);
    const editor = await readPose(page,'.frame .sy-part:not([display=none])');
    const css = await readPose(output,'.sy-part:not([display=none])');
    assert.equal(editor.length,count);
    assert.equal(css.length,count);
    const delta = { translation:0, matrix:0, alpha:0 };
    for (let i=0; i<count; i++) {
      const x = editor[i], y = css[i];
      assert.equal(x.id,y.id);
      for (const k of ['x','y','a','b','c','d','opacity']) {
        const category = k === 'opacity' ? 'alpha' : ['x','y'].includes(k) ? 'translation' : 'matrix';
        delta[category] = Math.max(delta[category],Math.abs(x[k]-y[k]));
      }
    }
    for (const key in delta) delta[key] = +delta[key].toFixed(7);
    samples.push({scene:project.background, mode:project.loop, ms, time, layers:count, ...delta});
    assert.ok(delta.translation < .13 && delta.matrix < .002 && delta.alpha < .0015,
      'CSS drift at ' + ms + ' ms: ' + JSON.stringify(delta));
    if (ms === 680) await output.screenshot({path:artifact('playback-' + project.background + '.png')});
  }
}

async function run() {
  assert.ok(path.isAbsolute(out),'QA_OUT must be an absolute directory');
  assert.ok(fs.statSync(studio).isFile(),'STUDIO_PATH must be a local HTML file');
  fs.mkdirSync(out,{recursive:true});
  const browser = await chromium.launch({executablePath,headless:true});
  try {
    const ctx = await browser.newContext({
      offline:true, serviceWorkers:'block', acceptDownloads:true, viewport:{width:1440,height:900},
      locale:'en-US', reducedMotion:'no-preference'
    });
    ctx.on('page',observe);
    const page = await ctx.newPage(), output = await ctx.newPage();
    await output.setViewportSize({width:960,height:540});
    const q = selector => page.locator(selector);
    const btn = key => q('[data-action="' + key + '"]:visible').first();
    const click = key => btn(key).click();
    const field = async (key,value) => {
      const input = q('#'+key);
      await input.fill(String(value));
      await input.press('Enter');
    };
    const drag = async (selector,fromX,toX,fromY=.5,toY=.5) => {
      const box = await q(selector).boundingBox();
      assert.ok(box,selector);
      await page.mouse.move(box.x+fromX*box.width,box.y+fromY*box.height);
      await page.mouse.down();
      await page.mouse.move(box.x+toX*box.width,box.y+toY*box.height,{steps:8});
      await page.mouse.up();
    };
    async function download(action,name) {
      const [event] = await Promise.all([page.waitForEvent('download'),click(action)]);
      const file = artifact(name);
      assert.ok(event.suggestedFilename().startsWith('springyard-'));
      assert.equal(path.extname(event.suggestedFilename()),path.extname(name));
      await event.saveAs(file);
      assert.equal(await event.failure(),null);
      assert.ok(fs.statSync(file).size > 300);
      saved.push({name,bytes:fs.statSync(file).size});
      return file;
    }
    async function open(input) {
      const [picker] = await Promise.all([page.waitForEvent('filechooser'),click('open')]);
      await picker.setFiles(input);
    }
    const hasUnsavedChanges = () => page.evaluate(() => {
      const event = new Event('beforeunload',{cancelable:true});
      window.dispatchEvent(event);
      return event.defaultPrevented;
    });
    async function preset(id) {
      await click('scenes');
      await q('[data-action=preset][data-value="' + id + '"]').click();
    }
    await page.goto(local(studio));
    assert.equal(page.url(),local(studio));
    assert.equal(await page.title(),'Rocket Rally · Springyard');
    assert.equal(await q('.row').count(),4);
    assert.equal(await q('#label').inputValue(),'Rocket');
    assert.equal(await q('#now').textContent(),'0.68');
    assert.equal(await hasUnsavedChanges(),false,'fresh preset should not warn');
    await page.screenshot({path:artifact('cover.png')});
    await click('language');
    assert.equal(await q('html').getAttribute('lang'),'zh-CN');
    assert.equal(await q('#label').inputValue(),'火箭');
    await page.screenshot({path:artifact('cover.zh-CN.png')});
    await click('language');
    await click('help');
    assert.equal(await q('#dialog-title').innerText(),'Quick guide');
    await page.keyboard.press('Escape');
    await click('scenes');
    assert.equal(await q('.scene-library button').count(),4);
    await page.screenshot({path:artifact('scenes.png')});
    await click('close');
    await click('expand');
    assert.equal(await q('aside').isVisible(),false);
    await page.keyboard.press('Escape');
    assert.equal(await q('aside').isVisible(),true);
    await click('start');
    assert.equal(await q('#seek').inputValue(),'0');
    await click('play');
    await page.waitForFunction(() => Number(document.querySelector('#seek').value)>60);
    await click('play');
    assert.equal(await btn('play').getAttribute('aria-pressed'),'false');
    await click('end');
    assert.equal(await q('#seek').inputValue(),'2400');
    await q('#loop').selectOption('once');
    await seek(page,2380);
    await click('play');
    await page.waitForFunction(() => document.querySelector('[data-action=play]').getAttribute('aria-pressed')==='false');
    assert.equal(await q('#seek').inputValue(),'2400');
    await q('#speed').selectOption('1.5');
    await q('#loop').selectOption('repeat');
    await drag('.ticks',.2,.55);
    assert.ok(Math.abs(Number(await q('#seek').inputValue())-1320)<5);
    await drag('#graph',.3,.5);
    assert.ok(Math.abs(Number(await q('#seek').inputValue())-1100)<7);
    await drag('[data-row=t1] .clip',.49,.53);
    assert.ok(Number(await q('#delay').inputValue()) > .15);
    await drag('[data-row=t1] .clip',.995,.94);
    assert.ok(Number(await q('#duration').inputValue()) < 1.95);
    await click('undo');
    assert.equal(await q('#duration').inputValue(),'2.00');
    await click('undo');
    assert.equal(await q('#delay').inputValue(),'0.10');
    await click('redo');
    await click('undo');
    await click('from');
    await field('x',244);
    await field('y',380);
    await field('rotation',-16);
    await field('scale',63);
    await field('opacity',20);
    await click('to');
    await click('motion');
    await click('grid');
    assert.equal(await q('#guides circle').count(),2);
    await drag('[data-handle=to]',.5,2);
    assert.ok(Number(await q('#x').inputValue())>530);
    await click('grid');
    await click('motion');
    const originalX = Number(await q('#x').inputValue());
    await drag('.frame',originalX/960,originalX/960+.04,237/540,237/540);
    assert.ok(Number(await q('#x').inputValue())>originalX+30);
    await field('rotation',402);
    await q('#spring').selectOption('critical');
    assert.equal(await q('#damping').inputValue(),'24');
    await q('#damping-slider').fill('14');
    assert.equal(await q('#damping').inputValue(),'14');
    await field('mass',1.35);
    await field('stiffness',230);
    await field('delay',.125);
    await field('duration',1.4);
    assert.equal(await q('#spring').inputValue(),'custom');
    await field('label','Signal · 火箭');
    await field('name','Orbit <test> & 夜');
    await click('add');
    assert.equal(await q('.library button').count(),16);
    await q('[data-action=insert][data-value=heart]').click();
    assert.equal(await q('.row').count(),5);
    await click('more'); await click('duplicate');
    assert.equal(await q('.row').count(),6);
    await click('more'); await click('lower');
    assert.equal(await q('.row:nth-child(2)').getAttribute('data-row'),'t6');
    await click('more'); await click('raise');
    await click('more'); await click('remove');
    assert.equal(await q('.row').count(),5);
    await q('[data-row=t5] [data-action=visible]').click();
    assert.equal(await q('.frame [data-track=t5]').isVisible(),false);
    await q('[data-row=t1] [data-action=select]').click();
    await q('#loop').selectOption('alternate');
    assert.equal(await hasUnsavedChanges(),true,'project edits should warn before leaving');
    const json = await download('save','edited.json');
    assert.equal(await hasUnsavedChanges(),false,'saving JSON should clear the warning');
    const project = model.parse(fs.readFileSync(json,'utf8'));
    const t = project.tracks.find(t => t.id==='t1');
    assert.deepEqual(t.from,model.pose(244,380,-16,63,20));
    assert.equal(t.to.rotation,402);
    assert.equal(t.delay,125);
    assert.equal(t.duration,1400);
    assert.equal(t.damping,14);
    assert.equal(t.name,'Signal · 火箭');
    await click('export');
    const css = await download('download-css','edited.css');
    const svg = await download('download-svg','edited.svg');
    const html = await download('download-html','edited.html');
    const text = fs.readFileSync(html,'utf8');
    assert.ok(text.includes(fs.readFileSync(css,'utf8')));
    assert.ok(text.includes(fs.readFileSync(svg,'utf8')));
    await compare(page,output,project,html,[0,42,125,153,238,391,563,680,950,1525,1800,2399,2400,2805,4469]);
    await output.emulateMedia({reducedMotion:'reduce'});
    assert.equal(await output.evaluate(()=>document.getAnimations().length),0);
    const final = await readPose(output,'.sy-t1');
    assert.ok(Math.abs(final[0].x-t.to.x)<.01);
    await output.emulateMedia({reducedMotion:'no-preference'});


    await preset('meadow');
    assert.equal(await hasUnsavedChanges(),true,'replacing a saved project should mark the new project unsaved');
    assert.equal(await q('#label').inputValue(),'Bumblebee');
    await field('length',3.6);
    assert.equal(await q('#delay').inputValue(),'0.21');
    await q('#loop').selectOption('once');
    await click('export');
    const honey = await download('download-html','honey.html');
    const honeyProject = model.parse(fs.readFileSync(await download('save','honey.json'),'utf8'));
    assert.equal(await hasUnsavedChanges(),false,'opening/exporting a project JSON should leave it saved');
    await compare(page,output,honeyProject,honey,[0,210,385,680,1841,3599,4000]);
    await preset('workshop');
    assert.equal(await q('#label').inputValue(),'Needle');
    await click('export');
    const torque = await download('download-html','torque.html');
    await compare(page,output,model.preset('workshop'),torque,[0,58,206,424,487,680,701,2199,2399,2400,2888]);
    await preset('paper');
    await click('scenes');
    await q('#background').selectOption('transparent');
    assert.equal(await q('.frame.checker').count(),1);
    await open(json);
    await page.waitForFunction(()=>document.querySelector('#name').value==='Orbit <test> & 夜');
    const roundtrip = await download('save','roundtrip.json');
    assert.deepEqual(fs.readFileSync(roundtrip),fs.readFileSync(json));
    for (const buffer of [Buffer.from('{'),Buffer.from('{"format":"other"}'),Buffer.alloc(131073)]) {
      await open({name:'broken.json',mimeType:'application/json',buffer});
      await q('#notice.error').waitFor();
      assert.equal(await q('#name').inputValue(),project.name);
      assert.equal(await q('.row').count(),5);
    }
    await page.reload();
    for (const [width,height] of [[1920,1080],[1366,768],[1100,660],[960,720],[820,1024],[768,1024],[580,830],[440,810],[390,844],[360,740],[320,640]]) {
      await page.setViewportSize({width,height});
      const status = await page.evaluate(() => {
        const {width:w,height:h} = document.querySelector('.frame').getBoundingClientRect();
        const visible = Array.from(document.querySelectorAll('header button,aside input,.transport button'))
          .filter(n => n.getBoundingClientRect().width > 0);
        const offscreen = visible.filter(n => n.getBoundingClientRect().right > innerWidth + 1 ||
          n.getBoundingClientRect().left < -1).map(n => n.id || n.dataset.action);
        return { w,h,overflow:document.body.scrollWidth-innerWidth,offscreen };
      });
      assert.ok(status.w > 260 && Math.abs(status.w/status.h - 16/9) < .005,JSON.stringify(status));
      assert.equal(status.overflow,0,'horizontal overflow at '+width);
      assert.deepEqual(status.offscreen,[]);
      widths.push(width);
      if ([1366,820,390,320].includes(width))
        await page.screenshot({path:artifact('layout-' + width + '.png'),fullPage:true});
    }
    const phone = await browser.newContext({
      offline:true, serviceWorkers:'block', viewport:{width:390,height:844}, locale:'zh-CN',
      hasTouch:true, isMobile:true, deviceScaleFactor:1
    });
    phone.on('page',observe);
    const mobile = await phone.newPage();
    await mobile.goto(local(studio));
    assert.equal(await mobile.locator('#label').inputValue(),'火箭');
    await mobile.locator('[data-action=scenes]').tap();
    await mobile.locator('[data-value=meadow]').tap();
    assert.equal(await mobile.locator('#label').inputValue(),'小蜜蜂');
    await mobile.locator('[data-row=t3] .layer-name').tap();
    assert.equal(await mobile.locator('#label').inputValue(),'雏菊');
    await mobile.locator('#damping-slider').scrollIntoViewIfNeeded();
    await mobile.locator('#damping-slider').tap();
    const position = await mobile.locator('.frame').boundingBox();
    assert.ok(position.y>=0 && position.y+position.height<844);
    await mobile.screenshot({path:artifact('touch.zh-CN.png')});
    await mobile.locator('[data-action=export]').tap();
    assert.equal(await mobile.locator('#dialog-title').innerText(),'导出');
    await phone.close();
    await ctx.close();
    assert.deepEqual(errors,[]);
    assert.deepEqual(remote,[]);
    const report = {
      ok:true, engine:'Chromium', offline:true,
      viewports:widths, touch:true, locales:['en','zh-CN'],
      projectRoundtrip:true, invalidFilesRejected:3, reducedMotion:true,
      remoteRequests:remote.length, browserErrors:errors.length, downloads:saved,
      checkpoints:samples.length, peakDifference:Object.fromEntries(['translation','matrix','alpha']
        .map(key => [key,Math.max(...samples.map(s => s[key]))])), samples
    };
    const summary = JSON.stringify(report,null,2);
    fs.writeFileSync(artifact('summary.json'),summary + '\n');
    const { samples: omitted, ...short } = report;
    console.log(JSON.stringify(short,null,2));
  } finally { await browser.close(); }
}
run().catch(err => { console.error(err); if (errors.length) console.error(errors); process.exitCode=1; });
