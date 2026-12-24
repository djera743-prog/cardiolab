/* CardioLab — қосымша сызбалар: жүйе түрлері, омыртқалылар жүрегі, қақпақша, аурулар */
(function (root) {
  'use strict';
  var R = '#f25364', B = '#4c9dff', V = '#b87ad0', INK = '#050b1d', T = '#e9eef8', M = '#a3b1cc';
  function txt(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || 'middle') + '" fill="' + (o.c || M) + '" font-size="' + (o.s || 13) + '" font-weight="' + (o.w || 500) + '">' + s + '</text>'; }
  function arrowDef(id, c) { return '<marker id="' + id + '" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="' + c + '"/></marker>'; }

  /* ---------- Ашық және тұйық жүйе ---------- */
  function openSVG() {
    var s = '<svg class="sys-svg" viewBox="0 0 440 250" role="img" aria-label="Ашық қанайналым жүйесінің сызбасы" xmlns="http://www.w3.org/2000/svg" font-family="inherit">';
    s += '<defs>' + arrowDef('oa', '#e7b6ff') + '</defs>';
    s += '<rect x="24" y="44" width="392" height="170" rx="85" fill="rgba(184,122,208,0.08)" stroke="rgba(184,122,208,0.45)" stroke-width="2"/>';
    s += '<rect class="hemo" x="34" y="98" width="372" height="106" rx="53" fill="rgba(184,122,208,0.35)"/>';
    // мүшелер
    [[110, 158, 34, 20], [200, 166, 42, 22], [300, 156, 36, 20]].forEach(function (o) { s += '<ellipse cx="' + o[0] + '" cy="' + o[1] + '" rx="' + o[2] + '" ry="' + o[3] + '" fill="#1a2752" stroke="rgba(233,238,248,0.4)" stroke-width="1.5"/>'; });
    // түтік тәрізді жүрек
    s += '<rect x="150" y="62" width="170" height="26" rx="13" fill="#7a3d92" stroke="' + V + '" stroke-width="2"/>';
    [185, 235, 285].forEach(function (x) { s += '<path d="M ' + (x - 7) + ' 88 L ' + x + ' 82 L ' + (x + 7) + ' 88" fill="none" stroke="' + T + '" stroke-width="2"/>'; });
    s += '<path d="M 150 75 L 78 75" stroke="' + V + '" stroke-width="10" stroke-linecap="round"/>';
    // ағыс
    s += '<path class="flow-dash" d="M 300 75 L 84 75" stroke="#fff" stroke-width="3" fill="none"/>';
    s += '<path d="M 70 82 C 50 110, 60 150, 90 186" stroke="#e7b6ff" stroke-width="2.5" fill="none" marker-end="url(#oa)"/>';
    s += '<path d="M 130 192 C 190 206, 270 204, 330 186" stroke="#e7b6ff" stroke-width="2.5" fill="none" marker-end="url(#oa)"/>';
    s += '<path d="M 250 132 L 238 96" stroke="#e7b6ff" stroke-width="2.5" fill="none" marker-end="url(#oa)"/>';
    s += '<path d="M 350 150 C 350 120, 320 108, 292 96" stroke="#e7b6ff" stroke-width="2.5" fill="none" marker-end="url(#oa)"/>';
    s += txt(235, 54, 'жүрек', { c: T, w: 600 }) + txt(84, 58, 'тамыр', { c: T }) + txt(200, 170, 'мүшелер', { s: 12 }) + txt(220, 236, 'дене қуысы — гемолимфа мүшелерді шаяды', { s: 12.5 });
    return s + '</svg>';
  }
  function closedSVG() {
    var s = '<svg class="sys-svg" viewBox="0 0 440 250" role="img" aria-label="Тұйық қанайналым жүйесінің сызбасы" xmlns="http://www.w3.org/2000/svg" font-family="inherit">';
    s += '<defs><linearGradient id="clG" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="' + R + '"/><stop offset="1" stop-color="' + B + '"/></linearGradient></defs>';
    s += '<rect x="24" y="44" width="392" height="170" rx="85" fill="rgba(76,157,255,0.05)" stroke="rgba(148,170,220,0.35)" stroke-width="2"/>';
    [[130, 164, 30, 16], [220, 170, 34, 17], [310, 164, 30, 16]].forEach(function (o) { s += '<ellipse cx="' + o[0] + '" cy="' + o[1] + '" rx="' + o[2] + '" ry="' + o[3] + '" fill="#1a2752" stroke="rgba(233,238,248,0.4)" stroke-width="1.5"/>'; });
    // артерия (оң жақтан), қылтамыр торы, вена
    s += '<path d="M 258 84 L 352 84 C 380 84, 384 110, 376 136 C 372 150, 362 160, 350 166" fill="none" stroke="' + R + '" stroke-width="10" stroke-linecap="round"/>';
    s += '<path d="M 90 166 C 78 160, 68 150, 64 136 C 56 110, 60 84, 88 84 L 182 84" fill="none" stroke="' + B + '" stroke-width="10" stroke-linecap="round"/>';
    [-14, 0, 14].forEach(function (o, k) { var a = k % 2 ? 12 : -12; s += '<path d="M 350 166 C 320 ' + (166 + o * 2 + a) + ', 280 ' + (170 + o - a) + ', 220 ' + (170 + o * 1.6) + ' C 160 ' + (170 + o - a) + ', 120 ' + (166 + o * 2 + a) + ', 90 166" fill="none" stroke="url(#clG)" stroke-width="4" stroke-linecap="round"/>'; });
    s += '<path d="M 220 60 C 190 44, 170 70, 184 92 C 196 108, 214 112, 220 118 C 226 112, 244 108, 256 92 C 270 70, 250 44, 220 60 Z" fill="#8f1f33" stroke="' + R + '" stroke-width="2"/>';
    s += '<path class="flow-dash" d="M 258 84 L 352 84 C 380 84, 384 110, 376 136 C 372 150, 362 160, 350 166" stroke="#fff" stroke-width="2.5" fill="none"/>';
    s += '<path class="flow-dash" d="M 90 166 C 78 160, 68 150, 64 136 C 56 110, 60 84, 88 84 L 182 84" stroke="#fff" stroke-width="2.5" fill="none"/>';
    s += txt(220, 38, 'жүрек', { c: T, w: 600 }) + txt(326, 72, 'артерия', { c: '#ff8d99' }) + txt(114, 72, 'вена', { c: '#8cc0ff' }) + txt(220, 236, 'қан тек тамырлардың ішімен ағады', { s: 12.5 }) + txt(220, 208, 'қылтамырлар', { s: 12 });
    return s + '</svg>';
  }

  /* ---------- Омыртқалылар жүрегі ---------- */
  function evoSVG(kind) {
    var s = '<svg viewBox="0 0 300 330" role="img" aria-label="Жүрек пен қанайналым шеңберлерінің сызбасы" xmlns="http://www.w3.org/2000/svg" font-family="inherit">';
    var bed = function (y, c1, c2, id) {
      var o = '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs>';
      [-10, 0, 10].forEach(function (d) { o += '<path d="M 100 ' + y + ' C 125 ' + (y + d * 1.8) + ', 175 ' + (y + d * 1.8) + ', 200 ' + y + '" fill="none" stroke="url(#' + id + ')" stroke-width="4" stroke-linecap="round"/>'; });
      return o;
    };
    var pipe = function (d, c) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>'; };
    var mix = kind === 'amph' ? V : kind === 'rept' ? '#d7648f' : R, pul = kind === 'amph' ? V : kind === 'rept' ? '#7d8be8' : B;
    if (kind === 'fish') {
      s += bed(40, B, R, 'eg1') + bed(290, B, R, 'eg2');
      s += pipe('M 150 140 L 150 100 C 150 60, 120 40, 100 40', B);
      s += pipe('M 200 40 C 262 40, 262 100, 262 165 C 262 230, 262 290, 200 290', R);
      s += pipe('M 100 290 C 38 290, 38 230, 38 200 C 38 180, 80 176, 124 176', B);
      s += '<rect x="118" y="130" width="64" height="34" rx="12" fill="#173f8f" stroke="' + B + '" stroke-width="2"/><rect x="118" y="166" width="64" height="34" rx="12" fill="#173f8f" stroke="' + B + '" stroke-width="2"/>';
      s += txt(150, 152, 'қарынша', { c: T, s: 11 }) + txt(150, 188, 'жүрекше', { c: T, s: 11 }) + txt(150, 22, 'желбезек қылтамырлары', { s: 12 }) + txt(150, 318, 'дене қылтамырлары', { s: 12 });
    } else {
      s += bed(40, pul, R, 'eg1') + bed(290, B, mix, 'eg2');
      // өкпе шеңбері
      s += pipe('M 200 40 C 246 40, 262 70, 262 100 C 262 124, 236 136, 204 136', R);
      // үлкен шеңбер
      s += pipe('M 176 200 C 240 200, 262 222, 262 250 C 262 276, 236 290, 200 290', mix);
      s += pipe('M 100 290 C 60 290, 30 270, 30 206 C 30 152, 60 136, 96 136', B);
      // жүрек
      s += '<rect x="90" y="116" width="52" height="40" rx="12" fill="#173f8f" stroke="' + B + '" stroke-width="2"/><rect x="158" y="116" width="52" height="40" rx="12" fill="#8f1f33" stroke="' + R + '" stroke-width="2"/>';
      if (kind === 'mamm') {
        s += '<rect x="90" y="160" width="58" height="52" rx="12" fill="#173f8f" stroke="' + B + '" stroke-width="2"/><rect x="152" y="160" width="58" height="52" rx="12" fill="#8f1f33" stroke="' + R + '" stroke-width="2"/>';
      } else {
        s += '<defs><linearGradient id="egm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2b3f9a"/><stop offset="0.5" stop-color="#6b3a8e"/><stop offset="1" stop-color="#8f2a4a"/></linearGradient></defs>';
        s += '<rect x="90" y="160" width="120" height="52" rx="12" fill="url(#egm)" stroke="' + V + '" stroke-width="2"/>';
        if (kind === 'rept') s += '<path d="M 150 212 L 150 188" stroke="' + T + '" stroke-width="3.5" stroke-linecap="round"/>';
      }
      // өкпе артериясы жүрекшелердің арасынан өтеді
      s += pipe((kind === 'mamm' ? 'M 136 172 C 148 170, 150 164, 150 154' : 'M 150 172') + ' L 150 100 C 150 64, 128 40, 100 40', pul);
      s += txt(150, 22, kind === 'amph' ? 'өкпе және тері қылтамырлары' : 'өкпе қылтамырлары', { s: 12 }) + txt(150, 318, 'дене қылтамырлары', { s: 12 });
      s += txt(116, 141, 'ж', { c: T, s: 12, w: 700 }) + txt(184, 141, 'ж', { c: T, s: 12, w: 700 }) + txt(kind === 'amph' ? 120 : 116, 198, 'қ', { c: T, s: 12, w: 700 }) + (kind === 'mamm' ? txt(184, 198, 'қ', { c: T, s: 12, w: 700 }) : '');
    }
    return s + '</svg>';
  }

  /* ---------- Вена қақпақшасы ---------- */
  function valveSVG() {
    var s = '<svg class="valve-svg" viewBox="0 0 520 260" role="img" aria-label="Вена қақпақшасының жұмысы" xmlns="http://www.w3.org/2000/svg" font-family="inherit">';
    s += '<defs>' + arrowDef('va', '#cfe4ff') + '</defs>';
    function vein(x, open) {
      var o = '<rect x="' + (x - 34) + '" y="20" width="68" height="190" rx="10" fill="#bcd0ee"/><rect x="' + (x - 26) + '" y="20" width="52" height="190" fill="#173f8f"/>';
      // бұлшықет
      o += '<ellipse cx="' + (x - 62) + '" cy="115" rx="' + (open ? 24 : 15) + '" ry="70" fill="#a9606c" opacity=".85"/><ellipse cx="' + (x + 62) + '" cy="115" rx="' + (open ? 24 : 15) + '" ry="70" fill="#a9606c" opacity=".85"/>';
      if (open) {
        o += '<path d="M ' + (x - 26) + ' 140 Q ' + (x - 20) + ' 112 ' + (x - 12) + ' 92 M ' + (x + 26) + ' 140 Q ' + (x + 20) + ' 112 ' + (x + 12) + ' 92" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>';
        o += '<path d="M ' + x + ' 196 L ' + x + ' 44" stroke="#cfe4ff" stroke-width="3" marker-end="url(#va)"/>';
      } else {
        o += '<path d="M ' + (x - 26) + ' 92 Q ' + (x - 18) + ' 132 ' + (x - 1) + ' 140 M ' + (x + 26) + ' 92 Q ' + (x + 18) + ' 132 ' + (x + 1) + ' 140" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>';
        o += '<path d="M ' + (x - 12) + ' 60 L ' + (x - 12) + ' 106" stroke="#cfe4ff" stroke-width="2.5" marker-end="url(#va)" opacity=".7"/><path d="M ' + (x + 12) + ' 60 L ' + (x + 12) + ' 106" stroke="#cfe4ff" stroke-width="2.5" marker-end="url(#va)" opacity=".7"/>';
      }
      return o;
    }
    s += vein(130, true) + vein(390, false);
    s += txt(130, 234, 'Бұлшықет жиырылды —', { c: T, w: 600 }) + txt(130, 252, 'қақпақша ашық, қан жүрекке ағады') + txt(390, 234, 'Бұлшықет босаңсыды —', { c: T, w: 600 }) + txt(390, 252, 'қақпақша жабық, қан кері ақпайды');
    return s + '</svg>';
  }

  /* ---------- Атеросклероз салыстырғышы ---------- */
  function atheroSVG() {
    var s = '<svg id="athSvg" viewBox="0 0 520 250" role="img" aria-label="Артерияның бойлық қимасы: түйіндақ саңылауды тарылтады" xmlns="http://www.w3.org/2000/svg" font-family="inherit">';
    s += '<defs><clipPath id="athClip"><path id="athLumenClip" d=""/></clipPath></defs>';
    s += '<rect x="10" y="40" width="500" height="150" rx="12" fill="#e9b9a6"/><rect x="10" y="52" width="500" height="126" fill="#c9455a"/><rect x="10" y="64" width="500" height="102" fill="#7d1226"/>';
    s += '<path id="athTop" d="" fill="#f3d27a" stroke="#c99a2e" stroke-width="1.5"/><path id="athBot" d="" fill="#f3d27a" stroke="#c99a2e" stroke-width="1.5"/>';
    s += '<g clip-path="url(#athClip)" id="athCells"></g>';
    s += txt(260, 26, 'артерия қабырғасы', { s: 12 }) + txt(260, 214, 'қан ағысының бағыты →', { s: 12 });
    s += '<text id="athLbl" x="260" y="240" text-anchor="middle" fill="#f3d27a" font-size="13" font-weight="600"></text>';
    return s + '</svg>';
  }

  /* ---------- Аурулардың суреттері ---------- */
  function disSVG(id) {
    var s = '<svg viewBox="0 0 200 200" role="img" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    var ring = '<circle cx="100" cy="100" r="74" fill="#e9b9a6"/><circle cx="100" cy="100" r="64" fill="#c9455a"/><circle cx="100" cy="100" r="46" fill="#7d1226"/>';
    if (id === 'hyper') {
      s += '<defs>' + arrowDef('ha', '#fff') + '</defs>' + ring;
      for (var a = 0; a < 8; a++) { var t = a * Math.PI / 4, c = Math.cos(t), n = Math.sin(t); s += '<path d="M ' + (100 + 14 * c) + ' ' + (100 + 14 * n) + ' L ' + (100 + 38 * c) + ' ' + (100 + 38 * n) + '" stroke="#fff" stroke-width="4" marker-end="url(#ha)" stroke-linecap="round"/>'; }
      s += '<circle cx="100" cy="100" r="86" fill="none" stroke="' + R + '" stroke-width="3" stroke-dasharray="5 7"/>';
    } else if (id === 'athero') {
      s += ring + '<path d="M 56 86 C 60 52, 130 44, 146 92 C 124 70, 84 72, 56 86 Z" fill="#f3d27a" stroke="#c99a2e" stroke-width="2"/><path d="M 60 120 C 76 150, 126 152, 144 116 C 124 136, 82 138, 60 120 Z" fill="#f3d27a" stroke="#c99a2e" stroke-width="2"/><ellipse cx="100" cy="102" rx="12" ry="8" fill="' + R + '"/>';
    } else if (id === 'infarct') {
      s += '<path d="M 100 56 C 76 26, 28 40, 34 86 C 38 126, 76 152, 100 178 C 124 152, 162 126, 166 86 C 172 40, 124 26, 100 56 Z" fill="#c9455a" stroke="#f25364" stroke-width="3"/>';
      s += '<path d="M 100 178 C 118 158, 146 138, 158 110 C 140 104, 122 112, 112 128 C 104 142, 100 160, 100 178 Z" fill="#59606f" stroke="#2f3442" stroke-width="2"/>';
      s += '<path d="M 96 60 C 106 78, 118 92, 124 108" fill="none" stroke="#ffd2a8" stroke-width="7" stroke-linecap="round"/><path d="M 124 108 C 128 122, 126 138, 120 150" fill="none" stroke="#8a8f9c" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 8"/>';
      s += '<circle cx="124" cy="108" r="9" fill="#4a0d18" stroke="#fff" stroke-width="2.5"/>';
    } else if (id === 'stroke') {
      s += '<path d="M 44 112 C 26 84, 46 42, 86 40 C 112 26, 156 40, 164 72 C 182 92, 172 132, 142 138 C 126 156, 92 152, 82 138 C 62 142, 48 130, 44 112 Z" fill="#e7b3bd" stroke="#f6d5db" stroke-width="3"/>';
      s += '<path d="M 70 70 C 86 60, 96 80, 112 70 M 62 104 C 80 94, 92 114, 110 102 M 120 52 C 132 62, 146 54, 152 70 M 96 128 C 108 120, 120 132, 132 124" fill="none" stroke="#c98794" stroke-width="3" stroke-linecap="round"/>';
      s += '<path d="M 118 84 C 134 70, 160 80, 164 104 C 166 124, 148 136, 132 130 C 120 122, 112 100, 118 84 Z" fill="#59606f" opacity=".92"/>';
      s += '<path d="M 100 176 C 100 150, 104 126, 114 104" fill="none" stroke="' + R + '" stroke-width="7" stroke-linecap="round"/><path d="M 114 104 C 122 94, 134 92, 146 98" fill="none" stroke="#8a8f9c" stroke-width="5" stroke-dasharray="2 8" stroke-linecap="round"/>';
      s += '<circle cx="114" cy="104" r="9" fill="#4a0d18" stroke="#fff" stroke-width="2.5"/>';
    } else if (id === 'thromb') {
      s += '<defs>' + arrowDef('ta', '#cfe4ff') + '</defs>';
      s += '<rect x="12" y="52" width="176" height="96" rx="10" fill="#bcd0ee"/><rect x="12" y="64" width="176" height="72" fill="#173f8f"/>';
      s += '<path d="M 96 66 C 124 62, 142 78, 140 100 C 140 122, 122 138, 98 134 C 80 132, 76 116, 84 100 C 76 84, 80 70, 96 66 Z" fill="#6d1020" stroke="#a62f45" stroke-width="2.5"/>';
      s += '<path d="M 26 100 L 62 100" stroke="#cfe4ff" stroke-width="4" marker-end="url(#ta)" stroke-linecap="round"/><path d="M 152 100 L 172 100" stroke="#cfe4ff" stroke-width="2.5" stroke-dasharray="2 6" stroke-linecap="round" opacity=".7"/>';
      [[40, 80], [56, 120], [30, 122]].forEach(function (p) { s += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="7" ry="5" fill="' + B + '"/>'; });
    } else {
      s += '<path d="M 62 16 L 62 184" stroke="#bcd0ee" stroke-width="30" stroke-linecap="round"/><path d="M 62 16 L 62 184" stroke="#2563c9" stroke-width="20" stroke-linecap="round"/>';
      s += '<path d="M 52 108 Q 56 92 61 84 M 72 108 Q 68 92 63 84" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>';
      s += '<path d="M 140 16 C 120 44, 168 62, 142 92 C 116 122, 170 140, 140 184" stroke="#bcd0ee" stroke-width="44" stroke-linecap="round" fill="none"/><path d="M 140 16 C 120 44, 168 62, 142 92 C 116 122, 170 140, 140 184" stroke="#2f55b8" stroke-width="34" stroke-linecap="round" fill="none"/>';
      s += '<path d="M 126 96 Q 130 108 134 114 M 158 98 Q 154 108 150 114" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>';
    }
    return s + '</svg>';
  }

  root.CLArt = { openSVG: openSVG, closedSVG: closedSVG, evoSVG: evoSVG, valveSVG: valveSVG, atheroSVG: atheroSVG, disSVG: disSVG };
})(typeof window !== 'undefined' ? window : this);
