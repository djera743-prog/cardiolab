/* Пиксельді (8-бит) фондық әуен: Web Audio арқылы кодпен жасалады, сыртқы файл жоқ. */
(function (root) {
  var STEP = 60 / 112 / 2; // сегіздік нота
  // 8 тактілік түпнұсқа тізбек (MIDI ноталары, 0 = үзіліс)
  var LEAD = [72,0,76,79,76,0,74,72, 69,0,72,76,72,0,74,76, 77,0,76,74,72,0,69,72, 74,0,79,77,74,0,71,74,
              76,79,84,0,79,76,79,0, 81,0,79,76,72,0,76,0, 77,81,79,77,76,74,72,74, 72,0,0,67,72,0,0,0];
  var BASS = [48,45,41,43,48,45,41,48];
  var CHORD = [[60,64,67],[57,60,64],[53,57,60],[55,59,62],[60,64,67],[57,60,64],[53,57,60],[60,64,67]];
  function hz(n) { return 440 * Math.pow(2, (n - 69) / 12); }
  function note(ac, out, type, n, t, dur, vol) {
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = hz(n);
    g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, t + dur * 0.6); g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur);
  }
  function step(ac, out, i, t) {
    var k = i % LEAD.length, bar = Math.floor(k / 8), s = k % 8;
    if (LEAD[k]) note(ac, out, 'square', LEAD[k], t, STEP * 0.9, 0.11);
    if (s % 2 === 0) note(ac, out, 'triangle', BASS[bar] + (s === 2 || s === 6 ? 7 : 0), t, STEP * 1.6, 0.3);
    note(ac, out, 'square', CHORD[bar][s % 3] + 12, t, STEP * 0.4, 0.025);
  }
  root.CLMusic = { step: step, STEP: STEP, length: LEAD.length };
  if (!root.document) return;

  var ac, master, timer, idx = 0, next = 0, on = false, paused = false;
  function tick() { while (next < ac.currentTime + 0.25) { step(ac, master, idx++, next); next += STEP; } }
  function run() {
    if (timer || !on || paused || document.hidden) return;
    var C = root.AudioContext || root.webkitAudioContext;
    if (!ac) { ac = new C(); }
    ac.resume();
    master = ac.createGain(); master.gain.value = 0.35; master.connect(ac.destination);
    next = ac.currentTime + 0.05; tick(); timer = setInterval(tick, 80);
  }
  function halt() { if (!timer) return; clearInterval(timer); timer = null; master.disconnect(); }
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'music-btn';
  function paint() {
    b.textContent = on ? '♪ Әуен: қосулы' : '♪ Әуен: өшірулі';
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  b.addEventListener('click', function () { on = !on; paint(); if (on) run(); else halt(); });
  paint();
  function place() {
    if (getComputedStyle(document.querySelector('.topbar')).display === 'none') document.querySelector('.side-foot').appendChild(b);
    else document.querySelector('.topbar').appendChild(b);
  }
  place(); root.addEventListener('resize', place);
  // бейнесабақ ойнап тұрғанда әуен тоқтайды
  document.addEventListener('play', function (e) { if (e.target.tagName === 'VIDEO') { paused = true; halt(); } }, true);
  ['pause', 'ended'].forEach(function (n) {
    document.addEventListener(n, function (e) { if (e.target.tagName === 'VIDEO') { paused = false; run(); } }, true);
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) halt(); else run(); });
})(window);
