/* Render small, translated views. User strings are only inserted after escaping. */
(function (root, model, art, output) {
  'use strict';
  const icons = {
    undo: 'M9 5 4 10l5 5M4 10h10a6 6 0 0 1 6 6v2',
    redo: 'M15 5l5 5-5 5m5-5H10a6 6 0 0 0-6 6v2',
    open: 'M3 18V5a1 1 0 0 1 1-1h5l3 3h8v4M3 19l2-8h17l-2 8a1 1 0 0 1-1 1H4Z',
    save: 'M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 3v6h8V3M7 21v-7h10v7',
    export: 'M4 14v5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5M12 15V3M7 8l5-5 5 5',
    download: 'M4 14v5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5M12 3v12M7 10l5 5 5-5',
    help: 'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM9 9a3 3 0 1 1 4.7 2.5C12.4 12.3 12 13 12 14m0 3h.01',
    globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2c6 6 6 14 0 20-6-6-6-14 0-20Z',
    scenes: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm-2 12 5-5 5 5 3-3 5 5m-7-9a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0Z',
    motion: 'M6 3a3 3 0 1 1 0 6 3 3 0 1 1 0-6ZM18 15a3 3 0 1 1 0 6 3 3 0 1 1 0-6ZM9 6h7a3 3 0 1 1 0 6H8a3 3 0 1 0 0 6h7',
    grid: 'M3 3h18v18H3ZM9 3v18m6-18v18M3 9h18M3 15h18',
    expand: 'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
    collapse: 'M9 3v6H3m12-6v6h6M9 21v-6H3m12 6v-6h6',
    down: 'M6 9l6 6 6-6',
    play: 'M6 4.5a1 1 0 0 1 1.5-.9l12 7.5a1 1 0 0 1 0 1.8l-12 7.5a1 1 0 0 1-1.5-.9Z',
    pause: 'M6 4h3v16H6ZM15 4h3v16h-3Z',
    start: 'M5 5v14M18 5 9 12l9 7Z',
    end: 'M19 5v14M6 5l9 7-9 7Z',
    repeat: 'M4 11V9a3 3 0 0 1 3-3h13m-3-3 3 3-3 3M20 13v2a3 3 0 0 1-3 3H4m3 3-3-3 3-3',
    alternate: 'M4 7h16l-4-4m4 4-4 4M20 17H4l4-4m-4 4 4 4',
    once: 'M5 4l12 8-12 8ZM20 5v14',
    replay: 'M3 11a9 9 0 1 1 2 7m-2-7V5m0 6h6',
    swap: 'M4 7h16l-4-4m4 14H4l4 4',
    add: 'M12 4v16M4 12h16',
    eye: 'M2 12Q12-3 22 12 12 27 2 12ZM9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z',
    hidden: 'M3 3l18 18M9 5Q17 4 22 12l-3 4M5 8l-3 4q6 10 15 6m-8-6a3 3 0 0 0 3 3',
    more: 'M4 12h.1M12 12h.1M20 12h.1',
    edit: 'M4 16 16 4a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 20l-5 1ZM14 6l4 4',
    rotation: 'M4 11a8 8 0 1 1 3 7m-3-7V5m0 6h6M12 12h.01',
    scale: 'M3 13h8v8H3ZM8 9V3h13v13h-6M13 11l7-7',
    opacity: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 3v18m0-4 8-8m-8 3 6-6m-6 15 9-9',
    spring: 'M2 12h4l2-9 4 18 4-18 2 9h4',
    time: 'M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 8v6l3 1M9 1h6',
    duplicate: 'M9 9h12v12H9ZM15 6V3H3v12h3',
    raise: 'M5 13l7-7 7 7M12 6v15M5 3h14',
    lower: 'M5 11l7 7 7-7M12 18V3M5 21h14',
    remove: 'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7',
    close: 'M5 5l14 14M5 19 19 5',
    code: 'M7 6l-6 6 6 6M17 6l6 6-6 6M14 4l-4 16',
    file: 'M6 2h8l5 5v15H5V2ZM14 2v6h5M9 12h6M9 16h4',
    layers: 'M12 3 2 8l10 5 10-5ZM2 12l10 5 10-5M2 16l10 5 10-5',
    check: 'M4 12l5 5L20 6'
  };
  function icon(key, size = 18) {
    return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${['play','pause'].includes(key) ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${key === 'more' ? 4 : 1.75}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[key]}"/></svg>`;
  }
  const names = {
    rocket: ['Rocket', '火箭'], stars: ['Twinkles', '星光'], saturn: ['Saturn', '土星'], moon: ['Luna', '月球'],
    bee: ['Bumblebee', '小蜜蜂'], daisy: ['Daisy', '雏菊'], cloud: ['Cloud', '云团'], pollen: ['Pollen', '花粉'],
    cog: ['Flywheel', '飞轮'], dial: ['Needle', '指针'], gear: ['Gear', '齿轮'], bolt: ['Bolt', '闪电'],
    disc: ['Disc', '圆形'], box: ['Box', '方块'], diamond: ['Diamond', '菱形'], heart: ['Heart', '爱心'],
    orbit: ['Rocket Rally', '火箭竞速'], meadow: ['Honey Run', '寻蜜之旅'], workshop: ['Torque Test', '扭矩测试'],
    paper: ['Blank paper', '空白画纸'], transparent: ['Transparent', '透明背景'],
    repeat: ['Loop', '循环'], alternate: ['Ping-pong', '往返'], once: ['Play once', '单次'],
    stiffness: ['Stiffness', '刚度'], damping: ['Damping', '阻尼'], mass: ['Mass', '质量'],
    rotation: ['Rotation', '旋转'], scale: ['Scale', '缩放'], opacity: ['Opacity', '透明度'],
    bouncy: ['Bouncy', '弹跳'], snappy: ['Snappy', '轻快'], gentle: ['Gentle', '柔和'],
    floaty: ['Floaty', '漂浮'], critical: ['Critical', '临界'], custom: ['Custom', '自定义'],
    delay: ['Delay', '延迟'], duration: ['Duration', '时长']
  };
  const hues = ['#d8f47f', '#ffce69', '#ff997c', '#bca2f7', '#83e3d3', '#9bc3ff', '#ff9ec5'];
  const { escape: esc } = output;
  const seconds = ms => (ms / 1000).toFixed(2);
  const precise = ms => ms % 10 ? (ms / 1000).toFixed(3) : seconds(ms);

  function view(state) {
    const { project, selected, side } = state;
    const picked = project.tracks.find(t => t.id === selected);
    const tr = (en, zh) => state.lang === 'zh' ? zh : en;
    const name = key => names[key] ? tr(...names[key]) : key;
    const label = t => t.name || name(t.asset);
    const button = (action, glyph, text, cls = '', extra = '', caption = '') =>
      `<button type="button" class="btn ${cls}" data-action="${action}" title="${esc(text)}" aria-label="${esc(text)}" ${extra}>${glyph ? icon(glyph) : ''}${caption}</button>`;
    const choose = (key, options, value, title, caption) => `<label class="choice" title="${title}">
      ${caption || ''}<select data-field="${key}" id="${key}" aria-label="${title}">
        ${options.map(([v, text]) => `<option value="${v}" ${v === value ? 'selected' : ''}>${text}</option>`).join('')}
      </select>${icon('down', 14)}
    </label>`;
    function field(key, value, title, min, max, step, prefix, suffix = '') {
      return `<label class="field" title="${title}">${prefix || ''}
        <input type="number" data-field="${key}" id="${key}" value="${value}" min="${min}" max="${max}" step="${step}" aria-label="${title}">${suffix ? `<span>${suffix}</span>` : ''}</label>`;
    }
    const slider = (key, value, step) => `<input class="slider" type="range" id="${key}-slider" data-field="${key}" min="${model.bounds[key][0]}" max="${model.bounds[key][1]}" step="${step}" value="${value}" aria-label="${name(key)}">`;
    function header() {
      return `<header>
        <div class="brand">
          <svg width="36" height="32" viewBox="0 0 36 32" stroke="currentColor" stroke-width="3" fill="none" aria-hidden="true">
            <g transform="skewX(-13) translate(3.6 0)">
              <ellipse cx="9" cy="16" rx="6.6" ry="12"/><ellipse cx="18" cy="16" rx="6.6" ry="12"/><ellipse cx="27" cy="16" rx="6.6" ry="12"/>
            </g>
          </svg>Springyard
        </div>
        <label class="project-title" title="${tr('Rename project', '重命名工程')}">
          <input id="name" data-field="name" maxlength="48" aria-label="${tr('Project name', '工程名称')}" value="${esc(project.name)}">${icon('edit', 14)}
        </label>
        <div class="history">
          ${button('undo','undo',tr('Undo','撤销') + ' (Ctrl Z)')}${button('redo','redo',tr('Redo','重做') + ' (Ctrl Shift Z)')}
        </div>
        <div class="actions">
          ${button('help','help',tr('Quick guide','快速指南'))}
          ${button('language','globe',tr('中文','English'),'language','',tr('中文','EN'))}
          <i></i>
          ${button('open','open',tr('Open project','打开工程') + ' (Ctrl O)', 'file-action','',`<span>${tr('Open','打开')}</span>`)}
          ${button('save','save',tr('Save project JSON','保存工程 JSON') + ' (Ctrl S)', 'file-action','',`<span>${tr('Save','保存')}</span>`)}
          ${button('export','export',tr('Export','导出'),'primary','',tr('Export','导出'))}
        </div>
      </header>`;
    }

    function stage() {
      return `<section class="workspace" aria-label="${tr('Preview','预览')}">
        <nav class="stage-tools">
          ${button('scenes','scenes',tr('Scenes','场景'),'scene-button','',tr('Scenes','场景') + icon('down',14))}
          <span class="spacer"></span>
          ${button('motion','motion',tr('Motion path · drag endpoints','运动路径 · 可拖动端点'),'','aria-pressed="' + state.motion + '"')}
          ${button('grid','grid',tr('Grid','网格'),'','aria-pressed="' + state.grid + '"')}
          ${button('expand',state.expanded ? 'collapse' : 'expand',tr('Focus preview','专注预览') + ' (F)')}
        </nav>
        <div class="canvas-fit">
          <div class="frame ${project.background === 'transparent' ? 'checker' : ''}">
            ${art.scene(project)}
            <svg id="guides" viewBox="0 0 960 540" aria-hidden="true"></svg>
          </div>
        </div>
      </section>`;
    }

    function transport() {
      const loop = project.loop;
      return `<div class="transport">
        ${button('start','start',tr('Start','开头') + ' (Home)')}
        ${button('play',state.playing ? 'pause' : 'play',tr('Play / pause','播放 / 暂停') + ' (Space)','play')}
        ${button('end','end',tr('End','结尾') + ' (End)')}
        <label class="loop choice" title="${name(loop)}">
          ${icon(loop)}<select id="loop" data-field="loop" aria-label="${tr('Repeat mode','循环方式')}">
            ${['once','repeat','alternate'].map(key => `<option value="${key}" ${loop === key ? 'selected' : ''}>${name(key)}</option>`).join('')}
          </select>
        </label>
        <div class="clock">
          <output id="now">${seconds(state.time)}</output><span>/</span>
          ${field('length',precise(project.duration),tr('Clip length · retime all layers','总时长 · 等比调整所有图层'),.25,12,.01,'','s')}
        </div>
        <span class="spacer"></span>
        ${choose('speed', [.25,.5,1,1.5,2].map(s => [s, s + '×']), state.speed, tr('Preview speed','预览倍速'))}
      </div>`;
    }

    function ruler() {
      return `<div class="ruler">
        <div class="layer-title">
          ${icon('layers',16)}${tr('Layers','图层')}
          ${button('add','add',tr('Add layer','添加图层'),'add',project.tracks.length >= model.MAX_TRACKS ? 'disabled' : '')}
        </div>
        <div class="ticks">
          ${Array.from({length:7}, (_,i) => `<span style="left:${100*i/6}%">${model.round(project.duration*i/6000)}s</span>`).join('')}
          <input id="seek" type="range" min="0" max="${project.duration}" value="${state.time}" step="1" aria-label="${tr('Playhead in milliseconds','播放头（毫秒）')}">
        </div>
      </div>`;
    }

    function layerRows() {
      return project.tracks.map((layer,index) => {
        const active = layer.id === selected;
        return `<div class="row ${active ? 'active' : ''} ${layer.visible ? '' : 'muted'}" data-row="${layer.id}" style="--hue:${hues[index%hues.length]}">
          <div class="layer-heading">
            <button type="button" class="layer-name" data-action="select" aria-pressed="${active}" title="${esc(label(layer))}">
              <span class="layer-thumb">${art.thumbnail(layer.asset,'list-' + layer.id)}</span>
              <span>${esc(label(layer))}</span>
            </button>
            ${button('visible',layer.visible ? 'eye' : 'hidden',layer.visible ? tr('Hide','隐藏') : tr('Show','显示'))}
          </div>
          <div class="lane">
            <div class="clip" data-trim="move" title="${tr('Drag to move · drag edges to trim','拖动以平移 · 拖动两端调整时间')}">
              <i data-trim="left"></i>
              <svg viewBox="0 0 200 20" preserveAspectRatio="none"><path fill="none" stroke="currentColor" stroke-width="1.25" vector-effect="non-scaling-stroke"/></svg>
              <i data-trim="right"></i>
            </div>
          </div>
        </div>`;
      }).join('');
    }

    function timeline() {
      return `<section class="timeline" aria-label="${tr('Timeline','时间线')}">
        ${transport()}
        <div class="tracks">
          ${ruler()}<div id="rows">${layerRows()}</div>
          <div class="cursor-line"><div id="cursor"></div></div>
        </div>
      </section>`;
    }

    function inspector() {
      const values = picked[side];
      const spring = Object.keys(model.springs).find(key =>
        model.dynamics.every(field => model.springs[key][field] === picked[field])) || 'custom';
      return `<aside aria-label="${tr('Layer inspector','图层属性')}">
        <div class="inspector-title">
          <div class="thumb">${art.thumbnail(picked.asset,'pick')}</div>
          <label title="${tr('Rename layer','重命名图层')}">
            <input id="label" data-field="label" maxlength="48" value="${esc(label(picked))}" aria-label="${tr('Layer name','图层名称')}">
            ${icon('edit',14)}
          </label>
          ${button('more','more',tr('Layer actions','图层操作'))}
        </div>
        <section>
          <div class="section-heading">
            <h2>${tr('Transform','变换')}</h2>
            ${button('swap','swap',tr('Swap endpoints','交换起点与终点'))}
            <div class="segmented">
              ${['from','to'].map(k => button(k,'',k === 'from' ? tr('From','起点') : tr('To','终点'),
                '', 'aria-pressed="' + (side === k) + '"', k === 'from' ? tr('From','起点') : tr('To','终点'))).join('')}
            </div>
          </div>
          <div class="pose-grid">
            ${['x','y','rotation','scale'].map(k => {
              const pos = k === 'x' || k === 'y';
              return field(k, values[k], pos ? k.toUpperCase() : name(k), ...model.bounds[k], 1,
                pos ? `<span>${k.toUpperCase()}</span>` : icon(k,16), pos ? '' : k==='rotation' ? '°' : '%');
            }).join('')}
          </div>
          <div class="parameter">
            <label for="opacity">${name('opacity')}</label>
            ${slider('opacity',values.opacity,1)}
            ${field('opacity',values.opacity,name('opacity'),0,100,1,'','%')}
          </div>
        </section>
        <section>
          <div class="section-heading">
            <h2>${tr('Spring','弹簧')}</h2>
            ${button('replay','replay',tr('Replay layer from its start','从当前图层起点重播'))}
            ${choose('spring', [...(spring === 'custom' ? ['custom'] : []),...Object.keys(model.springs)].map(k => [k,name(k)]), spring, tr('Spring preset','弹簧预设'))}
          </div>
          <div id="graph" title="${tr('Drag to scrub this spring','拖动查看弹簧运动')}">
            <svg viewBox="0 0 300 112" preserveAspectRatio="none" aria-hidden="true">
              <defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
                <stop stop-color="#dafa67" stop-opacity=".19"/><stop offset="1" stop-color="#dafa67" stop-opacity="0"/>
              </linearGradient></defs>
              <path id="target" stroke="#7b806d" stroke-dasharray="4 5"/>
              <path id="fill" fill="url(#area)"/>
              <path id="wave" stroke="currentColor" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
              <path id="wedge" stroke="currentColor" stroke-dasharray="3 4" opacity=".65"/>
              <circle id="sample" fill="currentColor" r="4.6" stroke="#18191d" stroke-width="2"/>
            </svg>
          </div>
          <div class="sliders">
            ${model.dynamics.map(k => {
              const step = k === 'mass' ? .05 : 1;
              return `<div class="parameter"><label for="${k}">${name(k)}</label>
                ${slider(k,picked[k],step)}
                ${field(k,picked[k],name(k), ...model.bounds[k],step)}
              </div>`;
            }).join('')}
          </div>
        </section>
        <section>
          <div class="section-heading"><h2>${tr('Timing','时间设置')}</h2>${icon('time',17)}</div>
          <div class="pose-grid timing">
            ${['delay','duration'].map(k => {
              const limit = k === 'delay' ? model.MAX_MS - picked.duration : model.MAX_MS - picked.delay;
              return `<div><label for="${k}">${name(k)}</label>
                ${field(k,precise(picked[k]),name(k),k === 'delay' ? 0 : .1,limit / 1000,.01,'','s')}</div>`;
            }).join('')}
          </div>
        </section>
      </aside>`;
    }

    function dialog(key) {
      const wrap = (title, content) => `<div class="sheet-heading">
        <h2 id="dialog-title">${esc(title)}</h2>${button('close','close',tr('Close','关闭'))}
      </div>${content}`;
      const option = (k, glyph, heading, desc = '', disabled = false) =>
        `<button class="option" data-action="${k}" ${disabled ? 'disabled' : ''}>${icon(glyph,21)}
          <span>${heading}${desc ? `<small>${desc}</small>` : ''}</span>
          ${k.startsWith('download') || k === 'save' ? icon('download') : ''}</button>`;
      if (key === 'scenes') {
        return wrap(tr('Scenes','场景'), `
          <label class="rename"><span>${tr('Project name','工程名称')}</span>
            <input maxlength="48" data-field="name" value="${esc(project.name)}">
          </label>
          <div class="background-picker">${tr('Change background only','仅替换背景')}
            ${choose('background',model.backgrounds.map(k => [k,name(k)]),project.background,tr('Background','背景'))}
          </div>
          <h3>${tr('Start from a preset','从预设开始')}</h3>
          <div class="scene-library">
          ${model.backgrounds.slice(0,4).map(bg => {
            const scene = model.preset(bg);
            return `<button data-action="preset" data-value="${bg}">
              ${art.scene(scene, 'lib-' + bg)}<span>${name(bg)}</span></button>`;
          }).join('')}
          </div>
          <p>${tr('A preset replaces the whole scene. Use Undo to go back.', '选择预设会替换整个场景，可通过撤销恢复。')}</p>`);
      }
      if (key === 'add') {
        return wrap(tr('Add a layer','添加图层'), `<div class="library">${model.assets.map(key =>
          `<button data-action="insert" data-value="${key}">${art.thumbnail(key,'kit-'+key)}
            <span>${name(key)}</span></button>`).join('')}</div>`);
      }
      if (key === 'more') {
        const index = project.tracks.indexOf(picked);
        return wrap(label(picked), `<div class="options">
          ${option('duplicate','duplicate',tr('Duplicate','复制图层'),'',project.tracks.length >= model.MAX_TRACKS)}
          ${option('raise','raise',tr('Bring forward','上移一层'),'',index === 0)}
          ${option('lower','lower',tr('Send backward','下移一层'),'',index === project.tracks.length-1)}
          ${option('remove','remove',tr('Delete layer','删除图层'),'',project.tracks.length <= 1)}
        </div>`);
      }
      if (key === 'export') {
        return wrap(tr('Export','导出'), `<div class="options">
          ${option('download-html','code',tr('Standalone HTML','独立 HTML'),tr('Animated SVG and CSS in one file. No JavaScript.','单个文件内嵌 SVG 与 CSS，无 JavaScript。'))}
          ${option('save','file',tr('Editable JSON','可编辑 JSON'),tr('Reopen in Springyard to continue editing.', '可重新导入 Springyard 继续编辑。'))}
          <h3>${tr('Embed in a page','嵌入网页')}</h3>
          ${option('download-css','spring',tr('Animation CSS','动画 CSS'),tr('Link this stylesheet to the page.', '在页面中引入此样式表。'))}
          ${option('download-svg','scenes',tr('Inline SVG markup','内联 SVG 标记'),tr('Paste into the same page, not an image tag.', '将内容粘贴到同一页面中，不要使用图片标签。'))}
        </div><p>${tr('Playback is 1×. With reduced motion, the final pose is shown.', '导出按原速播放。系统偏好减少动效时显示终点姿态。')}</p>`);
      }
      return wrap(tr('Quick guide','快速指南'), `<div class="guide">
        <h3>${tr('Position a part','摆放零件')}</h3>
        <p>${tr('Pick a layer, then choose From or To. Drag the artwork to place that endpoint, or enter values. The path tool reveals both draggable handles. Hold Shift while dragging the artwork to move both poses.', '选择图层及起点或终点。拖动画面中的零件设置该位置，或输入数值。开启运动路径可直接拖动两个端点。按住 Shift 拖动零件可同时移动两端。')}</p>
        <h3>${tr('Tune the spring','调节弹簧')}</h3>
        <p>${tr('More stiffness speeds up the response. Damping quiets the bounce; mass slows it down. The last 20% gently lands on the target. Drag the graph to inspect any point.', '提高刚度可加快响应。阻尼抑制震荡，质量增加则响应变慢。最后 20% 平滑落到目标。拖动曲线查看任一时刻。')}</p>
        <h3>${tr('Arrange the timing','编排时间')}</h3>
        <p>${tr('Drag a clip to shift its delay, or trim its edges. Change the total beside the play button to stretch all layers. Save JSON to keep a portable copy.', '拖动色块调整延迟，拖动两端更改时长。修改播放键旁的总时长可等比拉伸所有图层。保存 JSON 可获得便携副本。')}</p>
        <div class="shortcuts">${[
          ['Space',tr('Play / pause','播放或暂停')],['F',tr('Focus preview','专注预览')],
          ['← / →',tr('Step 16 ms · Shift 100 ms','步进 16 毫秒 · Shift 100 毫秒')],
          ['Ctrl Z',tr('Undo','撤销')],['Ctrl S',tr('Save project','保存工程')],
          ['Ctrl O',tr('Open project','打开工程')],['Ctrl D',tr('Duplicate layer','复制图层')]
        ].map(([key,meaning]) => `<div>${meaning}<kbd>${key}</kbd></div>`).join('')}</div>
      </div>`);
    }

    return { shell: () => header() + stage() + timeline() + inspector(), dialog, inspector,
      layerRows, ruler, transport, tr, name, label };
  }

  root.SpringyardUI = { view, icon, precise, seconds };
})(globalThis, Springyard, SpringyardArt, SpringyardExport);
