/* Springyard controller. The model never holds a DOM node or a preview timestamp. */
(function (M, UI, output) {
  'use strict';
  const $ = (query, base = document) => base.querySelector(query);
  const all = (query, base = document) => [...base.querySelectorAll(query)];
  const studio = $('#studio'), sheet = $('#sheet'), file = $('#file'), notice = $('#notice');
  const { clamp, round } = M;
  const linkedLocale = new URLSearchParams(location.search).get('lang')?.toLowerCase();
  const linkedLanguage = ['zh', 'zh-cn', 'zh-hans'].includes(linkedLocale) ? 'zh'
    : linkedLocale === 'en' ? 'en' : null;
  const state = {
    lang: linkedLanguage ?? (/^zh\b/i.test(navigator.language) ? 'zh' : 'en'),
    project: M.preset(), selected: 't1', side: 'to', time: 680, speed: 1,
    playing: false, expanded: false, grid: false, motion: false
  };
  let savedProject = JSON.stringify(state.project);
  const history = [], future = [];
  const layer = () => state.project.tracks.find(t => t.id === state.selected);
  const currentUI = () => UI.view(state);
  const tr = (en, zh) => state.lang === 'zh' ? zh : en;
  const row = id => $('[data-row="' + id + '"]', studio);
  let objects = [], graph = null, raf = 0, lastTick = 0, phase = state.time;
  let gesture = null, edit = null, toastTimer;

  // History points include the context in which the edit happened, not just its bytes.
  function snapshot() {
    return {
      project: JSON.parse(JSON.stringify(state.project)),
      selected: state.selected, side: state.side, time: state.time
    };
  }
  function historyButtons() {
    $('[data-action=undo]').disabled = !history.length;
    $('[data-action=redo]').disabled = !future.length;
  }
  function record(before) {
    if (!before || JSON.stringify(before.project) === JSON.stringify(state.project)) return;
    M.validate(state.project);
    history.push(before);
    if (history.length > 100) history.shift();
    future.length = 0;
    historyButtons();
  }
  function travel(stack, destination) {
    if (!stack.length) return;
    stop();
    destination.push(snapshot());
    Object.assign(state, stack.pop());
    render();
  }
  function notify(text, error = false) {
    clearTimeout(toastTimer);
    notice.textContent = text;
    notice.className = error ? 'visible error' : 'visible';
    toastTimer = setTimeout(() => { notice.className = ''; }, 3300);
  }

  function render() {
    const oldTop = $('aside')?.scrollTop || 0;
    document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
    document.title = state.project.name + ' · Springyard';
    document.body.classList.toggle('expanded', state.expanded);
    studio.innerHTML = currentUI().shell();
    objects = state.project.tracks.map(t => [t, $('.frame [data-track="' + t.id + '"]')]);
    $('aside').scrollTop = oldTop;
    ensureVisible();
    historyButtons();
    updateInputs();
    drawChart();
    drawGuides();
    for (const t of state.project.tracks) drawClip(t);
    paint();
  }

  function ensureVisible() {
    const rows = $('#rows'), target = row(state.selected);
    const area = rows.getBoundingClientRect(), box = target.getBoundingClientRect();
    if (box.bottom > area.bottom) rows.scrollTop += box.bottom - area.bottom;
    else if (box.top < area.top) rows.scrollTop -= area.top - box.top;
  }

  function refreshInspector() {
    const top = $('aside').scrollTop;
    $('aside').outerHTML = currentUI().inspector();
    $('aside').scrollTop = top;
    updateInputs();
    drawChart();
    drawGuides();
    paint();
  }
  function select(id) {
    if (state.selected === id) return;
    state.selected = id;
    for (const el of all('.row')) {
      const active = el.dataset.row === id;
      el.classList.toggle('active', active);
      $('.layer-name', el).setAttribute('aria-pressed', String(active));
    }
    ensureVisible();
    refreshInspector();
  }

  function updateInputs(skip) {
    const t = layer();
    const values = {
      ...t[state.side], ...Object.fromEntries(M.dynamics.map(key => [key, t[key]])),
      length: UI.precise(state.project.duration), delay: UI.precise(t.delay), duration: UI.precise(t.duration)
    };
    for (const [key, v] of Object.entries(values)) {
      const el = $('#' + key);
      if (el && el !== skip) el.value = v;
      const slider = $('#' + key + '-slider');
      if (slider) {
        if (slider !== skip) slider.value = v;
        const pct = (Number(slider.value) - Number(slider.min)) / (slider.max - slider.min);
        slider.style.setProperty('--fill', pct * 100 + '%');
      }
    }
    $('#delay').max = (M.MAX_MS - t.duration) / 1000;
    $('#duration').max = (M.MAX_MS - t.delay) / 1000;
    $('#length').style.width = Math.max(4, String(values.length).length) + 'ch';
    const matched = Object.keys(M.springs).find(k => M.dynamics.every(f => M.springs[k][f] === t[f]));
    const menu = $('#spring');
    if (!matched && !$('option[value=custom]',menu)) {
      const custom = new Option(currentUI().name('custom'), 'custom');
      menu.add(custom,0);
    }
    menu.value = matched || 'custom';
    if (matched) $('option[value=custom]',menu)?.remove();
  }

  function trace(t, n) {
    return Array.from({length:n+1}, (_,i) => M.progress(t,t.delay + t.duration * i/n));
  }
  function drawClip(t) {
    const clip = $('.clip',row(t.id));
    clip.style.left = (t.delay / state.project.duration * 100) + '%';
    clip.style.width = (t.duration / state.project.duration * 100) + '%';
    const points = trace(t,150);
    const top = Math.max(1,...points);
    const path = points.map((v,i) => round(i / 150 * 200) + ' ' + round(18 - v/top*16));
    $('path',clip).setAttribute('d', 'M' + path.join('L'));
  }
  function drawChart() {
    const t = layer();
    const points = trace(t,400);
    const top = Math.max(1.08,...points);
    graph = {
      x: fraction => round(10 + 280 * clamp(fraction,0,1)),
      y: progress => round(101 - 89 * progress / top)
    };
    const path = 'M' + points.map((value,i) => graph.x(i/400) + ' ' + graph.y(value)).join('L');
    $('#target').setAttribute('d','M0 ' + graph.y(1) + 'H300');
    $('#wave').setAttribute('d',path);
    $('#fill').setAttribute('d',path + 'V112H10Z');
  }
  function drawGuides() {
    const overlay = $('#guides');
    const { from, to } = layer();
    let text = '';
    if (state.grid) {
      for (let x=60; x<960; x+=60) text += `<path d="M${x} 0V540" stroke="#fff" opacity=".28"/>`;
      for (let y=60; y<540; y+=60) text += `<path d="M0 ${y}H960" stroke="#fff" opacity=".28"/>`;
      text += '<path d="M480 0V540M0 270H960" stroke="#fff" stroke-width="1.6" opacity=".6"/>';
    }
    if (state.motion && !state.expanded) {
      const path = `M${from.x} ${from.y}L${to.x} ${to.y}`;
      text += `<path d="${path}" stroke="#17181a" stroke-width="5"/>
        <path d="${path}" stroke="#dafa67" stroke-width="3" stroke-dasharray="7 6"/>`;
      for (const key of ['from','to']) {
        const p = layer()[key];
        text += `<circle data-handle="${key}" cx="${p.x}" cy="${p.y}" r="11" fill="${key === state.side ? '#dafa67' : '#fff'}" stroke="#17181a" stroke-width="4"/>`;
      }
    }
    overlay.innerHTML = text;
  }

  function paint() {
    for (const [t,el] of objects) {
      if (t.visible) Object.assign(el.style, M.style(M.sample(t,state.time)));
    }
    $('#now').textContent = UI.seconds(state.time);
    $('#cursor').style.left = state.time / state.project.duration * 100 + '%';
    $('#seek').value = Math.round(state.time);
    const t = layer();
    const x = graph.x((state.time - t.delay) / t.duration);
    $('#wedge').setAttribute('d',`M${x} 0V112`);
    $('#sample').setAttribute('cx',x);
    $('#sample').setAttribute('cy',graph.y(M.progress(t,state.time)));
  }

  function playbackIcon() {
    const play = $('[data-action=play]');
    play.innerHTML = UI.icon(state.playing ? 'pause' : 'play');
    play.setAttribute('aria-pressed',String(state.playing));
  }
  function stop() {
    cancelAnimationFrame(raf);
    state.playing = false;
    playbackIcon();
  }
  function seek(ms) {
    if (state.playing) stop();
    state.time = clamp(ms,0,state.project.duration);
    paint();
  }
  function tick(now) {
    if (!state.playing) return;
    phase += Math.max(0, now - lastTick) * state.speed;
    lastTick = now;
    const result = M.clock(phase,state.project.duration,state.project.loop);
    state.time = result.time;
    paint();
    if (result.done) stop();
    else raf = requestAnimationFrame(tick);
  }
  function start(ms = state.time) {
    if (state.playing) stop();
    phase = ms >= state.project.duration ? 0 : ms;
    state.time = phase;
    state.playing = true;
    lastTick = performance.now();
    playbackIcon();
    paint();
    raf = requestAnimationFrame(tick);
  }
  function endpoint(side) {
    state.side = side;
    seek(layer().delay + (side === 'to' ? layer().duration : 0));
    refreshInspector();
  }

  function show(key) {
    stop();
    sheet.dataset.key = key;
    sheet.innerHTML = currentUI().dialog(key);
    if (key === 'scenes') {
      for (const item of all('[data-action=preset]',sheet)) {
        const scene = M.preset(item.dataset.value);
        for (const t of scene.tracks) {
          const itemNode = $('[data-track="' + t.id + '"]',item);
          Object.assign(itemNode.style,M.style(M.sample(t,680)));
        }
      }
    }
    sheet.showModal();
    sheet.scrollTop = 0;
  }

  const formats = {
    save: ['.json','application/json',output.json],
    'download-html': ['.html','text/html',output.html],
    'download-svg': ['.svg','image/svg+xml',output.markup],
    'download-css': ['.css','text/css',output.stylesheet]
  };
  function download(key) {
    const [suffix,type,build] = formats[key];
    const blob = new Blob([build(state.project,state.lang)], {type:type+';charset=utf-8'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = output.filename(state.project) + suffix;
    document.body.append(a);
    a.click();
    a.remove();
    if (key === 'save') savedProject = JSON.stringify(state.project);
    setTimeout(() => URL.revokeObjectURL(a.href),30000);
  }

  function replaceProject(project) {
    stop();
    const before = snapshot();
    state.project = project;
    state.selected = project.tracks[0].id;
    state.time = Math.min(680, project.duration);
    state.side = 'to';
    state.expanded = false;
    record(before);
    render();
  }

  async function openProject(input) {
    if (!input) return;
    try {
      if (input.size > M.MAX_BYTES) throw new Error();
      const parsed = M.parse(await input.text());
      replaceProject(parsed);
      savedProject = JSON.stringify(state.project);
      notify(tr('Project opened','已打开工程'));
    } catch {
      notify(tr('Cannot open this project. Choose a Springyard v1 JSON file (up to 128 KiB).',
        '无法打开该工程。请选择 128 KiB 以内的 Springyard v1 JSON 文件。'), true);
    }
  }
  file.addEventListener('change', () => {
    const input = file.files[0];
    file.value = '';
    openProject(input);
  });
  document.addEventListener('dragover', event => {
    if (event.dataTransfer.types.includes('Files')) event.preventDefault();
  });
  document.addEventListener('drop', event => {
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    if (!sheet.open && !gesture) {
      document.activeElement?.blur();
      openProject(event.dataTransfer.files[0]);
    }
  });

  function modifyLayer(action, value) {
    stop();
    const before = snapshot();
    const tracks = state.project.tracks;
    const i = tracks.indexOf(layer());
    if (action === 'insert' || action === 'duplicate') {
      if (tracks.length >= M.MAX_TRACKS) return;
      const id = M.nextId(tracks);
      if (action === 'insert') {
        const t = M.track(id,value);
        t.duration = Math.min(state.project.duration, t.duration);
        tracks.unshift(t);
      } else {
        const copy = JSON.parse(JSON.stringify(layer()));
        copy.id = id;
        copy.name = (currentUI().label(copy).slice(0,42) + tr(' copy',' 副本'));
        for (const pose of [copy.from,copy.to]) {
          pose.x = clamp(pose.x + 32,...M.bounds.x);
          pose.y = clamp(pose.y - 32,...M.bounds.y);
        }
        tracks.splice(i,0,copy);
      }
      state.selected = id;
      state.side = 'to';
    } else if (action === 'remove') {
      if (tracks.length === 1) return;
      tracks.splice(i,1);
      state.selected = tracks[Math.min(i,tracks.length - 1)].id;
    } else if (action === 'raise' || action === 'lower') {
      const dest = clamp(i + (action === 'raise' ? -1 : 1),0,tracks.length-1);
      tracks.splice(dest,0,tracks.splice(i,1)[0]);
    } else if (action === 'visible') {
      const t = tracks.find(t => t.id === value);
      t.visible = !t.visible;
    } else if (action === 'swap') {
      const t = layer();
      [t.from,t.to] = [t.to,t.from];
    }
    record(before);
    render();
  }


  function act(action, value) {
    if (action === 'close') return sheet.close();
    if (action === 'open') { stop(); file.click(); return; }
    if (Object.hasOwn(formats,action)) {
      download(action);
      if (action === 'save' || action === 'download-html') sheet.close();
      return;
    }
    if (['scenes','add','more','help','export'].includes(action)) return show(action);
    if (sheet.open) sheet.close();
    switch (action) {
      case 'undo': return travel(history,future);
      case 'redo': return travel(future,history);
      case 'select': return select(value);
      case 'start': return seek(0);
      case 'end': return seek(state.project.duration);
      case 'play': return state.playing ? stop() : start();
      case 'replay': return start(layer().delay);
      case 'from': case 'to': return endpoint(action);
      case 'preset': return replaceProject(M.preset(value));
      case 'language':
        state.lang = state.lang === 'zh' ? 'en' : 'zh';
        render(); break;
      case 'motion': case 'grid':
        state[action] = !state[action];
        $('[data-action="' + action + '"]').setAttribute('aria-pressed',String(state[action]));
        drawGuides(); break;
      case 'expand':
        state.expanded = !state.expanded;
        render();
        window.scrollTo(0,0); break;
      default: modifyLayer(action,value);
    }
  }

  document.addEventListener('click', event => {
    if (event.target === sheet) {
      const r = sheet.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)
        sheet.close();
    }
    const button = event.target.closest('button[data-action]');
    if (!button || button.disabled || gesture) return;
    act(button.dataset.action,button.dataset.value || button.closest('[data-row]')?.dataset.row);
  });
  sheet.addEventListener('close', () => { if (!sheet.open) sheet.innerHTML = ''; });

  function changeSelect(el) {
    const key = el.dataset.field, value = el.value;
    if (key === 'speed') { state.speed = Number(value); return; }
    const before = snapshot();
    if (key === 'loop') {
      state.project.loop = value;
      $('.loop .icon').outerHTML = UI.icon(value);
      $('.loop').title = currentUI().name(value);
      phase = state.time;
    } else if (key === 'background') {
      state.project.background = value;
      sheet.close();
      render();
    } else if (key === 'spring' && M.springs[value]) {
      Object.assign(layer(),M.springs[value]);
      updateInputs();
      drawClip(layer());
      drawChart();
      paint();
    }
    record(before);
  }

  function commitName(el) {
    const key = el.dataset.field;
    const before = snapshot();
    const value = el.value.trim().replace(/[\u0000-\u001f\u007f]/gu,'');
    if (key === 'name') {
      if (value) state.project.name = value;
      $('#name').value = el.value = state.project.name;
      document.title = state.project.name + ' · Springyard';
    } else {
      const t = layer();
      if (value !== currentUI().label(t)) t.name = value;
      const label = currentUI().label(t);
      el.value = label;
      const button = $('.layer-name',row(t.id));
      button.title = label;
      $('span:last-child',button).textContent = label;
    }
    record(before);
  }

  function updateLength(ms) {
    const ratio = state.time / state.project.duration;
    M.retime(state.project,ms);
    state.time = ratio * state.project.duration;
    $('.ruler').outerHTML = currentUI().ruler();
    for (const t of state.project.tracks) drawClip(t);
  }

  function updateNumber(el, final = false) {
    const key = el.dataset.field;
    const t = layer();
    let value = el.valueAsNumber;
    if (!Number.isFinite(value)) return;
    if (!final && (value < Number(el.min) || value > Number(el.max))) return;
    value = round(clamp(value,Number(el.min),Number(el.max)),3);
    if (M.channels.includes(key)) {
      t[state.side][key] = value;
      if (!state.playing) state.time = t.delay + (state.side === 'to' ? t.duration : 0);
      drawGuides();
    } else if (M.dynamics.includes(key)) {
      t[key] = value;
      drawClip(t);
      drawChart();
    } else if (final) {
      stop();
      const ms = Math.round(value * 1000);
      if (key === 'length') updateLength(ms);
      else {
        t[key] = ms;
        if (t.delay + t.duration > state.project.duration) {
          state.project.duration = t.delay + t.duration;
          $('.ruler').outerHTML = currentUI().ruler();
          for (const item of state.project.tracks) drawClip(item);
        } else drawClip(t);
      }
      drawChart();
    }
    updateInputs(final ? null : el);
    paint();
  }

  function finishEdit(el) {
    if (!el || !el.dataset?.field || el.tagName !== 'INPUT') return;
    if (el.type === 'text') return commitName(el);
    if (edit?.el !== el) return;
    const before = edit.before;
    edit = null;
    if (el.value === '' || !Number.isFinite(el.valueAsNumber)) {
      // Aborting a draft must also undo any valid intermediate keystrokes.
      state.project = before.project;
      state.time = before.time;
      objects = state.project.tracks.map(t => [t, $('.frame [data-track="' + t.id + '"]')]);
      updateInputs();
      drawClip(layer());
      drawChart();
      drawGuides();
      paint();
      return;
    }
    updateNumber(el,true);
    record(before);
  }

  document.addEventListener('input', event => {
    const el = event.target;
    if (el.id === 'seek') return seek(Number(el.value));
    if (!el.dataset.field || !['number','range'].includes(el.type)) return;
    if (edit?.el !== el) edit = {el, before:snapshot()};
    updateNumber(el);
  });
  document.addEventListener('change', event => {
    const el = event.target;
    if (!el.dataset.field) return;
    if (el.tagName === 'SELECT') return changeSelect(el);
    finishEdit(el);
  });
  document.addEventListener('focusout', event => {
    const el = event.target;
    if (edit?.el === el) finishEdit(el);
  });

  // Pointer captures live on the persistent shell so changing the current layer,
  // redrawing a handle or updating the graph cannot interrupt the drag.
  studio.addEventListener('pointerdown', event => {
    if (event.button !== 0 || gesture || !event.isPrimary) return;
    const target = event.target;
    const handle = target.closest('[data-handle]');
    const part = target.closest('.frame [data-track]');
    const trim = target.closest('[data-trim]');
    const graph = target.closest('#graph');
    const scrub = target.closest('.ticks,.lane');
    if (!(part || handle || trim || graph || scrub)) return;
    if (state.expanded && !scrub) return;
    event.preventDefault();
    document.activeElement?.blur();
    stop();
    if (part) select(part.dataset.track);
    if (trim) select(trim.closest('[data-row]').dataset.row);
    if (handle) endpoint(handle.dataset.handle);
    const t = layer();
    const g = {
      pointer: event.pointerId, before:snapshot(), x:event.clientX, y:event.clientY,
      t, start:t.delay, span:t.duration, changed:false
    };
    if (trim) {
      g.type = 'trim';
      g.mode = trim.dataset.trim;
      g.rect = scrub.getBoundingClientRect();
    } else if (part || handle) {
      g.type = 'part';
      g.rect = $('.frame').getBoundingClientRect();
      g.pose = handle ? {...t[state.side]} : M.sample(t,state.time);
      g.both = event.shiftKey && !handle;
      g.from = {...t.from};
      g.to = {...t.to};
    } else {
      g.type = graph ? 'graph' : 'seek';
      g.rect = (graph || scrub).getBoundingClientRect();
    }
    gesture = g;
    studio.setPointerCapture(event.pointerId);
    if (g.type === 'seek' || g.type === 'graph') move(event);
  });

  function move(event) {
    const g = gesture;
    if (!g || g.pointer !== event.pointerId) return;
    const { t, rect } = g;
    const dx = event.clientX - g.x, dy = event.clientY - g.y;
    const u = (event.clientX - rect.left) / rect.width;
    if (g.type === 'seek') return seek(Math.round(u * state.project.duration));
    if (g.type === 'graph') return seek(t.delay + Math.round(clamp((u*300-10)/280,0,1)*t.duration));
    if (!g.changed && Math.hypot(dx,dy) < 2) return;
    g.changed = true;
    if (g.type === 'trim') {
      Object.assign(t,M.trim(g.start,g.span,g.mode,dx / rect.width * state.project.duration,state.project.duration));
      drawClip(t);
      drawChart();
    } else {
      document.body.classList.add('dragging');
      const delta = { x:dx * 960 / rect.width, y:dy * 540 / rect.height };
      for (const axis of ['x','y']) {
        const [lo,hi] = M.bounds[axis];
        if (g.both) {
          const amount = clamp(delta[axis],lo - Math.min(g.from[axis],g.to[axis]),hi - Math.max(g.from[axis],g.to[axis]));
          for (const key of ['from','to']) t[key][axis] = round(g[key][axis] + amount);
        } else t[state.side][axis] = round(clamp(g.pose[axis] + delta[axis],lo,hi));
      }
      if (!g.both) state.time = t.delay + (state.side === 'to' ? t.duration : 0);
      drawGuides();
    }
    updateInputs();
    paint();
  }
  function release(event) {
    const g = gesture;
    if (!g || event.pointerId !== g.pointer) return;
    gesture = null;
    document.body.classList.remove('dragging');
    if (studio.hasPointerCapture(event.pointerId)) studio.releasePointerCapture(event.pointerId);
    if (g.changed) record(g.before);
  }
  studio.addEventListener('pointermove', move);
  for (const type of ['pointerup','pointercancel','lostpointercapture']) studio.addEventListener(type,release);

  document.addEventListener('keydown', event => {
    if (gesture) return;
    const mod = event.ctrlKey || event.metaKey;
    const key = event.key.toLowerCase();
    const target = event.target;
    if (key === 'enter' && target.tagName === 'INPUT') {
      event.preventDefault();
      target.blur();
      return;
    }
    if (sheet.open) return;
    if (mod && ['s','o'].includes(key)) {
      event.preventDefault();
      target.blur();
      act(key === 's' ? 'save' : 'open');
      return;
    }
    if (target.matches('input,select,textarea')) return;
    if (mod && ['z','y','d'].includes(key)) {
      event.preventDefault();
      if (key === 'd') act('duplicate');
      else act(key === 'y' || event.shiftKey ? 'redo' : 'undo');
      return;
    }
    if (mod || event.altKey) return;
    if (key === ' ' && target.matches('button:not([data-action=play])')) return;
    const action = { ' ':'play', home:'start', end:'end', f:'expand', delete:'remove', '?':'help' }[key];
    if (key === 'escape' && state.expanded) act('expand');
    else if (key === 'arrowleft' || key === 'arrowright') {
      event.preventDefault();
      seek(state.time + (key === 'arrowleft' ? -1 : 1) * (event.shiftKey ? 100 : 16));
    } else if (action) {
      event.preventDefault();
      act(action);
    }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && state.playing) stop(); });
  window.addEventListener('beforeunload', event => {
    if (JSON.stringify(state.project) === savedProject) return;
    event.preventDefault();
    event.returnValue = '';
  });
  render();
})(Springyard, SpringyardUI, SpringyardExport);
