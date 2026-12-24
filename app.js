/* CardioLab — қолданба логикасы */
(function (root) {
  'use strict';
  var D = root.CLData, G = root.CLGfx, A = root.CLArt, doc = root.document;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var use = function (id) { return '<svg aria-hidden="true"><use href="#' + id + '"/></svg>'; };
  var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var reduceMotion = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LETTERS = ['A', 'B', 'C', 'D'];

  /* ---------- Күйді сақтау ---------- */
  var Store = root.CLStore || (function () { var m = null; return { persistent: false, get: function () { return m; }, set: function (v) { m = v; }, clear: function () { m = null; } }; })();
  var fresh = function () { return { seen: {}, tasks: {}, lab: [null, null, null], quiz: null, quizRuns: 0, name: '', klass: '', pulse: ['', '', ''], refl: ['', '', ''] }; };
  var S = fresh();
  try { var raw = Store.get(); if (raw) { var o = JSON.parse(raw); for (var k in o) { if (Object.prototype.hasOwnProperty.call(S, k)) S[k] = o[k]; } } } catch (e) { S = fresh(); }
  var save = function () { try { Store.set(JSON.stringify(S)); } catch (e) { /* сақтау мүмкін емес */ } };

  var TASK_MAX = 0; D.taskOrder.forEach(function (id) { TASK_MAX += D.tasks[id].max; });
  var taskSum = function () { var s = 0; D.taskOrder.forEach(function (id) { s += S.tasks[id] || 0; }); return s; };
  var labSum = function () { return S.lab.filter(function (x) { return x === true; }).length; };
  var seenCount = function () { return D.views.filter(function (v) { return S.seen[v.id]; }).length; };
  var badgeOn = function (id) {
    if (id === 'traveller') return seenCount() === D.views.length;
    if (id === 'explorer') return labSum() === D.labQ.length;
    if (id === 'anatomist') return (S.tasks.label || 0) >= 7;
    if (id === 'helper') return (S.tasks.cases || 0) === D.tasks.cases.max;
    if (id === 'expert') return !!S.quiz && S.quiz.pct >= 85;
    return false;
  };
  var gradeOf = function (pct) { for (var i = 0; i < D.grades.length; i++) { if (pct >= D.grades[i].min) return i; } return D.grades.length - 1; };

  /* ---------- Навигация ---------- */
  var current = null, hooks = { enter: {}, leave: {} };
  var TILE = {
    video: 'Дауысты анимациялық сабақ: тақырыпты 3,5 минутта шолып шық.',
    types: 'Ашық және тұйық жүйе, жануарлардан мысалдар, жүректің күрделенуі.',
    vessels: 'Артерия, вена, қылтамыр: құрылысы, қысымы, қан бағыты.',
    heart: 'Интерактивті үлгі: 14 құрылымның атауы мен қызметі.',
    lab: 'Эритроциттің жолы, газ алмасу және тамыр соғуын өлшеу.',
    diseases: 'Алты аурудың себептері, белгілері және алдын алу жолдары.',
    tasks: 'Алты түрлі тапсырма: ретімен қою, сәйкестендіру, жағдаяттар.',
    quiz: 'Автоматты тексерілетін 25 сұрақ, қателердің түсіндірмесі.',
    progress: 'Ұпайлар, марапаттар және нәтиже есебі.',
    teacher: 'Сабақ жоспары, бағалау критерийлері, дереккөздер.'
  };

  function buildNav() {
    var html = '', g = null;
    D.views.forEach(function (v, i) {
      if (v.g !== g) { g = v.g; html += '<div class="nav-group">' + g + '</div>'; }
      html += '<button class="nav-item" type="button" data-go="' + v.id + '"><span class="nav-num">' + (i + 1) + '</span><span>' + v.t + '</span></button>';
    });
    $('#nav').innerHTML = html;
    $('#homeTiles').innerHTML = D.views.slice(1).map(function (v, i) {
      return '<button class="tile" type="button" data-go="' + v.id + '"><span class="tn">' + (i + 2 < 10 ? '0' : '') + (i + 2) + '</span><b>' + v.t + '</b><span>' + TILE[v.id] + '</span><span class="go">Ашу →</span></button>';
    }).join('');
    D.views.forEach(function (v, i) {
      var sec = $('#v-' + v.id), prev = D.views[i - 1], next = D.views[i + 1], p = doc.createElement('div');
      p.className = 'pager';
      p.innerHTML = (prev ? '<button class="btn" type="button" data-go="' + prev.id + '">' + use('i-back') + '<span><small>Алдыңғы</small>' + prev.t + '</span></button>' : '') +
        (next ? '<button class="btn next" type="button" data-go="' + next.id + '"><span><small>Келесі</small>' + next.t + '</span>' + use('i-arrow') + '</button>' : '');
      sec.appendChild(p);
    });
  }
  function updateChrome() {
    $$('.nav-item').forEach(function (b) {
      var id = b.getAttribute('data-go');
      b.classList.toggle('is-active', id === current);
      b.classList.toggle('is-seen', !!S.seen[id] && id !== current);
      if (id === current) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    var n = seenCount();
    $('#sideProg').textContent = n + ' / ' + D.views.length;
    $('#sideBar').style.width = Math.round(n / D.views.length * 100) + '%';
  }
  function closeNav() { doc.body.classList.remove('nav-open'); $('#app').classList.remove('nav-open'); $('#menuBtn').setAttribute('aria-expanded', 'false'); }
  function go(id, opts) {
    var v = D.views.filter(function (x) { return x.id === id; })[0];
    if (!v) return;
    if (current && hooks.leave[current]) hooks.leave[current]();
    current = id;
    $$('.view').forEach(function (s) { s.classList.toggle('is-active', s.getAttribute('data-view') === id); });
    S.seen[id] = true; save();
    $('#topTitle').textContent = v.t;
    doc.title = (id === 'home' ? '' : v.t + ' — ') + 'CardioLab';
    updateChrome(); closeNav();
    if (!opts || !opts.keepScroll) root.scrollTo(0, 0);
    try { if (root.history && root.history.replaceState) root.history.replaceState(null, '', '#' + id); } catch (e) { /* file:// шектеуі */ }
    if (hooks.enter[id]) hooks.enter[id]();
  }
  doc.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-go]') : null;
    if (t) { e.preventDefault(); go(t.getAttribute('data-go')); }
  });
  $('#menuBtn').addEventListener('click', function () {
    var on = !doc.body.classList.contains('nav-open');
    doc.body.classList.toggle('nav-open', on); $('#app').classList.toggle('nav-open', on);
    this.setAttribute('aria-expanded', on ? 'true' : 'false');
  });
  $('#scrim').addEventListener('click', closeNav);
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });
  root.addEventListener('hashchange', function () { var h = (root.location.hash || '').slice(1); if (h && h !== current) go(h); });

  /* ---------- Бейнесабақ ---------- */
  var fmt = function (s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };
  function initVideo() {
    var vid = $('#lessonVideo'), list = D.video || [];
    if (!list.length || !vid.getAttribute('src')) {
      $('.video-frame').innerHTML = '<div style="display:grid;place-items:center;height:100%;padding:24px;text-align:center;color:#a3b1cc">Бейнесабақ бұл нұсқаға әлі қосылмаған.</div>';
      $('#chapters').innerHTML = '<p class="small muted" style="padding:8px 12px">Тараулар бейне қосылғаннан кейін көрсетіледі.</p>';
      return;
    }
    $('#chapters').innerHTML = list.map(function (c, i) { return '<button class="chapter" type="button" data-i="' + i + '"><time>' + fmt(c.s) + '</time><span>' + D.chapterTitles[c.id] + '</span></button>'; }).join('');
    $('#transcript').innerHTML = list.map(function (c, i) { return '<p data-i="' + i + '">' + c.text + '</p>'; }).join('');
    $('#videoDur').textContent = fmt(list[list.length - 1].e);
    var act = -1;
    var sync = function () {
      var t = vid.currentTime, k = -1;
      for (var i = 0; i < list.length; i++) { if (t >= list[i].s - 0.05) k = i; }
      if (k === act) return; act = k;
      $$('#chapters .chapter').forEach(function (b, i) { b.classList.toggle('is-active', i === k); });
      $$('#transcript p').forEach(function (p, i) { p.classList.toggle('is-active', i === k); });
    };
    vid.addEventListener('timeupdate', sync); vid.addEventListener('seeked', sync);
    $('#chapters').addEventListener('click', function (e) {
      var b = e.target.closest('.chapter'); if (!b) return;
      vid.currentTime = list[+b.getAttribute('data-i')].s + 0.02;
      var p = vid.play(); if (p && p.catch) p.catch(function () {});
    });
    hooks.leave.video = function () { try { vid.pause(); } catch (e) { /* */ } };
  }

  /* ---------- Жүйе түрлері ---------- */
  function initTypes() {
    $('#svgOpen').innerHTML = A.openSVG(); $('#svgClosed').innerHTML = A.closedSVG();
    $('#evoTabs').innerHTML = D.evo.map(function (e, i) { return '<button class="tab' + (i === 3 ? ' is-active' : '') + '" type="button" role="tab" data-i="' + i + '">' + e.t + '</button>'; }).join('');
    var show = function (i) {
      var e = D.evo[i];
      $$('#evoTabs .tab').forEach(function (b, k) { b.classList.toggle('is-active', k === i); b.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      $('#evoSvg').innerHTML = A.evoSVG(e.id);
      $('#evoCh').textContent = e.ch + ' камера'; $('#evoCi').textContent = e.circ + ' шеңбер';
      $('#evoT').textContent = e.h; $('#evoP').textContent = e.p;
    };
    $('#evoTabs').addEventListener('click', function (ev) { var b = ev.target.closest('.tab'); if (b) show(+b.getAttribute('data-i')); });
    show(3);
  }

  /* ---------- Қан тамырлары ---------- */
  var METER = {
    p: [['Қолқа', 100, 'ең жоғары'], ['Артериялар', 82, 'жоғары'], ['Қылтамырлар', 30, 'төмен'], ['Веналар', 12, 'өте төмен'], ['Қуыс веналар', 4, 'ең төмен']],
    s: [['Қолқа', 100, 'ең жылдам'], ['Артериялар', 62, 'жылдам'], ['Қылтамырлар', 4, 'ең баяу'], ['Веналар', 34, 'баяу'], ['Қуыс веналар', 52, 'қайта жылдамдайды']]
  };
  var METER_COL = ['#f25364', '#f25364', '#b87ad0', '#4c9dff', '#4c9dff'];
  function initVessels() {
    $('#vsA').innerHTML = G.vesselSVG('artery'); $('#vsV').innerHTML = G.vesselSVG('vein'); $('#vsC').innerHTML = G.vesselSVG('cap');
    $('#svgValve').innerHTML = A.valveSVG();
    var draw = function (m) {
      $('#meter').innerHTML = METER[m].map(function (r) { return '<div>' + r[0] + '</div><div><div class="track"><i></i></div><span class="small muted">' + r[2] + '</span></div>'; }).join('');
      root.setTimeout(function () { $$('#meter .track i').forEach(function (b, i) { b.style.background = METER_COL[i]; b.style.width = METER[m][i][1] + '%'; }); }, 40);
    };
    $('#meterTabs').addEventListener('click', function (e) {
      var b = e.target.closest('.tab'); if (!b) return;
      $$('#meterTabs .tab').forEach(function (x) { x.classList.toggle('is-active', x === b); });
      draw(b.getAttribute('data-m'));
    });
    draw('p');
  }

  /* ---------- Жүрек үлгісі ---------- */
  var NUM = {}; G.HEART_PARTS.forEach(function (p) { NUM[p.id] = p.n; });
  var BLOOD = { blue: 'веналық қан', red: 'артериялық қан', vio: 'қанды бөледі' };
  function initHeart() {
    var stage = $('#heartStage'), info = $('#heartInfo');
    stage.innerHTML = G.heartSVG('hm', { pins: true });
    var svg = $('svg', stage), sel = null;
    $('#partList').innerHTML = D.heartOrder.map(function (id) { return '<button class="part-btn" type="button" data-part="' + id + '"><i>' + NUM[id] + '</i>' + D.heart[id].t + '</button>'; }).join('');
    var idle = function () { info.innerHTML = '<span class="pill tag">Интерактивті үлгі</span><h3>Бөлікті таңда</h3><p class="muted">Сызбадағы нөмірді, жүректің бөлігін немесе төмендегі тізімнен атауды бас. Барлығы 14 құрылым: 4 қуыс, 4 қақпақша, 5 ірі тамыр және қарыншааралық перде.</p>'; };
    var pick = function (id) {
      if (!D.heart[id]) return;
      if (sel === id) { sel = null; } else { sel = id; }
      svg.classList.toggle('has-sel', !!sel);
      $$('.hp', svg).forEach(function (g) { g.classList.toggle('is-sel', g.getAttribute('data-part') === sel); });
      $$('.pin', svg).forEach(function (g) { g.classList.toggle('is-sel', g.getAttribute('data-part') === sel); });
      $$('.part-btn').forEach(function (b) { b.classList.toggle('is-sel', b.getAttribute('data-part') === sel); });
      if (!sel) { idle(); return; }
      var h = D.heart[sel];
      info.innerHTML = '<div class="btn-row tag"><span class="pill ' + (h.c === 'vio' ? '' : h.c) + '">' + NUM[sel] + ' · ' + h.k + '</span><span class="pill">' + BLOOD[h.c] + '</span></div><h3>' + h.t + '</h3><p class="muted">' + h.d + '</p><div class="fn"><b>Қызметі</b><p>' + h.f + '</p></div>';
    };
    svg.addEventListener('click', function (e) { var g = e.target.closest('[data-part]'); if (g) pick(g.getAttribute('data-part')); });
    svg.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { var g = e.target.closest('.pin'); if (g) { e.preventDefault(); pick(g.getAttribute('data-part')); } } });
    $('#partList').addEventListener('click', function (e) { var b = e.target.closest('.part-btn'); if (b) pick(b.getAttribute('data-part')); });
    $('#flowBtn').addEventListener('click', function () {
      var on = !svg.classList.contains('show-flow');
      svg.classList.toggle('show-flow', on); this.setAttribute('aria-pressed', on ? 'true' : 'false');
      $('span', this).textContent = on ? 'Қан ағысын жасыру' : 'Қан ағысын көрсету';
    });
    idle();
  }

  /* ---------- Виртуалды зертхана ---------- */
  var lab = { ready: false };
  var mix = function (t) { t = clamp(t, 0, 1); var a = [76, 157, 255], b = [242, 83, 100]; return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }).join(',') + ')'; };
  function initLab() {
    if (lab.ready) return; lab.ready = true;
    var stage = $('#labStage'); stage.innerHTML = G.circulationSVG('lab', { pins: true });
    var svg = $('svg', stage), layer = $('#lab-cells', svg), NS = 'http://www.w3.org/2000/svg', N = 48;
    var seg = {}, full = D.routes.full, Tfull = 0;
    G.SEGS.forEach(function (g) {
      var p = $('#lab-seg-' + g.id, svg), L = p.getTotalLength(), pts = [];
      for (var i = 0; i <= N; i++) { var q = p.getPointAtLength(L * i / N); pts.push([q.x, q.y]); }
      var slow = (g.id === 'pc' || g.id === 'bc') ? 0.42 : 1;
      seg[g.id] = { g: g, pts: pts, dur: L / slow, n: full.indexOf(g.id) + 1 }; Tfull += L / slow;
    });
    var at = function (route, pos) {
      var acc = 0;
      for (var i = 0; i < route.length; i++) { var s = seg[route[i]]; if (pos < acc + s.dur || i === route.length - 1) { return { id: route[i], f: clamp((pos - acc) / s.dur, 0, 1) }; } acc += s.dur; }
    };
    var point = function (id, f) { var p = seg[id].pts, x = f * N, i = Math.min(N - 1, Math.floor(x)), r = x - i; return [p[i][0] + (p[i + 1][0] - p[i][0]) * r, p[i][1] + (p[i + 1][1] - p[i][1]) * r]; };
    var o2 = function (id, f) { var o = seg[id].g.o; return o === 'lo' ? 75 : o === 'hi' ? 98 : o === 'up' ? 75 + 23 * f : 98 - 23 * f; };
    var mk = function (r, cls) { var c = doc.createElementNS(NS, 'circle'); c.setAttribute('r', r); c.setAttribute('class', cls); layer.appendChild(c); return c; };
    var bg = []; for (var i = 0; i < 30; i++) bg.push({ el: mk(5.2, 'cell'), pos: Tfull * i / 30 });
    var main = mk(10, 'cell cell-main');
    var mode = 'full', route = full, Troute = Tfull, pos = 0, playing = false, done = false, hr = 75, last = 0, raf = 0, nowSeg = null;
    var DONE = {
      small: 'Кіші шеңбер аяқталды: оттекке қаныққан қан сол жақ жүрекшеге келді. Енді ол сол жақ қарыншаға өтіп, үлкен шеңберді бастайды.',
      big: 'Үлкен шеңбер аяқталды: веналық қан оң жақ жүрекшеге оралды. Енді ол оң жақ қарыншаға өтіп, кіші шеңберді бастайды.'
    };
    var routeLen = function (r) { var t = 0; r.forEach(function (id) { t += seg[id].dur; }); return t; };
    var startOf = function (id) { var t = 0; for (var i = 0; i < route.length; i++) { if (route[i] === id) return t; t += seg[route[i]].dur; } return 0; };
    var station = function (id) {
      if (id === nowSeg) return; nowSeg = id;
      var st = D.stations[id];
      $('#stK').textContent = seg[id].n + '-бекет · ' + st.k; $('#stT').textContent = st.t; $('#stP').textContent = st.p; $('#stB').textContent = st.b;
      var o = seg[id].g.o;
      $('#stB').className = 'pill ' + (o === 'lo' ? 'blue' : o === 'hi' ? 'red' : 'warn');
      $('#labStation').style.borderLeftColor = o === 'lo' ? '#4c9dff' : o === 'hi' ? '#f25364' : '#f5b84a';
      $$('.ves', svg).forEach(function (v) { v.classList.toggle('is-hl', v.getAttribute('data-seg') === id); });
      $$('.cpin', svg).forEach(function (p) { p.classList.toggle('is-now', p.getAttribute('data-seg') === id); });
      $$('#labRoute button').forEach(function (b) { b.classList.toggle('is-now', b.getAttribute('data-seg') === id); });
    };
    var draw = function () {
      var a = at(route, pos), p = point(a.id, a.f), v = o2(a.id, a.f);
      main.setAttribute('cx', p[0].toFixed(1)); main.setAttribute('cy', p[1].toFixed(1)); main.setAttribute('fill', mix((v - 75) / 23));
      $('#o2Val').textContent = Math.round(v) + ' %'; $('#o2Bar').style.width = v + '%'; $('#o2Bar').style.background = mix((v - 75) / 23);
      station(a.id);
      bg.forEach(function (c) {
        var b = at(full, c.pos), q = point(b.id, b.f);
        c.el.setAttribute('cx', q[0].toFixed(1)); c.el.setAttribute('cy', q[1].toFixed(1)); c.el.setAttribute('fill', mix((o2(b.id, b.f) - 75) / 23));
        c.el.style.opacity = (mode === 'full' || route.indexOf(b.id) >= 0) ? 0.85 : 0.14;
      });
    };
    var setPlay = function (on) {
      playing = on; stage.classList.toggle('playing', on);
      svg.style.setProperty('--beat', (60 / hr).toFixed(2) + 's');
      $('#labPlay').innerHTML = use(on ? 'i-pause' : 'i-play') + '<span>' + (on ? 'Кідірту' : (done ? 'Қайта бастау' : 'Іске қосу')) + '</span>';
      root.cancelAnimationFrame(raf);
      if (on) { last = 0; raf = root.requestAnimationFrame(tick); }
    };
    var tick = function (ts) {
      if (!playing) return;
      var dt = last ? Math.min(0.1, (ts - last) / 1000) : 0; last = ts;
      var step = Tfull / 30 * (hr / 75) * dt;
      pos += step;
      bg.forEach(function (c) { c.pos = (c.pos + step) % Tfull; });
      if (pos >= Troute) {
        if (mode === 'full') { pos = pos % Troute; }
        else { pos = Troute - 0.01; done = true; draw(); $('#stP').textContent = DONE[mode]; setPlay(false); return; }
      }
      draw(); raf = root.requestAnimationFrame(tick);
    };
    var setMode = function (m) {
      mode = m; route = D.routes[m]; Troute = routeLen(route); pos = 0; done = false; nowSeg = null;
      if (m === 'full') svg.removeAttribute('data-mode'); else svg.setAttribute('data-mode', m);
      $$('#labModes .tab').forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-mode') === m); b.setAttribute('aria-selected', b.getAttribute('data-mode') === m ? 'true' : 'false'); });
      $('#labRoute').innerHTML = route.map(function (id) { return '<li><button type="button" data-seg="' + id + '"><i>' + seg[id].n + '</i>' + D.stations[id].t + '</button></li>'; }).join('');
      $$('.cpin', svg).forEach(function (p) { p.classList.toggle('is-off', route.indexOf(p.getAttribute('data-seg')) < 0); });
      setPlay(false); draw();
    };
    var jump = function (id) {
      if (route.indexOf(id) < 0) return;
      done = false; pos = startOf(id) + seg[id].dur * 0.5; nowSeg = null; setPlay(false); draw();
    };
    var setHr = function (v) { hr = clamp(+v || 75, 50, 170); $('#labHr').value = hr; $('#labHrOut').textContent = hr + ' рет/мин'; svg.style.setProperty('--beat', (60 / hr).toFixed(2) + 's'); };
    $('#labModes').addEventListener('click', function (e) { var b = e.target.closest('.tab'); if (b) setMode(b.getAttribute('data-mode')); });
    $('#labPlay').addEventListener('click', function () { if (done) { pos = 0; done = false; nowSeg = null; draw(); setPlay(true); } else setPlay(!playing); });
    $('#labStep').addEventListener('click', function () {
      var a = at(route, pos), i = route.indexOf(a.id), nx = route[i + 1];
      if (!nx) { if (mode === 'full') nx = route[0]; else { pos = Troute - 0.01; done = true; setPlay(false); draw(); $('#stP').textContent = DONE[mode]; return; } }
      done = false; pos = startOf(nx) + seg[nx].dur * 0.5; nowSeg = null; setPlay(false); draw();
    });
    $('#labReset').addEventListener('click', function () { setMode(mode); });
    $('#labHr').addEventListener('input', function () { setHr(this.value); });
    $$('[data-hr]').forEach(function (b) { b.addEventListener('click', function () { setHr(b.getAttribute('data-hr')); }); });
    svg.addEventListener('click', function (e) { var p = e.target.closest('.cpin'); if (p) jump(p.getAttribute('data-seg')); });
    svg.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { var p = e.target.closest('.cpin'); if (p) { e.preventDefault(); jump(p.getAttribute('data-seg')); } } });
    $('#labRoute').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) jump(b.getAttribute('data-seg')); });
    hooks.leave.lab = function () { if (playing) setPlay(false); };
    setHr(75); setMode('full');
  }
  function initLabExtras() {
    // бақылау сұрақтары
    var host = $('#labQ');
    var render = function () {
      host.innerHTML = D.labQ.map(function (q, i) {
        var ans = S.lab[i] !== null && S.lab[i] !== undefined;
        return '<div class="case" data-q="' + i + '"><h4>' + (i + 1) + '. ' + q.q + '</h4><div class="opts">' + q.o.map(function (o, k) {
          return '<button class="opt' + (ans && k === q.a ? ' is-ok' : '') + '" type="button" data-k="' + k + '"' + (ans ? ' disabled' : '') + '><i>' + LETTERS[k] + '</i><span>' + o + '</span></button>';
        }).join('') + '</div>' + (ans ? '<div class="fb ' + (S.lab[i] ? 'ok' : 'bad') + '"><b>' + (S.lab[i] ? 'Дұрыс. ' : 'Дұрыс жауап белгіленді. ') + '</b>' + q.w + '</div>' : '') + '</div>';
      }).join('') + '<div class="task-foot"><span class="score-chip">Нәтиже: ' + labSum() + ' / ' + D.labQ.length + '</span><button class="btn sm ghost" type="button" id="labQRetry">' + use('i-refresh') + 'Қайта жауап беру</button></div>';
    };
    host.addEventListener('click', function (e) {
      if (e.target.closest('#labQRetry')) { S.lab = [null, null, null]; save(); render(); return; }
      var b = e.target.closest('.opt'); if (!b || b.disabled) return;
      var i = +b.closest('.case').getAttribute('data-q'), k = +b.getAttribute('data-k');
      S.lab[i] = (k === D.labQ[i].a); save(); render();
      if (S.lab[i] === false) { var w = $('.case[data-q="' + i + '"] .opt[data-k="' + k + '"]', host); if (w) w.classList.add('is-bad'); }
    });
    render();
    // тамыр соғуын өлшеу
    var tmr = 0, left = 15, btn = $('#timerBtn'), out = $('#timerVal'), msg = $('#timerMsg');
    var stop = function (finished) {
      root.clearInterval(tmr); tmr = 0; btn.innerHTML = use('i-play') + '<span>15 секундтық таймер</span>';
      if (finished) { out.textContent = '0'; msg.textContent = 'Уақыт бітті. Санаған соққыны тиісті ұяшыққа жаз.'; } else { out.textContent = '15'; msg.textContent = 'Таймерді қосып, соққыны сана.'; }
    };
    btn.addEventListener('click', function () {
      if (tmr) { stop(false); return; }
      left = 15; out.textContent = '15'; msg.textContent = 'Сана…'; btn.innerHTML = use('i-pause') + '<span>Тоқтату</span>';
      tmr = root.setInterval(function () { left -= 1; out.textContent = String(left); if (left <= 0) stop(true); }, 1000);
    });
    var ins = [$('#p1'), $('#p2'), $('#p3')], outs = [$('#b1'), $('#b2'), $('#b3')], fb = $('#pulseFb');
    var calc = function () {
      var v = ins.map(function (el, i) { var n = parseInt(el.value, 10); var ok = n >= 5 && n <= 60; outs[i].textContent = ok ? String(n * 4) : '—'; return ok ? n * 4 : null; });
      S.pulse = ins.map(function (el) { return el.value; }); save();
      fb.className = 'fb';
      if (v[0] === null || v[1] === null || v[2] === null) { fb.innerHTML = 'Үш мәнді де енгізсең, қорытынды осы жерде шығады. 15 секундтағы соққы саны 5 пен 60-тың арасында болуы керек.'; return; }
      if (v[1] <= v[0]) { fb.className = 'fb bad'; fb.innerHTML = '<b>Жүктемеден кейін тамыр соғуы жиілеген жоқ.</b> Өлшеуді қайталап көр: соққыны жаттығу аяқталған бойда, бірден сана.'; return; }
      var d = v[1] - v[0], pc = Math.round(d / v[0] * 100);
      var rec = v[2] <= v[0] * 1.1 ? '2 минут демалғаннан кейін тамыр соғуы бастапқы деңгейге жуықтады — жүрек жұмысы қалпына келді.' : '2 минуттан кейін тамыр соғуы әлі бастапқы деңгейден жоғары (' + v[2] + ' рет/мин) — қалпына келуге көбірек уақыт қажет болды.';
      fb.className = 'fb ok';
      fb.innerHTML = '<b>Қорытынды.</b> Жүктемеден кейін тамыр соғуы минутына ' + v[0] + '-тен ' + v[1] + '-ге дейін, яғни ' + d + ' соққыға (' + pc + ' %) жиіледі. Жұмыс істеп тұрған бұлшықеттерге оттек пен қоректік зат көбірек қажет, сондықтан жүрек жиірек соғып, қанды жылдамырақ айдайды. ' + rec;
    };
    ins.forEach(function (el, i) { el.value = S.pulse[i] || ''; el.addEventListener('input', calc); });
    if (S.pulse.join('')) calc();
  }

  /* ---------- Аурулар ---------- */
  var ath = { raf: 0, v: 0, cells: [] };
  function initDiseases() {
    var grid = $('#disGrid'), det = $('#disDetail'), cur = 0, tab = 'sym';
    var TABS = [['sym', 'Белгілері'], ['cause', 'Себептері'], ['risk', 'Қауіп факторлары'], ['prev', 'Алдын алу']];
    grid.innerHTML = D.diseases.map(function (d, i) { return '<button class="dis-card" type="button" data-i="' + i + '">' + A.disSVG(d.id) + '<span><b>' + d.t + '</b><span>' + d.s + '</span></span></button>'; }).join('');
    var draw = function () {
      var d = D.diseases[cur];
      $$('.dis-card', grid).forEach(function (b, i) { b.classList.toggle('is-active', i === cur); });
      det.innerHTML = '<div class="dis-detail" style="margin-top:0"><figure class="dis-art" style="margin:0">' + A.disSVG(d.id) + '<figcaption>' + d.s + ' (сызба)</figcaption></figure><div class="dis-body">' +
        '<div class="btn-row" style="margin-bottom:10px"><span class="pill">Дереккөз: ' + d.src + '</span>' + (d.sos ? '<span class="pill red">Шұғыл жағдай: 103 / 112</span>' : '') + '</div>' +
        '<h3>' + d.t + '</h3><p class="def">' + d.def + '</p>' +
        '<div class="tabs" role="tablist">' + TABS.map(function (t) { return '<button class="tab' + (t[0] === tab ? ' is-active' : '') + '" type="button" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' +
        '<div class="dis-panel"><ul>' + d[tab].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' +
        (d.sos ? '<div class="callout sos" style="margin-top:14px"><span class="ico">' + use('i-phone') + '</span><div><h4>Бұл белгілер байқалса — дереу <span class="sos-num">103</span> немесе <span class="sos-num">112</span></h4><p>Адамды жалғыз қалдырма, тыныш отырғыз немесе жатқыз, ересектерді шақыр. Өз бетіңше дәрі берме.</p></div></div>' : '') +
        '</div></div>';
    };
    grid.addEventListener('click', function (e) { var b = e.target.closest('.dis-card'); if (b) { cur = +b.getAttribute('data-i'); draw(); } });
    det.addEventListener('click', function (e) { var b = e.target.closest('.tab'); if (b) { tab = b.getAttribute('data-t'); draw(); } });
    draw();
    $('#extraDis').innerHTML = D.extraDis.map(function (x) { return '<div class="card"><h4>' + x.t + '</h4><p>' + x.p + '</p></div>'; }).join('');

    // атеросклероз үлгісі
    $('#athHolder').innerHTML = A.atheroSVG();
    var NS = 'http://www.w3.org/2000/svg', layer = $('#athCells');
    for (var i = 0; i < 16; i++) { var c = doc.createElementNS(NS, 'ellipse'); c.setAttribute('rx', 9); c.setAttribute('ry', 6.5); c.setAttribute('fill', '#f25364'); c.setAttribute('stroke', '#8f1f33'); layer.appendChild(c); ath.cells.push({ el: c, x: 10 + 500 * i / 16 + Math.random() * 14, o: (Math.random() * 2 - 1) * 0.78 }); }
    var bump = function (x) { return (x < 110 || x > 410) ? 0 : 0.5 * (1 - Math.cos(2 * Math.PI * (x - 110) / 300)); };
    var half = function (x) { return 51 - 51 * (ath.v / 100) * bump(x); };
    var shape = function () {
      var top = 'M 110 64', bot = 'M 110 166', clipT = 'M 10 64 L 110 64', clipB = '';
      for (var x = 110; x <= 410; x += 10) { var h = half(x); top += ' L ' + x + ' ' + (115 - h).toFixed(1); bot += ' L ' + x + ' ' + (115 + h).toFixed(1); clipT += ' L ' + x + ' ' + (115 - h).toFixed(1); clipB = ' L ' + x + ' ' + (115 + h).toFixed(1) + clipB; }
      $('#athTop').setAttribute('d', ath.v ? top + ' Z' : ''); $('#athBot').setAttribute('d', ath.v ? bot + ' Z' : '');
      $('#athLumenClip').setAttribute('d', clipT + ' L 510 64 L 510 166 L 410 166' + clipB + ' L 10 166 Z');
      $('#athLbl').textContent = ath.v ? 'сары түс — түйіндақ (бляшка)' : '';
      $('#athRead').textContent = (100 - ath.v) + ' %';
      $('#athText').textContent = ath.v === 0 ? 'Сау артерия: ішкі қабаты тегіс, қан еркін ағады.' : ath.v <= 25 ? 'Түйіндақ жинала бастады. Адам ештеңе сезбейді — ауру ұзақ уақыт белгісіз дамиды.' : ath.v <= 55 ? 'Саңылау едәуір тарылды: мүшеге оттекке бай қан аз келеді. Дене жүктемесі кезінде ауырсыну пайда болуы мүмкін.' : 'Саңылау қатты тарылған. Түйіндақ жарылса, орнында қан ұйындысы түзіліп, тамырды толық бітеуі мүмкін — бұл инфарктке немесе инсультке әкеледі.';
    };
    var place = function () { ath.cells.forEach(function (c) { c.el.setAttribute('cx', c.x.toFixed(1)); c.el.setAttribute('cy', (115 + c.o * (half(c.x) - 7)).toFixed(1)); }); };
    var last = 0;
    var tick = function (ts) {
      var dt = last ? Math.min(0.1, (ts - last) / 1000) : 0; last = ts;
      var sp = 70 * (1 - 0.65 * ath.v / 100);
      ath.cells.forEach(function (c) { c.x += sp * dt; if (c.x > 522) { c.x = -12; c.o = (Math.random() * 2 - 1) * 0.78; } });
      place(); ath.raf = root.requestAnimationFrame(tick);
    };
    $('#athRange').addEventListener('input', function () { ath.v = +this.value; shape(); place(); });
    shape(); place();
    hooks.enter.diseases = function () { root.cancelAnimationFrame(ath.raf); last = 0; if (!reduceMotion) ath.raf = root.requestAnimationFrame(tick); };
    hooks.leave.diseases = function () { root.cancelAnimationFrame(ath.raf); };
  }

  /* ---------- Тапсырмалар ---------- */
  var task = { cur: 'order' };
  function setTask(id, score) {
    var best = S.tasks[id];
    if (best === undefined || score > best) S.tasks[id] = score;
    save(); drawTaskNav();
  }
  function drawTaskNav() {
    $('#taskNav').innerHTML = D.taskOrder.map(function (id, i) {
      var t = D.tasks[id], b = S.tasks[id];
      return '<button class="task-tab' + (id === task.cur ? ' is-active' : '') + (b !== undefined ? ' is-done' : '') + '" type="button" data-task="' + id + '"><span>' + (i + 1) + '-тапсырма</span><b>' + t.short + '</b><span class="sc">' + (b !== undefined ? b + ' / ' + t.max + ' ұпай' : '— / ' + t.max) + '</span></button>';
    }).join('');
  }
  function taskFoot(id, score, extra) {
    var t = D.tasks[id], i = D.taskOrder.indexOf(id), nx = D.taskOrder[i + 1];
    return '<div class="task-foot">' + (score !== null ? '<span class="score-chip">Нәтиже: ' + score + ' / ' + t.max + '</span>' : '') + (extra || '') +
      '<button class="btn sm ghost" type="button" data-act="retry">' + use('i-refresh') + 'Қайта орындау</button>' +
      (score !== null ? (nx ? '<button class="btn sm blue" type="button" data-task="' + nx + '">Келесі тапсырма' + use('i-arrow') + '</button>' : '<button class="btn sm blue" type="button" data-go="quiz">Қорытынды тестке өту' + use('i-arrow') + '</button>') : '') + '</div>';
  }
  var TASKS = {};
  TASKS.order = function (body) {
    var sets = D.tasks.order.sets.map(function (s) { return { t: s.t, seq: s.seq, pool: shuffle(s.seq), put: [], checked: false }; });
    var draw = function () {
      var all = sets.every(function (s) { return s.checked; }), score = 0;
      var html = '<h3>' + D.tasks.order.t + '</h3><p class="hint">Бекеттерді қан өтетін ретпен бас: таңдалған атау төмендегі қатарға қосылады. Қате қойсаң, қатардағы атауды басып, қайтарып ал.</p>';
      sets.forEach(function (s, k) {
        html += '<h4 style="margin-top:' + (k ? 22 : 0) + 'px">' + s.t + '</h4><div class="slots" data-set="' + k + '">' + (s.put.length ? s.put.map(function (x, i) {
          var ok = s.seq[i] === x; if (s.checked && ok) score++;
          return (i ? '<span class="arrow">→</span>' : '') + '<button class="chip' + (s.checked ? (ok ? ' is-ok' : ' is-bad') : '') + '" type="button" data-put="' + i + '"' + (s.checked ? ' disabled' : '') + '>' + x + '</button>';
        }).join('') : '<span class="ph">Бірінші бекетті таңда…</span>') + '</div><div class="chips" data-set="' + k + '">' + s.pool.map(function (x) {
          return '<button class="chip' + (s.put.indexOf(x) >= 0 ? ' is-used' : '') + '" type="button" data-x="' + x + '"' + (s.checked ? ' disabled' : '') + '>' + x + '</button>';
        }).join('') + '</div>';
        if (s.checked && s.put.join('|') !== s.seq.join('|')) html += '<div class="fb bad"><b>Дұрыс реті:</b> ' + s.seq.join(' → ') + '</div>';
        if (s.checked && s.put.join('|') === s.seq.join('|')) html += '<div class="fb ok"><b>Дұрыс.</b> Барлық бекет өз орнында.</div>';
      });
      html += all ? taskFoot('order', score) : '<div class="task-foot"><button class="btn primary" type="button" data-act="check">Тексеру</button><button class="btn sm ghost" type="button" data-act="retry">' + use('i-refresh') + 'Тазарту</button></div>';
      body.innerHTML = html;
      if (all) setTask('order', score);
    };
    body.onclick = function (e) {
      var c = e.target.closest('.chips .chip'), p = e.target.closest('.slots .chip'), a = e.target.closest('[data-act]');
      if (c) { var s = sets[+c.parentNode.getAttribute('data-set')]; var x = c.getAttribute('data-x'); if (s.put.indexOf(x) < 0) { s.put.push(x); draw(); } }
      else if (p) { sets[+p.parentNode.getAttribute('data-set')].put.splice(+p.getAttribute('data-put'), 1); draw(); }
      else if (a && a.getAttribute('data-act') === 'check') { sets.forEach(function (s) { s.checked = true; }); draw(); }
      else if (a) { TASKS.order(body); }
    };
    draw();
  };
  TASKS.match = function (body) {
    var P = D.tasks.match.pairs, right = shuffle(P.map(function (p, i) { return i; })), pair = {}, sel = null, checked = false;
    var draw = function () {
      var score = 0, used = {};
      Object.keys(pair).forEach(function (l) { used[pair[l]] = +l; if (checked && pair[l] === +l) score++; });
      var html = '<h3>' + D.tasks.match.t + '</h3><p class="hint">Алдымен сол жақтан ұғымды, содан кейін оң жақтан оның сипаттамасын бас. Жұпты өзгерту үшін ұғымды қайта бас.</p><div class="match"><div class="col">';
      P.forEach(function (p, i) {
        var has = pair[i] !== undefined, cls = checked ? (pair[i] === i ? ' is-ok' : ' is-bad') : (sel === i ? ' is-sel' : '');
        html += '<button class="chip' + cls + '" type="button" data-l="' + i + '"' + (checked ? ' disabled' : '') + '><span class="mk">' + (i + 1) + '</span>' + p[0] + (has ? ' ✓' : '') + '</button>';
      });
      html += '</div><div class="col">';
      right.forEach(function (j) {
        var u = used[j], cls = checked && u !== undefined ? (u === j ? ' is-ok' : ' is-bad') : '';
        html += '<button class="chip' + cls + '" type="button" data-r="' + j + '"' + (checked ? ' disabled' : '') + '><span class="mk">' + (u !== undefined ? u + 1 : '·') + '</span>' + P[j][1] + '</button>';
      });
      html += '</div></div>';
      if (checked) {
        var wrong = P.filter(function (p, i) { return pair[i] !== i; });
        html += wrong.length ? '<div class="fb bad"><b>Дұрыс жұптар:</b><br>' + wrong.map(function (p) { return p[0] + ' — ' + p[1].charAt(0).toLowerCase() + p[1].slice(1); }).join(';<br>') + '.</div>' : '<div class="fb ok"><b>Тамаша.</b> Барлық жұп дұрыс.</div>';
        html += taskFoot('match', score);
      } else {
        var n = Object.keys(pair).length;
        html += '<div class="task-foot"><button class="btn primary" type="button" data-act="check"' + (n < P.length ? ' disabled' : '') + '>Тексеру</button><span class="muted small">Жұпталғаны: ' + n + ' / ' + P.length + '</span></div>';
      }
      body.innerHTML = html;
      if (checked) setTask('match', score);
    };
    body.onclick = function (e) {
      var l = e.target.closest('[data-l]'), r = e.target.closest('[data-r]'), a = e.target.closest('[data-act]');
      if (l && !checked) { var i = +l.getAttribute('data-l'); if (pair[i] !== undefined) { delete pair[i]; sel = i; } else sel = (sel === i ? null : i); draw(); }
      else if (r && !checked && sel !== null) { var j = +r.getAttribute('data-r'); Object.keys(pair).forEach(function (k2) { if (pair[k2] === j) delete pair[k2]; }); pair[sel] = j; sel = null; draw(); }
      else if (a && a.getAttribute('data-act') === 'check' && !a.disabled) { checked = true; draw(); }
      else if (a && a.getAttribute('data-act') === 'retry') TASKS.match(body);
    };
    draw();
  };
  function rowsTask(id, rows, opts, hint) {
    return function (body) {
      var order = shuffle(rows.map(function (r, i) { return i; })), ans = {};
      var draw = function () {
        var n = Object.keys(ans).length, score = 0;
        var html = '<h3>' + D.tasks[id].t + '</h3><p class="hint">' + hint + '</p>';
        order.forEach(function (i) {
          var r = rows[i], a = ans[i], done = a !== undefined, ok = done && a === r.a; if (ok) score++;
          html += '<div class="qrow' + (done ? (ok ? ' is-ok' : ' is-bad') : '') + '" data-i="' + i + '"><p>' + r.s + '</p><div class="seg">' + opts.map(function (o, k) {
            return '<button type="button" data-k="' + k + '"' + (done ? ' disabled' : '') + ' class="' + (done ? (k === r.a ? 'is-ok' : (k === a ? 'is-bad' : '')) : '') + '">' + o + '</button>';
          }).join('') + '</div>' + (done ? '<div class="why">' + (ok ? '<b>Дұрыс.</b> ' : '<b>Қате.</b> ') + r.w + '</div>' : '') + '</div>';
        });
        html += n === rows.length ? taskFoot(id, score) : '<div class="task-foot"><span class="muted small">Жауап берілді: ' + n + ' / ' + rows.length + '</span></div>';
        body.innerHTML = html;
        if (n === rows.length) setTask(id, score);
      };
      body.onclick = function (e) {
        var b = e.target.closest('.seg button'), a = e.target.closest('[data-act]');
        if (b && !b.disabled) { ans[+b.closest('.qrow').getAttribute('data-i')] = +b.getAttribute('data-k'); draw(); }
        else if (a) TASKS[id](body);
      };
      draw();
    };
  }
  TASKS.tf = rowsTask('tf', D.tasks.tf.items.map(function (x) { return { s: x.s, a: x.a ? 0 : 1, w: x.w }; }), ['Дұрыс', 'Бұрыс'], 'Әр тұжырымды оқып, «Дұрыс» немесе «Бұрыс» деп белгіле. Түсіндірме бірден шығады.');
  TASKS.compare = rowsTask('compare', D.tasks.compare.items.map(function (x) { return { s: x[0], a: x[1], w: 'Бұл белгі мына тамырға тән: ' + D.tasks.compare.cols[x[1]].toLowerCase() + '.' }; }), D.tasks.compare.cols, 'Әр белгінің қай тамырға тән екенін таңда.');
  TASKS.label = function (body) {
    var items = shuffle(D.tasks.label.items), i = 0, score = 0, miss = false, lock = false;
    body.innerHTML = '<h3>' + D.tasks.label.t + '</h3><p class="hint">Аталған құрылымды сызбадан тауып, оның нөмірін немесе өзін бас. Ұпай бірінші әрекетте дұрыс тапқанда ғана беріледі.</p><div class="label-task"><div class="heart-stage">' + G.heartSVG('lt', { pins: true }) + '</div><div id="ltSide"></div></div>';
    var svg = $('svg', body), side = $('#ltSide', body);
    var ask = function (fb) {
      if (i >= items.length) {
        side.innerHTML = '<span class="pill ok">Аяқталды</span><p class="ask">' + score + ' / ' + items.length + ' құрылым бірінші әрекетте табылды</p><p class="muted">Қателескен құрылымдарды «Жүректің құрылысы» бөліміндегі үлгіден қайта қарап шық.</p>' + taskFoot('label', score, '<button class="btn sm ghost" type="button" data-go="heart">Үлгіні ашу</button>');
        setTask('label', score); return;
      }
      side.innerHTML = '<span class="pill">' + (i + 1) + ' / ' + items.length + '</span><p class="muted" style="margin-top:14px">Суреттен тап:</p><p class="ask">' + D.heart[items[i]].t + '</p>' + (fb || '<div class="fb">Сызбадағы 14 нөмірдің бірін таңда.</div>') + '<div class="task-foot"><span class="score-chip">Ұпай: ' + score + '</span><button class="btn sm ghost" type="button" data-act="retry">' + use('i-refresh') + 'Басынан бастау</button></div>';
    };
    var hit = function (id) {
      if (lock || i >= items.length || !D.heart[id]) return;
      var pin = $('.pin[data-part="' + id + '"]', svg);
      if (id === items[i]) {
        if (!miss) score++;
        if (pin) pin.classList.add('is-ok');
        lock = true; var okFb = '<div class="fb ok"><b>Дұрыс.</b> ' + D.heart[id].f + '</div>'; side.querySelector('.fb').outerHTML = okFb;
        root.setTimeout(function () { lock = false; miss = false; i++; ask(); }, reduceMotion ? 900 : 1500);
      } else {
        miss = true;
        if (pin) { pin.classList.add('is-bad'); root.setTimeout(function () { pin.classList.remove('is-bad'); }, 900); }
        var f = side.querySelector('.fb'); if (f) f.outerHTML = '<div class="fb bad"><b>Бұл — ' + D.heart[id].t.toLowerCase() + '.</b> Қайта іздеп көр.</div>';
      }
    };
    svg.addEventListener('click', function (e) { var g = e.target.closest('[data-part]'); if (g) hit(g.getAttribute('data-part')); });
    svg.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { var g = e.target.closest('.pin'); if (g) { e.preventDefault(); hit(g.getAttribute('data-part')); } } });
    body.onclick = function (e) { var a = e.target.closest('[data-act]'); if (a) TASKS.label(body); };
    ask();
  };
  TASKS.cases = function (body) {
    var items = D.tasks.cases.items.map(function (c) { return { c: c, ord: shuffle(c.o.map(function (o, k) { return k; })), pick: null }; });
    var draw = function () {
      var n = 0, score = 0;
      var html = '<h3>' + D.tasks.cases.t + '</h3><p class="hint">Жағдайды оқып, ең дұрыс әрекетті немесе жауапты таңда.</p>';
      items.forEach(function (it, i) {
        var done = it.pick !== null; if (done) { n++; if (it.pick === it.c.a) score++; }
        html += '<div class="case" data-i="' + i + '"><h4>' + (i + 1) + '. ' + it.c.t + '</h4><p>' + it.c.s + '</p><div class="opts">' + it.ord.map(function (k, pos) {
          var cls = done ? (k === it.c.a ? ' is-ok' : (k === it.pick ? ' is-bad' : '')) : '';
          return '<button class="opt' + cls + '" type="button" data-k="' + k + '"' + (done ? ' disabled' : '') + '><i>' + LETTERS[pos] + '</i><span>' + it.c.o[k] + '</span></button>';
        }).join('') + '</div>' + (done ? '<div class="fb ' + (it.pick === it.c.a ? 'ok' : 'bad') + '"><b>' + (it.pick === it.c.a ? 'Дұрыс. ' : 'Қате. ') + '</b>' + it.c.w + '</div>' : '') + '</div>';
      });
      html += n === items.length ? taskFoot('cases', score) : '<div class="task-foot"><span class="muted small">Шешілді: ' + n + ' / ' + items.length + '</span></div>';
      body.innerHTML = html;
      if (n === items.length) setTask('cases', score);
    };
    body.onclick = function (e) {
      var b = e.target.closest('.opt'), a = e.target.closest('[data-act]');
      if (b && !b.disabled) { var y = root.scrollY; items[+b.closest('.case').getAttribute('data-i')].pick = +b.getAttribute('data-k'); draw(); root.scrollTo(0, y); }
      else if (a) TASKS.cases(body);
    };
    draw();
  };
  function openTask(id) { task.cur = id; drawTaskNav(); var body = $('#taskBody'); body.onclick = null; TASKS[id](body); }
  function initTasks() {
    $('#v-tasks').addEventListener('click', function (e) {
      var t = e.target.closest('[data-task]');
      if (t) { openTask(t.getAttribute('data-task')); var top = $('#taskNav').getBoundingClientRect().top + root.scrollY - 80; if (root.scrollY > top) root.scrollTo(0, top); }
    });
    openTask('order');
  }

  /* ---------- Қорытынды тест ---------- */
  function initQuiz() {
    var host = $('#quizRoot'), run = null;
    var start = function () {
      run = null;
      var b = S.quiz;
      host.innerHTML = (b ? '<div class="callout" style="margin-bottom:16px"><span class="ico">' + use('i-star') + '</span><div><h4>Ең жақсы нәтижең: ' + b.pct + ' % (' + b.score + ' / ' + b.total + ')</h4><p>' + D.grades[gradeOf(b.pct)].t + ' · ' + (b.mode === 'full' ? 'толық тест' : 'жылдам тест') + '. Тестті қайта тапсырып, нәтижеңді жақсарта аласың.</p></div></div>' : '') +
        '<div class="quiz-start"><div class="card"><span class="pill blue">Сабақта · шамамен 5–7 минут</span><h3>Жылдам тест</h3><p class="muted">10 сұрақ: әр тақырыптан екі сұрақтан, кездейсоқ ретпен. Қалыптастырушы бағалауға арналған.</p><button class="btn primary" type="button" data-mode="quick">' + use('i-play') + 'Бастау</button></div>' +
        '<div class="card"><span class="pill red">Үйде · шамамен 15 минут</span><h3>Толық тест</h3><p class="muted">25 сұрақ: бес тақырыпты толық қамтиды. Әр сұрақтан кейін түсіндірме беріледі.</p><button class="btn" type="button" data-mode="full">' + use('i-play') + 'Бастау</button></div></div>' +
        '<div class="section"><h3>Бағалау шкаласы</h3><div class="scale">' + D.grades.map(function (g, i) { var hi = i === 0 ? 100 : D.grades[i - 1].min - 1; return '<div><b>' + g.min + '–' + hi + ' %</b>' + g.t + '</div>'; }).join('') + '</div></div>';
    };
    var begin = function (mode) {
      var idx = D.quiz.map(function (q, i) { return i; }), pick;
      if (mode === 'quick') { pick = []; Object.keys(D.topics).forEach(function (k) { pick = pick.concat(shuffle(idx.filter(function (i) { return D.quiz[i].k === k; })).slice(0, 2)); }); pick = shuffle(pick); }
      else pick = shuffle(idx);
      run = { mode: mode, q: pick.map(function (i) { return { i: i, ord: shuffle([0, 1, 2, 3]), pick: null }; }), n: 0 };
      ask();
    };
    var ask = function () {
      var it = run.q[run.n], q = D.quiz[it.i], done = it.pick !== null, total = run.q.length;
      host.innerHTML = '<div class="card quiz-box"><div class="quiz-top"><span>Сұрақ ' + (run.n + 1) + ' / ' + total + '</span><span class="pill">' + D.topics[q.k].t + '</span></div><div class="bar"><i style="width:' + Math.round((run.n + (done ? 1 : 0)) / total * 100) + '%"></i></div>' +
        '<p class="quiz-q">' + q.q + '</p><div class="opts">' + it.ord.map(function (k, pos) {
          var cls = done ? (k === 0 ? ' is-ok' : (k === it.pick ? ' is-bad' : '')) : '';
          return '<button class="opt' + cls + '" type="button" data-k="' + k + '"' + (done ? ' disabled' : '') + '><i>' + LETTERS[pos] + '</i><span>' + q.o[k] + '</span></button>';
        }).join('') + '</div>' + (done ? '<div class="fb ' + (it.pick === 0 ? 'ok' : 'bad') + '" role="status"><b>' + (it.pick === 0 ? 'Дұрыс. ' : 'Қате. ') + '</b>' + q.w + '</div>' : '') +
        '<div class="task-foot">' + (done ? '<button class="btn primary" type="button" data-act="next">' + (run.n + 1 < total ? 'Келесі сұрақ' : 'Нәтижені көру') + use('i-arrow') + '</button>' : '<span class="muted small">Бір жауапты таңда</span>') + '<button class="btn sm ghost" type="button" data-act="quit" style="margin-left:auto">Тестті тоқтату</button></div></div>';
      if (done) { var nb = $('[data-act="next"]', host); if (nb) nb.focus({ preventScroll: true }); }
    };
    var result = function () {
      var total = run.q.length, score = run.q.filter(function (x) { return x.pick === 0; }).length, pct = Math.round(score / total * 100), gi = gradeOf(pct), g = D.grades[gi];
      S.quizRuns = (S.quizRuns || 0) + 1;
      if (!S.quiz || pct > S.quiz.pct || (pct === S.quiz.pct && run.mode === 'full')) S.quiz = { pct: pct, score: score, total: total, mode: run.mode };
      S.quizLast = { pct: pct, score: score, total: total, mode: run.mode }; save();
      var col = gi === 0 ? '#3ecf8e' : gi === 1 ? '#4c9dff' : gi === 2 ? '#f5b84a' : '#f25364';
      var topics = Object.keys(D.topics).map(function (k) { var qs = run.q.filter(function (x) { return D.quiz[x.i].k === k; }); var ok = qs.filter(function (x) { return x.pick === 0; }).length; return { k: k, n: qs.length, ok: ok, p: qs.length ? Math.round(ok / qs.length * 100) : 0 }; });
      var weak = topics.filter(function (t) { return t.n && t.p < 100; }).sort(function (a, b) { return a.p - b.p; });
      var wrong = run.q.filter(function (x) { return x.pick !== 0; });
      host.innerHTML = '<div class="card"><div class="result-hero"><div class="ring" style="--p:' + pct + ';--c:' + col + '"><div><span>' + pct + '</span><small>пайыз</small></div></div><div><span class="pill">' + (run.mode === 'full' ? 'Толық тест' : 'Жылдам тест') + '</span><h3 style="font-size:1.7rem;margin:10px 0 6px">' + g.t + '</h3><p class="muted">' + score + ' / ' + total + ' ұпай. ' + g.p + '</p><div class="btn-row" style="margin-top:16px"><button class="btn primary" type="button" data-mode="' + run.mode + '">' + use('i-refresh') + 'Қайта тапсыру</button><button class="btn" type="button" data-act="home">Тест түрін таңдау</button><button class="btn ghost" type="button" data-go="progress">Менің нәтижем</button></div></div></div>' +
        '<div class="scale" style="margin-top:22px">' + D.grades.map(function (x, i) { var hi = i === 0 ? 100 : D.grades[i - 1].min - 1; return '<div class="' + (i === gi ? 'is-me' : '') + '"><b>' + x.min + '–' + hi + ' %</b>' + x.t + '</div>'; }).join('') + '</div></div>' +
        '<div class="section"><h3>Тақырыптар бойынша нәтиже</h3><div class="card">' + topics.map(function (t) { return '<div class="topic-row"><span>' + D.topics[t.k].t + '</span><div class="track"><i style="width:' + t.p + '%;background:' + (t.p >= 85 ? '#3ecf8e' : t.p >= 50 ? '#4c9dff' : '#f25364') + '"></i></div><b>' + t.ok + ' / ' + t.n + '</b></div>'; }).join('') + '</div></div>' +
        '<div class="section"><h3>Ұсыныстар</h3>' + (weak.length ? weak.map(function (t) { return '<div class="rec"><p><b>' + D.topics[t.k].t + '</b> — ' + t.ok + ' / ' + t.n + ' дұрыс. ' + (t.p < 50 ? 'Бұл бөлімді басынан оқып шығып, тапсырмаларды қайта орында.' : 'Қателескен сұрақтардың түсіндірмесін оқып, бөлімді шолып шық.') + '</p><button class="btn sm" type="button" data-go="' + D.topics[t.k].v + '">Бөлімді ашу' + use('i-arrow') + '</button></div>'; }).join('') : '<div class="rec"><p><b>Барлық тақырып бойынша қате жоқ.</b> Біліміңді жағдаяттық тапсырмаларда және тамыр соғуын өлшеу зерттеуінде қолданып көр.</p><button class="btn sm" type="button" data-go="tasks">Тапсырмалар' + use('i-arrow') + '</button></div>') + '</div>' +
        (wrong.length ? '<div class="section"><h3>Қателермен жұмыс</h3>' + wrong.map(function (x) { var q = D.quiz[x.i]; return '<div class="review"><p class="q">' + q.q + '</p><p class="a">Сенің жауабың: <b style="color:#ff8d99">' + q.o[x.pick] + '</b></p><p class="a">Дұрыс жауап: <b style="color:#3ecf8e">' + q.o[0] + '</b></p><p class="why">' + q.w + '</p></div>'; }).join('') + '</div>' : '');
      root.scrollTo(0, 0);
    };
    host.addEventListener('click', function (e) {
      var m = e.target.closest('[data-mode]'), o = e.target.closest('.opt'), a = e.target.closest('[data-act]');
      if (m) { begin(m.getAttribute('data-mode')); root.scrollTo(0, 0); }
      else if (o && !o.disabled && run) { run.q[run.n].pick = +o.getAttribute('data-k'); ask(); }
      else if (a) {
        var act = a.getAttribute('data-act');
        if (act === 'next') { if (run.n + 1 < run.q.length) { run.n++; ask(); root.scrollTo(0, 0); } else result(); }
        else { start(); }
      }
    });
    hooks.enter.quiz = function () { if (!run) start(); };
    start();
  }

  /* ---------- Менің нәтижем ---------- */
  function report() {
    var L = [], d = new Date(), z = function (n) { return ('0' + n).slice(-2); };
    L.push('CardioLab — нәтиже есебі');
    L.push('Тақырып: Қан тамырлары жүйесінің түрлері, қанайналым шеңберлері және жүрек-қан тамырлары жүйесінің аурулары');
    L.push('Күні: ' + z(d.getDate()) + '.' + z(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()));
    L.push('Оқушы: ' + (S.name || '—') + '   Сынып: ' + (S.klass || '—'));
    L.push('');
    L.push('Өтілген бөлімдер: ' + seenCount() + ' / ' + D.views.length);
    L.push('Зертхана сұрақтары: ' + labSum() + ' / ' + D.labQ.length);
    L.push('');
    L.push('Интерактивті тапсырмалар (ең жақсы нәтиже):');
    D.taskOrder.forEach(function (id, i) { var t = D.tasks[id]; L.push('  ' + (i + 1) + '. ' + t.t + ': ' + (S.tasks[id] !== undefined ? S.tasks[id] : '—') + ' / ' + t.max); });
    L.push('  Барлығы: ' + taskSum() + ' / ' + TASK_MAX);
    L.push('');
    L.push('Қорытынды тест: ' + (S.quiz ? S.quiz.pct + ' % (' + S.quiz.score + ' / ' + S.quiz.total + ', ' + (S.quiz.mode === 'full' ? 'толық тест' : 'жылдам тест') + ') — ' + D.grades[gradeOf(S.quiz.pct)].t : 'тапсырылған жоқ'));
    L.push('Тест тапсыру саны: ' + (S.quizRuns || 0));
    L.push('');
    L.push('Марапаттар: ' + (D.badges.filter(function (b) { return badgeOn(b.id); }).map(function (b) { return b.t; }).join(', ') || '—'));
    var p = S.pulse.map(function (x) { var n = parseInt(x, 10); return n >= 5 && n <= 60 ? n * 4 : null; });
    if (p[0] || p[1] || p[2]) { L.push(''); L.push('Тамыр соғуы (рет/мин): тыныштықта ' + (p[0] || '—') + ', жүктемеден кейін ' + (p[1] || '—') + ', 2 минут демалған соң ' + (p[2] || '—')); }
    L.push(''); L.push('Рефлексия:');
    ['Бүгін мен білдім', 'Маған қиын болды', 'Жүрегімді қорғау үшін мен'].forEach(function (q, i) { L.push('  ' + q + ': ' + (S.refl[i] || '—')); });
    return L.join('\r\n');
  }
  function initProgress() {
    var host = $('#progRoot');
    var draw = function () {
      var q = S.quiz;
      host.innerHTML = '<div class="grid g4">' +
        '<div class="stat"><div class="v">' + seenCount() + '<span class="muted" style="font-size:1.1rem"> / ' + D.views.length + '</span></div><div class="k">Өтілген бөлімдер</div></div>' +
        '<div class="stat"><div class="v">' + taskSum() + '<span class="muted" style="font-size:1.1rem"> / ' + TASK_MAX + '</span></div><div class="k">Тапсырмалар ұпайы</div></div>' +
        '<div class="stat"><div class="v">' + labSum() + '<span class="muted" style="font-size:1.1rem"> / ' + D.labQ.length + '</span></div><div class="k">Зертхана сұрақтары</div></div>' +
        '<div class="stat"><div class="v">' + (q ? q.pct + ' %' : '—') + '</div><div class="k">Тесттің ең жақсы нәтижесі' + (q ? ' · ' + D.grades[gradeOf(q.pct)].t.toLowerCase() : '') + '</div></div></div>' +
        '<div class="section"><h3>Марапаттар</h3><div class="grid g3">' + D.badges.map(function (b) { return '<div class="badge' + (badgeOn(b.id) ? ' is-on' : '') + '"><span class="ico">' + use('i-star') + '</span><span><b>' + b.t + '</b><span>' + b.p + '</span></span></div>'; }).join('') + '</div></div>' +
        '<div class="section"><h3>Тапсырмалар бойынша</h3><div class="table-wrap"><table class="task-table"><thead><tr><th>Тапсырма</th><th>Күйі</th><th>Ең жақсы нәтиже</th></tr></thead><tbody>' +
        D.taskOrder.map(function (id) { var t = D.tasks[id], b = S.tasks[id]; return '<tr><th>' + t.t + '</th><td>' + (b === undefined ? '<span class="pill">орындалған жоқ</span>' : b === t.max ? '<span class="pill ok">толық дұрыс</span>' : '<span class="pill warn">қайталауға болады</span>') + '</td><td>' + (b === undefined ? '—' : b) + ' / ' + t.max + '</td></tr>'; }).join('') +
        '</tbody></table></div><div class="btn-row" style="margin-top:14px"><button class="btn sm" type="button" data-go="tasks">Тапсырмаларға өту' + use('i-arrow') + '</button><button class="btn sm" type="button" data-go="quiz">Тестке өту' + use('i-arrow') + '</button></div></div>' +
        '<div class="section"><h3>Рефлексия</h3><p>Сөйлемдерді аяқта. Жауаптарың есепке қосылады.</p><div class="grid g3">' +
        ['Бүгін мен … білдім', 'Маған … қиын болды', 'Жүрегімді қорғау үшін мен …'].map(function (t, i) { return '<div class="field" style="max-width:none"><label for="rf' + i + '">' + t + '</label><textarea id="rf' + i + '" rows="3" data-refl="' + i + '"></textarea></div>'; }).join('') + '</div></div>' +
        '<div class="section"><h3>Нәтиже есебі</h3><p>' + (Store.persistent ? 'Ілгерілеуің осы құрылғыдағы браузерде сақталады.' : 'Бұл нұсқада ілгерілеу бет жабылғанша ғана сақталады, сондықтан сабақ соңында есепті жүктеп ал.') + ' Есепті мұғалімге жіберуге болады.</p>' +
        '<div class="card"><div class="grid g2"><div class="field"><label for="stName">Аты-жөнің</label><input id="stName" type="text" autocomplete="name" placeholder="Мысалы, Айдана Серікқызы"></div><div class="field"><label for="stKlass">Сыныбың</label><input id="stKlass" type="text" placeholder="Мысалы, 8 «А»"></div></div>' +
        '<div class="btn-row" style="margin-top:16px"><button class="btn primary" type="button" id="repBtn">' + use('i-download') + 'Есепті жүктеу (.txt)</button><button class="btn" type="button" id="repShow">Есепті көрсету</button><button class="btn ghost" type="button" id="resetBtn">' + use('i-refresh') + '<span>Нәтижені тазарту</span></button></div>' +
        '<textarea id="repText" readonly rows="14" hidden style="margin-top:16px" aria-label="Нәтиже есебінің мәтіні"></textarea></div></div>';
      $('#stName').value = S.name || ''; $('#stKlass').value = S.klass || '';
      $$('[data-refl]', host).forEach(function (t) { t.value = S.refl[+t.getAttribute('data-refl')] || ''; });
    };
    var armed = 0;
    host.addEventListener('input', function (e) {
      var t = e.target;
      if (t.id === 'stName') S.name = t.value; else if (t.id === 'stKlass') S.klass = t.value; else if (t.hasAttribute('data-refl')) S.refl[+t.getAttribute('data-refl')] = t.value; else return;
      save();
    });
    host.addEventListener('click', function (e) {
      if (e.target.closest('#repBtn')) {
        var txt = '\ufeff' + report(), name = 'CardioLab-natije.txt';
        try {
          var blob = new Blob([txt], { type: 'text/plain;charset=utf-8' }), url = URL.createObjectURL(blob), a = doc.createElement('a');
          a.href = url; a.download = name; doc.body.appendChild(a); a.click(); doc.body.removeChild(a); root.setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
        } catch (err) { /* жүктеу мүмкін болмаса, мәтін төменде көрсетіледі */ }
        var box = $('#repText'); box.value = report(); box.hidden = false;
      } else if (e.target.closest('#repShow')) {
        var b2 = $('#repText'); b2.value = report(); b2.hidden = !b2.hidden;
      } else if (e.target.closest('#resetBtn')) {
        var btn = e.target.closest('#resetBtn');
        if (!armed) { armed = root.setTimeout(function () { armed = 0; var s = $('#resetBtn span'); if (s) s.textContent = 'Нәтижені тазарту'; }, 4000); $('span', btn).textContent = 'Растау: бәрін өшіру'; }
        else { root.clearTimeout(armed); armed = 0; S = fresh(); S.seen.progress = true; try { Store.clear(); } catch (err) { /* */ } save(); drawTaskNav(); openTask('order'); updateChrome(); draw(); root.scrollTo(0, 0); }
      }
    });
    hooks.enter.progress = draw;
    draw();
  }

  /* ---------- Мұғалімге: дереккөздер ---------- */
  var REFS = [
    ['Қазақстан Республикасы Оқу-ағарту министрінің 2022 жылғы 16 қыркүйектегі № 399 бұйрығы. Негізгі орта білім беру деңгейінің 7–9-сыныптарына арналған «Биология» оқу пәнінің үлгілік оқу бағдарламасы.', 'https://adilet.zan.kz/kaz/docs/V2200029767'],
    ['Дүниежүзілік денсаулық сақтау ұйымы (ДДҰ). Cardiovascular diseases (CVDs): ақпараттық бюллетень, 31.07.2025.', 'https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds)'],
    ['ДДҰ. Hypertension: ақпараттық бюллетень, 25.09.2025.', 'https://www.who.int/news-room/fact-sheets/detail/hypertension'],
    ['ДДҰ. Physical activity: балалар мен жасөспірімдерге арналған ұсыныстар.', 'https://www.who.int/initiatives/behealthy/physical-activity'],
    ['Clark M. A., Douglas M., Choi J. Biology 2e. OpenStax, 2018. 40.1 Overview of the Circulatory System.', 'https://openstax.org/books/biology-2e/pages/40-1-overview-of-the-circulatory-system'],
    ['Clark M. A., Douglas M., Choi J. Biology 2e. OpenStax, 2018. 40.3 Mammalian Heart and Blood Vessels.', 'https://openstax.org/books/biology-2e/pages/40-3-mammalian-heart-and-blood-vessels'],
    ['Betts J. G. және т.б. Anatomy and Physiology 2e. OpenStax, 2022. 20.1 Structure and Function of Blood Vessels.', 'https://openstax.org/books/anatomy-and-physiology-2e/pages/20-1-structure-and-function-of-blood-vessels'],
    ['Betts J. G. және т.б. Anatomy and Physiology 2e. OpenStax, 2022. 20.5 Circulatory Pathways.', 'https://openstax.org/books/anatomy-and-physiology-2e/pages/20-5-circulatory-pathways'],
    ['Betts J. G. және т.б. Anatomy and Physiology 2e. OpenStax, 2022. 22.5 Transport of Gases.', 'https://openstax.org/books/anatomy-and-physiology-2e/pages/22-5-transport-of-gases'],
    ['National Heart, Lung, and Blood Institute (NHLBI). Atherosclerosis.', 'https://www.nhlbi.nih.gov/health/atherosclerosis'],
    ['NHLBI. Varicose Veins, 2023.', 'https://www.nhlbi.nih.gov/health/varicose-veins'],
    ['NHLBI. Deep Vein Thrombosis.', 'https://www.nhlbi.nih.gov/health/deep-vein-thrombosis'],
    ['Centers for Disease Control and Prevention (CDC). About Venous Thromboembolism (Blood Clots), 2025.', 'https://www.cdc.gov/blood-clots/about/index.html'],
    ['Қазақстан Республикасы Үкіметінің қаулысы № 929: шұғыл қызметтердің тегін нөмірлері (103, 112).', 'https://adilet.zan.kz/rus/docs/P040000929_'],
    ['Mayer R. E. Multimedia Learning. 2nd ed. Cambridge University Press, 2009.', ''],
    ['Mishra P., Koehler M. J. Technological Pedagogical Content Knowledge: A Framework for Teacher Knowledge // Teachers College Record. 2006. Vol. 108, No. 6. P. 1017–1054.', ''],
    ['Black P., Wiliam D. Assessment and Classroom Learning // Assessment in Education. 1998. Vol. 5, No. 1. P. 7–74.', ''],
    ['Bergmann J., Sams A. Flip Your Classroom: Reach Every Student in Every Class Every Day. ISTE, 2012.', ''],
    ['Vygotsky L. S. Mind in Society: The Development of Higher Psychological Processes. Harvard University Press, 1978.', ''],
    ['Deterding S., Dixon D., Khaled R., Nacke L. From Game Design Elements to Gamefulness: Defining «Gamification» // MindTrek ’11. ACM, 2011. P. 9–15.', '']
  ];
  function initTeacher() {
    $('#refs').innerHTML = REFS.map(function (r) { return '<li>' + r[0] + (r[1] ? ' <a href="' + r[1] + '" target="_blank" rel="noopener noreferrer">' + r[1].replace('https://', '') + '</a>' : '') + '</li>'; }).join('');
  }

  /* ---------- Іске қосу ---------- */
  buildNav(); initVideo(); initTypes(); initVessels(); initHeart(); initLabExtras(); initDiseases(); initTasks(); initQuiz(); initProgress(); initTeacher();
  hooks.enter.lab = initLab;
  var first = (root.location.hash || '').slice(1);
  go(D.views.some(function (v) { return v.id === first; }) ? first : 'home');
  root.CardioLab = { go: go, state: function () { return S; } };
})(window);
