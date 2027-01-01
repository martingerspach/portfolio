/* Klerote, everything that works on the page: the organiser's desk, the ticket, the small readers. Not a word is written
   here: every text comes from texts/<lang>.json, through the page. */
window.Klerote = (function () {
  'use strict';
  var C = window.KleroteCore, S = window.KleroteSheet, REC = window.KleroteRecipe, P = window.KlerotePoster, W = JSON.parse(document.getElementById('klerote-text').textContent), J = W.js;
  var CHAIN = '52db9ba70e0cc0f6eaf7803dd07447a1f5477735fd3f661792ba94600c84e971', API = 'https://api.drand.sh/' + CHAIN + '/public/', GENESIS = 1692803367, PERIOD = 3;
  var CASE = {
    mode: 'case', title: W.raffle, file: window.KleroteEntries, sealed: Date.UTC(2026, 11, 10, 9), round: 34765012, due: Date.UTC(2026, 11, 12, 18),
    number: '7ac8214b3bec13a0a5bdad80a6d717574f281e42bc9cf4a4bff1a70a06922aa5', sig: '85afae57ac511e5484c3c3204c5751e9139adea76b61434c834a1d807ce5aec79097ea6a13babe80a63e3afef88a2cae'
  };
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function make(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function clamp(v, a, b) { return Math.max(a == null ? 0 : a, Math.min(b == null ? 1 : b, v)); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function frame() { return new Promise(function (r) { requestAnimationFrame(r); }); }
  function t(k, v) { return v ? J[k].replace(/\{(\w+)\}/g, function (m, a) { return v[a]; }) : J[k]; }
  function num(n) { return n.toLocaleString(W.numbers); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  /* one rule for every hour of the page: the time of whoever reads it, with its zone. Without a script the page says UTC */
  function said(d, o) { /* in some languages the first of the month has a word of its own */ return new Date(d).toLocaleDateString(W.dates, o).replace(/(^|\D)1(?=\s)/, '$1' + J.first_day); }
  function dated(d, o) { return said(d, Object.assign({ day: 'numeric', month: 'long' }, o)); }
  /* a date that begins a line begins with a capital */ function cap(x) { return x.charAt(0).toLocaleUpperCase(W.lang) + x.slice(1); }
  var zones = {}; function zone(d) { d = new Date(d); var k = d.getTimezoneOffset(); if (zones[k]) return zones[k]; var best = ''; /* the zone is written the same in every language of the page */ ['en-GB', 'en-US', 'en-AU', 'en-IN', 'ja'].some(function (l) { var p = new Intl.DateTimeFormat(l, { timeZoneName: 'short' }).formatToParts(d).find(function (x) { return x.type === 'timeZoneName'; }), z = p ? p.value : ''; best = best || z; if (/^[A-Z]{3,5}$/.test(z)) { best = z; return true; } }); return zones[k] = best; }
  function hours(d, s) { return clock(d).slice(0, s ? 8 : 5) + '\u00a0' + zone(d); }
  /* a round of today is told to the second; any other moment has its day */
  function moment(d, live) { return live ? hours(d, true) : dated(d, { month: 'short', year: 'numeric' }) + ', ' + hours(d); }
  function clock(d) { d = new Date(d); return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); }
  function timeOf(round) { return (GENESIS + (round - 1) * PERIOD) * 1000; }
  function roundAt(d) { return Math.floor((d / 1000 - GENESIS) / PERIOD) + 1; }
  function short(h) { return h.slice(0, 4) + ' ' + h.slice(4, 8) + ' … ' + h.slice(-4); }
  function parse(file) { return file.split('\n').filter(Boolean).map(function (l) { var i = l.indexOf(' '); return { n: l.slice(0, i), name: l.slice(i + 1), line: l }; }); }
  function near(el, fn, margin) { var o = new IntersectionObserver(function (e) { if (e[e.length - 1].isIntersecting) { o.disconnect(); fn(); } }, { rootMargin: margin || '60% 0px' }); o.observe(el); }
  /* a long way is not travelled: the page melts straight into where it leads, and no section flies past half made. A short way is scrolled as the browser does it.
     Each picture is cut in two, what is seen and what is read: the style sheet says when each goes and comes */
  var WORDS = '.hero__t, .hero__foot, .screen > .wrap > :not(.poster, .sheet), #h-desk, .foot__in';
  function leap(y, go) {
    var root = document.documentElement, named = [], head = $('[data-head]'), H = head.offsetHeight - 1; y = Math.max(0, Math.min(root.scrollHeight - innerHeight, Math.round(y)));
    function strip() { named.splice(0).forEach(function (e) { e.style.viewTransitionName = e.style.viewTransitionClass = ''; }); }
    function name(when) { $$(WORDS).forEach(function (e, i) { var r = e.getBoundingClientRect(); /* what stands under the header goes with the ground */ if (r.width && r.top >= H && r.top < innerHeight) { e.style.viewTransitionName = when + '-' + i; e.style.viewTransitionClass = e.matches('.hours, .start__l') ? 'big' : 'words'; named.push(e); } }); }
    function put() { strip(); root.style.scrollBehavior = 'auto'; if (go) go(); scrollTo({ top: y, behavior: 'instant' }); dispatchEvent(new Event('tone')); }
    function free() { strip(); root.style.scrollBehavior = ''; root.classList.remove('is-leaping'); }
    if (!still.matches && Math.abs(y - scrollY) < innerHeight * 2.1) return go ? go() : scrollTo({ top: y, behavior: 'smooth' });
    root.classList.add('is-leaping'); if (still.matches || !document.startViewTransition) { put(); return requestAnimationFrame(function () { requestAnimationFrame(free); }); }
    name('left'); document.startViewTransition(function () { put(); name('met'); }).finished.catch(function () {}).then(free);
  }
  /* the moments that are written in the page: their text says UTC, their attribute says when. Each kind has its way of being said */
  var SAY = { week: function (d) { return cap(dated(d, { weekday: 'long' })).replace(',', '') + ', ' + hours(d); }, short: function (d) { return moment(d); }, day: function (d) { return dated(d); }, /* the day after that one, whole */ after: function (d) { d = new Date(d); d.setDate(d.getDate() + 1); return cap(dated(d, { weekday: 'long' })).replace(',', ''); } };
  $$('time[data-say-as]').forEach(function (e) { e.textContent = SAY[e.dataset.sayAs](e.dateTime); });

  /* what a part of the page needs is made ahead, while the page rests, one part after the other in the order of the page, or at the latest when the reader comes near it:
     made in the middle of a scroll, all at once, it stopped the picture */
  var parts = [];
  function ahead(el, fn, margin) { var on; function go() { return on || (on = Promise.resolve(fn()).catch(console.error)); } parts.push([el, go]); near(el, go, margin); return go; }
  function early() {
    if (navigator.connection && navigator.connection.saveData) return; parts.sort(function (a, b) { return a[0].compareDocumentPosition(b[0]) & 4 ? -1 : 1; });
    (function next() { var p = parts.shift(); if (!p) return; (window.requestIdleCallback || setTimeout)(function () { p[1]().then(function () { setTimeout(next, 160); }); }, { timeout: 2000 }); })();
  }


  /* ---- one draw, from a list and a number to names and a sheet ---------------------------------------------------- */
  function solve(file, number, recipe) {
    var rows = parse(file);
    return C.digest(file).then(function (print) {
      return C.keyFor(print, number).then(function (key) {
        return C.pick(key, rows.length, Math.min(3, rows.length)).then(function (out) {
          return REC.recipe(C, key, rows.length, out, Object.assign({ one: 1 }, recipe)).then(function (R) { return { file: file, rows: rows, print: print, number: number, key: key, out: out, R: R }; });
        });
      });
    });
  }

  /* ---- the sheet that waits ---------------------------------------------------------------------------------------------
     White paper. The drops are pressed in it, without ink, where they fell: no number has moved them yet, and the count is printed
     between them. When the number comes out, the ink rises from the middle of every drop, ring by ring, in the hollows that were
     there, and the water follows it over the whole sheet. What it uncovers is the water of the draw itself, live, underneath. */
  function Paper(cv, box) {
    /* where the drops stand, in widths and heights of the sheet; their radius in heights. The middle is left to the count */
    var WIDE = [[.095, .36, .40], [.955, .80, .37], [.335, 1.04, .27], [.875, .08, .30], [.715, .98, .17], [.265, .10, .12], [.705, .13, .10], [.225, .80, .10], [.77, .55, .13], [.02, .97, .16], [.41, .055, .05], [.735, .335, .045], [.565, 1, .07]],
      TALL = [[.03, .20, .36], [.91, .07, .29], [1.01, .58, .20], [.05, .67, .10], [.07, 1.04, .15], [.30, 1.05, .12], [.97, 1.03, .16], [.62, 1.03, .09], [.32, .07, .09], [.64, .02, .07], [.81, .47, .045], [.235, .60, .035]];
    var FS = `#version 300 es
precision highp float; uniform sampler2D uG, uW; uniform vec2 uR; uniform float uK, uT, uDeep; uniform vec4 uZ; uniform vec2 uE; uniform int uN; uniform vec4 uC[14]; out vec4 o;
float h(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float N(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y)*2.-1.; }
float gs(float x,float s){ return exp(-x*x/(2.*s*s))/(s*2.5066); }
void main(){
  vec2 f=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y), p=f/uK, S=uR/uK; float near=1e6, sea=1e6, sum=0., soft=mix(3.,S.y*.075,smoothstep(.34,.8,uT)); int who=0;
  for(int i=0;i<uN;i++){ vec4 c=uC[i]; float d=length(p-c.xy); if(d-c.z<near){ near=d-c.z; who=i; }
    /* the water of this drop goes over its own rings, and a little further. Where two waters meet, their edge is one round line */
    float v=uT-c.w-.2; if(v>0.) sum+=exp(-clamp((d-c.z*smoothstep(0.,1.,v/.52)*1.02-uE.y*pow(clamp((v-.3)/.5,0.,1.),1.6))/soft,-60.,60.)); }
  /* then the water of all of them closes in on what is still dry, in one piece, around the last figure of the count */
  float v=clamp((uT-.42)/.82,0.,1.); if(v>0.){ float g=v*v*(3.-2.*v); g=mix(v,g,.55); vec2 ab=mix(vec2(uE.x,uE.x*S.y/S.x*1.12),uZ.zw,pow(g,.62))*(1.-pow(max(0.,(v-.62)/.38),1.7))+.01, e=p-uZ.xy; float k0=length(e/ab), k1=max(length(e/(ab*ab)),1e-5); sum+=exp(clamp(k0*(k0-1.)/k1/soft,-60.,60.)); }
  if(sum>0.) sea=-soft*log(sum);
  sea+=N(p/88.)*2.6*smoothstep(.2,.5,uT)*smoothstep(1.2,.95,uT);
  float dry=uT<=0.?1.:clamp(.5+sea*uK*.8,0.,1.);
  /* the paper: light from the upper left, a long fold or two, grain and fibres at the size they are seen */
  vec2 uv=p/S; vec2 e=vec2(.004,0.); float z0=N(uv*vec2(3.4,2.2)+3.)+.42*N(uv*vec2(7.,5.)+11.), zx=N((uv+e.xy)*vec2(3.4,2.2)+3.)+.42*N((uv+e.xy)*vec2(7.,5.)+11.), zy=N((uv+e.yx)*vec2(3.4,2.2)+3.)+.42*N((uv+e.yx)*vec2(7.,5.)+11.);
  float L=1.-.13*pow(clamp(uv.x*.6+uv.y*.8-.1,0.,1.4),1.2)-((zx-z0)*.75+(zy-z0)*.65)*.75; L*=1.+(texture(uG,f/640.).r-.502)*.5;
  float ink=0.;
  if(near<10.){ vec4 c=uC[who]; vec2 q=p-c.xy; float d=max(length(q),.01), rr=c.z, n=max(2.,floor(rr/17.+.5)), a=0., m=0., e_=rr, at=clamp((uT-c.w)/.56,0.,1.); at=at*(1.6-.6*at);
    for(float j=0.;j<n;j++){ float w=rr/n*(.36+.1*sin(j*2.3+float(who))), x0=d-(e_-w), x1=d-e_; if(e_<w) break;
      a+=.7*(gs(x0,.9)-gs(x1,.9))+.6*(gs(x0,2.2)-gs(x1,2.2)); m=max(m,smoothstep(-1.5,1.5,x0)*(1.-smoothstep(-1.5,1.5,x1)));
      /* the hollow fills from its inner side; full, the ink stands a little over its edges */ float g=clamp((at*(n+1.2)-(n-1.-j))/1.5,0.,1.); g=g*g*(3.-2.*g); if(g>0.){ float wob=N(q*.05+j)*.3; ink=max(ink,clamp((min(x0+1.4*g,(w+1.6)*g-x0)+wob*g)*uK*.7+.5,0.,1.)*smoothstep(0.,.12,g)); }
      e_-=rr/n*(1.+.16*sin(j*1.7+float(who)*3.)); }
    float side=dot(q/d,vec2(.68,.74))*a; /* a hollow has its own tone all the way round: where the light runs along it, it is still there */ L+=uDeep*(max(side,0.)*.42-max(-side,0.)*.62-m*.075); }
  vec3 col=vec3(238.,234.,225.)/255.*clamp(L,0.,1.06); col*=1.-.9*texture(uW,f/uR).a; col=mix(col,vec3(12.,12.,11.)/255.,ink*.97);
  /* the paper drinks before the water arrives */ if(uT>0.) col*=1.-.2*exp(-max(sea,0.)/2.6)*step(-1.,sea);
  float edge=uT>0.?.75*exp(min(sea,0.)/3.5)*(1.-dry):0.; o=vec4(col*dry,dry+edge*(1.-dry)); }`;
    var gl = null, p, u = {}, C = [], end = [0, 0, 9, 9, 9, 9], deep = 1, T = 0, raf = 0, ok = false, me = {}, text;
    function tex(unit, src) { var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); var w = src ? gl.REPEAT : gl.CLAMP_TO_EDGE; [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, w], [gl.TEXTURE_WRAP_T, w]].forEach(function (v) { gl.texParameteri(gl.TEXTURE_2D, v[0], v[1]); }); return t; }
    me.open = function () {
      gl = cv.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' }); if (!gl) return Promise.resolve(false); p = gl.createProgram();
      [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FS]].forEach(function (s) { var x = gl.createShader(s[0]); gl.shaderSource(x, s[1]); gl.compileShader(x); gl.attachShader(p, x); }); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); var par = gl.getExtension('KHR_parallel_shader_compile');
      return Promise.all([new Promise(function (done, no) { (function look() { if (par && !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) return setTimeout(look, 30); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return no(new Error(gl.getProgramInfoLog(p) || 'paper')); done(); })(); }), fetch(W.root + 'img/grain.webp').then(function (r) { return r.blob(); }).then(createImageBitmap)]).then(function (r) {
        gl.useProgram(p); ['uG', 'uW', 'uR', 'uK', 'uT', 'uDeep', 'uZ', 'uE', 'uN', 'uC'].forEach(function (n) { u[n] = gl.getUniformLocation(p, n); }); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        tex(0, r[1]); text = tex(1); gl.uniform1i(u.uG, 0); gl.uniform1i(u.uW, 1); ok = true; box.classList.add('has-paper'); size(); return true;
      }).catch(function (e) { console.error(e); return false; });
    };
    cv.addEventListener('webglcontextlost', function () { ok = false; box.classList.remove('has-paper'); me.stop(); });
    /* the drops for this sheet. None touches another: a ring is whole, or cut by the edge of the paper */
    function size() {
      if (!ok) return; var w = box.clientWidth, h = box.clientHeight, k = Math.min(2, window.devicePixelRatio || 1); if (!w || !h) return; cv.width = Math.round(w * k); cv.height = Math.round(h * k); gl.viewport(0, 0, cv.width, cv.height); C = [];
      (w > 500 ? WIDE : TALL).forEach(function (c, i) { var x = c[0] * w, y = c[1] * h, r = Math.min(c[2] * h, w * (w > 500 ? .26 : .42)); C.forEach(function (q) { r = Math.min(r, Math.hypot(x - q[0], y - q[1]) - q[2] - 9); }); if (r > 9) C.push([x, y, r, (i * .618 % 1) * .14]); });
      paint();
    }
    function paint() { if (!ok || !C.length) return; gl.uniform2f(u.uR, cv.width, cv.height); gl.uniform1f(u.uK, cv.width / box.clientWidth); gl.uniform1f(u.uT, T); gl.uniform1f(u.uDeep, deep); gl.uniform4f(u.uZ, end[0], end[1], end[2], end[3]); gl.uniform2f(u.uE, end[4], end[5]); gl.uniform1i(u.uN, C.length); gl.uniform4fv(u.uC, new Float32Array([].concat.apply([], C))); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    /* what is printed on the sheet goes under the water with it */
    function words(el) {
      var c = make('canvas'), x = c.getContext('2d'), o = box.getBoundingClientRect(), k = cv.width / o.width, R = document.createRange(), walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n; c.width = cv.width; c.height = cv.height; x.scale(k, k); x.textBaseline = 'alphabetic';
      while ((n = walk.nextNode())) { if (!n.data.trim() || !n.parentNode.getClientRects().length) continue; var s = getComputedStyle(n.parentNode); if (s.visibility === 'hidden') continue; x.font = s.fontWeight + ' ' + s.fontSize + ' ' + s.fontFamily; x.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing; R.selectNodeContents(n); [].slice.call(R.getClientRects()).slice(0, 1).forEach(function (r) { var m = x.measureText('x'); x.fillText(n.data, r.left - o.left, r.top - o.top + (r.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent); }); }
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, text); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    }
    function blank() { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, text); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); }
    me.stop = function () { cancelAnimationFrame(raf); raf = 0; box.classList.remove('is-pouring', 'is-poured'); };
    /* the sheet as it lies: pressed while it waits, plain under the poster */
    me.lie = function (plain) { if (!ok) return; var was = T > 0; me.stop(); if (was) { T = 0; blank(); } var from = deep, to = plain ? 0 : 1, t0 = performance.now(), quick = still.matches || box.dataset.cover !== '1' || was; if (from === to || quick) { deep = to; return paint(); } (function go(now) { var v = clamp((now - t0) / 260); deep = from + (to - from) * v; paint(); raf = v < 1 ? requestAnimationFrame(go) : 0; })(t0); };
    /* how long the water takes to cover everything, in seconds */
    me.LONG = 1.26; me.ok = function () { return ok; };
    me.pour = function (el) {
      if (!ok || still.matches) return false; me.stop(); deep = 1; words(el); /* the figure in the middle: where it stands, and half its size */ var z = $('.count__n', el), o = box.getBoundingClientRect(), r = z && z.getBoundingClientRect(), w = o.width, h = o.height; end = r && r.width ? [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2, r.width * .8, r.height * .5] : [w / 2, h / 2, h * .1, h * .18]; end.push(Math.hypot(w, h) * .615, h * .1); box.classList.add('is-pouring'); T = .001; paint(); var prev = 0;
      raf = requestAnimationFrame(function go(now) { if (prev) T += Math.min(.034, (now - prev) / 1000); prev = now; paint(); if (T < me.LONG) raf = requestAnimationFrame(go); else { raf = 0; box.classList.replace('is-pouring', 'is-poured'); } }); return true;
    };
    var rt; new ResizeObserver(function () { clearTimeout(rt); rt = setTimeout(function () { if (ok && !T) size(); else if (ok && !raf) { T = 0; blank(); size(); } }, 60); }).observe(box); me.size = size; return me;
  }

  /* ---- the sheet on screen --------------------------------------------------------------------------------------------
     Two waters lie on each other: the rings as the list gives them, and the same number of rings once the number has moved
     them. A sheet of paper covers one while the other is made ready. */
  function View(box, cfg) {
    var ring = $('[data-ring]', box), paper = Paper($('[data-paper]', box), box), lit = -1, busy = false, want = null, fast = .8;
    function size() { return { w: box.clientWidth, h: box.clientHeight, k: Math.min(2, window.devicePixelRatio || 1) }; }
    function job(R, w, h, more) { var s = size(); return Object.assign({ R: R, view: sight(R), w: Math.round(w), h: Math.round(h), px: w / s.w, look: cfg.look, grain: cfg.grain == null ? .05 : cfg.grain }, more); }
    /* what is seen of a sheet: all of it, and once a name is out, always the whole of its ring, with at least forty pixels around it */
    function sight(R) { var s = size(), out = !!(R.out && R.out.length), v = cfg.view(s.w, s.h, out); return out ? REC.frame(R, v, s.h / s.w, [Math.min(.22, Math.max(.1, 40 / s.w)), Math.min(.22, Math.max(.1, 40 / s.h))]) : v; }
    function put(c, m) { if (c.width !== m.width || c.height !== m.height) { c.width = m.width; c.height = m.height; } var x = c.getContext('2d'); x.globalAlpha = 1; x.globalCompositeOperation = 'copy'; x.drawImage(m, 0, 0); x.globalCompositeOperation = 'source-over'; if (m.close) m.close(); }
    function clear(c) { c.getContext('2d').clearRect(0, 0, c.width, c.height); }
    /* the water a tone lower, and the drawn ring alone on it. When the water comes back, the ring is already part of it */
    function quiet(on) { box.classList.toggle('is-hushed', on); if (on) return; box.classList.remove('is-crowned'); if (lit < 0) wait(700).then(function () { if (lit < 0 && !box.classList.contains('is-crowned')) clear(ring); }); }
    /* the ring of the name that came out is drawn in one gesture, from the side where the name is written, and closes there */
    function crown(R) {
      lit = -1; fit(ring, size()); clear(ring); box.classList.add('is-crowned'); var L = vein(R, R.out[0], thick()), side = innerWidth > 640, at = 0, t0 = performance.now();
      L.forEach(function (q, j) { if (side ? q[0] < L[at][0] : q[1] > L[at][1]) at = j; }); L = L.slice(at).concat(L.slice(0, at + 1)); var long = way(L);
      return new Promise(function (ok) { (function step(now) {
        if (lit >= 0 || !box.classList.contains('is-crowned')) return ok(); var u = clamp((now - t0) / 950); clear(ring); lay(ring, L, long, long[long.length - 1] * (u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u)), cfg.look.rare); if (u < 1) requestAnimationFrame(step); else ok();
      })(t0); });
    }
    /* a ring is a vein of ink: the water has spread it here and pressed it there, and its line is as wide as that says. wide: its middle width, in pixels, which goes with the size of the sheet */
    function thick() { return clamp(size().w / 255, 2.7, 5.2); }
    function vein(R, i, wide) {
      var L = path(R, i), n = L.length, W = L.map(function (q) { return q[3]; }), m = W.slice().sort(function (a, b) { return a - b; })[n >> 1] || 1;
      /* it goes from one width to the next over a dozen pixels, never by a step */ var S = W.map(function (w) { return clamp(Math.pow(w / m, .75), .48, 2.3); }); for (var r = 0; r < 14; r++) S = S.map(function (w, j) { return (S[(j + n - 1) % n] + w * 2 + S[(j + 1) % n]) / 4; });
      return L.map(function (q, j) { return [q[0], q[1], wide * S[j]]; });
    }
    function way(L) { var l = [0]; L.forEach(function (q, j) { if (j) l.push(l[j - 1] + Math.hypot(q[0] - L[j - 1][0], q[1] - L[j - 1][1])); }); return l; }
    /* the vein as far as the brush has come, thinner at its two ends until they meet */
    function lay(c, L, long, far, ink) {
      var x = c.getContext('2d'), k = c.width / size().w, all = long[long.length - 1], open = 1 - clamp((far - all + 24) / 24), A = [], B = [], j = 0; function side(q, o, z, w) { var dx = z[0] - o[0], dy = z[1] - o[1], l = Math.hypot(dx, dy) || 1; w /= 2; A.push([q[0] - dy / l * w, q[1] + dx / l * w]); B.push([q[0] + dy / l * w, q[1] - dx / l * w]); }
      for (; j < L.length && long[j] <= far; j++) { var end = clamp(Math.min(long[j], far - long[j]) / 22), w = L[j][2] * (1 - open + open * Math.sqrt(end)); side(L[j], L[j ? j - 1 : L.length - 2], L[j < L.length - 1 ? j + 1 : 1], w); }
      if (A.length < 2) return; x.save(); x.setTransform(k, 0, 0, k, 0, 0); x.fillStyle = x.strokeStyle = ink; x.lineWidth = .35; x.lineJoin = 'round'; for (j = 1; j < A.length; j++) { x.beginPath(); x.moveTo(A[j - 1][0], A[j - 1][1]); x.lineTo(A[j][0], A[j][1]); x.lineTo(B[j][0], B[j][1]); x.lineTo(B[j - 1][0], B[j - 1][1]); x.closePath(); x.fill(); x.stroke(); } x.restore();
    }
    function fit(c, s) { var w = Math.round(s.w * s.k), h = Math.round(s.h * s.k); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } }
    /* one ring as one unbroken vein */
    function trace(c, R, i, ink, wide) { var L = vein(R, i, wide); L.push(L[0]); var l = way(L); lay(c, L, l, l[l.length - 1], ink); }

    function Water(el) {
      var a = make('canvas'), b = make('canvas'), run = 0, me = { R: null, map: null, mw: 0, mh: 0 }; el.append(a, b);
      /* the fine sheet, faded over whatever is there */
      me.lay = function (R, quick) {
        var t = ++run, s = size(); me.map = null; if (top() === me) light(-1);
        return S.fine(job(R, s.w * s.k, s.h * s.k, { ss: s.k > 1 ? 40 : 80 })).then(function (m) {
          if (t !== run || !m) { if (m && m.close) m.close(); return false; } put(b, m); if (me === draw && R.out && R.out.length) trace(b, R, R.out[0], cfg.look.rare, thick()); me.R = R; el.classList.add('has-ink');
          /* while the water is a tone lower, the fine sheet takes its place unseen */ var low = box.classList.contains('is-hushed'), an = b.animate([{ opacity: 0 }, { opacity: low ? 0 : 1 }], { duration: low || quick || still.matches ? 1 : 320, easing: 'linear' });
          return an.finished.then(function () { if (t !== run) return false; put(a, b); clear(b); return true; }, function () { return false; });
        }).then(function (ok) { return ok ? me.know(R, t) : ok; });
      };
      /* where the names are: one number per pixel */
      me.know = function (R, t) { if (t == null) t = ++run; me.R = R; var s = size(), f = cfg.map || .5, w = Math.round(s.w * f), h = Math.round(s.h * f); return S.ids(job(R, w, h)).then(function (m) { if (t === run && m) { me.map = m; me.mw = w; me.mh = h; } return true; }); };
      me.empty = function () { run++; me.map = null; me.R = null; el.classList.add('has-ink'); clear(a); clear(b); };
      /* the rings are there; the number moves them. Every frame is laid over the ones before it, with other samples: the lines
         stay smooth while they move, and the view goes to where the drawn ring will be. When the water comes to rest it drops
         by a tone, one ring lights up, whole, and the water comes back around it. begun() is told when the first water is
         ready, struck() when the ring is lit */
      me.move = function (R, begun, struck, go) {
        me.empty(); quiet(false); if (still.matches) return me.lay(R, true).then(function (ok) { return go().then(function () { begun(); struck(); return ok; }); });
        var t = run, s = size(), W = Math.round(s.w * s.k), H = Math.round(s.h * s.k), x = a.getContext('2d'), last = R.ops.reduce(function (m, o, i) { return o.t === 0 ? i : m; }, 0), more = R.ops.length - 1 - last, t0 = 0, n = 0, PAUSE = 260, END = 2960, rest = 0, from = cfg.view(s.w, s.h, false), to = sight(R), pale = Object.assign({}, cfg.look, { rare: cfg.look.ink }), low = false, drawing, ss = 6, full = 24, was = 0;
        a.width = W; a.height = H;
        function ease(u) { return u * u * u * (u * (u * 6 - 15) + 10); }
        function amounts(q) { return R.ops.map(function (o, i) { return i <= last ? 1 : ease(clamp((q - PAUSE - (i - last) / more * 760) / 1900)); }); }
        function eye(q) { var u = ease(clamp((q - PAUSE) / 2660)), w = from[2] * Math.pow(to[2] / from[2], u), g = s.h / s.w / 2, x = from[0] + from[2] / 2, y = from[1] + from[2] * g; return [x + (to[0] + to[2] / 2 - x) * u - w / 2, y + (to[1] + to[2] * g - y) * u - w * g, w]; }
        return new Promise(function (done) {
          function strike() { drawing.then(function () { if (t !== run) return done(false); struck(); Promise.all([me.lay(R), wait(900)]).then(function (r) { if (t + 1 === run) quiet(false); done(r[0]); }); }); }
          (function step() {
            if (t !== run) return done(false); var q = performance.now(), e = t0 ? q - t0 : 0; /* while the ink covers the sheet, the water under it stands still */ if (e < 0 && n > 24) return requestAnimationFrame(step); var k = Math.min(1, fast) * (s.k > 1 ? .72 : 1); if (e > 1900 && !low) { low = true; quiet(true); }
            S.image(job(R, W * k, H * k, { ss: ss, seed: n, amounts: amounts(e), view: eye(e), look: pale })).then(function (m) {
              if (t !== run || !m) return done(false); var cost = performance.now() - q; /* what the card can spare goes first to the size of the picture, then to the number of samples: a moving line without grain */ var pace = q - was; was = q; /* the time between two pictures tells what the card really pays */ if (n > 2 && pace > 21) { ss = Math.max(6, Math.round(ss * .7)); full = ss; } else if (fast >= 1 && pace < 18.5) ss = Math.min(full, ss + 1); if (ss === 6) fast = clamp(fast * (cost > 15 || n > 2 && pace > 21 ? .94 : cost < 9 ? 1.02 : 1), .5, 1);
              requestAnimationFrame(function () {
                if (t !== run) return done(false); x.globalAlpha = n ? Math.max(rest ? .2 : Math.min(.8, .3 + ss * .02), 1 / (n + 1)) : 1; x.drawImage(m, 0, 0, W, H); if (m.close) m.close(); n++;
                /* the first water is ready: it waits for its moment under the paper */ if (n === 6 && !t0) return go().then(function () { if (t !== run) return done(false); begun(); t0 = performance.now() + (box.classList.contains('is-pouring') ? paper.LONG * 1000 - 300 : 0); was = 0; step(); }); if (e >= END && !rest++) drawing = crown(R);
                if (rest < 8) step(); else strike();
              });
            });
          })();
        });
      };
      me.copy = function () { return a; };
      return me;
    }
    var list = Water($('[data-lay=list]', box)), draw = Water($('[data-lay=draw]', box));
    function top() { var f = box.dataset.face; return f === 'list' ? list : f === 'draw' ? draw : null; }

    /* what is on the table: list, seal, wait, draw, file. The paper covers the water in the seal, the wait and the file. It leaves as it came, or, when a number comes out, under the ink */
    function face(f, flood) { var c = f === 'seal' || f === 'wait' || f === 'file' ? '1' : '0'; if (box.dataset.face === f) return; light(-1); if (flood && box.dataset.cover === '1') paper.pour($('.veil__say', box)); else if (c === '1') paper.lie(f === 'file'); else paper.stop(); box.dataset.was = box.dataset.cover; box.dataset.cover = c; box.dataset.face = f; }
    /* one ring comes forward, the others step back */
    function light(i) {
      if (i === lit) return; lit = i; box.classList.toggle('is-reading', i >= 0); if (i < 0) { want = null; clear(ring); return; }
      want = i; if (!busy) next();
    }
    /* the ring of one name, followed from where the brush laid it through everything the water did after: a true curve, at any size */
    function path(R, i) { var v = sight(R), z = size().w / v[2]; return REC.ring(R, i, 180, 2.5 / z, true).map(function (q) { return [(q[0] - v[0]) * z, (q[1] - v[1]) * z, 0, q[3]]; }); }
    function next() {
      var i = want, W = top(), R = W && W.R; want = null; if (i == null || i < 0 || !R || i >= R.n) return; busy = true;
      requestAnimationFrame(function () {
        busy = false; if (lit !== i || W !== top() || W.R !== R) { if (want != null) next(); return; } fit(ring, size()); clear(ring); trace(ring, R, i, W === draw && R.out[0] === i ? cfg.look.rare : cfg.lit, W === draw && R.out[0] === i ? thick() : 2.2);
      });
    }
    function at(x, y) {
      var W = top(); if (!W || !W.map) return -1; var r = box.getBoundingClientRect(), u = Math.floor((x - r.left) / r.width * W.mw), v = Math.floor((y - r.top) / r.height * W.mh), best = -1, bd = 99;
      for (var j = -4; j <= 4; j++) for (var i = -4; i <= 4; i++) { var X = u + i, Y = v + j, d = i * i + j * j; if (X < 0 || Y < 0 || X >= W.mw || Y >= W.mh || d >= bd || d > 16) continue; var k = W.map[Y * W.mw + X]; if (k) { bd = d; best = k - 1; } }
      return best;
    }
    function has(i) { var W = top(); return !W || !W.map || W.map.indexOf(i + 1) >= 0; }
    var W0 = 0, rt; new ResizeObserver(function () { var s = size(); if (Math.abs(s.w - W0) < 1) return; var first = !W0; W0 = s.w; if (first) return; clearTimeout(rt); rt = setTimeout(function () { [draw, list].forEach(function (w) { if (w.R) w.lay(w.R, true); }); }, 180); }).observe(box);
    return { list: list, draw: draw, face: face, paper: paper, light: light, at: at, has: has, size: size, lit: function () { return lit; }, face_: function () { return box.dataset.face; } };
  }

  /* hashes are read in groups of four; a cell with no number yet is an empty cell */
  function hexBox(el) {
    el.replaceChildren(); var cells = []; for (var i = 0; i < 16; i++) { var c = make('span', 'hex__c'); el.appendChild(c); cells.push(c); } el.classList.add('hex'); el.setAttribute('role', 'img');
    return function (v) { el.classList.toggle('is-blank', !v); el.setAttribute('aria-label', v || W.unknown); cells.forEach(function (c, i) { c.textContent = v ? v.substr(i * 4, 4) : ''; }); };
  }
  function get(what, ms) {
    var stop = new AbortController(), h = setTimeout(function () { stop.abort(); }, ms || 6000);
    return fetch(API + what, { signal: stop.signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).finally(function () { clearTimeout(h); });
  }
  function save(name, blob) { var a = make('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }

  /* a list as people have it: a column, or a table copied from a spreadsheet, or a CSV file */
  function plain(x) { return x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  var HEAD = /^(names?|noms?|prenoms?|first|last|full|given|family|sur|surnames?|firstname|lastname|fullname|forenames?|middle|nick|nicknames?|user|usernames?|tickets?|ids?|numbers?|numeros?|no|nr|emails?|mails?|e|courriels?|address|adresses?|phones?|telephones?|tel|mobile|entrants?|participants?|members?|membres?|customers?|clients?|students?|eleves?|teams?|equipes?|tables?|seats?|places?|groups?|groupes?|class|classe|orders?|commandes?|entry|entries|date|time|timestamp|comments?|commentaires?|company|refs?|references?|contacts?|city|ville|postcode|zip|code|age|quantity|qty|status|de|du|of|la|le|the|your|and|et)$/;
  function heading(x) { var w = plain(x).split(/[^a-z]+/).filter(Boolean); return w.length > 0 && !/\d|@/.test(x) && w.every(function (k) { return HEAD.test(k); }); }
  function table(text) {
    var first = text.split(/\r?\n/).find(function (l) { return l.trim(); }) || '', sep = ['\t', ';', ','].map(function (c) { return [c, first.replace(/"[^"]*"/g, '').split(c).length - 1]; }).sort(function (a, b) { return b[1] - a[1]; })[0];
    if (!sep[1]) return null; var rows = [], row = [], cell = '', open = false, i, c;
    for (i = 0; i < text.length; i++) { c = text[i]; if (open) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') open = false; else cell += c; } else if (c === '"' && !cell) open = true; else if (c === sep[0]) { row.push(cell); cell = ''; } else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; } else if (c !== '\r') cell += c; } row.push(cell); rows.push(row);
    rows = rows.map(function (r) { return r.map(function (x) { return x.trim().replace(/\s+/g, ' '); }); }).filter(function (r) { return r.some(Boolean); }); var n = rows[0].length;
    if (rows.length < 2 || rows.filter(function (r) { return r.length === n; }).length < rows.length * .8) return null;
    var known = rows[0].filter(Boolean).filter(heading).length * 2 >= rows[0].filter(Boolean).length || /* a column of numbers or addresses under a word: that word is a heading */ rows.length > 2 && rows[0].some(function (x, i) { return x && !/\d|@/.test(x) && rows.slice(1).filter(function (r) { return /\d|@/.test(r[i]); }).length >= (rows.length - 1) * .8; }), body = known ? rows.slice(1) : rows, h = rows[0].map(plain);
    var letters = rows[0].map(function (_, i) { var s = body.slice(0, 50), k = s.reduce(function (s, r) { var x = r[i] || ''; return s + (/@/.test(x) ? 0 : x.replace(/[^\p{L}]/gu, '').length); }, 0); return k / Math.max(1, s.length); }), best = letters.indexOf(Math.max.apply(null, letters)), pick = [best];
    var sure = false; if (known) { var a = h.findIndex(function (x) { return /^(first|given|fore|prenom)/.test(x); }), b = h.findIndex(function (x) { return /^(last|family|sur|nom)/.test(x); }), f = h.findIndex(function (x) { return /^(full.*|names?|entrants?|participants?|nom et prenom|prenom et nom)$/.test(x); }); if (f >= 0) pick = [f]; else if (a >= 0 && b >= 0) pick = [a, b]; else if (a >= 0 || b >= 0) pick = [Math.max(a, b)]; sure = f >= 0 || a >= 0 && b >= 0; }
    else if (n === 2 && letters[0] >= 2.5 && letters[1] >= 2.5) pick = [0, 1];
    return { rows: rows, sure: sure, head: known, pick: pick, /* the columns that may hold a name: those with the most letters, in the order of the file */ may: letters.map(function (_, i) { return i; }).filter(function (i) { return letters[i] >= 1.5; }).sort(function (a, b) { return letters[b] - letters[a]; }).slice(0, 4).sort(function (a, b) { return a - b; }), raw: text.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean) };
  }

  var PRINT = '5b13b7363d836512dafa42fd63bb7acf5e3c5b22f44ea8dd3ee013477879fbd2';

  /* ---- the desk ---------------------------------------------------------------------------------------------------- */
  function Desk(root, cfg) {
    var F = {}, hex = {}, draw = null, shown = null, now = CASE, phase = 'drawn', held = false, tardy = false, turn = 0, altered = false, seen = false, tab = 'draw', bath = $('[data-bath]', root), panel = $('#pan-draw', root), touch = matchMedia('(hover: none)');
    /* one draw panel leaves while another comes: what leaves keeps its words, only the one that is shown is written */
    function mine_(e) { var w = e.closest('.when'); return !w || w.classList.contains('when--' + (phase === 'reach' ? 'wait' : phase)); }
    $$('[data-f]', root).forEach(function (e) { (F[e.dataset.f] = F[e.dataset.f] || []).push(e); }); $$('[data-hex]', root).forEach(function (e) { (hex[e.dataset.hex] = hex[e.dataset.hex] || []).push([e, hexBox(e)]); }); function cells(k, v) { (hex[k] || []).forEach(function (f) { if (mine_(f[0])) f[1](v); }); }
    function set(k, v) { (F[k] || []).forEach(function (e) { if (e.textContent !== v && mine_(e)) { e.textContent = v; if (e.classList.contains('pan__name')) hold(e); } }); }
    /* a name stands on one line, as large as its column allows; only a very long one takes two. Its box never changes height */
    function hold(e) { if (!e.clientWidth) return; e.style.fontSize = ''; e.style.whiteSpace = 'nowrap'; e.classList.remove('is-long'); var a = parseFloat(getComputedStyle(e).fontSize), r = document.createRange(); r.selectNodeContents(e); var w = r.getBoundingClientRect().width, k = e.clientWidth / w, small = Math.max(22, a * .46); if (k < 1) e.style.fontSize = Math.max(small, Math.floor(a * k * .985)) + 'px'; if (a * k * .985 < small) { e.style.whiteSpace = ''; e.classList.add('is-long'); for (var f = small; f > 20 && e.scrollHeight > f * 3.5; f -= 1) e.style.fontSize = f - 1 + 'px'; } }
    function holds() { $$('.pan__name', root).forEach(hold); }
    /* a line that changes under the eyes goes out before it comes back */
    function soft(k, v) { var e = F[k][0]; if ((e.next || e.textContent) === v) return; e.next = v; if (!e.textContent || still.matches) { e.textContent = v; return; } e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' }).finished.then(function (a) { e.textContent = e.next; a.cancel(); e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 }); }); }
    function go(p) { phase = p; root.dataset.phase = p; root.dataset.mode = now.mode; var busy = p === 'reach' || p === 'wait' || p === 'ink'; $$('[data-own], [data-sealown]', root).forEach(function (b) { b.disabled = busy; }); $$('[data-tab=file], [data-tab=list], [data-goto=file]', root).forEach(function (b) { b.disabled = b.dataset.tab === 'list' ? busy : p !== 'drawn'; }); }
    var view = View(bath, cfg), able = true;

    /* the four pictures of the desk: the rings, the paper over them, the water the number has moved, the poster */
    function look() {
      var blind = !able && now.mode === 'live' && phase === 'drawn', f = tab !== 'draw' ? tab : (phase === 'drawn' || phase === 'ink') && !held && !blind ? 'draw' : 'wait';
      if (f === 'wait') { bath.dataset.say = phase === 'wait' && !tardy ? 'count' : phase === 'reach' ? 'ask' : 'text'; if (!held) $('.count__s', bath).textContent = t(blind ? 'no_gl' : tardy ? 'late_bath' : 'off_bath'); }
      if (f === 'file' && draw) finished(shown); view.face(f, f === 'draw' && phase === 'ink'); idle();
    }
    /* in the club's list a number is a ticket. In a list that somebody wrote it is a line: the place of the name in the list that was sealed */
    function place(n) { return now.own ? String(+n) : n; }
    /* what stands under the picture when no ring is read, and what the picture is for those who do not see it */
    function idle() {
      var f = view.face_(), own = root.classList.contains('is-own'), l = own ? lines().length : parse(now.file).length, n = num(l), w = shown && shown.rows[shown.out[0]], a = '', b = '', point = t(touch.matches ? 'read_touch' : 'read_point'), alt = 'alt_' + (f === 'wait' ? 'seal' : f === 'draw' && phase === 'ink' ? 'ink' : f); root.classList.remove('is-named');
      if (f === 'list') { a = l > 1 ? t('read_list', { n: n }) : l ? t('read_list_one') : t('read_none'); b = !able && own ? t('no_gl') : l ? point : ''; }
      else if (f === 'seal') a = t(phase === 'drawn' ? 'read_sealed' : 'read_seal'); else if (f === 'file') a = t(shown && shown.odd ? 'read_odd' : 'read_file');
      else if (phase === 'drawn' && w) { a = able ? '' : place(w.n) + ' ' + w.name; b = able ? point : ''; } else a = phase === 'offline' ? t('read_off') : phase === 'ink' ? t('read_ink') : phase === 'wait' && now.round ? t('wait_cap', { n: num(now.round), time: moment(now.due, true) }) : '';
      set('readn', a); set('read', b); bath.setAttribute('aria-label', t(alt, { n: n, name: w ? w.name : '' }));
    }
    function name(i) {
      var f = view.face_(); if (f !== 'list' && f !== 'draw' || root.classList.contains('is-own') && i >= lines().length) return; if (i < 0) { view.light(-1); return idle(); }
      if (root.classList.contains('is-own')) { view.light(i); set('readn', lines()[i]); set('read', ''); return; }
      if (!shown || !shown.rows[i]) return; var d = shown, r = d.rows[i], o = d.out.indexOf(i); view.light(i); set('readn', place(r.n) + ' ' + r.name); root.classList.add('is-named');
      set('read', !view.has(i) ? t('ring_out') : o === 0 ? t('ring_first') : o > 0 ? t('ring_reserve', { n: o }) : t('ring_not'));
    }
    bath.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; name(view.at(e.clientX, e.clientY)); });
    bath.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') name(root.classList.contains('is-own') ? -1 : list.on()); });
    bath.addEventListener('click', function (e) { var i = view.at(e.clientX, e.clientY); if (i < 0) return name(-1); name(i); if (!root.classList.contains('is-own')) list.show(i); });

    /* the list: only the rows on screen exist */
    var list = (function () {
      var box = $('[data-list]', root), body = $('[data-rows]', root), find = $('[data-find]', root), rows = [], hit = [], H = 40, on = -1, pool = [], count = $('[data-found]', root);
      function fill() {
        H = parseFloat(getComputedStyle(root).getPropertyValue('--row')) || 40; var top = Math.max(0, Math.floor(box.scrollTop / H) - 3), n = Math.ceil(box.clientHeight / H) + 7, q = find.value.trim(); body.style.height = hit.length * H + 'px';
        while (pool.length < n) { var e = make('div', 'row'); e.append(make('span', 'row__n'), make('span', 'row__t'), make('span', 'row__s')); e.setAttribute('role', 'option'); body.appendChild(e); pool.push(e); }
        pool.forEach(function (e, k) { var j = top + k, i = hit[j]; if (i == null || k >= n) { e.hidden = true; e.id = ''; return; } e.hidden = false; e.i = i; e.id = 'name-' + i; e.style.transform = 'translateY(' + j * H + 'px)'; e.children[0].textContent = place(rows[i].n); e.children[1].textContent = rows[i].name; var d = phase === 'drawn' && draw, o = d ? draw.out.indexOf(i) : -1; /* the answer to a search is written on the line itself */ e.children[2].textContent = o === 0 ? t('row_won') : o > 0 ? t('row_reserve', { n: o }) : d && (q || i === on) ? t('row_not') : ''; e.classList.toggle('is-won', o === 0); e.classList.toggle('is-on', i === on); e.setAttribute('aria-selected', i === on); e.setAttribute('aria-setsize', hit.length); e.setAttribute('aria-posinset', j + 1); });
      }
      function look() { var q = find.value.trim().toLowerCase(); hit = []; rows.forEach(function (r, i) { if (!q || r.line.toLowerCase().indexOf(q) >= 0) hit.push(i); }); /* whoever looks for a name that came out finds it first, then the reserves */ if (q && phase === 'drawn' && draw) hit = draw.out.filter(function (i) { return hit.indexOf(i) >= 0; }).concat(hit.filter(function (i) { return draw.out.indexOf(i) < 0; })); count.textContent = !q ? t('count', { n: num(rows.length) }) : !hit.length ? t('found_none') : hit.length > 1 ? t('found', { n: num(hit.length) }) : t('found_one'); box.scrollTop = 0; if (q && hit.length) pick(hit[0]); else if (q || on >= 0) pick(-1); fill(); }
      function pick(i) { on = i; box.setAttribute('aria-activedescendant', i < 0 ? '' : 'name-' + i); fill(); name(i); }
      function show(i) { on = i; var j = hit.indexOf(i); if (j < 0) { find.value = ''; look(); on = i; j = i; } var y = j * H; if (y < box.scrollTop || y > box.scrollTop + box.clientHeight - H) box.scrollTop = Math.max(0, y - box.clientHeight / 2 + H / 2); box.setAttribute('aria-activedescendant', 'name-' + i); fill(); }
      box.addEventListener('scroll', fill, { passive: true }); find.addEventListener('input', look);
      body.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; var r = e.target.closest('.row'); if (r && r.i !== view.lit()) name(r.i); });
      body.addEventListener('pointerleave', function () { name(on); });
      body.addEventListener('click', function (e) { var r = e.target.closest('.row'); if (r) pick(r.i === on ? -1 : r.i); });
      box.addEventListener('keydown', function (e) { var j = hit.indexOf(on), k = { ArrowDown: 1, ArrowUp: -1, PageDown: 8, PageUp: -8, Home: -1e6, End: 1e6 }[e.key]; if (!k || !hit.length) return; e.preventDefault(); j = clamp(j < 0 ? (k > 0 ? 0 : hit.length - 1) : j + k, 0, hit.length - 1); show(hit[j]); name(hit[j]); });
      find.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown') { e.preventDefault(); box.focus(); } if (e.key === 'Escape' && find.value) { find.value = ''; look(); } });
      new ResizeObserver(fill).observe(box);
      return { load: function (r) { rows = r; on = -1; find.value = ''; find.placeholder = t(now.own ? 'find_line' : 'find'); find.previousElementSibling.previousElementSibling.textContent = find.placeholder; look(); }, fill: fill, show: show, on: function () { return on; } };
    })();

    /* tabs */
    var tabs = $$('[data-tab]', root), ind = $('[data-ind]', root);
    function mark(quick) { var b = tabs.find(function (x) { return x.dataset.tab === tab; }); ind.style.transition = quick ? 'none' : ''; ind.style.setProperty('--x', b.offsetLeft + 'px'); ind.style.setProperty('--w', b.offsetWidth); }
    function open(k, focus) {
      /* whoever leaves their own list for another step finds the club's water there, not the rings they had begun */
      if (k !== 'list' && root.classList.contains('is-own')) { mine(false); rings(long(now.file), true); write(); }
      if (k !== tab) { tab = k; root.dataset.tab = k; if (list.on() >= 0) list.load(parse(now.file)); }
      tabs.forEach(function (b) { var o = b.dataset.tab === k; b.setAttribute('aria-selected', o); b.tabIndex = o ? 0 : -1; if (o && focus) b.focus({ preventScroll: true }); }); $$('[data-panel]', root).forEach(function (p) { var o = p.dataset.panel === k; p.classList.toggle('is-open', o); p.inert = !o; }); mark(); if (k === 'list') list.fill(); if (k !== 'file' && altered) alter(false); look(); if (k === 'file' && !seen && phase === 'drawn' && draw) check();
    }
    tabs.forEach(function (b, i) { b.addEventListener('click', function () { open(b.dataset.tab); }); b.addEventListener('keydown', function (e) { var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], j = i, n; if (e.key === 'Home') j = 0; else if (e.key === 'End') j = 3; else if (!d) return; e.preventDefault(); for (n = 0; n < 4; n++) { if (d) j = (j + d + 4) % 4; if (!tabs[j].disabled) break; if (!d) d = e.key === 'Home' ? 1 : -1; } open(tabs[j].dataset.tab, true); }); });
    $$('[data-num]', root).forEach(function (b) { var w = [b.textContent, b.dataset.hide]; b.addEventListener('click', function () { var on = root.classList.toggle('is-numbered'); b.setAttribute('aria-expanded', on); b.textContent = w[+on]; }); });
    $$('[data-goto]', root).forEach(function (b) { b.addEventListener('click', function () { open(b.dataset.goto, true); }); });
    new ResizeObserver(function () { mark(true); holds(); if (tab === 'file' && shown) finished(shown); }).observe(root); document.fonts.ready.then(holds); document.fonts.addEventListener('loadingdone', holds);
    /* the button that was pressed goes away with its panel: the reader is put on the panel that answers */
    function follow() { if (root.contains(document.activeElement)) panel.focus({ preventScroll: true }); }

    /* everything that is written about the draw on the desk */
    function write() {
      var live = now.mode === 'live', rows = parse(now.file), n = num(rows.length), out = phase === 'drawn' || phase === 'ink', r = now.round ? num(now.round) : '', no = t('unknown'), gap = Math.round((now.due - now.sealed) / 1000); $('.when--drawn', root).dataset.mode = phase === 'drawn' ? now.mode : $('.when--drawn', root).dataset.mode;
      function when(d) { return live ? t('today', { time: moment(d, true) }) : moment(d); }
      soft('title', now.title); root.classList.toggle('has-date', !!now.tk); set('count', n); set('counted', t('count', { n: n })); set('round', r); set('sealed', when(now.sealed)); set('dueword', t(out ? 'word_drawn' : 'word_due')); set('due', now.round ? when(now.due) : no); set('decided', r ? t('round', { n: r }) : t('round_next')); 
      set('gap', !now.round ? no : live ? t('gap_seconds', { n: gap }) : t('gap_days', { d: Math.floor(gap / 86400), h: Math.round(gap % 86400 / 3600) })); cells('print', now.print || ''); cells('number', out ? now.number : ''); list.fill();
      soft('status', now.replay ? t('replay', { date: dated(now.due) }) : phase === 'drawn' ? (!live ? t('drawn_on', { date: dated(now.due, { year: 'numeric' }) }) : now.tk ? t('due_real', { date: dated(now.tk.when, { year: 'numeric' }) }) : t('drawn_today', { time: moment(now.due, true) })) : phase === 'offline' ? t('not_drawn') : '');
      set('vlist', now.print ? short(now.print) : ''); set('inkcap', live ? t('ink_cap', { time: moment(now.due, true) }) : t('ink_cap_on', { date: when(now.due) }));
      if (phase === 'drawn' && draw) {
        var w = draw.out.map(function (i) { return draw.rows[i]; }); set('vnum', short(now.number)); set('vnames', w.map(function (x) { return x.name; }).join(', ')); set('winner', w[0].name); set('wincap', t(now.own ? 'winner_line' : live ? 'winner_try' : 'winner_cap', { n: place(w[0].n) })); [1, 2].forEach(function (i) { set('res' + i, w[i] ? w[i].name : t('none')); set('resn' + i, w[i] ? now.own ? t('line', { n: place(w[i].n) }) : w[i].n : ''); });
        var iso = function (d) { return new Date(d).toISOString().replace(/\.\d+Z/, 'Z'); };
        now.proof = [['draw', now.title], ['names', String(draw.rows.length)], ['list', draw.print], ['sealed', iso(now.sealed)], ['round', String(now.round)], ['due', iso(now.due)], ['signature', now.sig], ['number', now.number], ['drawn', w[0].line]].concat(/* a short list has fewer reserves: the script counts these lines */ w.slice(1, 3).filter(Boolean).map(function (r) { return ['reserve', r.line]; }), [['sheet', now.gest]]);
      }
      look();
    }
    function ready(d) { now.print = d.print; return C.digest(REC.text(d.R)).then(function (g) { now.gest = g; return d; }); }

    /* the rings of a list, before any number: they only depend on how many names there are */
    var ringed = -1, rt = 0;
    function rings(n, quick) { if (!able || ringed === n) return Promise.resolve(); ringed = n; var me = ++rt; if (!n) { view.list.empty(); return Promise.resolve(); } return REC.recipe(C, C.unhex(PRINT), n, [], Object.assign({}, cfg.rings, { cover: cfg.rings.cover * Math.min(1, .16 + n / 26) })).then(function (R) { if (me === rt) return view.list.lay(R, quick); }); }
    function long(file) { return parse(file).length; }

    /* the draw of 12 December, laid on the desk */
    function rest(quick) { var me = ++turn; held = false; return solve(CASE.file, CASE.number, cfg.recipe).then(function (d) { now = CASE; return ready(d); }).then(function (d) { if (me !== turn) return; draw = shown = d; go('drawn'); list.load(d.rows); tidy(); write(); return view.draw.lay(d.R, quick).then(function () { if (me === turn) return rings(1204, true); }).then(function () { if (me === turn && able) finished(d); }); }); }

    /* a draw that has not happened yet: sealed now, decided by a number that comes out in a few seconds */
    function left(n) { set('left', String(n)); $('.count__p', bath).textContent = W.seconds[+(n === 1)]; }
    function count(end, me) { return new Promise(function (res) { (function tick() { if (me !== turn) return res(false); var s = Math.ceil((end - Date.now()) / 1000); if (s > 0) left(s); if (s <= 0) return res(true); setTimeout(tick, Math.min(200, Math.max(16, end - Date.now()))); })(); }); }
    /* nought is said when the number is there and its water is ready, for a quarter of a second. A number that keeps the page waiting longer than that is said to be late */
    function nought(counted, me) { return counted.then(function (ok) { if (!ok || me !== turn || tardy) return; set('left', '0'); /* at nought the sentence has nothing left to say */ bath.classList.add('is-zero'); return wait(still.matches ? 0 : 240); }); }
    /* the number is here: the water is made ready under the paper, the paper is lifted, the water moves, the name comes last */
    function finish(me, go_) {
      return solve(now.file, now.number, cfg.recipe).then(ready).then(function (d) {
        if (me !== turn) return; draw = shown = d; /* the name is written at the instant its ring lights up */
        return new Promise(function (ok) { function begun() { if (me !== turn) return; held = false; go('ink'); write(); } var now_ = function () { return go_ ? go_() : Promise.resolve(); }; if (able) view.draw.move(d.R, begun, ok, now_); else now_().then(function () { begun(); ok(); }); }).then(function () { if (me !== turn) return; if (now.replay) { now = Object.assign({}, now, { replay: 0, title: CASE.title }); } go('drawn'); list.load(d.rows); tidy(); write(); say(t('say_drawn', { name: d.rows[d.out[0]].name })); wait(900).then(function () { if (me !== turn) return; rings(long(now.file), true); finished(d); }); });
      });
    }
    function say(x) { $('[data-say]:not(.desk__bath)', root).textContent = x; }
    /* whoever starts a draw sees all of it. With its title if both stand on the screen, else the desk alone, right under the header */
    function bring(go) { var r = bath.getBoundingClientRect(), d = root.getBoundingClientRect(), s = root.closest('section').getBoundingClientRect(), h = $('[data-head]').offsetHeight, all = d.bottom - s.top <= innerHeight + 2, w = root.closest('section').querySelector('h2').getBoundingClientRect(), /* the title is whole or away, never cut by the header */ cut = w.top < h && w.bottom > h; if (!go && !cut && r.top >= h && (all ? d.bottom : r.bottom) <= innerHeight) return; leap(scrollY + (all ? s.top : d.top - h - 8)); }
    function live(file, title, tk, own) {
      /* asked before the first sheet is printed, the draw starts right after it: the sheet of 12 December would have covered it */
      if (!up) { var a = early_ = [file, title, tk, own]; return ready_.then(function () { if (a === early_) return live.apply(null, a); }); }
      var me = ++turn, t0; held = tardy = false; bath.classList.remove('is-zero'); now = { mode: 'live', title: title || t('title_again'), file: file, sealed: Date.now(), due: 0, round: 0, tk: tk || null, own: !!own }; draw = shown = null; go('reach'); set('left', ''); write(); open('draw'); follow(); say(t('say_sealed')); rings(long(file), true);
      /* a network that goes away while the page waits is said at once, not after the countdown */
      var gone, lost = new Promise(function (ok, no) { gone = function () { no(new Error('offline')); }; addEventListener('offline', gone, { once: true }); });
      return Promise.race([lost, Promise.all([C.digest(file), get('latest').then(function (l) { t0 = Date.now(); return l; }), wait(still.matches ? 0 : 900)]).then(function (r) {
        if (me !== turn) return; now.print = r[0]; now.round = r[1].round + 3; now.due = timeOf(now.round);
        /* only the countdown knows the clock of this computer: when it is wrong, the seconds are counted from the answer */
        var late = t0 - timeOf(r[1].round), right = late > -500 && late < PERIOD * 1000 + 2500, /* drand publishes about two thirds of a second after the hour, and the sheet asks for a third of a second */ end = right ? now.due + 950 : t0 + 3 * PERIOD * 1000 - 400; if (!right) now.sealed += timeOf(r[1].round) + 1500 - t0; go('wait'); write(); say(t('say_due', { n: num(now.round), time: moment(now.due, true) }));
        var counted = count(end, me); counted.then(function (ok) { return ok && wait(400); }).then(function () { if (me === turn && phase === 'wait' && !now.number) { tardy = true; look(); } });
        /* the number is asked for at its hour, while the seconds are counted: the answer comes as soon as it is published */
        return wait(Math.max(0, end - Date.now() - (right ? 1050 : 2600))).then(function poll() { return me !== turn ? null : get(now.round, 4000).catch(function () { if (Date.now() > end + 9000) throw new Error('late'); return wait(250).then(poll); }); }).then(function (n) {
          if (!n || me !== turn) return; return C.sha256(C.unhex(n.signature)).then(C.hex).then(function (h) { if (h !== n.randomness) throw new Error('mismatch'); now.number = n.randomness; now.sig = n.signature; removeEventListener('offline', gone); return finish(me, function () { return nought(counted, me); }); });
        });
      })]).catch(function () { removeEventListener('offline', gone); if (me !== turn) return; me = ++turn; C.digest(file).then(function (p) { if (me !== turn) return; now.print = p; draw = shown = null; go('offline'); list.load(parse(file)); write(); say(t('say_off')); }); });
    }
    /* no network, or a page that may not ask: the draw of 12 December again, with the number that really came out. Nothing is counted down, it is already known */
    function replay() { var me = ++turn; now = Object.assign({}, CASE, { replay: 1, title: t('title_replay') }); draw = shown = null; held = true; $('.count__s', bath).innerHTML = t('cover_replay', { date: dated(now.due, { year: 'numeric' }), time: hours(now.due) }); rings(1204, true); return C.digest(now.file).then(function (p) { now.print = p; go('ink'); write(); open('draw'); follow(); return wait(still.matches ? 0 : 1700); }).then(function () { if (me === turn) return finish(me); }); }

    $$('[data-live]', root).forEach(function (b) { b.addEventListener('click', function () { bring(); live(now.mode === 'live' ? now.file : CASE.file, now.mode === 'live' ? now.title : '', now.tk, now.own); }); });
    $$('[data-replay]', root).forEach(function (b) { b.addEventListener('click', function () { bring(); replay(); }); });
    $$('[data-back]', root).forEach(function (b) { b.addEventListener('click', function () { follow(); rest(); }); });

    /* your own names: they stay in this page, and every one of them is a ring as soon as it is written */
    var ticket = null, area = $('[data-names]', root), note = $('[data-names-say]', root), picks = $('[data-pick]', root), sheet = null, cols = [], asked = false, keep = false, extra = '', first = '', later;
    function mine(on, back) { root.classList.toggle('is-own', on); $('[data-in-own]', root).inert = !on; $('[data-in-list]', root).inert = on; if (on) { root.classList.toggle('has-date', !!ticket); soft('title', ticket ? t('title_try', { name: ticket.name }) : t('title_own')); soft('status', ticket ? t('due_real', { date: dated(ticket.when, { year: 'numeric' }) }) : t('not_sealed')); tell(); area.focus({ preventScroll: true }); } else { clearTimeout(later); if (back) { rings(long(now.file)); write(); $('[data-in-list] [data-own]', root).focus({ preventScroll: true }); } idle(); } }
    $$('[data-own]', root).forEach(function (b) { b.addEventListener('click', function () { mine(!root.classList.contains('is-own'), true); }); });
    function lines() { return area.value.split(/\r?\n/).map(function (l) { return l.trim().replace(/\s+/g, ' '); }).filter(Boolean); }
    function numbered(l) { var w = Math.max(4, String(l.length).length); return l.map(function (n, i) { return String(i + 1).padStart(w, '0') + ' ' + n + '\n'; }).join(''); }
    /* lines that say the same thing: [[2, 7], ...] */
    function copies(l) { var m = new Map(); l.forEach(function (x, i) { var k = x.toLocaleLowerCase(); if (m.has(k)) m.get(k).push(i); else m.set(k, [i]); }); return Array.from(m.values()).filter(function (g) { return g.length > 1; }); }
    function option(x, on, fn) { var b = make('button', 'pick', x); b.type = 'button'; if (on != null) b.setAttribute('aria-pressed', on); b.addEventListener('click', fn); return b; }
    function tell(bad) {
      var l = lines(), twins = keep ? [] : copies(l), x = !l.length ? t('own_help') : keep && copies(l).length ? t('dup_kept', { n: num(l.length) }) : l.length > 1 ? t('own_count', { n: num(l.length) }) : t('own_count_one'), row = [], up = [], at = document.activeElement, held_ = picks.parentNode.parentNode.contains(at) && at.classList.contains('pick') ? at.textContent : '';
      var pick = sheet && !asked; if (extra && l.length && !pick) x += '. ' + extra; var over = ticket && l.length > ticket.max; if (over) { x = t('own_over', { n: num(l.length), max: num(ticket.max) }); var fit = ticket.fits(l.length); if (fit) row = [option(fit.say, null, function () { ticket.max = fit.take(); tell(); $('[data-sealown]', root).focus({ preventScroll: true }); })]; }
      /* which columns hold the names: asked only when the first line does not say it, and before anything else */
      if (pick) { x = t('own_column'); up = sheet.may.map(function (i) { return option(sheet.rows[0][i] || String(i + 1), cols.indexOf(i) >= 0, function () { var k = cols.indexOf(i); if (k < 0) cols.push(i); else if (cols.length > 1) cols.splice(k, 1); cols.sort(function (a, b) { return a - b; }); choose(); }); }); up.push(option(t('own_line'), !cols.length, function () { cols = []; choose(); }), option(t('done'), null, function () { asked = true; tell(); $('[data-sealown]', root).focus({ preventScroll: true }); })); up[up.length - 1].className = 'link pick pick--done'; row = up; }
      else if (twins.length) {
        var g = twins[0], more = twins.length > 1; x = more ? t('dup_many', { n: num(twins.reduce(function (s, g) { return s + g.length - 1; }, 0)) }) : g.length > 2 ? t('dup_more', { name: l[g[0]], k: g.length, a: g[0] + 1 }) : t('dup_one', { name: l[g[0]], a: g[0] + 1, b: g[1] + 1 }); more = more || g.length > 2;
        row = [option(more ? t('dup_drops') : t('dup_drop'), null, function () { var gone = new Set(); twins.forEach(function (g) { g.slice(1).forEach(function (i) { gone.add(i); }); }); area.value = l.filter(function (v, i) { return !gone.has(i); }).join('\n'); tell(); $('[data-sealown]', root).focus(); }), option(more ? t('dup_keeps') : t('dup_keep'), null, function () { keep = true; tell(); $('[data-sealown]', root).focus(); })];
      } else if (first && !sheet) row = [option(t('own_head_keep'), null, function () { area.value = first + '\n' + area.value; first = extra = ''; tell(); area.focus(); })];
      if (bad) { x = bad; row = []; } note.textContent = x; note.classList.toggle('is-bad', !!bad); note.classList.toggle('is-ask', !bad && !!(pick || twins.length || extra || over)); if (bad) area.setAttribute('aria-invalid', 'true'); else area.removeAttribute('aria-invalid');
      picks.replaceChildren(); if (row.length) { var d = make('div', 'own__row'); d.append.apply(d, row); picks.append(d); }
      if (held_) { var again = $$('.pick', root).find(function (b) { return b.textContent === held_; }); if (again) again.focus({ preventScroll: true }); }
      document.dispatchEvent(new CustomEvent('klerote:names', { detail: l.length })); clearTimeout(later); later = setTimeout(function () { if (!root.classList.contains('is-own')) return; if (l.length <= 5000) rings(l.length); idle(); }, 160); return twins.length;
    }
    function choose() { keep = false; var skip = sheet.head ? 1 : 0; area.value = (!cols.length ? sheet.raw.slice(skip) : sheet.rows.slice(skip).map(function (r) { return cols.map(function (i) { return r[i]; }).filter(Boolean).join(' '); }).filter(Boolean)).join('\n'); area.scrollTop = 0; tell(); }
    function take(text, old) {
      sheet = table(text); keep = false; first = ''; extra = old ? t('own_windows') : ''; if (sheet) { cols = sheet.pick.slice(); asked = sheet.sure; choose(); return; }
      var l = text.replace(/\r/g, '').trim().split('\n'); if (l.length > 1 && heading(l[0])) { first = l.shift().trim(); extra = t('own_head', { x: first }) + (extra ? ' ' + extra : ''); } area.value = l.join('\n').trim(); tell();
    }
    area.addEventListener('input', function () { keep = false; sheet = null; first = extra = ''; tell(); });
    area.addEventListener('paste', function (e) { var x = e.clipboardData && e.clipboardData.getData('text/plain'); if (x && /\n/.test(x.trim()) && !area.value.trim()) { e.preventDefault(); take(x); } });
    function refuse(x) { sheet = null; cols = []; first = extra = ''; keep = false; tell(x); }
    function read(f) {
      if (!f) return; if (f.size > 4e6) return refuse(t('own_unread'));
      f.arrayBuffer().then(function (b) {
        var u = new Uint8Array(b), x, old = false; if (u[0] === 0x50 && u[1] === 0x4b || u[0] === 0xd0 && u[1] === 0xcf) return refuse(t('own_excel'));
        if (u[0] === 0xff && u[1] === 0xfe) x = new TextDecoder('utf-16le').decode(u); else if (u[0] === 0xfe && u[1] === 0xff) x = new TextDecoder('utf-16be').decode(u); else try { x = new TextDecoder('utf-8', { fatal: true }).decode(u); } catch (e) { x = new TextDecoder('windows-1252').decode(u); old = true; }
        if (/\u0000/.test(x) || !x.trim()) return refuse(t('own_unread')); take(x.replace(/^\ufeff/, ''), old); area.focus({ preventScroll: true });
      });
    }
    $('[data-csv]', root).addEventListener('change', function (e) { read(e.target.files[0]); e.target.value = ''; }); $('[data-example]', root).addEventListener('click', function () { take(t('example')); });
    area.addEventListener('dragover', function (e) { e.preventDefault(); area.classList.add('is-over'); }); area.addEventListener('dragleave', function () { area.classList.remove('is-over'); }); area.addEventListener('drop', function (e) { area.classList.remove('is-over'); if (e.dataTransfer.files.length) { e.preventDefault(); read(e.dataTransfer.files[0]); } });
    $('[data-sealown]', root).addEventListener('click', function () {
      var l = lines(); if (l.length < 2 || l.length > 5000) { tell(l.length < 2 ? t('own_few') : t('own_many')); area.focus(); return; }
      if (!keep && copies(l).length) { tell(); note.classList.add('is-bad'); note.textContent = t('dup_first'); $('.own__row .pick', picks).focus(); return; }
      var file = numbered(l); follow(); mine(false); bring(); live(file, ticket ? t('title_try', { name: ticket.name }) : t('title_own'), ticket, true);
    });
    mine(false);

    /* the file: every line can be computed again, and the number is asked again at the source */
    var checks = {}, checking = 0, KEYS = ['print', 'number', 'names', 'sheet']; $$('[data-c]', root).forEach(function (e) { checks[e.dataset.c] = e; });
    function put(k, s, x) { var e = checks[k]; e.dataset.s = s; $('[data-res]', e).textContent = x; }
    function state(cap, x) { set('filecap', cap); set('filestate', x); }
    function tidy() { checking++; seen = false; altered = false; root.classList.remove('is-altered'); swap(false); KEYS.forEach(function (k) { put(k, '', t('check_idle')); }); state(t('file_cap'), t('file_idle')); $('[data-check]', root).disabled = false; }
    function swap(on) { var b = $('[data-alter]', root); b.textContent = t(on ? 'alter_back' : 'alter'); b.setAttribute('aria-pressed', on); }
    /* the line that is altered: one letter of one name that was not drawn */
    function forge(file) { var r = parse(file), i = r.length === 1204 && now.file === CASE.file ? 1045 : draw.out[0] ? 0 : 1, nm = r[i].name, k = Math.max(1, nm.length - 1), ch = nm[k], alt = ch === 'm' ? 'rm' : ch === 'n' ? 'm' : 'n', to = i === 1045 ? 'Pavel Tarm' : nm.slice(0, k) + alt; return { file: file.replace(r[i].line + '\n', r[i].n + ' ' + to + '\n'), n: r[i].n, from: nm, to: to }; }
    function flat(d) { return d.flat || (d.flat = (function () { var B = P.bath(d.R, P.view(d.R)); return { ops: B.ops, edges: B.edges, n: B.n, lay: [0, 0], aspect: 1 }; })()); }
    function check() {
      if (phase !== 'drawn' || !draw) return; seen = true; var me = ++checking, btn = $('[data-check]', root), f = altered ? forge(now.file) : null, base = draw, d, ok = {}; if (document.activeElement === btn) $('#tab-file', root).focus({ preventScroll: true }); btn.disabled = true; KEYS.forEach(function (k) { put(k, 'run', t('check_run')); }); if (f) state(t(now.own ? 'file_cap_line' : 'file_cap_alter', { n: place(f.n), name: f.from }), f.to); else state(t('file_cap'), t('file_run'));
      function step(p) { return Promise.all([p, wait(still.matches ? 0 : 300)]).then(function (r) { if (me !== checking) throw 0; return r[0]; }); }
      return step(solve(f ? f.file : now.file, now.number, cfg.recipe)).then(function (x) { d = x; ok.print = d.print === base.print; put('print', ok.print ? 'ok' : 'no', ok.print ? t('print_ok') : t('print_no', { a: d.print.slice(0, 4) + ' ' + d.print.slice(4, 8), b: base.print.slice(0, 4) + ' ' + base.print.slice(4, 8) })); return step(get(now.round).then(function (n) { return n.randomness === now.number; }, function () { return null; })); })
        .then(function (same) { ok.number = same; put('number', same ? 'ok' : same === null ? '' : 'no', t(same ? 'number_ok' : same === null ? 'number_off' : 'number_no')); return step(null); })
        .then(function () { var a = d.rows[d.out[0]]; ok.names = d.out.join() === base.out.join(); put('names', ok.names ? 'ok' : 'no', ok.names ? t('names_ok') : t('names_no', { name: a.name })); if (f) { d.odd = true; shown = d; look(); } var w = 480, j = function (d) { return { R: flat(d), view: [0, 0, 1], w: w, h: 679, ss: 4, px: 1, look: cfg.look, grain: 0 }; }; if (!able) return step(null); return step(S.differ(j(base), j(d)).then(function (n) { return n / (w * 679); })); })
        .then(function (q) { btn.disabled = false; if (q === null) put('sheet', '', t('no_gl')); else put('sheet', q === 0 ? 'ok' : 'no', q === 0 ? t('sheet_ok') : t('sheet_no', { n: Math.round(q * 100) })); if (f) return say(t('say_no')); var bad = !ok.print || !ok.names || ok.number === false || q > 0; state(t('file_cap'), t(bad ? 'file_no' : ok.number === null ? 'file_part' : 'file_ok')); say(t(bad ? 'say_no' : ok.number === null ? 'say_part' : 'say_ok')); }).catch(function (e) { if (e) { console.error(e); btn.disabled = false; } });
    }
    function alter(on) { altered = on; root.classList.toggle('is-altered', on); swap(on); if (on) check(); else { tidy(); if (draw) { shown = draw; look(); } if (tab === 'file') check(); } }
    $('[data-check]', root).addEventListener('click', check); $('[data-alter]', root).addEventListener('click', function () { alter(!altered); });

    /* the poster of this draw: the drawing of js/poster.js, the one that hangs on the wall and that is saved in A3 */
    function paint(d, w, k, least) {
      var n = d.out.slice(1).map(function (i) { return d.rows[i].name; });
      return Promise.resolve(able ? flat(d) : new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = W.root + 'img/poster-raffle.webp'; })).then(function (water) {
        return P.print({ water: water || new Image(), w: w, k: k, least: least, words: { big: d.rows[d.out[0]].name, small: W.case.raffle.small.replace('{names}', n.length > 1 ? W.poster.and.replace('{a}', n[0]).replace('{b}', n[1]) : n.join('')), title: now.title.split(/(?<=,) /), date: moment(now.due), round: t('round', { n: num(now.round) }), print: d.print } });
      });
    }
    /* the poster laid on the paper, in the size of the screen */
    var fin = $('[data-fin]', root), done = '', fr = 0;
    function finished(d) { var s = view.size(), h = s.h - (s.h > 400 ? 44 : 28), w = Math.round(h * 1754 / 2480), id = d.print + now.number + w + now.title; if (!d || w < 40 || id === done) return; done = id; var me = ++fr; paint(d, Math.round(w * s.k), s.k).then(function (c) { if (me !== fr) return; var old = $$('canvas', fin); fin.append(c); c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: old.length && !still.matches ? 420 : 1 }).finished.then(function () { old.forEach(function (o) { o.remove(); }); }); }).catch(console.error); }
    /* in a small window the poster of the desk is a thumbnail: it opens at the width of the hand, with everything that is written on it */
    var big = make('dialog', 'big'), shut = make('button', 'btn btn--s', t('close')); shut.type = 'button'; shut.addEventListener('click', function () { big.close(); }); big.addEventListener('click', function (e) { if (e.target === big) big.close(); }); root.closest('section').append(big);
    function enlarge() { if (phase !== 'drawn' || big.open) return; /* whole on the screen where it can be read so, else as wide as a hand */ var w = Math.round(Math.min(innerWidth - 40, Math.max(460, (innerHeight - 120) * 1754 / 2480))), k = Math.min(3, devicePixelRatio || 1); paint(draw, Math.round(w * k), k, 15 * k).then(function (c) { c.setAttribute('role', 'img'); c.setAttribute('aria-label', t('alt_file', { name: draw.rows[draw.out[0]].name })); c.style.width = w + 'px'; big.replaceChildren(c, shut); big.setAttribute('aria-label', t('read_file')); big.showModal(); shut.focus({ preventScroll: true }); big.scrollTop = 0; }).catch(console.error); }
    $('[data-open]', root).addEventListener('click', enlarge); fin.addEventListener('click', function () { if (getComputedStyle($('[data-open]', root)).display !== 'none') enlarge(); });
    $$('[data-save]', root).forEach(function (b) { b.addEventListener('click', function () {
      if (phase !== 'drawn') return; var k = b.dataset.save;
      if (k === 'list') return save('klerote-list.txt', new Blob([now.file], { type: 'text/plain' })); if (k === 'file') return save('klerote-draw.txt', new Blob([now.proof.map(function (l) { return l[0] + ': ' + l[1]; }).join('\n') + '\n'], { type: 'text/plain' }));
      b.setAttribute('aria-busy', 'true'); paint(draw, 1754, 1754 / 528).then(function (c) { return new Promise(function (ok) { c.toBlob(ok, 'image/png'); }); }).then(function (x) { save('klerote-poster.png', x); }).catch(console.error).then(function () { b.removeAttribute('aria-busy'); });
    }); });

    var up = false, early_ = null, begin, ready_ = new Promise(function (ok) { begin = function () { up = true; ok(); }; });
    go('drawn'); tidy(); now.print = PRINT; open('draw'); write(); list.load(parse(CASE.file));
    set('wincap', t('winner_cap', { n: '1047' }));
    /* the presses are prepared while the first screen is being read */
    if (document.readyState === 'complete') setTimeout(S.ready, 900); else addEventListener('load', function () { setTimeout(S.ready, 900); });
    /* and its first sheet is printed then too: printed later, it stopped the scroll for 200 ms */
    near(root, function () { S.ready().then(function (ok) { able = !!ok; root.classList.toggle('no-gl', !ok); rest(true).then(view.paper.open).catch(console.error).then(function () { begin(); early(); }); }); }, '300% 0px');
    /* the names that were typed go with the ticket, and the ticket leads back to them */
    function own(tk) { ticket = tk && tk.name ? tk : null; open('list'); mine(true); bring(true); setTimeout(function () { area.focus({ preventScroll: true }); }, 60); }
    return { live: function () { return live(CASE.file, ''); }, bring: bring, open: open, own: own, view: view };
  }


  /* ---- the ticket: a real future round, a sheet that stays blank ----------------------------------------------------- */
  function Ticket(f) {
    var el = f.elements, side = f.parentNode, end = $('[data-done]', side), SIGN = { prev: 'M10.5 3.5L6 8l4.5 4.5', next: 'M5.5 3.5L10 8l-4.5 4.5', less: 'M3 8h10', more: 'M3 8h10M8 3v10', turn: 'M3.5 6L8 10.5 12.5 6' };
    function sign(k) { return '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="' + SIGN[k] + '" fill="none" stroke="currentColor"/></svg>'; }
    function local(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
    function set(k, v) { $$('[data-t="' + k + '"]').forEach(function (e) { e.textContent = v; }); }
    function hm(d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
    function long(d, week) { return cap(said(d, { weekday: week ? 'long' : undefined, day: 'numeric', month: 'long', year: 'numeric' })).replace(/(\d\S*) (\S+) (\d)/, '$1\u00a0$2\u00a0$3') + ', ' + hm(d) + '\u00a0' + zone(d); }
    var date = el.date, next = new Date(); next.setDate(next.getDate() + ((6 - next.getDay() + 7) % 7 || 7)); next.setHours(18, 0, 0, 0); date.value = local(next);
    var cal = calendar(date);
    function calendar(native) {
      var box = $('[data-cal]', f), b = $('button', box), pop = $('[data-pop]', box), v = $('[data-v]', box), open = false, month, day, days = [], grid = make('table', 'cal__grid'), title = make('p', 'cal__m'), time = make('input');
      b.insertAdjacentHTML('beforeend', sign('turn')); grid.setAttribute('role', 'grid'); title.setAttribute('aria-live', 'polite');
      function sq(label, k, fn) { var e = make('button', 'sq'); e.type = 'button'; e.setAttribute('aria-label', label); e.innerHTML = sign(k); e.addEventListener('click', fn); return e; }
      var top = make('div', 'cal__top'), prev = sq(t('month_prev'), 'prev', function () { go(-1); }), nxt = sq(t('month_next'), 'next', function () { go(1); }), foot = make('div', 'cal__time'), lab = make('label'), wrong = make('p', 'cal__e'), done = make('button', 'btn', t('done')); time.type = 'text'; time.maxLength = 8; time.id = 'cal-time'; time.autocomplete = 'off'; lab.htmlFor = time.id; wrong.id = 'cal-wrong'; wrong.setAttribute('role', 'alert'); time.setAttribute('aria-describedby', 'cal-wrong'); done.type = 'button';
      top.append(title, prev, nxt); foot.append(lab, sq(t('earlier'), 'less', function () { shift(-30); }), time, sq(t('later'), 'more', function () { shift(30); }), wrong, done); pop.append(top, grid, foot); pop.inert = true;
      function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; } function chosen() { var d = new Date(native.value); return isNaN(d) ? null : d; }
      function put(x) { native.value = x; native.dispatchEvent(new Event('input', { bubbles: true })); show(); }
      function draw() { title.textContent = cap(month.toLocaleDateString(W.dates, { month: 'long', year: 'numeric' })); prev.disabled = month <= today(); var c = chosen(), a = new Date(month), hd = make('thead'), tr = make('tr'), bd = make('tbody'); a.setDate(1 - (a.getDay() + 6) % 7); days = []; J.days.forEach(function (x) { var h = make('th', '', x); h.scope = 'col'; tr.appendChild(h); }); hd.appendChild(tr);
        for (var r = 0; r < 6; r++) { var row = make('tr'); for (var k = 0; k < 7; k++) { var d = new Date(a), td = make('td'); d.setDate(a.getDate() + r * 7 + k); if (d.getMonth() === month.getMonth()) td.appendChild(cell(d, c)); row.appendChild(td); } bd.appendChild(row); } grid.replaceChildren(hd, bd); }
      function cell(d, c) { var e = make('button', 'cal__d', String(d.getDate())), off = d < today(); e.type = 'button'; e.tabIndex = d.getDate() === day ? 0 : -1; e.setAttribute('aria-label', said(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })); if (c && d.toDateString() === c.toDateString()) e.setAttribute('aria-pressed', 'true'); if (off) e.setAttribute('aria-disabled', 'true'); e.addEventListener('click', function () { if (off) { tell(t('err_day')); return; } wrong.textContent = ''; day = d.getDate(); at(d); draw(); days[day].focus(); }); days[d.getDate()] = e; return e; }
      /* 18:00, 18h, 1800, 6pm, 6.30 pm: a time that is not understood is said, never replaced */
      function clockOf(x) { var m = /^(\d{1,2})(?:\s?[:h.]?\s?(\d{2})?)\s?(?:([ap])\.?\s?m\.?)?$/i.exec(x.trim()); if (!m) return null; var h = +m[1], n = +(m[2] || 0); if (m[3]) { if (h < 1 || h > 12) return null; h = h % 12 + (/p/i.test(m[3]) ? 12 : 0); } return h < 24 && n < 60 ? [h, n] : null; }
      function at(d) { var k = clockOf(time.value), n = new Date(d), c = chosen(); time.setAttribute('aria-invalid', !k); wrong.textContent = k ? '' : t('err_time'); if (!k) k = [c ? c.getHours() : 18, c ? c.getMinutes() : 0]; n.setHours(k[0], k[1], 0, 0); var said = time.value; put(local(n)); /* a moment that is over is said where it was written, not only beside the field */ if (!wrong.textContent && n <= new Date()) wrong.textContent = t('err_past'); if (wrong.textContent) time.value = said; place(); return !wrong.textContent; }
      function shift(m) { var c = chosen(); if (!c) return; wrong.textContent = ''; time.setAttribute('aria-invalid', false); var h = clamp(Math.round((c.getHours() * 60 + c.getMinutes() + m) / 30) * 30, 0, 1410); c.setHours(0, h, 0, 0); put(local(c)); tell(c <= new Date() ? t('err_past') : ''); }
      function tell(x) { wrong.textContent = x; place(); }
      /* beside the field, whole between the header and the lower edge */
      function place() { if (!open || !getComputedStyle(pop).getPropertyValue('--beside').trim()) return false; var r = b.getBoundingClientRect(), ph = pop.offsetHeight; pop.style.setProperty('--y', Math.round(Math.max($('[data-head]').offsetHeight + 8, Math.min(innerHeight - ph - 8, r.top + r.height / 2 - ph / 2)) - r.top) + 'px'); return true; }
      function go(n) { month.setMonth(month.getMonth() + n); day = 1; draw(); }
      function show() { var c = chosen(); v.textContent = c ? long(c) : t('pick_day'); lab.textContent = t('time_in', { zone: zone(c || new Date()) }); if (c) time.value = hm(c); }
      function toggle(o, back) { if (o === open) return; open = o; box.classList.toggle('is-open', o); b.setAttribute('aria-expanded', o); pop.inert = !o; if (o) { var c = chosen() || new Date(), r = b.getBoundingClientRect(); month = new Date(c.getFullYear(), c.getMonth(), 1); day = c.getDate(); draw(); if (place()) { box.classList.remove('is-up'); days[day].focus({ preventScroll: true }); return; } box.classList.toggle('is-up', innerHeight - r.bottom < pop.offsetHeight + 16 && r.top > pop.offsetHeight + 80); days[day].focus({ preventScroll: true }); var low = r.bottom + pop.offsetHeight + 24 - innerHeight; if (low > 0 && !box.classList.contains('is-up')) scrollBy({ top: low, behavior: still.matches ? 'auto' : 'smooth' }); } else if (back) b.focus({ preventScroll: true }); }
      b.addEventListener('click', function () { toggle(!open); }); done.addEventListener('click', function () { var c = chosen(); if (c && !at(c)) return time.focus(); toggle(false, true); }); time.addEventListener('change', function () { var c = chosen(); if (c) at(c); });
      document.addEventListener('pointerdown', function (e) { if (open && !box.contains(e.target)) { wrong.textContent = ''; time.setAttribute('aria-invalid', false); show(); toggle(false); } }); box.addEventListener('focusout', function (e) { if (open && e.relatedTarget && !box.contains(e.relatedTarget)) toggle(false); });
      pop.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { e.preventDefault(); return toggle(false, true); } if (e.target === time) { if (e.key === 'Enter') { e.preventDefault(); done.click(); } return; } if (!e.target.classList.contains('cal__d')) return;
        var s = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], d = new Date(month.getFullYear(), month.getMonth(), day); if (s) d.setDate(day + s); else if (e.key === 'PageUp' || e.key === 'PageDown') d.setMonth(d.getMonth() + (e.key === 'PageDown' ? 1 : -1)); else return; e.preventDefault(); if (d < today()) d = today(); month = new Date(d.getFullYear(), d.getMonth(), 1); day = d.getDate(); draw(); days[day].focus();
      });
      show(); return { button: b, show: show };
    }
    var say = $('[data-t-say]', f), NOTE = say.textContent, send = $('[type=submit]', f);
    var head = $('[data-start-title]'), paper = $('[data-ticket]'), pool = Pool($('[data-pool]'), paper), stamp = hexBox($('[data-t-print]')), carried = 0, MAX = [100, 5000, 100000], sent = false, own = null, pressed = false;
    $$('.hex__c', paper).forEach(function (e, i) { e.style.setProperty('--i', i); });
    function write() {
      var d = new Date(date.value), ok = d > new Date(), n = num(carried), when = long(d, true), x = el.title.value.trim(); set('name', x || t('your_draw')); $('[data-t="name"]').dataset.long = x.length > 32 ? 2 : x.length > 13 ? 1 : 0; set('when', isNaN(d) ? t('pick_day') : when); set('tier', J.tiers[+el.tier.value]); set('round', ok ? t('decides', { n: num(roundAt(d.getTime())) }) : t('no_round'));
      var over = carried > MAX[+el.tier.value], fits = J.tiers[MAX.findIndex(function (m) { return carried <= m; })];
      set('next', over ? t('next_over', { n: n, tier: fits }) : carried > 1 ? t('next_see', { n: n }) : t('next_add')); $('[data-add]', side).textContent = carried > 1 ? W.start.see : W.start.add; if (!say.classList.contains('is-bad')) say.textContent = over ? t('next_over', { n: n, tier: fits }) : carried > 1 ? t('carried', { n: n }) + ' ' + NOTE : NOTE;
    }
    /* the names written at the desk come with the ticket, and choose its length unless a length was pressed */
    document.addEventListener('klerote:names', function (e) { carried = e.detail; /* a ticket that was handed out keeps its length: it says that the list is too long for it */ if (!pressed && !sent && carried > 1) el.tier.value = carried <= 100 ? '0' : carried <= 5000 ? '1' : '2'; write(); });
    f.addEventListener('change', function (e) { if (e.target.name === 'tier') pressed = true; });
    $$('[data-tier]').forEach(function (a) { a.addEventListener('click', function () { pressed = true; el.tier.value = a.dataset.tier; if (sent) finish(false); write(); }); });
    function problem(i) { var v = i.value.trim(); if (i === el.title) return !v ? t('err_name') : v.length > 60 ? t('err_long') : ''; if (i === date) return new Date(v) > new Date() ? '' : t(v ? 'err_past' : 'err_when'); return !v ? t('err_mail') : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : t('err_mail_bad'); }
    function mark(i) { var p = problem(i), box = i.closest('.field'), to = i === date ? cal.button : i, e = $('[data-err]', box); box.classList.toggle('is-bad', !!p); e.textContent = p; to.setAttribute('aria-invalid', !!p); return !p; }
    function press() { return C.digest([el.title.value.trim(), new Date(date.value).toISOString(), roundAt(+new Date(date.value)), J.tiers[+el.tier.value]].join('\n')).then(stamp); }
    function finish(on) { var was = sent; sent = on; side.classList.toggle('is-done', on); if (was !== on) { if (on) press().then(function () { paper.classList.add('is-sent'); }); else paper.classList.remove('is-sent'); pool.settle(on); } f.inert = on; end.inert = !on; if (was === on) return; var x = W.start[on ? 'done' : 'title'], q = still.matches ? 1 : 200; head.animate([{ opacity: 1 }, { opacity: 0 }], { duration: q, fill: 'forwards' }).finished.then(function (a) { head.innerHTML = x; a.cancel(); head.animate([{ opacity: 0 }, { opacity: 1 }], { duration: q * 1.6 }); }); }
    f.addEventListener('input', function (e) { say.classList.remove('is-bad'); write(); if (e.target === date) mark(date); var b = e.target.closest('.field'); if (b && e.target.name && (b.classList.contains('is-bad') || e.target === el.title && e.target.value.trim().length > 60)) mark(e.target); });
    f.addEventListener('submit', function (e) { e.preventDefault(); if (f.classList.contains('is-busy')) return; var bad = [el.title, el.email, date].filter(function (i) { return !mark(i); }); say.classList.toggle('is-bad', !!bad.length); if (bad.length) { var empty = bad.every(function (i) { return !i.value.trim(); }); say.textContent = empty ? t(['', 'err_one', 'err_two', 'err_three'][bad.length]) : t(bad.length > 1 ? 'err_fixes' : 'err_fix', { n: bad.length > 2 ? J.three : J.two }); (bad[0] === date ? cal.button : bad[0]).focus(); return; } write(); f.classList.add('is-busy'); send.setAttribute('aria-busy', 'true'); setTimeout(function () { f.classList.remove('is-busy'); send.removeAttribute('aria-busy'); finish(true); end.focus({ preventScroll: true }); /* the page comes back to the words that say it is done, under the header, with the sheet beside or below them */ var s = f.closest('section').getBoundingClientRect(), r = head.getBoundingClientRect(), z = end.getBoundingClientRect(), q = paper.getBoundingClientRect(), h = $('[data-head]').offsetHeight; if (r.top < h || q.top < h || Math.max(z.bottom, q.bottom) > innerHeight) scrollBy({ top: Math.max(z.bottom, q.bottom) - s.top <= innerHeight + 2 ? s.top : r.top - h - 16, behavior: still.matches ? 'auto' : 'smooth' }); }, still.matches ? 0 : 600); });
    $('[data-change]', side).addEventListener('click', function () { finish(false); el.title.focus(); }); $('[data-add]', side).addEventListener('click', function () { if (own) own({ name: el.title.value.trim(), when: new Date(date.value), max: MAX[+el.tier.value], /* a list that is too long takes the next length in one press, and the ticket that was handed out follows */ fits: function (n) { var k = MAX.findIndex(function (m) { return n <= m; }); return k < 0 ? null : { say: J.tiers[k], take: function () { el.tier.value = k; pressed = true; write(); if (sent) press(); return MAX[k]; } }; } }); });
    $('[data-ics]', side).addEventListener('click', function () { var d = new Date(date.value), z = function (x) { return new Date(x).toISOString().replace(/[-:]|\.\d+/g, ''); }, n = el.title.value.trim() || t('your_draw'), plain = function (x) { return x.replace(/([,;\\])/g, '\\$1'); }; save('klerote-ticket.ics', new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Klerote//Ticket//' + W.lang.toUpperCase(), 'BEGIN:VEVENT', 'UID:' + z(d) + '@klerote.example', 'DTSTAMP:' + z(Date.now()), 'DTSTART:' + z(d), 'DTEND:' + z(+d + 9e5), 'SUMMARY:' + plain(t('ics', { name: n })), 'DESCRIPTION:' + plain(t('round', { n: num(roundAt(d.getTime())) })), 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n')], { type: 'text/calendar' })); });
    side.classList.remove('is-done'); end.inert = true; write();
    return { own: function (fn) { own = fn; }, pool: pool };
  }

  /* the water under the sheet. The rings of the evening go around it; when the ticket is sent, the sheet lies down and the water moves aside */
  function Pool(box, paper) {
    var a = make('canvas'), x = a.getContext('2d'), R = null, run = 0, on = false, TURN = -1.7, now = { push: .03, turn: TURN }, to = now; box.append(a);
    function size() { var h = box.clientHeight, w = box.clientWidth, k = Math.min(2, window.devicePixelRatio || 1), c = .95, one = +box.dataset.unit || h, wide = w / one; if (wide > 1.9) { one = w / 1.9; wide = 1.9; } return { w: w, h: h, k: k, view: [c - wide / 2, 1, wide, h / one], u: 1 / one }; }
    function job(s, k, ss, seed) { /* the plate starts at the top of the part, wherever the scene of the end holds it on the screen */ var b = paper.closest('.start').getBoundingClientRect(), p = paper.parentNode.getBoundingClientRect(), pw = paper.offsetWidth, ph = paper.offsetHeight, cx = p.left - b.left + paper.offsetLeft + pw / 2, cy = p.top - b.top + paper.offsetTop + ph / 2; return { R: R, view: s.view, w: Math.round(s.w * k), h: Math.round(s.h * k), ss: ss, seed: seed, px: k, night: { rect: [s.view[0] + cx * s.u, 1 + cy * s.u, pw / 2 * s.u, ph / 2 * s.u], push: now.push, turn: now.turn * Math.PI / 180 } }; }
    function rest() { var me = ++run, s = size(); if (!R || !s.w) return Promise.resolve(); return S.fine(job(s, s.k, s.k > 1 ? 20 : 36)).then(function (m) { if (me !== run || !m) return; if (a.width !== m.width || a.height !== m.height) { a.width = m.width; a.height = m.height; } x.globalAlpha = 1; x.drawImage(m, 0, 0); if (m.close) m.close(); a.classList.add('is-on'); }); }
    function turn(v) { paper.style.setProperty('--turn', v.toFixed(3) + 'deg'); }
    function settle(down) {
      var from = now, t0 = performance.now(), me = ++run, n = 0, s = size(), T = down ? 1100 : 700, W = Math.round(s.w * s.k), H = Math.round(s.h * s.k); to = { push: down ? .062 : .03, turn: down ? 0 : TURN };
      function at(e) { /* it goes a little too far, and comes back */ var u = clamp(e / T), v = 1 - Math.pow(1 - u, 3), w = Math.sin(u * Math.PI) * (1 - u) * (down ? .034 : 0); now = { push: from.push + (to.push - from.push) * v + w, turn: from.turn + (to.turn - from.turn) * v }; turn(now.turn); }
      if (still.matches || !R || !on) { now = to; turn(to.turn); return rest(); }
      (function step() { var e = performance.now() - t0; at(e); if (e >= T) { now = to; turn(to.turn); return rest(); } S.image(job(s, s.k > 1 ? 1 : .8, 5, n)).then(function (m) { if (me !== run || !m) return; requestAnimationFrame(function () { if (me !== run) return; if (a.width !== W || a.height !== H) { a.width = W; a.height = H; } x.globalAlpha = n ? .5 : 1; x.drawImage(m, 0, 0, W, H); x.globalAlpha = 1; if (m.close) m.close(); n++; step(); }); }); })();
    }
    ahead(box, function () { return S.ready().then(function (ok) { if (!ok) return; return window.KleroteNight(C, REC).then(function (r) { R = r; on = true; return rest(); }); }); }, '120% 0px');
    var w0 = 0, h0 = 0, rt; new ResizeObserver(function () { var w = box.clientWidth, h = box.clientHeight; if (Math.abs(w - w0) < 1 && Math.abs(h - h0) < 90) return; w0 = w; h0 = h; clearTimeout(rt); rt = setTimeout(rest, 200); }).observe(box);
    /* a larger piece of the same water, for the eye that looks far: rect is in heights of the screen, from the corner of what the form shows */
    function field(rect, w, ss, meet, lit) { return S.ready().then(function (ok) { if (!ok) return null; return window.KleroteNight(C, REC); }).then(function (r) { if (!r) return null; var s = size(), j = job(s, 1, ss, 0), h = Math.round(w * rect[3] / rect[2]); j.R = r; j.view = [s.view[0] + rect[0], 1 + rect[1], rect[2], rect[3]]; j.w = w; j.h = h; j.px = 1; j.night = { fall: -1, meet: meet, lit: meet && [r.lay_[0] + lit[0], r.lay_[1] + lit[1]] }; /* as numbers: a picture that lives on the card would come back from it to be sent again */ j.raw = 1; return S.fine(j); }); }
    return { settle: settle, field: field, push: function () { return now.push; } };
  }

  /* the next public number: its round and its second are known, its value is not */
  function next(el) { var s = $('[data-nt]', el), last = 0; function tick() { var n = roundAt(Date.now()) + 1; if (n !== last && !document.hidden) { last = n; s.textContent = moment(timeOf(n), true); el.classList.add('is-on'); } } tick(); setInterval(tick, 250); }

  /* the wall: one poster, five draws */
  function Wall(root) {
    var CS = window.KleroteCases, box = $('[data-pour]', root), img = $('img', box), ind = $('[data-case-ind]', root), inputs = $$('[name=case]', root), cur = CS[0].id, card = $('[data-poster]', root), hexes = new Map();
    function of(id) { return CS.find(function (c) { return c.id === id; }); }
    function names(c) { return c.drawn.map(function (l) { return l.replace(/^\S+ /, ''); }); } /* a, b and c */ function all(L) { return L.length < 2 ? L.join('') : W.poster.and.replace('{a}', L.slice(0, -1).join(', ')).replace('{b}', L[L.length - 1]); }
    function whole(n) { return n.replace(/ /g, '\u00a0'); } /* a name is never cut in two */
    function words(id, to) { to = to || card; var root = to, hex = hexes.get(to), c = of(id), T = W.case[id]; if (!hex) { hex = $('[data-p=print]', to); hex.replaceChildren(); hexes.set(to, hex = hexBox(hex)); } $('[data-p=big]', root).textContent = T.big || names(c)[0]; $('[data-p=small]', root).textContent = T.small.replace('{names}', id === 'jury' ? names(c).slice(0, 4).map(whole).join(', ') : all((T.big ? names(c) : names(c).slice(1)).map(whole))).replace('{n}', (c.drawn[0].match(/\d+/) || [''])[0].replace(/^0+/, '')); /* a title breaks after its comma, or not at all */ $('[data-p=title]', root).replaceChildren.apply($('[data-p=title]', root), T.title.split(/(?<=,) /).reduce(function (a, x, i) { if (i) a.push(' '); a.push(make('span', 'nb', x)); return a; }, [])); $('[data-p=date]', root).textContent = moment(c.due); $('[data-p=round]', root).textContent = W.poster.round.replace('{n}', num(c.round)); hex(c.print); }
    function mark(quick) { var l = inputs.find(function (i) { return i.checked; }).parentNode; ind.style.transition = quick ? 'none' : ''; /* in the hand the five names stand in one line */ var row = getComputedStyle(l.parentNode).display === 'flex'; var w = $('.case__k', l); ind.style.transform = row ? 'translateX(' + (l.offsetLeft + w.offsetLeft) + 'px) scaleX(' + w.offsetWidth + ')' : 'translateY(' + (l.offsetTop + l.offsetHeight - 1) + 'px)'; if (row && !quick) l.parentNode.scrollTo({ left: l.offsetLeft - (l.parentNode.clientWidth - l.offsetWidth) / 2, behavior: still.matches ? 'auto' : 'smooth' }); }
    function picture(id) { var n = new Image(); n.src = W.root + 'img/poster-' + id + '.webp'; return (n.decode ? n.decode() : Promise.resolve()).catch(function () {}).then(function () { return n.src; }); }
    /* the poster on its own follows what the row shows, for a tablet that is turned round */
    function still_(id) { words(id); picture(id).then(function (s) { if (cur !== id) return; there = id; img.src = s; }); }
    /* an upright tablet has room for one large poster and a part of its neighbours: a hand, a name or a press on a neighbour brings the next one to the middle */
    var row = (function () {
      var el = $('[data-row]', root), F = [], p = 0, v = 0, to = 0, raf = 0, prev = 0, hold = null, n = CS.length;
      function on() { return el.offsetWidth > 0; }
      function wrap(d) { return d - n * Math.round(d / n); }
      function put() { var w = el.offsetWidth + 24; F.forEach(function (f, i) { var d = wrap(i - p); /* at rest the one in the middle stands on the page itself: no transform on words that are read */ f.style.transform = d ? 'translate3d(' + (d * w).toFixed(2) + 'px,0,0)' : 'none'; f.style.visibility = Math.abs(d) > 1.9 ? 'hidden' : ''; }); }
      function rest() { var c = CS.findIndex(function (x) { return x.id === cur; }); p = to = c; v = 0; el.classList.remove('is-turning'); F.forEach(function (f, i) { f.toggleAttribute('aria-hidden', i !== c); if (i !== c) f.setAttribute('aria-hidden', 'true'); }); put(); }
      /* it comes to rest without going past */
      function step(now) { raf = 0; var t = prev ? Math.min(.034, (now - prev) / 1000) : .008; prev = now; if (hold && hold.on) return; for (var k = 0; k < 4; k++) { v += (-150 * (p - to) - 24.5 * v) * t / 4; p += v * t / 4; } if (Math.abs(p - to) < .0006 && Math.abs(v) < .01) return rest(); put(); raf = requestAnimationFrame(step); }
      function run() { el.classList.add('is-turning'); if (!raf) { prev = 0; raf = requestAnimationFrame(step); } }
      function go(id) { var i = CS.findIndex(function (x) { return x.id === id; }); to = p + wrap(i - p); if (still.matches) return rest(); run(); }
      function build() { if (F.length) return; CS.forEach(function (c, i) { var f = make('figure', 'poster'); f.innerHTML = '<div class="poster__water"><img alt="" width="1240" height="1754"></div><figcaption class="poster__b"></figcaption>'; $('img', f).src = W.root + 'img/poster-' + c.id + '.webp'; $('img', f).alt = img.alt; $('.poster__b', f).innerHTML = $('.poster__b', card).innerHTML; el.append(f); words(c.id, f); F.push(f);
        f.addEventListener('click', function () { if (hold && hold.far) return; if (c.id !== cur) inputs.find(function (x) { return x.value === c.id; }).click(); }); }); rest(); }
      el.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button) return; hold = { x: e.clientX, y: e.clientY, p: p, on: false, far: false, last: [e.clientX, e.timeStamp], v: 0 }; });
      el.addEventListener('pointermove', function (e) { if (!hold || !e.buttons) return; var dx = e.clientX - hold.x; if (!hold.on) { if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - hold.y)) return; hold.on = hold.far = true; hold.x = e.clientX; hold.p = p; dx = 0; el.setPointerCapture(e.pointerId); el.classList.add('is-turning'); } var dt = e.timeStamp - hold.last[1]; if (dt > 0) { hold.v = .6 * hold.v + .4 * (hold.last[0] - e.clientX) / dt; hold.last = [e.clientX, e.timeStamp]; } p = hold.p - dx / (el.offsetWidth + 24); put(); });
      function let_(e) { if (!hold) return; var h = hold; if (h.on) { var w = el.offsetWidth + 24, i = Math.round(Math.max(h.p - 1, Math.min(h.p + 1, p + h.v * 180 / w))); v = h.v * 1000 / w; h.on = false; to = i; var id = CS[((i % n) + n) % n].id; if (id !== cur) inputs.find(function (x) { return x.value === id; }).click(); else run(); setTimeout(function () { if (hold === h) hold = null; }, 0); } else setTimeout(function () { if (hold === h) hold = null; }, 0); }
      el.addEventListener('pointerup', let_); el.addEventListener('pointercancel', let_);
      new ResizeObserver(function () { if (!on()) return; build(); if (!raf) rest(); }).observe(el);
      return { on: on, go: go };
    })();
    /* one poster melts into the other: the new one is under, whole, and the one that was there goes. Its words go first, so that two names are never read one through the other.
       A choice made while one melts waits for its end, and only the last one counts: cut short, the poster jumped */
    var melt = null, there = cur;
    function pick(id) {
      if (id === cur) return; cur = id; mark(); if (row.on()) { still_(id); return row.go(id); }
      picture(id).then(function show(s) {
        if (cur !== id || there === id) return; if (melt) return melt.then(function () { show(s); }); there = id; var body = $('.poster__b', card), old = img.cloneNode(), said = body.cloneNode(true); $$('.poster__gone', card).forEach(function (e) { e.remove(); }); said.className += ' poster__gone'; old.className = 'poster__gone'; old.alt = ''; said.setAttribute('aria-hidden', 'true'); words(id); img.src = s; if (still.matches) return;
        img.after(old); body.after(said); body.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: 160, fill: 'backwards' }); said.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).finished.then(function () { said.remove(); }); melt = old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: 'cubic-bezier(.45, 0, .55, 1)', fill: 'forwards' }).finished.then(function () { old.remove(); melt = null; });
      });
    }
    inputs.forEach(function (i) { i.addEventListener('change', function () { if (i.checked) pick(i.value); }); }); var on = inputs.find(function (i) { return i.checked; }); words(cur); if (on.value !== cur) inputs[0].checked = true;
    /* a stroke on the poster turns to the next one */
    var from = null; card.addEventListener('pointerdown', function (e) { from = e.pointerType === 'mouse' ? null : [e.clientX, e.clientY]; }); card.addEventListener('pointercancel', function () { from = null; });
    card.addEventListener('pointerup', function (e) { if (!from) return; var x = e.clientX - from[0], y = e.clientY - from[1], i = inputs.findIndex(function (n) { return n.checked; }) + (x < 0 ? 1 : -1); from = null; if (Math.abs(x) > 36 && Math.abs(x) > 1.4 * Math.abs(y) && inputs[i]) inputs[i].click(); });
    mark(true); new ResizeObserver(function () { mark(true); }).observe(root);
    /* the four others are fetched one by one while the page is idle */
    ahead(root, function () { return CS.slice(1).reduce(function (p, c) { return p.then(function () { return new Promise(function (r) { (window.requestIdleCallback || setTimeout)(r, { timeout: 1500 }); }); }).then(function () { return picture(c.id); }); }, wait(300)); }, '80% 0px');
    return { pick: function (id) { inputs.find(function (i) { return i.value === id; }).click(); } };
  }

  return { $: $, $$: $$, make: make, clamp: clamp, near: near, ahead: ahead, leap: leap, still: still, hexBox: hexBox, Desk: Desk, Ticket: Ticket, Wall: Wall, next: next, CASE: CASE, root: W.root };
})();
