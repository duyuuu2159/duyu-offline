/* Original, resolution-independent cut-paper artwork. No font, image or CDN requests. */
(function(root) {
  "use strict";
  const ink="#0e394c",paper="#fff3cf";
  const colors=["#fc6435","#895de1","#f8cd3f"];
  const shapes=[
    '<circle r="6"/>',
    '<path d="M0 -7L7 0 0 7 -7 0Z"/>',
    '<path d="M0 -7L7 6H-7Z"/>'
  ];
  const paths={
    sun:"M12 2V5M12 19V22M2 12H5M19 12H22M5 5L7 7M17 17L19 19M5 19L7 17M17 7L19 5 M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12",
    map:"M3 6L9 3 15 6 21 3V18L15 21 9 18 3 21ZM9 3V18M15 6V21",
    help:"M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12 M9 9A3 3 0 1 1 13 12Q12 12 12 14M12 17H12.1",
    on:"M3 9H7L12 5V19L7 15H3Z M15 9Q18 12 15 15M18 6Q24 12 18 18",
    off:"M3 9H7L12 5V19L7 15H3ZM16 10L21 15M16 15L21 10",
    back:"M14 6L8 12 14 18",forward:"M10 6L16 12 10 18",
    sail:"M2 17H22L18 21H6ZM11 14V3L4 14ZM14 14V6L20 14Z",
    star:"M12 2L15 9 22 10 17 15 18 22 12 18 6 22 7 15 2 10 9 9Z",
    turn:"M4 11A8 8 0 1 1 9 20M4 5V11H10M12 8V12L15 14",
    wind:"M2 8H13C17 8 16 3 13 3Q11 3 11 5M4 12H19C23 12 22 7 19 7M2 16H14C18 16 17 21 14 21Q12 21 12 19",
    undo:"M9 4L3 10 9 16M3 10H14Q21 10 21 16V19",
    reset:"M4 10A8 8 0 1 1 5 16M4 4V10H10",
    bulb:"M9 17Q9 15 7 13A7 7 0 1 1 17 13Q15 15 15 17ZM10 21H14",
    share:"M15 9L9 15M7 11L4 14A4 4 0 0 0 10 20L13 17M11 7L14 4A4 4 0 0 1 20 10L17 13",
    close:"M5 5L19 19M19 5L5 19",stop:"M5 5H19V19H5Z",
    go:"M3 12H21M14 5L21 12 14 19"
  };
  function icon(name) {
    return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
  }
  const water=`<defs>
    <linearGradient id="depth" x2=".2" y2="1">
      <stop stop-color="#43adad"/><stop offset=".55" stop-color="#278ea0"/><stop offset="1" stop-color="#176e89"/>
    </linearGradient>
    <pattern id="grid" width="100" height="100" patternUnits="userSpaceOnUse">
      <path d="M0 100V0H100" stroke="#c4f5df" stroke-width="3" opacity=".38" fill="none"/>
      <path d="M0 10V0H10M90 0H100V10M0 90V100H10M90 100H100V90" stroke="#f7f9dc" stroke-width="2" opacity=".55" fill="none"/>
    </pattern>
    <pattern id="ripples" width="281" height="181" patternUnits="userSpaceOnUse">
      <g fill="none" stroke-linecap="round" stroke="#d8ffef">
        <path d="M38 53Q45 59 52 53Q59 59 66 53M164 149Q169 154 174 149Q179 154 184 149M195 41h11M212 41h5M68 123h13M72 128h18" stroke-width="2.8" opacity=".4"/>
        <path d="M130 80h11M125 85h19M220 104Q227 110 234 104Q241 110 248 104M15 156h17M35 156h5" stroke-width="2" opacity=".24"/>
      </g>
    </pattern>
  </defs>
  <path d="M0 0H700V700H0Z" fill="url(#depth)"/>
  <g fill="#afdcc0" opacity=".16">
    <path d="M0 0H350Q365 88 231 127T0 287Z"/>
    <path d="M700 386Q551 372 500 524T237 700H700Z"/>
    <path d="M700 0H552Q511 69 613 127T700 212Z"/>
  </g>
  <g fill="none" stroke="#f1fde4" stroke-width="2" opacity=".17">
    <path d="M0 237Q51 141 201 117T332 0 M0 213Q59 126 194 102T310 0M0 190Q55 107 191 89T291 0"/>
    <path d="M700 416Q569 400 520 544T339 700M700 438Q589 417 539 550T378 700M700 460Q595 444 557 563T414 700"/>
    <path d="M565 0Q541 68 625 107T700 186M594 0Q565 50 635 92T700 154"/>
  </g>
  <rect width="700" height="700" fill="url(#ripples)"/><rect width="700" height="700" fill="url(#grid)"/>`;
  function placed(at,content,attrs=""){
    const [x,y]=root.Sea.xy(at);
    return `<g transform="translate(${x*100+50} ${y*100+50})" ${attrs}>${content}</g>`;
  }
  function rock(at){
    const palm=`<path d="M3 -8Q9 -26 2 -32" stroke="#93562a" stroke-width="5" fill="none"/>
      <path d="M4 -29Q-18 -24 -16 -11Q-11 -19 4 -27Q-2 -9 11 -10Q11 -18 6 -27Q17 -24 25 -17Q25 -28 8 -32Q21 -37 24 -32Q20 -46 3 -34Q-10 -47 -20 -33Q-10 -36 4 -29" fill="#0c624f"/>
      <path d="M4 -31Q-9 -29 -16 -18Q-18 -32 4 -31M6 -31Q19 -25 23 -19Q26 -31 6 -31M4 -32Q10 -42 21 -38Q14 -47 4 -32" fill="#6cab59"/>`;
    return `<g transform="scale(${at%2?-1:1} 1)">
      <path fill="#0c5069" opacity=".54" d="M-43 12Q-44 -6 -13 -9L18 -5Q46 -3 43 22Q41 36 1 36T-43 12Z"/>
      <path d="M-40 9Q-38 -4 -23 -5L0 -14Q17 -16 21 -6Q42 -1 41 12Q47 25 14 29T-27 26Q-40 22 -40 9Z" fill="#80d6c4" stroke="#daf2d6" stroke-width="2"/>
      <path d="M-34 9Q-30 -5 -12 -7L19 -7Q38 -1 35 13Q27 29 -10 24T-34 9Z" fill="#e4a766"/>
      <path d="M-34 6Q-31 -6 -13 -11L14 -11Q32 -8 35 9Q31 21 -7 20T-34 6Z" fill="#f8d597"/>
      <path d="M-32 3L-23 -16 -14 -18 -7 -10 -2 8 -23 9Z" fill="#466274"/>
      <path d="M-32 3L-23 -16 -14 -18 -19 0Z" fill="#8da19f"/>
      ${at%3===1?'<path d="M-10 5L-5 -19 7 -30 22 -19 29 4 10 12Z" fill="#43586b"/><path d="M-10 5L-5 -19 7 -30 12 -8Z" fill="#809698"/><path d="M7 -30L22 -19 26 -6 12 -8Z" fill="#61747d"/>':palm}
      <path d="M-40 30h15m36 5h15m4 -2h5" stroke="#bde6d5" stroke-width="3" stroke-linecap="round"/>
    </g>`;
  }
  const star=`<circle fill="#ffe071" opacity=".17" r="36"/>
    <circle fill="none" stroke="#fdfaaf" stroke-width="2" stroke-dasharray="3 6" r="31"/>
    <path d="M0 -26L7 -9 26 -7 12 6 16 24 0 15 -16 24 -12 6 -26 -7 -7 -9Z" stroke="#73491c" stroke-linejoin="round" stroke-width="4" fill="#ffbd32"/>
    <path d="M0 -24L6 -8 23 -6 0 0 -14 21 -10 5 -23 -6 -6 -8Z" fill="#ffe888"/>
    <path d="M-15 -29v11m-6 -6h12M24 13v8m-4 -4h8" stroke="#fff6d1" stroke-width="3" stroke-linecap="round"/>`;
  function dock(id) {
    const c=colors[id];
    return `<ellipse rx="42" ry="13" cy="29" fill="#074d65" opacity=".52"/>
      <path d="M-39 28L-28 13H27L38 27V33H-39Z" fill="#c69057" stroke="${ink}" stroke-width="3"/>
      <path d="M-34 24H34M-30 18H31M-32 17V34M29 17V34" fill="none" stroke="#67492d" stroke-width="3" stroke-linecap="round"/>
      <path d="M-17 22L-12 -17H12L18 22Z" fill="${paper}" stroke="${ink}" stroke-width="3"/>
      <path d="M-13 -8H12L15 4H-14Z" fill="${c}"/>
      <path d="M-5 23V15A5 5 0 0 1 5 15V23Z" fill="${ink}"/>
      <path d="M-12 -18V-33H12V-18M-18 -17H18" stroke="${ink}" fill="#ffe68a" stroke-width="4" stroke-linecap="round"/>
      <path d="M-16 -33L0 -44 16 -33Z" stroke="${ink}" stroke-width="3" stroke-linejoin="round" fill="${c}"/>
      <path d="M12 -27L40 -36V-17Z" fill="#fff7b1" opacity=".5"/>
      <g transform="translate(-27 1)"><circle r="13" fill="${c}" stroke="${ink}" stroke-width="3"/><g fill="${ink}">${shapes[id]}</g></g>`;
  }
  function vessel(id,facing) {
    const c=colors[id];
    return `<ellipse rx="33" ry="11" cy="26" fill="#064259" opacity=".55"/>
      <path d="M-30 28Q-20 34 -10 28Q0 34 10 28Q20 34 30 28" stroke="#c5efdf" fill="none" stroke-width="3"/>
      <g stroke="${ink}" stroke-linejoin="round" stroke-width="3">
        <path d="M-33 11H33L20 25H-21Z" fill="${paper}"/>
        <path d="M-28 17H28L20 25H-21Z" stroke="none" fill="${c}"/>
        <path d="M-2 10V-37"/>
        <path d="M-2 -36L15 -30 -2 -26Z" fill="${c}" stroke-width="1.6"/>
        <path d="M-6 -28Q-10 -8 -31 6H-6Z" fill="${paper}"/>
        <path d="M2 -26Q13 -5 30 6H2Z" fill="${c}"/>
      </g>
      <g transform="translate(10 -1) scale(.66)" fill="${ink}">${shapes[id]}</g>
      <path transform="rotate(${facing*90})" fill="#fffad2" stroke="${ink}" stroke-width="2.6" d="M0 -49L11 -37H-11Z" stroke-linejoin="round"/>`;
  }
  const vane=`<svg aria-hidden="true" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="43" fill="${paper}" stroke="${ink}" stroke-width="4"/>
      <circle cx="50" cy="50" r="35" fill="#ffd361" stroke="#e09635" stroke-width="2"/>
      <path d="M50 8V16M50 84V92M8 50H16M84 50H92" stroke="${ink}" stroke-width="4"/>
      <path class="needle" d="M50 20L76 53 62 50 62 74 38 74 38 50 24 53Z" fill="${ink}" stroke="${ink}" stroke-linejoin="round" stroke-width="2"/>
    </svg>`;
  const vista=`<svg viewBox="0 0 400 126" fill="none">
    <circle cx="240" cy="66" r="53" fill="#f7ad66"/>
    <path d="M15 80Q116 73 154 74L175 64 186 66 207 55 230 62 236 59 269 74 357 70 387 80Z" fill="#689a9c"/>
    <path d="M9 81Q50 75 111 79H234L392 77L375 87 40 110Z" fill="#348392"/>
    <path d="M142 84H355L228 100Z" fill="#abd4bf"/>
    <path d="M280 84L321 66 357 61 380 70 386 79 351 86Z" fill="#163c4c"/>
    <path d="M309 71L315 38H328L333 68Z" stroke="#163c4c" stroke-width="2.4" fill="#fff1d0"/>
    <path d="M314 47H329L331 56H312Z" fill="#e2693e"/>
    <path d="M313 39V27H329V39M310 39H332" stroke="#153944" stroke-width="3" fill="#ffc75f"/>
    <path d="M309 27L321 16 333 27Z" fill="#153944"/>
    <path d="M107 91H155L148 99H114Z" fill="#173b47"/>
    <path d="M132 35L131 87H104Q127 70 132 35Z" fill="#d95f36"/>
    <path d="M136 49L157 87H136Z" fill="#f8edcf" stroke="#163c4c" stroke-width="1.6"/>
    <path d="M23 58Q31 55 37 60Q41 54 48 55M55 40Q64 37 72 44Q76 36 85 36M168 31Q173 28 177 34Q181 29 186 30" stroke="#163c4c" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M48 85H94M178 86H202M207 92H242M257 88H264M341 83H386M290 92H353M6 95H68M82 100H104M108 105H231M59 113H128M165 117H193M236 105H283" stroke="#fbf5e5" stroke-width="4" stroke-linecap="round"/>
    <path d="M75 112H118M172 109H265M154 117H177M256 100H346M30 94H84M297 109H312" stroke="#348392" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
  root.Art=Object.freeze({icon,water,placed,rock,star,dock,vessel,vane,colors,vista});
})(globalThis);
