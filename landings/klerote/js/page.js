/* Klerote, the page itself: the tone of the header, the moving water of the first and last screens, and what starts what */
(function () {
  'use strict';
  var K = window.Klerote, $ = K.$, $$ = K.$$, LOOK = window.KlerotePoster.LOOK;

  /* in the hand a part is as high as what it says. The next one begins where the key of the page stops, or far enough from it: its title is never cut by the header nor by the lower edge.
     The few lines that are missing go to the marble of the morning, or inside the part before */
  var PARTS = $$('main > section, .paper > section, .foot'), wide = 0;
  function steps() {
    var root = document.documentElement, list = $$('.screen:not(.seal, .work)'); root.style.removeProperty('--wave'); list.forEach(function (s) { s.style.minHeight = ''; }); if (!matchMedia('(max-width: 760px) and (min-height: 521px)').matches) return;
    var S = innerHeight * .875, H = $('[data-head]').offsetHeight, edge = innerHeight + 3, wave = parseFloat(getComputedStyle($('.paper')).marginTop);
    /* what a title lacks to stand whole at every stop that shows it */
    function lack(s) { var r = $('.t', s).getBoundingClientRect(), top = r.top + scrollY, a = top - Math.floor((top - H) / S) * S; return Math.ceil(a + S < edge - 1 ? edge - a - S : a + r.height > innerHeight - 6 || a - S + r.height > H - 2 ? edge - a : 0); }
    if (list.some(lack)) { var r = $('.t', list[0]).getBoundingClientRect(), a = (r.top + scrollY - edge) / S; root.style.setProperty('--wave', wave + Math.ceil((Math.ceil(a - .01) - a) * S) + 'px'); }
    list.forEach(function (s, i) { var more = i && lack(s), b = list[i - 1]; if (more > 0) b.style.minHeight = b.offsetHeight + more + 'px'; });
  }
  function fit() { wide = innerWidth; steps(); } fit(); document.fonts.ready.then(fit); /* and once the desk is written */ addEventListener('resize', function () { if (innerWidth !== wide) fit(); });
  /* the same page in the other language opens at the same place */
  var AT = 'klerote:at', place = null; try { place = JSON.parse(sessionStorage.getItem(AT)); sessionStorage.removeItem(AT); } catch (e) {}
  function back() { if (!place) return; var r = PARTS[place[0]].getBoundingClientRect(); scrollTo({ top: Math.round(r.top + scrollY + r.height * place[1]), behavior: 'instant' }); }
  if (place) { history.scrollRestoration = 'manual'; back(); document.fonts.ready.then(back).then(function () { requestAnimationFrame(function () { place = null; history.scrollRestoration = 'auto'; }); }); }
  $$('[data-lang]').forEach(function (a) { a.addEventListener('click', function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; var i = PARTS.length - 1; while (i && PARTS[i].getBoundingClientRect().top > 2) i--; var r = PARTS[i].getBoundingClientRect(); try { sessionStorage.setItem(AT, JSON.stringify([i, scrollY < 2 ? 0 : -r.top / r.height])); } catch (x) {} }); });

  /* the header has the tone of what passes under it, and changes when the edge crosses it. The desk is dark down to its foot: until then the bar has its width,
     and the marble of the morning goes by on both sides. In the marbles the turn comes where black and white weigh the same */
  var head = $('[data-head]'), desk = $('[data-desk]'), dawn = $('[data-dawn] img'), dusk = $('[data-dusk]'), due = false;
  function tone() {
    var H = head.offsetHeight, a = dawn.getBoundingClientRect(), b = dusk.getBoundingClientRect(), foot = desk.getBoundingClientRect().bottom, mid = H * .5;
    var k = scrollY < innerHeight * .05 ? 'top' : foot > H ? (a.top < H + 60 ? 'dawn' : 'night') : a.top + a.height * .44 > mid ? 'edge' : b.top + b.height * .56 > mid ? 'day' : b.bottom > H ? 'edge' : 'night';
    var shut = Math.min(1, Math.max(.004, scrollY / (innerHeight * .05))); if (shut !== tone.shut) head.style.setProperty('--shut', tone.shut = shut);
    if (head.dataset.tone !== k) head.dataset.tone = k;
  }
  function onscroll() { if (due) return; due = true; requestAnimationFrame(function () { due = false; tone(); }); } addEventListener('scroll', onscroll, { passive: true }); addEventListener('resize', onscroll); addEventListener('tone', tone); tone();

  /* the picture is computed ahead; here the water carries it, in the perspective of the camera that took it. The pictures are
     wider than what is shown, and the movement dies before their edges, so nothing ever runs out at the sides */
  var FS = `#version 300 es
precision highp float; uniform sampler2D uT; uniform vec2 uR; uniform vec4 uCrop; uniform vec3 uCam; uniform vec3 uFrame; uniform vec2 uFar; uniform float uTime, uAmt, uSide; out vec4 o;
/* uCrop: offset and size of the visible part of the picture; uFrame: centre line, reference height, aspect (picture heights); uCam: height, pitch, focal; uFar: where the water stops moving, and where it moves fully (the letters of the last screen stand still in it) */
vec2 flow(vec2 p,float t){ vec2 d=vec2(0.);
  d+=vec2(.96,.28)*sin(6.2831853*(dot(p,vec2(-.28,.96))/.62)+t*.21)*.0085; d+=vec2(-.35,.94)*sin(6.2831853*(dot(p,vec2(.94,.35))/.47)-t*.17+1.3)*.0062;
  d+=vec2(.7,-.71)*sin(6.2831853*(dot(p,vec2(.71,.7))/.23)+t*.29+4.)*.0022; return d; }
void main(){ vec2 uv=uCrop.xy+vec2(gl_FragCoord.x/uR.x,1.-gl_FragCoord.y/uR.y)*uCrop.zw; vec2 s=vec2((uv.x-.5)*uFrame.z,uFrame.x-uv.y)/uFrame.y;
  float cp=cos(uCam.y), sp=sin(uCam.y); vec3 d=vec3(s.x,uCam.z*cp+s.y*sp,-uCam.z*sp+s.y*cp); vec2 q=uv; float lum=1., edge=smoothstep(0.,.045,uv.x)*smoothstep(0.,.045,1.-uv.x)*smoothstep(0.,.05,1.-uv.y);
  if(d.z<-.004){ float t=-uCam.x/d.z; vec2 g=d.xy*t; float far=(1.-smoothstep(uFar.y,uFar.x,g.y))*edge; vec2 p=g-(flow(g,uTime)-flow(g,0.))*uAmt*far; vec3 w=vec3(p,-uCam.x); float z=w.y*cp-w.z*sp, yy=w.y*sp+w.z*cp; vec2 s2=vec2(w.x,yy)*uCam.z/z; vec2 n=vec2(s2.x*uFrame.y/uFrame.z+.5,uFrame.x-s2.y*uFrame.y); q=mix(uv,n,smoothstep(-.004,-.05,d.z));
    /* a slow swell takes the light with it */
    lum=1.+uAmt*.10*far*(sin(g.x*3.1+uTime*.23)*sin(g.y*5.3-uTime*.31+g.x)); }
  /* where the picture is narrower than its frame, it goes dark before its sides */ float side=mix(1.,smoothstep(0.,.07,uv.x)*smoothstep(0.,.07,1.-uv.x),uSide); o=vec4(mix(vec3(10./255.),textureLod(uT,q,0.).rgb*lum,side),1.); }`;
  var WIDE = 1.12, SHOT = { hero: { far: [3.2, .9], cam: [.26, .36, 1.55], frame: [470 / 1500, 900 / 1500, 1440 * WIDE / 1500] }, 'hero-tall': { far: [3.2, .9], cam: [.30, .40, 1.45], frame: [430 / 1400, 900 / 1400, 430 * WIDE / 1400] }, foot: { far: [1.23, .75], cam: [.235, 0, 1.5], frame: [545 / 1120, 900 / 1120, 1440 * WIDE / 1120] }, 'foot-tall': { far: [.845, .5], cam: [.20, 0, 1.05], frame: [250 / 760, 1, 430 * WIDE / 760] } }; SHOT['foot-tablet'] = SHOT['foot-tall'];
  function water(pic) {
    if (K.still.matches) return; var img = $('img', pic), cv = K.make('canvas', 'water'), gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!gl) return;
    cv.setAttribute('aria-hidden', 'true'); var p = gl.createProgram(), seen = false, raf = 0, t0 = 0, acc = 0, prev = 0, u = {}, shot, W = 0, H = 0;
    [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FS]].forEach(function (s) { var x = gl.createShader(s[0]); gl.shaderSource(x, s[1]); gl.compileShader(x); gl.attachShader(p, x); }); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); var par = gl.getExtension('KHR_parallel_shader_compile');
    function linked() { return new Promise(function (ok) { var n = 0; (function look() { if (!par || n++ > 200 || gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return console.error(gl.getProgramInfoLog(p)); use(); ok(); } else setTimeout(look, 30); })(); }); }
    function use() { gl.useProgram(p); ['uT', 'uR', 'uCrop', 'uCam', 'uFrame', 'uFar', 'uTime', 'uAmt', 'uSide'].forEach(function (n) { u[n] = gl.getUniformLocation(p, n); }); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); }
    var tex = gl.createTexture();
    function load() { var name = (img.currentSrc || img.src).split('/').pop().split('.')[0]; if (shot === SHOT[name]) return Promise.resolve(); return fetch(img.currentSrc || img.src).then(function (r) { return r.blob(); }).then(createImageBitmap).catch(function () { return createImageBitmap(img); }).then(function (b) {
      W = b.width; H = b.height; gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, W, H, 0, gl.RGB, gl.UNSIGNED_BYTE, null); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (v) { gl.texParameteri(gl.TEXTURE_2D, v[0], v[1]); });
      /* the picture goes to the graphics card in strips, one per frame */
      var y = 0, N = 160, strip = document.createElement('canvas'), sx; strip.width = W; strip.height = N; sx = strip.getContext('2d', { alpha: false, willReadFrequently: true });
      return new Promise(function (ok) { (function step() { var h = Math.min(N, H - y); sx.drawImage(b, 0, -y); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, W, h, gl.RGB, gl.UNSIGNED_BYTE, sx.getImageData(0, 0, W, h)); y += h; if (y < H) return requestAnimationFrame(step); b.close(); shot = SHOT[name]; size(); ok(); })(); });
    }); }
    function size() { var w = pic.clientWidth, h = pic.clientHeight, iw = img.offsetWidth, ih = img.offsetHeight, own = iw !== w || ih !== h, k = Math.min(2, devicePixelRatio || 1) * Math.min(1, 2100 / w); cv.width = Math.round(w * k); cv.height = Math.round(h * k); gl.viewport(0, 0, cv.width, cv.height); var a = w / h, b = W / H, cw = Math.min(1, a / b), ch = Math.min(1, b / a), op = getComputedStyle(img).objectPosition.split(' ').map(parseFloat), px = op[0] / 100, py = (op[1] || 0) / 100; gl.uniform2f(u.uR, cv.width, cv.height); /* the picture may be larger than its frame: what is shown is read on the page */ gl.uniform1f(u.uSide, own ? 1 : 0); if (own) gl.uniform4f(u.uCrop, -img.offsetLeft / iw, -img.offsetTop / ih, w / iw, h / ih); else gl.uniform4f(u.uCrop, (1 - cw) * px, (1 - ch) * py, cw, ch); gl.uniform3fv(u.uCam, shot.cam); gl.uniform3fv(u.uFrame, shot.frame); gl.uniform2fv(u.uFar, shot.far); draw(); }
    function draw() { gl.uniform1f(u.uTime, acc); gl.uniform1f(u.uAmt, Math.min(1, acc / 7) * Math.min(1, acc / 7) * (3 - 2 * Math.min(1, acc / 7))); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    function loop(t) { raf = 0; if (!seen || document.hidden) { prev = 0; return; } if (prev) acc += Math.min(.05, (t - prev) / 1000); prev = t; draw(); raf = requestAnimationFrame(loop); }
    function go() { if (!raf && seen && shot) raf = requestAnimationFrame(loop); }
    (img.decode ? img.decode().catch(function () {}) : Promise.resolve()).then(linked).then(load).then(function () { pic.appendChild(cv); draw(); requestAnimationFrame(function () { cv.classList.add('is-on'); }); go(); });
    new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; go(); }).observe(pic); document.addEventListener('visibilitychange', go);
    var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (shot) load().then(size); }, 120); }); img.addEventListener('load', function () { if (shot) load(); });
  }
  requestAnimationFrame(function () { setTimeout(function () { water($('[data-water="hero"]')); }, 60); });
  K.near($('[data-water="foot"]'), function () { water($('[data-water="foot"]')); }, '100% 0px');

  /* what the script prints is there from the start; the script itself opens in its place, for whoever wants to read it */
  /* on a phone lying down the three questions are all shut at first, and the page keeps its step */
  if (matchMedia('(max-height: 520px) and (min-width: 641px)').matches) K.$$('.faq details[open]').forEach(function (d) { d.open = false; });
  var proof = $('[data-script]'), show = $('[data-show]'), words = [show.textContent, show.dataset.show];
  show.addEventListener('click', function () { var on = show.getAttribute('aria-expanded') !== 'true'; show.setAttribute('aria-expanded', on); proof.classList.toggle('is-shown', on); show.textContent = words[+on]; });

  K.next($('.hero__next'));
  var D = K.Desk(desk, { look: LOOK, lit: '#fffaf0', grain: .05, recipe: { aspect: 1.9, cover: .55 }, rings: { aspect: 1.9, cover: .62, still: 1, centres: 13, touches: 40, margin: -.22 }, view: function (w, h, out) { /* on a phone the sheet is seen at its full height */ var v = innerWidth <= 640 ? Math.min(1.9, w / h) : 1.9; return [(1.9 - v) / 2, (1 - v * h / w) / 2, v]; } });
  /* whoever comes to the form writes at once: the first field has the cursor. A finger would get the keyboard over the page: it does not */
  var finger = matchMedia('(pointer: coarse)').matches; addEventListener('pointerdown', function (e) { finger = e.pointerType === 'touch'; }, { capture: true, passive: true });
  function write(e) { if (finger && e.detail) return; var f = $('#f-title'); if (!f.closest('[inert]') && f.offsetParent && getComputedStyle(f).visibility === 'visible') f.focus({ preventScroll: true }); }
  /* every way to the desk leads to the same place */
  $$('a[href="#desk"]:not(.skip, [data-golive])').forEach(function (a) { a.addEventListener('click', function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); history.pushState(null, '', '#desk'); D.bring(true); }); });
  $$('a[href^="#"]:not([href="#desk"], [data-golive])').forEach(function (a) { a.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return; var to = a.hash, s = to === '#top' ? null : $(to); if (to !== '#top' && !s) return;
    e.preventDefault(); /* the browser still does the going: the address, the way back and the place of the keyboard are its own */ K.leap(s ? scrollY + s.getBoundingClientRect().top - (parseFloat(getComputedStyle(s).scrollMarginTop) || 0) : 0, function () { if (location.hash !== to) location.hash = to; else if (s) s.scrollIntoView(); else scrollTo({ top: 0 }); if (to === '#start') write(e); });
  }); });
  /* the keyboard never lands under the header nor below the edge: once the page is at rest, what holds the focus is brought whole into view */
  var turn = 0; document.addEventListener('focusin', function (e) {
    var el = e.target, me = ++turn, last = -1, calm = 0, n = 0; if (el.closest('[data-head], dialog') || !el.matches(':focus-visible')) return; if (el.type === 'radio') el = el.closest('label') || el;
    (function wait() { if (me !== turn) return; calm = scrollY === last ? calm + 1 : 0; last = scrollY; if (calm < 5 && n++ < 90) return requestAnimationFrame(wait);
      var r = el.getBoundingClientRect(), top = head.offsetHeight + 16, foot = innerHeight - 16, d = r.top < top - 12 || r.height > foot - top ? r.top - top : r.bottom > foot + 12 ? r.bottom - foot : 0; if (d && !(r.height > foot - top && r.top >= top - 12 && r.top < foot - 60)) scrollBy({ top: d, behavior: K.still.matches ? 'instant' : 'smooth' }); })();
  }); ['wheel', 'touchstart', 'pointerdown'].forEach(function (k) { addEventListener(k, function () { turn++; }, { passive: true }); });
  /* Home and End lead where they always do, by the same short way */
  addEventListener('keydown', function (e) {
    if (e.key !== 'Home' && e.key !== 'End' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || $('dialog[open]') || e.target.closest('input, textarea, select, [role="tablist"], [role="group"], [contenteditable]')) return;
    for (var n = e.target; n && n !== document.body && n.nodeType === 1; n = n.parentElement) if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return; e.preventDefault(); K.leap(e.key === 'End' ? 1e6 : 0);
  });
  $('[data-golive]').addEventListener('click', function (e) { e.preventDefault(); D.bring(true); $('#tab-draw').focus({ preventScroll: true }); setTimeout(function () { D.live(); }, K.still.matches ? 0 : 700); });
  K.Wall($('[data-wall]')); window.KleroteInk(K);
  var T = K.Ticket($('[data-form]')); T.own(D.own); window.KleroteEnd(K, T.pool); fit(); back();
})();
