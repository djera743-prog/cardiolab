/* CardioLab — векторлық сызбалар (жүрек үлгісі, қанайналым сызбасы, тамырлар) */
(function (root) {
  'use strict';
  var C = {
    blue: '#4c9dff', blueD: '#2563c9', blueDD: '#173f8f',
    red: '#f25364', redD: '#c9304a', redDD: '#8f1f33',
    muscle: '#d58e95', muscleD: '#a9606c', muscleLine: '#6f3644',
    valve: '#f7e9cc', ink: '#050b1d', text: '#e9eef8', muted: '#a3b1cc'
  };

  /* ---------- Жүректің интерактивті үлгісі ---------- */
  var HEART_PARTS = [
    { id: 'svc', n: 1, x: 200, y: 92 },
    { id: 'ivc', n: 2, x: 205, y: 560 },
    { id: 'ra', n: 3, x: 208, y: 335 },
    { id: 'tricuspid', n: 4, x: 222, y: 432 },
    { id: 'rv', n: 5, x: 268, y: 505 },
    { id: 'pvalve', n: 6, x: 284, y: 372 },
    { id: 'pa', n: 7, x: 520, y: 203 },
    { id: 'pv', n: 8, x: 562, y: 284 },
    { id: 'la', n: 9, x: 462, y: 298 },
    { id: 'mitral', n: 10, x: 452, y: 362 },
    { id: 'lv', n: 11, x: 432, y: 462 },
    { id: 'avalve', n: 12, x: 356, y: 376 },
    { id: 'aorta', n: 13, x: 385, y: 112 },
    { id: 'septum', n: 14, x: 352, y: 500 }
  ];

  function heartSVG(pfx, opts) {
    opts = opts || {};
    var p = pfx || 'h';
    var pins = opts.pins !== false;
    var s = '';
    s += '<svg class="heart-svg" viewBox="40 20 580 620" role="img" aria-label="Адам жүрегінің тілігі (сызба)" xmlns="http://www.w3.org/2000/svg">';
    s += '<defs>' +
      '<linearGradient id="' + p + 'gB" gradientUnits="userSpaceOnUse" x1="60" y1="40" x2="600" y2="620"><stop offset="0" stop-color="#6db3ff"/><stop offset="1" stop-color="' + C.blueD + '"/></linearGradient>' +
      '<linearGradient id="' + p + 'gR" gradientUnits="userSpaceOnUse" x1="60" y1="40" x2="600" y2="620"><stop offset="0" stop-color="#ff7482"/><stop offset="1" stop-color="' + C.redD + '"/></linearGradient>' +
      '<linearGradient id="' + p + 'gM" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="#e3a2a8"/><stop offset="1" stop-color="' + C.muscleD + '"/></linearGradient>' +
      '<radialGradient id="' + p + 'cB" cx="0.45" cy="0.4" r="0.75"><stop offset="0" stop-color="#3f7fe6"/><stop offset="1" stop-color="' + C.blueDD + '"/></radialGradient>' +
      '<radialGradient id="' + p + 'cR" cx="0.45" cy="0.4" r="0.75"><stop offset="0" stop-color="#e2485b"/><stop offset="1" stop-color="' + C.redDD + '"/></radialGradient>' +
      '</defs>';
    var B = 'url(#' + p + 'gB)', R = 'url(#' + p + 'gR)';
    function tube(d, w, col, extra) {
      return '<path d="' + d + '" fill="none" stroke="' + C.ink + '" stroke-width="' + (w + 6) + '" stroke-linecap="butt"/>' +
        '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="butt" ' + (extra || '') + '/>';
    }
    // 1) оң жақ өкпе артериясы (қолқа мен жоғарғы қуыс венаның артында)
    s += '<g data-part="pa" class="hp">' + tube('M 398 232 C 330 214, 190 214, 62 204', 30, B) + '</g>';
    // 2) оң жақ өкпе веналары (оң жүрекшенің артында)
    s += '<g data-part="pv" class="hp">' + tube('M 62 290 L 190 296', 20, R) + tube('M 62 332 L 190 326', 20, R) + '</g>';
    // 3) қолқа
    s += '<g data-part="aorta" class="hp">' +
      tube('M 338 132 L 330 58', 16, R) + tube('M 384 114 L 384 44', 16, R) + tube('M 432 128 L 442 60', 16, R) +
      tube('M 290 222 C 290 104, 484 100, 492 206 L 494 300', 44, R) + '</g>';
    // 4) қуыс веналар
    s += '<g data-part="svc" class="hp">' + tube('M 200 40 L 200 262', 40, B) + '</g>';
    s += '<g data-part="ivc" class="hp">' + tube('M 205 612 L 205 440', 40, B) + '</g>';
    // 5) сол жақ өкпе веналары
    s += '<g data-part="pv" class="hp">' + tube('M 598 268 L 500 280', 20, R) + tube('M 598 310 L 500 306', 20, R) + '</g>';
    // 6) жүрек бұлшықеті
    s += '<g data-part="myo" class="hp hp-myo"><path d="M 165 245 C 128 270, 122 352, 148 422 C 165 472, 230 542, 330 602 C 365 624, 402 617, 432 592 C 492 542, 552 462, 554 360 C 555 300, 547 262, 517 242 C 482 228, 440 238, 400 250 C 340 262, 270 236, 222 232 C 196 231, 178 236, 165 245 Z" fill="url(#' + p + 'gM)" stroke="' + C.muscleLine + '" stroke-width="3"/></g>';
    // 7) қуыстар
    s += '<g data-part="ra" class="hp"><path d="M 172 266 C 150 292, 148 360, 168 404 C 186 424, 236 422, 250 404 C 258 352, 256 302, 246 272 C 228 254, 194 252, 172 266 Z" fill="url(#' + p + 'cB)" stroke="' + C.ink + '" stroke-width="2"/></g>';
    s += '<g data-part="rv" class="hp"><path d="M 176 452 C 200 444, 240 444, 262 444 L 262 384 C 262 362, 306 362, 306 384 L 308 424 C 320 482, 350 542, 372 580 C 350 592, 300 562, 250 522 C 210 492, 184 474, 176 452 Z" fill="url(#' + p + 'cB)" stroke="' + C.ink + '" stroke-width="2"/></g>';
    s += '<g data-part="la" class="hp"><path d="M 400 264 C 432 250, 500 252, 520 272 C 535 296, 530 330, 512 344 C 470 350, 422 348, 398 342 C 390 312, 390 282, 400 264 Z" fill="url(#' + p + 'cR)" stroke="' + C.ink + '" stroke-width="2"/></g>';
    s += '<g data-part="lv" class="hp"><path d="M 338 392 C 338 368, 374 368, 376 388 C 400 364, 470 362, 506 372 C 520 430, 480 512, 412 574 C 398 582, 388 562, 378 542 C 356 492, 338 440, 338 392 Z" fill="url(#' + p + 'cR)" stroke="' + C.ink + '" stroke-width="2"/></g>';
    // 7а) қолқаның өрлеме бөлігі (сол жақ қарыншадан шығады)
    s += '<g data-part="aorta" class="hp">' + tube('M 356 384 C 344 318, 290 290, 290 216', 44, R) + '<path d="M 290 236 L 290 204" fill="none" stroke="' + R + '" stroke-width="44"/></g>';
    // 8) қалқа (басу аймағы)
    s += '<g data-part="septum" class="hp"><path d="M 310 400 C 322 470, 350 540, 384 590 L 398 584 C 366 530, 340 462, 334 400 Z" fill="rgba(255,255,255,0.001)" stroke="none"/></g>';
    // 9) өкпе сабауы және сол жақ өкпе артериясы (алдыңғы қабат)
    s += '<g data-part="pa" class="hp">' + tube('M 388 236 C 432 214, 510 206, 598 200', 30, B) +
      tube('M 284 372 C 290 326, 334 292, 398 232', 40, B, 'stroke-linecap="round"') +
      '<path d="M 284 372 C 290 326, 334 292, 396 234 C 432 214, 510 206, 596 200" fill="none" stroke="' + B + '" stroke-width="24"/></g>';
    // 10) қақпақшалар
    var v = 'fill="none" stroke="' + C.valve + '" stroke-width="5" stroke-linecap="round"';
    s += '<g data-part="tricuspid" class="hp"><path d="M 176 424 C 196 430, 210 446, 214 470 M 262 424 C 244 432, 232 448, 226 470" ' + v + '/><path d="M 214 470 L 222 512 M 226 470 L 228 512" stroke="' + C.valve + '" stroke-width="1.6" opacity=".8"/><rect x="170" y="414" width="96" height="62" fill="rgba(255,255,255,0.001)"/></g>';
    s += '<g data-part="mitral" class="hp"><path d="M 404 352 C 424 358, 440 372, 446 396 M 506 354 C 486 360, 468 374, 460 396" ' + v + '/><path d="M 446 396 L 440 440 M 460 396 L 452 442" stroke="' + C.valve + '" stroke-width="1.6" opacity=".8"/><rect x="398" y="344" width="112" height="60" fill="rgba(255,255,255,0.001)"/></g>';
    s += '<g data-part="pvalve" class="hp"><path d="M 264 386 Q 274 374 284 386 M 284 386 Q 294 374 304 386" ' + v + '/><rect x="258" y="366" width="52" height="30" fill="rgba(255,255,255,0.001)"/></g>';
    s += '<g data-part="avalve" class="hp"><path d="M 340 390 Q 348 378 357 390 M 357 390 Q 366 378 374 390" ' + v + '/><rect x="334" y="370" width="46" height="30" fill="rgba(255,255,255,0.001)"/></g>';
    // 11) қан ағысы (қосымша қабат)
    s += '<g class="heart-flow" aria-hidden="true">' +
      '<path class="fl fl-b" d="M 200 60 L 200 300 C 200 400, 215 440, 222 480 C 240 520, 276 500, 284 420 C 286 330, 340 290, 398 234 C 440 214, 520 206, 590 200"/>' +
      '<path class="fl fl-b" d="M 205 600 L 205 440 C 206 400, 212 380, 214 360"/>' +
      '<path class="fl fl-r" d="M 590 290 L 500 296 C 470 300, 455 340, 452 400 C 448 470, 420 500, 396 470 C 370 440, 356 420, 354 380 C 340 312, 290 286, 290 216 C 290 104, 484 100, 492 206 L 494 290"/>' +
      '</g>';
    // 12) нөмірлер
    if (pins) {
      s += '<g class="heart-pins">';
      HEART_PARTS.forEach(function (h) {
        s += '<g class="pin" data-part="' + h.id + '" data-n="' + h.n + '" tabindex="0" role="button" aria-label="' + h.n + '-құрылым"><circle cx="' + h.x + '" cy="' + h.y + '" r="15"/><text x="' + h.x + '" y="' + (h.y + 5.5) + '" text-anchor="middle">' + h.n + '</text></g>';
      });
      s += '</g>';
    }
    s += '</svg>';
    return s;
  }

  /* ---------- Қанайналым сызбасы (виртуалды зертхана) ---------- */
  // Әр бөлік: id, жол (d), оттек: lo | hi | up (көбейеді) | down (азаяды), шеңбер: s (кіші) | b (үлкен)
  var SEGS = [
    { id: 'ra', c: 'b', o: 'lo', d: 'M 338 292 C 365 292, 386 296, 388 322' },
    { id: 'rv', c: 's', o: 'lo', d: 'M 388 322 C 388 372, 400 398, 418 388 C 432 378, 436 352, 436 326' },
    { id: 'pa', c: 's', o: 'lo', d: 'M 436 326 L 436 214 C 436 190, 422 180, 396 180 L 322 180 C 296 180, 286 166, 286 142 L 286 116 C 286 98, 296 90, 316 90' },
    { id: 'pc', c: 's', o: 'up', d: 'M 316 90 C 360 70, 400 110, 450 90 C 500 70, 540 110, 584 90' },
    { id: 'pv', c: 's', o: 'hi', d: 'M 584 90 C 604 90, 614 98, 614 116 L 614 264 C 614 284, 604 292, 584 292 L 562 292' },
    { id: 'la', c: 's', o: 'hi', d: 'M 562 292 C 535 292, 514 296, 512 322' },
    { id: 'lv', c: 'b', o: 'hi', d: 'M 512 322 C 512 372, 500 398, 482 388 C 468 378, 464 352, 464 326' },
    { id: 'ao', c: 'b', o: 'hi', d: 'M 464 326 L 464 236 C 464 204, 480 192, 510 192 L 660 192 C 690 192, 702 204, 702 236 L 702 330' },
    { id: 'art', c: 'b', o: 'hi', d: 'M 702 330 L 702 534 C 702 558, 690 570, 664 570 L 584 570' },
    { id: 'bc', c: 'b', o: 'down', d: 'M 584 570 C 540 590, 500 550, 450 570 C 400 590, 360 550, 316 570' },
    { id: 'v', c: 'b', o: 'lo', d: 'M 316 570 L 236 570 C 210 570, 198 558, 198 534 L 198 430' },
    { id: 'vc', c: 'b', o: 'lo', d: 'M 198 430 L 198 322 C 198 302, 208 292, 230 292 L 338 292' }
  ];
  var PINS = { ra: [364, 268], rv: [372, 366], pa: [330, 156], pc: [450, 52], pv: [642, 132], la: [536, 268], lv: [528, 366], ao: [560, 166], art: [728, 440], bc: [450, 608], v: [172, 500], vc: [172, 350] };

  function circulationSVG(pfx, opts) {
    opts = opts || {};
    var p = pfx || 'c';
    var s = '<svg class="circ-svg" viewBox="120 10 660 640" role="img" aria-label="Үлкен және кіші қанайналым шеңберлерінің сызбасы" xmlns="http://www.w3.org/2000/svg">';
    s += '<defs>' +
      '<linearGradient id="' + p + 'gUp" gradientUnits="userSpaceOnUse" x1="316" y1="0" x2="584" y2="0"><stop offset="0" stop-color="' + C.blue + '"/><stop offset="1" stop-color="' + C.red + '"/></linearGradient>' +
      '<linearGradient id="' + p + 'gDn" gradientUnits="userSpaceOnUse" x1="316" y1="0" x2="584" y2="0"><stop offset="0" stop-color="' + C.blue + '"/><stop offset="1" stop-color="' + C.red + '"/></linearGradient>' +
      '<linearGradient id="' + p + 'gH" x1="0" y1="0" x2="0.5" y2="1"><stop offset="0" stop-color="#3a2238"/><stop offset="1" stop-color="#2a1830"/></linearGradient>' +
      '</defs>';
    // өкпе (альвеолалар) және ұлпа (жасушалар)
    s += '<g class="grp-s"><rect x="296" y="22" width="308" height="112" rx="56" fill="rgba(76,157,255,0.07)" stroke="rgba(76,157,255,0.28)" stroke-dasharray="4 6"/>';
    for (var i = 0; i < 7; i++) s += '<circle cx="' + (342 + i * 36) + '" cy="45" r="13" fill="rgba(140,200,255,0.10)" stroke="rgba(140,200,255,0.5)" stroke-width="1.5"/>';
    s += '<text class="cap" x="450" y="16" text-anchor="middle" style="display:none">ӨКПЕ</text></g>';
    s += '<g class="grp-b"><rect x="296" y="526" width="308" height="112" rx="56" fill="rgba(242,83,100,0.06)" stroke="rgba(242,83,100,0.28)" stroke-dasharray="4 6"/>';
    for (i = 0; i < 6; i++) s += '<rect x="' + (338 + i * 39) + '" y="602" width="30" height="20" rx="7" fill="rgba(255,170,150,0.10)" stroke="rgba(255,170,150,0.5)" stroke-width="1.5"/>';
    s += '</g>';
    // жүрек сұлбасы
    s += '<g class="circ-heart"><path d="M 336 300 C 326 252, 356 240, 422 244 L 478 244 C 544 240, 574 252, 564 300 C 562 372, 520 430, 470 452 C 455 458, 440 452, 425 440 C 380 410, 340 366, 336 300 Z" fill="url(#' + p + 'gH)" stroke="rgba(233,238,248,0.35)" stroke-width="2"/>';
    s += '<rect x="350" y="262" width="74" height="54" rx="16" fill="' + C.blueDD + '" stroke="' + C.blue + '" stroke-width="1.5"/>';
    s += '<rect x="476" y="262" width="74" height="54" rx="16" fill="' + C.redDD + '" stroke="' + C.red + '" stroke-width="1.5"/>';
    s += '<path d="M 352 328 H 446 V 426 C 400 404, 362 376, 352 328 Z" fill="' + C.blueDD + '" stroke="' + C.blue + '" stroke-width="1.5" stroke-linejoin="round"/>';
    s += '<path d="M 454 328 H 548 C 544 380, 508 422, 468 440 C 460 442, 455 438, 454 432 Z" fill="' + C.redDD + '" stroke="' + C.red + '" stroke-width="1.5" stroke-linejoin="round"/>';
    s += '</g>';
    // тамырлар
    function seg(id) { for (var k = 0; k < SEGS.length; k++) if (SEGS[k].id === id) return SEGS[k]; }
    function vessel(id, w) {
      var g = seg(id), col = g.o === 'lo' ? C.blue : C.red;
      return '<path class="ves ves-' + g.c + '" data-seg="' + id + '" d="' + g.d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
    }
    function bed(id, grad) {
      var out = '', offs = [-22, -8, 6, 20];
      var g = seg(id), y = id === 'pc' ? 90 : 570;
      offs.forEach(function (o, k) {
        var a = (k % 2 ? 1 : -1) * 16;
        out += '<path class="ves ves-' + g.c + '" d="M 316 ' + y + ' C 340 ' + y + ', 350 ' + (y + o) + ', 372 ' + (y + o) + ' C 410 ' + (y + o + a) + ', 430 ' + (y + o - a) + ', 450 ' + (y + o) + ' C 470 ' + (y + o + a) + ', 490 ' + (y + o - a) + ', 528 ' + (y + o) + ' C 550 ' + (y + o) + ', 560 ' + y + ', 584 ' + y + '" fill="none" stroke="url(#' + p + grad + ')" stroke-width="5.5" stroke-linecap="round"/>';
      });
      return out;
    }
    s += '<g class="circ-vessels">';
    s += vessel('vc', 15) + vessel('v', 15) + vessel('pa', 15) + vessel('pv', 15) + vessel('art', 15);
    // қолқа — өкпе веналарының үстінен өтеді
    s += '<path d="' + seg('ao').d + '" fill="none" stroke="' + C.ink + '" stroke-width="25" stroke-linecap="butt" class="ves-b"/>' + vessel('ao', 15);
    s += bed('pc', 'gUp') + bed('bc', 'gDn');
    s += '</g>';
    // жүрек ішіндегі жол (жіңішке сызық)
    s += '<g class="circ-inner" fill="none" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round" opacity=".7">' +
      '<path d="' + seg('ra').d + '" stroke="' + C.blue + '"/><path d="' + seg('rv').d + '" stroke="' + C.blue + '"/>' +
      '<path d="' + seg('la').d + '" stroke="' + C.red + '"/><path d="' + seg('lv').d + '" stroke="' + C.red + '"/></g>';
    // есептеуге арналған жасырын жолдар
    s += '<g class="circ-paths" fill="none" stroke="none">';
    SEGS.forEach(function (g) { s += '<path id="' + p + '-seg-' + g.id + '" data-id="' + g.id + '" d="' + g.d + '"/>'; });
    s += '</g>';
    // газ алмасу белгілері
    s += '<g class="gas gas-lung" aria-hidden="true">' +
      '<g class="gdot g-o2 d1"><circle cx="380" cy="50" r="7"/></g><g class="gdot g-o2 d2"><circle cx="452" cy="50" r="7"/></g><g class="gdot g-o2 d3"><circle cx="524" cy="50" r="7"/></g>' +
      '<g class="gdot g-co2 u1"><circle cx="416" cy="96" r="7"/></g><g class="gdot g-co2 u2"><circle cx="488" cy="96" r="7"/></g></g>';
    s += '<g class="gas gas-body" aria-hidden="true">' +
      '<g class="gdot g-o2 d1"><circle cx="396" cy="574" r="7"/></g><g class="gdot g-o2 d2"><circle cx="474" cy="574" r="7"/></g><g class="gdot g-o2 d3"><circle cx="552" cy="574" r="7"/></g>' +
      '<g class="gdot g-co2 u1"><circle cx="356" cy="612" r="7"/></g><g class="gdot g-co2 u2"><circle cx="434" cy="612" r="7"/></g><g class="gdot g-co2 u3"><circle cx="512" cy="612" r="7"/></g></g>';
    // жасушалар қабаты
    s += '<g class="circ-cells" id="' + p + '-cells"></g>';
    // нөмірлер
    if (opts.pins !== false) {
      s += '<g class="circ-pins">';
      SEGS.forEach(function (g, k) {
        var xy = PINS[g.id];
        s += '<g class="cpin" data-seg="' + g.id + '" tabindex="0" role="button" aria-label="' + (k + 1) + '-бекет"><circle cx="' + xy[0] + '" cy="' + xy[1] + '" r="14"/><text x="' + xy[0] + '" y="' + (xy[1] + 5) + '" text-anchor="middle">' + (k + 1) + '</text></g>';
      });
      s += '</g>';
    }
    s += '<text class="circ-cap" x="450" y="158" text-anchor="middle" style="display:none"></text>';
    s += '</svg>';
    return s;
  }

  /* ---------- Тамырлардың көлденең қимасы ---------- */
  function vesselSVG(kind) {
    var s = '<svg viewBox="0 0 220 220" role="img" xmlns="http://www.w3.org/2000/svg" class="vessel-svg" aria-label="' + (kind === 'artery' ? 'Артерияның көлденең қимасы' : kind === 'vein' ? 'Венаның көлденең қимасы' : 'Қылтамырдың көлденең қимасы') + '">';
    if (kind === 'artery') {
      s += '<circle cx="110" cy="110" r="96" fill="#e9b9a6"/><circle cx="110" cy="110" r="84" fill="#c9455a"/>' +
        '<circle cx="110" cy="110" r="84" fill="none" stroke="#a62f45" stroke-width="2" stroke-dasharray="3 5"/>' +
        '<circle cx="110" cy="110" r="68" fill="none" stroke="#a62f45" stroke-width="2" stroke-dasharray="3 5"/>' +
        '<circle cx="110" cy="110" r="50" fill="#f6d9c9"/><circle cx="110" cy="110" r="44" fill="#7d1226"/>' +
        '<ellipse cx="96" cy="100" rx="11" ry="8" fill="' + C.red + '"/><ellipse cx="124" cy="112" rx="11" ry="8" fill="' + C.red + '"/><ellipse cx="102" cy="128" rx="11" ry="8" fill="' + C.red + '"/>';
    } else if (kind === 'vein') {
      s += '<ellipse cx="110" cy="110" rx="98" ry="88" fill="#bcd0ee"/><ellipse cx="110" cy="110" rx="89" ry="79" fill="#4a7fd1"/>' +
        '<ellipse cx="110" cy="110" rx="79" ry="69" fill="#dbe6f7"/><ellipse cx="110" cy="110" rx="74" ry="64" fill="#152f66"/>' +
        '<ellipse cx="84" cy="84" rx="11" ry="8" fill="' + C.blue + '"/><ellipse cx="134" cy="80" rx="11" ry="8" fill="' + C.blue + '"/><ellipse cx="110" cy="166" rx="11" ry="8" fill="' + C.blue + '"/>';
    } else {
      s += '<circle cx="110" cy="110" r="46" fill="#e7c1d8"/><circle cx="110" cy="110" r="37" fill="#3a1640"/>';
      for (var a = 0; a < 4; a++) { var t = a * Math.PI / 2 + 0.5; s += '<line x1="' + (110 + 37 * Math.cos(t)) + '" y1="' + (110 + 37 * Math.sin(t)) + '" x2="' + (110 + 46 * Math.cos(t)) + '" y2="' + (110 + 46 * Math.sin(t)) + '" stroke="#8d5a7c" stroke-width="2"/>'; }
      s += '<ellipse cx="143" cy="84" rx="7" ry="4" fill="#8d5a7c" transform="rotate(-38 143 84)"/>' +
        '<ellipse cx="110" cy="110" rx="27" ry="20" fill="#b45a9a"/><ellipse cx="110" cy="110" rx="12" ry="8" fill="#93407c"/>';
    }
    return s + '</svg>';
  }

  root.CLGfx = { C: C, heartSVG: heartSVG, HEART_PARTS: HEART_PARTS, circulationSVG: circulationSVG, SEGS: SEGS, vesselSVG: vesselSVG };
})(typeof window !== 'undefined' ? window : this);
