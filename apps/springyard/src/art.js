/* Original ink-and-paper parts. All moving geometry is local to its pivot (0, 0).
 * No remote images, fonts, filters, or dependencies are needed for playback. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SpringyardArt = factory();
})(globalThis, function () {
  'use strict';
  const ink = '#172345', paper = '#fff6d9', gold = '#ffbf47', orange = '#ff6545';
  const repeat = (count, fn) => Array.from({ length: count }, (_, i) => fn(i)).join('');
  const dots = (points, fill, radius = 3) => points.map(([x, y, r = radius]) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="none"/>`).join('');
  const star = (x, y, s, fill = '#ffdf65', turn = 0) => `
    <path transform="translate(${x} ${y}) scale(${s}) rotate(${turn})" fill="${fill}" stroke="${ink}" stroke-width="3.5"
      d="M0-33Q4-6 24 0Q4 5 0 33Q-4 6-24 0Q-4-4 0-33Z"/>`;
  const screw = (x, y, r, angle = 45) => `
    <g transform="translate(${x} ${y}) rotate(${angle})" stroke-width="${r / 3}">
      <circle r="${r}" fill="${paper}"/><path d="M-${r * .54} 0H${r * .54}"/>
    </g>`;
  const g = (content, width = 5) => `<g stroke="${ink}" stroke-width="${width}" stroke-linejoin="round"
    stroke-linecap="round" fill="none">${content}</g>`;
  const ids = (text, ns) => text.replaceAll('@', ns + '-');
  const defs = `<defs>
    <linearGradient id="@sky" x2="0" y2="1">
      <stop stop-color="#2b3890"/><stop offset=".47" stop-color="#506bdf"/>
      <stop offset=".82" stop-color="#86bcfa"/><stop offset="1" stop-color="#ffd3b8"/>
    </linearGradient>
    <linearGradient id="@day" x2="0" y2="1">
      <stop stop-color="#69cece"/><stop offset="1" stop-color="#c6f6db"/>
    </linearGradient>
    <radialGradient id="@board" r=".75">
      <stop stop-color="#316176"/><stop offset="1" stop-color="#173244"/>
    </radialGradient>
    <pattern id="@tone" width="8" height="8" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.5" fill="${ink}"/><circle cx="6" cy="6" r="1.5" fill="${ink}"/>
    </pattern>
    <pattern id="@grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M0 40V0H40" fill="none" stroke="#a5d9dc" stroke-width="1.4"/>
      <path d="M16 20H24M20 16V24" stroke="#a5d9dc" stroke-width=".7"/>
    </pattern>
    <pattern id="@stripe" width="26" height="28" patternUnits="userSpaceOnUse">
      <path d="M-12 28 2 0H14L0 28M14 28 28 0H40L26 28" fill="${gold}"/>
    </pattern>
  </defs>`;

  const rocket = g(`
    <!-- Double flame and engine bell -->
    <path fill="#ff6940" d="M-44 155Q-88 207-40 266L-38 238Q-32 310 0 368Q0 316 31 274L43 247L45 265Q88 209 43 155Z"/>
    <path fill="#ffcb45" stroke="none" d="M-38 169Q-66 211-40 241L-35 214Q-14 252-4 321Q12 258 34 218L38 239Q56 205 35 170Z"/>
    <path fill="#fff6c6" stroke="none" d="M-23 176L-18 207L-13 196L0 258L13 198L18 210L24 176Z"/>
    <path stroke="${paper}" stroke-width="6" d="M-70 194L-74 243M69 227L59 272M-50 274L-42 305M31 311L20 343"/>
    <path fill="#536084" d="M-45 121L-62 174Q0 192 62 174L45 121Z"/>
    <path fill="#343d61" stroke="none" d="M24 132L24 182L59 172L44 126Z"/>
    <path d="M-46 166L-38 145M-25 169L-21 150M44 166L36 145M24 169L20 150M0 173V150" stroke-width="4"/>
    <!-- Fins -->
    ${[-1, 1].map(side => `<g transform="scale(${side} 1)">
      <path fill="#dc3041" d="M67 20Q151 40 146 171Q145 183 136 172Q99 123 53 127Z"/>
      <path fill="#ff6946" stroke-width="3" d="M66 22Q117 33 136 100Q145 129 146 160Q113 87 68 99Z"/>
      <path d="M100 52Q121 72 128 102" stroke="#ffb974" stroke-width="6"/>
      <path fill="url(#@tone)" opacity=".4" stroke="none" d="M61 112Q101 91 135 163Q100 120 60 124Z"/>
    </g>`).join('')}
    <path fill="${gold}" d="M-71 113L-62 143Q0 163 62 143L71 113Z"/>
    <path fill="#ec7840" stroke="none" d="M19 130L17 150L60 142L66 124Z"/>
    <!-- Shell and cast shadow -->
    <path fill="${paper}" d="M0-227C-102-157-127-12-61 124Q0 146 61 124C127-12 102-157 0-227Z"/>
    <path fill="#a2cada" stroke="none" d="M23-195C81-118 85 31 17 132L59 122C113 14 106-110 23-195Z"/>
    <path fill="url(#@tone)" opacity=".29" stroke="none" d="M24-190Q129-59 59 122L31 128Q111-23 24-190Z"/>
    <path fill="#fffef2" stroke="none" d="M-80 1Q-74-81-24-148Q-69-37-61 29Q-74 39-80 1Z"/>
    <path d="M-78 54Q-21 82 79 55" stroke-width="3.5"/>
    <path fill="#ff573d" d="M-76-127Q-50-196 0-227Q53-189 76-127Q0-94-76-127Z"/>
    <path fill="#dc3041" stroke="none" d="M0-224Q32-201 73-128L41-118Q34-183 0-224Z"/>
    <path d="M-46-148Q-38-169-20-186" stroke="#ffb175" stroke-width="10"/>
    <circle cx="-15" cy="-194" r="4" fill="#ffe0af" stroke="none"/>
    <path d="M-82-108Q0-73 82-108" stroke-width="3"/>
    ${dots([[-66,-108],[-37,-100],[0,-97],[37,-100],[66,-108],[-62,68],[62,68],[-45,74],[45,74]], ink, 2.6)}
    <!-- Copper bezel with four screws and curved glass -->
    <g transform="translate(-8 -21)">
      <circle r="64" cy="6" fill="#6483a4" stroke-width="3"/>
      <circle r="64" fill="#ffb53a"/>
      <path d="M-59 0A59 59 0 0 1 53-25" stroke="#fff19b" stroke-width="5"/>
      <circle r="48" fill="#263363" stroke-width="4"/>
      <circle r="42" cy="3" fill="#48c0e0" stroke-width="3"/>
      <path d="M-40 8A40 40 0 0 0 41 0Q22 39-40 8Z" fill="#456acf" stroke="none"/>
      <path d="M-29-2Q-23-22-6-24M8-24L10-23" stroke="#f7ffec" stroke-width="9"/>
      <path d="M-20 17L16-16" stroke="#b6fcff" stroke-width="6"/>
      ${screw(0,-56,5)}${screw(56,0,5,-30)}${screw(0,56,5)}${screw(-56,0,5,75)}
    </g>
    <path fill="#fb4e40" d="M-8 52Q-36 73-10 166Q-5 185 3 164Q26 71-8 52Z" stroke-width="4"/>
    <path d="M-11 70Q-16 88-12 116" stroke="#ffbd76" stroke-width="6"/>
    <path d="M-62 94L-33 102M60 94L29 103M-57 105L-32 112M55 105L29 113" stroke="#ee593d" stroke-width="5"/>
  `, 6);

  const saturn = g(`
    <ellipse rx="124" ry="24" fill="#ffa242"/>
    <ellipse rx="92" ry="13" fill="#536cd3"/>
    <circle r="68" fill="#ffa969"/>
    <path fill="#fa7e62" stroke="none" d="M-30-59A66 66 0 0 1 21 62L-30 58Q48 21-30-59"/>
    <path d="M-54-39Q-9-21 44-50L55-37Q-14-7-61-28Z" fill="#ffd785" stroke="none"/>
    <path d="M-52-32Q-45-45-29-53" stroke="#fff2b3" stroke-width="7"/>
    <path d="M-52 36Q-5 52 54 37L41 50Q11 62-40 52Z" fill="#ffdc94" stroke="none"/>
    <path d="M-124 0C-123 33 123 33 124 0L121 5C118 46-118 46-121 5Z" fill="#ed6550" stroke-width="3"/>
    <path d="M-124 0C-124 30 124 30 124 0Q123-10 88-16L90-3C110 13-110 13-90-3L-88-16Q-123-10-124 0Z" fill="#ffdb5e" stroke-width="4"/>
    <path d="M-111 0Q-105 12-34 15M48 14L79 11" stroke="${paper}" stroke-width="4"/>
    ${dots([[23,-13],[37,-21,2],[44,-9,4],[-22,35,2],[-32,39,2]],'#cb534c')}
  `, 4.5);

  const moon = g(`
    <circle r="53" fill="#d3c7ff"/>
    <path fill="#978fdc" stroke="none" d="M4-50A51 51 0 0 1-23 45Q54 7 4-50Z"/>
    <path d="M-41-12Q-34-35-14-40" stroke="#fff1f5" stroke-width="6"/>
    <g fill="#8d79c7" stroke-width="2.5">
      <ellipse rx="12" ry="9" cx="-16" cy="11" transform="rotate(-30)"/>
      <circle r="8" cx="16" cy="-27"/><ellipse cx="20" cy="23" rx="7" ry="5"/>
    </g>${dots([[4,1],[-21,-14,4],[-11,-22,2],[27,5,2],[-30,18,3]], '#7366ad')}
  `);
  const stars = [
    star(-393, 35, .9), star(-165, -151, .7, paper, -4), star(348, -143, 1.12),
    star(272, -106, .45, paper), star(185, 111, .88), star(120, 129, .35, paper),
    star(-193, 42, .45), star(-114, -180, .27), star(395, 149, .52, paper)
  ].join('');

  function orbit() {
    const specks = repeat(82, i => {
      const x = ((i * 313 + i * i * 93) % 943) + 8;
      const y = ((47 * i * i + 33 * i + 69) % 389) + 10;
      return `<circle cx="${x}" cy="${y}" r="${i % 3 + .9}"/>`;
    });
    return `<rect width="960" height="540" fill="url(#@sky)"/>
      <g fill="#fff6d3" opacity=".81">${specks}</g>
      <g stroke="#b8dbff" stroke-linecap="round" fill="none" stroke-width="3" opacity=".76">
        <path d="M-8 315Q150 310 334 228T739-13M679 572Q696 369 992 139" stroke-dasharray="3 12"/>
        <path d="M624 438L727 337M765 193L793 166M308 214L407 110M237 340L269 307M450 63L517-6M120 56L163 17M888 195L918 166"/>
        <path d="M218 417L331 300M668 335L702 301M446 499L553 393M244 82L338-7" stroke-width="7"/>
      </g>
      <g fill="#90b5fc" stroke="${ink}" stroke-width="4">
        <path d="M-10 307Q48 290 70 351Q96 330 124 370Q217 327 245 433Q312 420 338 479Q401 435 427 488Q482 431 540 488Q573 396 652 440Q681 374 745 404Q780 355 850 372Q858 319 918 338Q948 304 977 301V557H-10Z"/>
      </g>
      <g fill="#d7e6ff" stroke="${ink}" stroke-width="4.5" stroke-linejoin="round">
        <path d="M-8 371Q45 352 80 411Q136 354 197 419Q241 406 280 463Q307 446 336 480Q406 468 424 510Q471 479 524 494Q572 422 623 477Q681 406 758 449Q771 394 834 407Q891 328 971 378V561H-8Z"/>
        <path fill="${paper}" d="M-4 414Q52 406 82 453Q152 404 192 481Q243 460 265 494Q334 462 377 536Q407 510 446 528Q492 487 537 515Q572 465 623 509Q679 440 734 490Q773 423 852 458Q881 393 930 412Q946 392 974 389V570H-4Z"/>
      </g>
      <path fill="#ffd48e" d="M0 463Q51 453 71 500Q126 455 163 521Q225 490 265 535Q307 510 343 540H0ZM960 463Q919 445 898 489Q827 457 794 511Q754 490 717 530L657 540H960Z"/>
      <path d="M14 389Q47 381 65 414M106 435Q140 422 162 446M852 429Q860 401 891 395M684 462Q710 453 729 469M784 383Q798 373 817 377" fill="none" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>`;
  }

  const bee = g(`
    <path d="M-93-32Q-204-180-123-181Q-44-182-6-53L-36-24Z" fill="#99ddf8"/>
    <path d="M-54-45Q-115-196-9-189Q51-181 5-50Z" fill="#ebffff"/>
    <path d="M-29-68Q-69-152-27-160M-89-71Q-142-125-129-145" stroke="#56b9d4" stroke-width="8"/>
    <path d="M29-35Q45-109 89-126M71-36Q113-101 155-90M-54 56Q-40 116-67 124M8 69Q27 148 5 143M69 65Q106 116 119 79" stroke-width="10"/>
    ${dots([[90,-126,11],[156,-91,11],[-67,124,10],[4,142,10],[119,79,10]],ink)}
    <path d="M-111-4L-173-14L-117 28Z" fill="${ink}"/>
    <path fill="#ffbe3d" d="M-144-3Q-116-96-1-81C159-78 160 60 54 89Q-86 115-144-3Z"/>
    <path fill="#ec8435" stroke="none" d="M-128 13Q-37 120 99 59Q70 105-22 86Q-95 71-128 13Z"/>
    <path fill="#302d47" d="M-91-60Q-118-16-87 58L-60 72Q-98 6-59-74ZM-7-81Q-68-14-23 88L17 91Q-47-11 24-78Z"/>
    <path d="M-85-51Q-68-67-32-67" stroke="#fff3bb" stroke-width="8"/>
    <ellipse cx="85" cy="22" rx="25" ry="14" fill="#ff8655" stroke="none"/>
    <ellipse cx="66" cy="-10" rx="12" ry="17" fill="${ink}"/>
    <circle cx="70" cy="-16" r="5" fill="#fff" stroke="none"/>
    <path d="M90 5Q110 17 119-1"/>
  `, 6);
  const daisy = g(`
    <path d="M-8 43Q-33 123 23 243H41Q-13 128 9 57Z" fill="#73c459"/>
    <path d="M0 179Q-85 175-82 104Q-17 104 0 179ZM1 145Q26 91 76 109Q78 160 1 145Z" fill="#6dc576"/>
    <path d="M-7 169L-55 126M9 141L56 119" stroke-width="3"/>
    ${repeat(9, i => `<path transform="rotate(${40 * i})" fill="${paper}" stroke-width="4" d="M-14-18Q-63-99-4-104Q55-105 18-20Z"/>`)}
    <circle r="44" fill="${gold}"/><path d="M-28-6Q-24-25-7-28" stroke="#fff1a2" stroke-width="8"/>
    ${dots([[20,4,5],[4,18,6],[19,21]],'#d56930')}
  `);
  const cloud = g(`<path fill="${paper}" d="M-113 30Q-119-3-78-4Q-69-49-35-35Q3-109 54-34Q96-33 98-2Q133 4 115 30Z"/>
    <path fill="#b6ddea" stroke="none" d="M-95 27Q-65 4-43 22Q-10-14 28 6Q75-12 83 12Q102 5 112 27Z"/>
    <path d="M-15-36Q4-58 22-33" stroke-width="4"/>`, 4);
  const pollen = star(-191, -147, 1.1) + star(207, -110, .8, paper) + star(133, 100, .5) +
    star(-312, 30, .6, paper) + g(dots([[-180,-76,10],[150,-130,6],[-200,95,8],[231,-55,9],[-284,50,5]],'#fff092'));
  function meadow() {
    return `<rect width="960" height="540" fill="url(#@day)"/>
      ${g(`<g transform="translate(829 86)" stroke="#fff6bb" stroke-width="8">
        ${repeat(14, i => `<path transform="rotate(${i * 360 / 14})" d="M0 93V110"/>`)}
        <circle r="71" fill="#ffca53"/></g>
        <path d="M-20 208C84 93 183 347 273 208S49 204 378 329" stroke-dasharray="9 14" stroke-width="4"/>
        <path fill="#97da7b" d="M-7 297Q94 232 258 364Q368 269 534 389Q804 227 977 336V560H-7Z"/>
        <path fill="#55ba84" d="M-7 310Q204 418 437 409Q830 416 974 284V560H-7Z"/>
        <path fill="#319382" d="M-7 392Q130 348 387 468Q591 537 974 396V560H-7Z"/>
        <path stroke="#2e776b" d="M170 389l-16-10m10-2v-8M435 451l-12-12m18 8 4-13M581 383l-12-10m22 8 6-13"/>
        ${dots([[89,329,7],[116,345,5],[381,406,7],[751,408,8],[609,428,5],[479,451,6],[673,418,8]],paper)}`,4)}
      <g transform="translate(61 505) rotate(28) scale(.87)">${daisy}</g>
      <g transform="translate(223 510) rotate(-9) scale(.46)">${daisy}</g>
      <g transform="translate(935 492) rotate(25) scale(.65)">${daisy}</g>`;
  }

  function wheel(teeth, paint, core) {
    const h = Math.round(236 / teeth);
    return g(`<circle r="124" fill="#111c38" opacity=".4" stroke="none" cy="12"/>
      <circle r="111" fill="${paint}"/>
      ${repeat(teeth, i => `<path fill="${paint}" transform="rotate(${i * 360 / teeth})" d="M-${h} -105L-${h - 4} -134H${h - 4}L${h} -105"/>`)}
      <circle r="87" fill="${core}" stroke-width="6"/>
      <circle r="74" fill="${paper}" stroke-width="3"/>
      ${repeat(32, i => `<path transform="rotate(${i * 11.25})" d="M0-69v${i % 4 ? 7 : 15}" stroke-width="${i % 4 ? 2 : 4}"/>`)}
      <circle r="39" fill="${paint}"/><circle r="20" fill="${core}"/>
      ${repeat(6, i => `<g transform="rotate(${i * 60})">${screw(0,-98,6)}</g>`)}`);
  }

  const dial = g(`
    <path d="M-15 50L0 -98L15 50Q0 68-15 50Z" fill="${orange}"/>
    <circle r="22" fill="${gold}"/>${screw(0,0,13)}
  `);
  const bolt = g(`
    <path d="M-4-95L-70 22H-9L-30 109L76-27H23L53-95Z" transform="translate(5 8)" fill="${ink}"/>
    <path d="M-4-95L-70 22H-9L-30 109L76-27H23L53-95Z" fill="#ffcd4d"/>
    <path d="M4-79L-43 9" stroke-width="10" stroke="${paper}"/>
  `);
  function workshop() {
    return `<rect width="960" height="540" fill="url(#@board)"/>
      <rect width="960" height="540" fill="url(#@grid)" opacity=".26"/>
      <g fill="none" stroke="#95d6d8" opacity=".64" stroke-width="2">
        <circle cx="480" cy="267" r="204" stroke-dasharray="4 8"/>
        <circle cx="480" cy="267" r="184"/><circle cx="211" cy="180" r="147" stroke-dasharray="5 7"/>
        <path d="M0 267H960M480 0V540M211 0V540M0 180H960" stroke-dasharray="16 8 4 8"/>
        <path d="M92 381H254L298 344M94 402H211M92 422H160M650 181L716 115H851M741 138H851M741 156H788"/>
        <circle cx="303" cy="341" r="7"/><circle cx="646" cy="186" r="7"/>
      </g>
      ${g(`<path fill="#283d52" d="M-7-8H967V31H-7ZM-7 510H967V550H-7Z"/>
        <path fill="url(#@stripe)" d="M58 0H902V22H58ZM58 518H902V540H58Z" stroke="none"/>
        ${screw(25,14,10)}${screw(935,14,10)}${screw(25,526,10)}${screw(935,526,10)}`)}
      ${star(860,237,.67)}${star(686,405,.53,paper)}${star(869,385,.97)}`;
  }

  const parts = {
    rocket, stars, saturn, moon, bee, daisy, pollen, cloud, bolt, dial,
    cog: wheel(14, gold, orange), gear: wheel(12, '#70dccf', '#42a3b1'),
    disc: g(`<circle r="84" fill="${orange}"/><path d="M-55-11Q-48-49-15-56" stroke-width="13" stroke="${paper}"/>`),
    box: g(`<rect x="-84" y="-84" width="168" height="168" rx="22" fill="#67dac6"/><path d="M-60-36V-60H-35" stroke-width="12" stroke="${paper}"/>`),
    diamond: g(`<path fill="#bfa5fb" d="M0-97L91 0L0 97L-91 0Z"/><path d="M-54 0L-8-52" stroke="${paper}" stroke-width="11"/>`),
    heart: g(`<path d="M0 91C-174-25-55-124 0-50C58-125 172-25 0 91Z" fill="#ff6480"/><path d="M-63-20Q-62-44-39-46" stroke="${paper}" stroke-width="11"/>`)
  };
  const backdrops = {
    orbit: orbit(), meadow: meadow(), workshop: workshop(),
    paper: '<rect width="960" height="540" fill="#ffefc9"/>', transparent: ''
  };

  function scene(project, ns = 'sy') {
    return `<svg class="sy-stage" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540">
      ${ids(defs + backdrops[project.background], ns)}
      ${[...project.tracks].reverse().map(t =>
        `<g data-track="${t.id}" class="sy-part sy-${t.id}"${t.visible ? '' : ' display="none"'}>${ids(parts[t.asset], ns)}</g>`
      ).join('')}
    </svg>`;
  }

  const boxes = { rocket: '-273 -244 546 620', stars: '-450 -450 900 900', saturn: '-137 -137 274 274',
    moon: '-68 -68 136 136', bee: '-192 -212 384 384', pollen: '-359 -359 718 718',
    daisy: '-135 -132 270 270', dial: '-100 -100 200 200' };
  function thumbnail(asset, ns) {
    const detail = asset === 'stars' || asset === 'pollen'
      ? star(-36, 17, 1.9) + star(47, -43, 1, paper) + star(45, 50, .72)
      : parts[asset];
    return `<svg viewBox="${asset === 'stars' || asset === 'pollen' ? '-103 -103 206 206' :
      boxes[asset] || '-148 -148 296 296'}" aria-hidden="true">${ids(
      (detail.includes('@') ? defs : '') + detail, ns)}</svg>`;
  }
  return { scene, thumbnail };
});
