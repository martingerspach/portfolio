/* Glossa: the live halftone screen behind every engraving of the page.
   A tone map (share of light ink per pixel, 8-bit grey) is screened on the GPU with a Euclidean dot at 45 degrees, at the
   device pixel density. The lattice repeats every 6 CSS px (4 on phones), so each dot falls on whole pixels and all of
   them have the same drawing. The lattice and the picture are locked together: dots grow or shrink where they are and
   nothing ever slides under the screen, so no shimmer while the page scrolls.
   Arrival: the plate develops like a print, from one point of the picture towards its edges; inside the front, the lights
   come first. The hero's point is the tower, already drawn by the page before the first paint (see glossaSeed).
   - mount(el, opts): the hero, on its own WebGL canvas;
   - press.add(el, opts): the other plates. They share one WebGL context, and each finished print stays in a 2D canvas, so
     a plate at rest costs nothing.
   Memory: a tone goes back as soon as its plate is printed, and a plate two screens away is put away whole; it is printed
   again, as it was, when the reader comes back. A lost context shows the still pictures until the browser gives it back.
   Nothing heavy happens on the way: shaders are compiled apart, tones are decoded off the main thread and handed over to
   the GPU one at a time. */
(function () {
  'use strict';

  var VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FRAG = [
    'precision highp float;',
    'uniform sampler2D uTone;uniform sampler2D uLut;',
    'uniform vec2 uRes;uniform float uPitch;uniform vec4 uMap;uniform vec2 uTap;uniform vec3 uBg;uniform vec3 uInk;uniform vec3 uPaper;',
    'uniform float uDev;uniform float uReach;uniform vec4 uFade;uniform vec2 uSeam;uniform vec4 uLift;uniform vec4 uFrom;uniform vec4 uTop;',
    'float hash(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5453);}',
    /* outside the picture: nothing */
    'float tone(vec2 t){float o=step(0.,t.y)*step(t.y,1.)*step(t.x,1.)*step(0.,t.x);return texture2D(uTone,t).r*o;}',
    'void main(){',
    '  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);',
    '  vec2 uv=uMap.xy+px/uRes*uMap.zw;',
    /* wide screens: the plain on the left is drawn out to the edge (uReach: how far the plate goes beyond the picture) */
    '  if(uReach>0.&&uv.x<.55){float L=(.55+uReach)/.55,u=(uv.x+uReach)/(.55+uReach);uv.x=.55*u*(2.-L+(L-1.)*u);}',
    '  float c=(tone(uv+uTap)+tone(uv-uTap)+tone(uv+vec2(uTap.x,-uTap.y))+tone(uv+vec2(-uTap.x,uTap.y)))*.25;',
    /* light travelling along the picture: x, softness, level before, level after */
    '  c*=mix(uLift.w,uLift.z,smoothstep(uLift.x-uLift.y,uLift.x+uLift.y,uv.x));',
    /* nothing is printed under the text: the tone goes to zero from fade.x to fade.y, left of fade.z..fade.w */
    '  c*=1.-smoothstep(uFade.x,uFade.y,px.y)*(1.-smoothstep(uFade.z,uFade.w,px.x));',
    '  vec2 r=mat2(.70710678,-.70710678,.70710678,.70710678)*(px-.5)/uPitch+.5;',
    /* development: a front leaves uFrom.xy and reaches the furthest corner (uFrom.z: 1 / that distance, in picture heights;
       uTop.x: picture width / height, less when the front is wider than high). Each cell starts when the front passes, lights first, with a little grain, and its
       dot opens in a seventh of the time. uFrom.w: radius already printed when it starts, in picture heights;
       its edge drops dots one by one, and it stops soon under the horizon */
    '  float far=length((uv-uFrom.xy)*vec2(uTop.x,1.)),grain=hash(floor(r));',
    '  float delay=.6*min(far*uFrom.z,1.)+.18*(1.-c)+.08*grain;',
    '  float k=clamp((uDev-delay)/.14,0.,1.);k=k*k*(3.-2.*k);',
    '  vec2 q=(uv-uFrom.xy)*vec2(uTop.x,1.);q.y*=q.y>0.?2.2:1.;',
    '  k=max(k,clamp(((1.-length(q)/(uFrom.w+1e-5))*2.2-fract(52.9829189*fract(dot(floor(r),vec2(.06711056,.00583715)))))*4.,0.,1.));',
    '  c=min(c,.965)*k;',
    /* the seam: towards the bottom edge the light ink closes until only paper is left */
    /* (and, for a plate that comes out of the paper, away from its top edge: uTop.yz) */
    '  float e=max(smoothstep(uSeam.x,uSeam.y,px.y),1.-smoothstep(uTop.y,uTop.z,px.y));',
    '  c=mix(c,1.,e);',
    '  vec2 f=fract(r)-.5;',
    '  float s=(cos(6.2831853*f.x)+cos(6.2831853*f.y))*.5;',
    '  float t=texture2D(uLut,vec2(c*.99609+.00195,.5)).r*2.-1.;',
    '  vec2 g=sin(6.2831853*f);',
    '  float w=3.14159265/uPitch*max(length(g),.35);',
    '  float a=clamp((s-t)/w+.5,0.,1.);',
    /* the smallest dots fade in from nothing instead of switching on a whole pixel */
    '  a*=smoothstep(0.,.03,c);',
    '  a=mix(a,1.,smoothstep(.97,1.,c));',
    '  gl_FragColor=vec4(mix(uBg,mix(uInk,uPaper,e),a),1.);',
    '}'
  ].join('\n');
  var NAMES = ['uTone', 'uLut', 'uRes', 'uPitch', 'uMap', 'uTap', 'uBg', 'uInk', 'uPaper', 'uDev', 'uFade', 'uSeam', 'uLift', 'uReach', 'uFrom', 'uTop'];
  var FAR = 1e6;

  /* threshold for a target area of light ink: the table made by the page for the hero's seed */
  function lut() {
    var v = window.glossaLut(), out = new Uint8Array(256 * 4), i;
    for (i = 0; i < 256; i++) { out[i * 4] = out[i * 4 + 1] = out[i * 4 + 2] = v[i]; out[i * 4 + 3] = 255; }
    return out;
  }

  function hex(h) {
    return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  }

  /* one WebGL program on a canvas: null without WebGL, else a promise. The compiler works on its own thread and is asked
     for its result only when it has one, so the page never waits for it */
  function engine(canvas) {
    var gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'low-power' });
    if (!gl) return null;
    var apart = gl.getExtension('KHR_parallel_shader_compile');
    var prog = gl.createProgram();
    [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(function (v) {
      var s = gl.createShader(v[0]);
      gl.shaderSource(s, v[1]); gl.compileShader(s); gl.attachShader(prog, s);
    });
    gl.linkProgram(prog);
    return new Promise(function (ok, no) {
      var looks = 0;
      (function look() {
        /* after five seconds, the answer is waited for */
        if (apart && ++looks < 600 && !gl.isContextLost() && !gl.getProgramParameter(prog, apart.COMPLETION_STATUS_KHR)) return setTimeout(look, 8);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return no(new Error('halftone program'));
        ok(setup(gl, prog));
      })();
    });
  }
  function setup(gl, prog) {
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {};
    NAMES.forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
    function params() {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, lut());
    params();
    gl.uniform1i(U.uLut, 1);
    gl.uniform1i(U.uTone, 0);
    gl.activeTexture(gl.TEXTURE0);
    return {
      gl: gl,
      texture: function (img) {
        var t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
        /* RGBA: the browser copies the picture on the GPU; a single channel would send it back through the processor */
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        if (img.close) img.close();
        params();
        return t;
      },
      /* p: a plate; prints it in the canvas' lower left corner, W x H device pixels */
      print: function (p) {
        gl.viewport(0, 0, p.W, p.H);
        gl.bindTexture(gl.TEXTURE_2D, p.tex);
        gl.uniform2f(U.uRes, p.W, p.H);
        gl.uniform1f(U.uPitch, p.pitch() * p.dpr);
        gl.uniform4fv(U.uMap, p.map);
        gl.uniform2f(U.uTap, p.map[2] / p.W * .25, p.map[3] / p.H * .25);
        gl.uniform3fv(U.uBg, p.bg);
        gl.uniform3fv(U.uInk, p.ink);
        gl.uniform3f(U.uPaper, 1, 1, 1);
        gl.uniform1f(U.uDev, p.dev);
        gl.uniform1f(U.uReach, p.reach ? Math.max(0, -p.map[0]) : 0);
        var f = p.fade || [FAR, FAR + 1, FAR, FAR + 1], d = p.dpr;
        gl.uniform4f(U.uFade, f[0] * d, f[1] * d, (f[2] || FAR) * d, (f[3] || FAR + 1) * d);
        gl.uniform2f(U.uSeam, p.seam ? p.H - p.seam * d : FAR, p.seam ? p.H - d : FAR + 1);
        gl.uniform4fv(U.uLift, p.light || [2, .1, 1, 1]);
        var ar = p.iw / p.ih * p.wide, m = p.map, far = 0;
        [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (k) {
          far = Math.max(far, Math.hypot((Math.min(1, Math.max(0, m[0] + k[0] * m[2])) - p.from[0]) * ar, Math.min(1, Math.max(0, m[1] + k[1] * m[3])) - p.from[1]));
        });
        gl.uniform4f(U.uFrom, p.from[0], p.from[1], 1 / far, p.seed || 0);
        gl.uniform4f(U.uTop, ar, p.top ? d : -2, p.top ? p.top * d : -1, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  }

  /* the page leaves: its graphics memory goes at once. Kept aside by the browser for the Back button, it only puts its
     plates away, and prints them again on return */
  var rooms = [];
  window.addEventListener('pagehide', function (e) {
    rooms.forEach(function (m) {
      if (e.persisted) return m.sleep();
      var gl = m.gl(), x = gl && gl.getExtension('WEBGL_lose_context');
      if (x) x.loseContext();
    });
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) rooms.forEach(function (m) { m.wake(); }); });

  /* lattice of 6 CSS px (4 on phones): pitch = period / sqrt(2) */
  function pitchOf(w) { return (w < 600 ? 4 : 6) / Math.SQRT2; }

  function plateOf(el, opts) {
    var p = {
      el: el, W: 0, H: 0, dpr: 1, tex: null, iw: 1, ih: 1, map: [0, 0, 1, 1], bg: hex(opts.bg), ink: hex(opts.ink),
      dev: opts.reduced || opts.developed ? 1 : 0, light: opts.light || null, seam: opts.seam || 0, reach: opts.reach, fade: null,
      from: opts.from || [.5, .4], seed: opts.seed || 0, wide: opts.wide || 1, top: opts.top || 0,
      pitch: function () { return pitchOf(window.innerWidth || 1440); }
    };
    /* measures the plate; true when its size or its layout changed */
    p.measure = function () {
      var r = el.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
      /* the box as the browser paints it, edges snapped to device pixels: up to a density of 2 the canvas is never resampled;
         above, twice is enough for the eye, and every dot is enlarged the same way */
      var x = r.left + window.scrollX, y = r.top + window.scrollY;
      var w = Math.max(1, Math.round((x + r.width) * d) - Math.round(x * d)), h = Math.max(1, Math.round((y + r.height) * d) - Math.round(y * d));
      var cw = w / d, ch = h / d, place = opts.place(cw, ch, p.iw, p.ih);
      var map = [-place.x / (p.iw * place.s), -place.y / (p.ih * place.s), cw / (p.iw * place.s), ch / (p.ih * place.s)];
      var fade = place.fade || null;
      var same = w === p.W && h === p.H && d === p.dpr && String(map) === String(p.map) && String(fade) === String(p.fade);
      p.W = w; p.H = h; p.dpr = d; p.map = map; p.fade = fade; p.top = place.top != null ? place.top : p.top;
      return !same;
    };
    return p;
  }

  /* the tone map, decoded away from the main thread when the browser can */
  function load(src) {
    if (!window.createImageBitmap || !window.fetch || location.protocol === 'file:') return viaImage(src);
    /* the hero's map is asked for in the head of the page (Safari would load a preloaded one twice) */
    var early = window.glossaEarly && window.glossaEarly[src];
    if (early) delete window.glossaEarly[src];
    return (early || fetch(src)).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then(function (b) { return createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); })
      .catch(function () { return viaImage(src); });
  }
  function viaImage(src) {
    return new Promise(function (ok, no) {
      var img = new Image();
      img.decoding = 'async';
      img.onload = function () { (img.decode ? img.decode() : Promise.resolve()).then(function () { ok(img); }, function () { ok(img); }); };
      img.onerror = no;
      img.src = src;
    });
  }

  /* one plate handed to the GPU at a time, between two frames */
  var line = Promise.resolve();
  function inTurn(fn) {
    var mine = line.then(function () {
      return new Promise(function (go) { if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 250 }); else setTimeout(go, 16); });
    }).then(fn);
    line = mine.catch(function () {});
    return mine;
  }

  /* after the next frame */
  function painted() {
    return new Promise(function (go) {
      if (document.hidden) return go();
      requestAnimationFrame(function () { setTimeout(go, 0); });
    });
  }

  /* the front leaves at once and slows down before the edges */
  function out(x) { return 1 - Math.pow(1 - x, 1.35); }

  /* near: within two screens. A plate that stays further than that for over a second is put away */
  function watch(el, near, far) {
    var timer = 0;
    new IntersectionObserver(function (es) {
      clearTimeout(timer);
      if (es[es.length - 1].isIntersecting) near(); else timer = setTimeout(far, 1200);
    }, { rootMargin: '1800px 0px' }).observe(el);
  }
  function sizeTo(canvas, w, h) { if (canvas.width !== w) canvas.width = w; if (canvas.height !== h) canvas.height = h; }

  /* the hero ----------------------------------------------------------------------------------------------------- */
  function mount(el, opts) {
    var canvas = el.querySelector('canvas:not(.plate__seed)'), E = null, made = null, coming = null;
    var p = plateOf(el, opts), raf = 0, t0 = 0, visible = false, started = false, DUR = opts.dur || 1900;
    function draw() { if (E && p.tex && p.W) E.print(p); }
    function resize(force) {
      if (!p.tex || (!p.measure() && force !== true)) return;
      sizeTo(canvas, p.W, p.H);
      draw();
    }
    function tick(now) {
      raf = 0;
      if (!t0) t0 = now;
      var x = Math.min(1, (now - t0) / DUR);
      p.dev = out(x);
      draw();
      if (x < 1 && !opts.reduced) raf = requestAnimationFrame(tick);
    }
    function start() { if (started || !visible || !p.tex) return; started = true; if (p.dev < 1) { t0 = 0; raf = requestAnimationFrame(tick); } }
    function open() {
      var e = engine(canvas);
      return e ? e.then(function (x) { E = x; }) : Promise.reject(new Error('no WebGL'));
    }
    /* the tone is fetched, handed over and printed as far as it was developed */
    function wake() {
      if (p.tex) return Promise.resolve();
      if (coming) return coming;
      coming = Promise.all([load(opts.tone), made]).then(function (got) {
        var img = got[0];
        if (!E) throw new Error('context lost');
        p.iw = img.naturalWidth || img.width; p.ih = img.naturalHeight || img.height;
        p.tex = E.texture(img);
        resize(true);
        /* Safari loses what is printed before the canvas has had a frame of its own: printed again, then shown */
        return painted();
      }).then(function () {
        if (!p.tex) return;
        draw();
        el.classList.add('is-live');
        opts.mend(el);
      });
      coming.then(function () { coming = null; }, function () { coming = null; });
      return coming;
    }
    function sleep() {
      if (!p.tex || !E || raf) return;
      E.gl.deleteTexture(p.tex); p.tex = null;
      el.classList.remove('is-live');
      sizeTo(canvas, 1, 1);
    }
    /* the context is asked for after the first frame: the words are on screen before the graphics process is kept busy */
    made = painted().then(open);
    wake().then(function () {
      rooms.push({ gl: function () { return E && E.gl; }, sleep: function () { cancelAnimationFrame(raf); raf = 0; if (started) p.dev = 1; sleep(); }, wake: function () { if (E) wake().then(start, function () {}); } });
      new ResizeObserver(resize).observe(el);
      new IntersectionObserver(function (es) {
        visible = es[es.length - 1].isIntersecting;
        if (visible) (opts.gate || Promise.resolve()).then(start);
      }, { threshold: [0, 0.01] }).observe(el);
      watch(el, function () { if (E) wake().then(start, function () {}); }, sleep);
    }).catch(function () { opts.fail(el); });
    canvas.addEventListener('webglcontextlost', function (e) {
      e.preventDefault(); E = null; p.tex = null;
      cancelAnimationFrame(raf); raf = 0; p.dev = 1;
      el.classList.remove('is-live'); opts.fail(el);
    });
    canvas.addEventListener('webglcontextrestored', function () { made = open(); made.then(wake).catch(function () {}); });
    return { set reduced(v) { opts.reduced = v; if (v) { p.dev = 1; draw(); } } };
  }

  /* the other plates, one press for all -------------------------------------------------------------------------- */
  var press = (function () {
    var gc = null, E = null, made = null, plates = [], raf = 0, tidy = 0;
    function open() {
      var e = engine(gc);
      if (!e) throw new Error('no WebGL');
      return e.then(function (x) { E = x; });
    }
    function boot() {
      if (made) return made;
      made = painted().then(function () { return inTurn(function () {
        gc = document.createElement('canvas');
        gc.width = gc.height = 16;
        gc.addEventListener('webglcontextlost', function (ev) {
          ev.preventDefault(); E = null;
          /* the finished prints stay as they are; one that was being developed gives way to its still picture */
          plates.forEach(function (p) { p.tex = null; if (p.dev > 0 && p.dev < 1) { p.anims.forEach(function (a) { a.done(); }); p.anims = []; giveUp(p); } });
        });
        gc.addEventListener('webglcontextrestored', function () {
          gc.width = gc.height = 16;
          made = open();
          made.then(function () { plates.forEach(function (p) { if (p.near && (p.lost || !p.el.classList.contains('is-live'))) wake(p).catch(function () {}); }); }).catch(function () {});
        });
        return open().then(function () {
          rooms.push({ gl: function () { return E && E.gl; }, sleep: function () { plates.forEach(function (p) { var n = p.near; sleep(p); p.near = n; }); },
            wake: function () { plates.forEach(function (p) { if (p.near) wake(p).then(function () { rest(p); }, function () {}); }); } });
        });
      }); });
      made.catch(function () {});
      return made;
    }
    function giveUp(p) { p.lost = true; p.dev = 1; p.el.classList.remove('is-live'); p.fail(p.el); }
    /* the sheet takes the size of the largest plate around at once, not plate after plate */
    function sheetFor(p) {
      if (gc.width >= p.W && gc.height >= p.H) return;
      var w = p.W, h = p.H;
      plates.forEach(function (q) { if (q.near) { w = Math.max(w, Math.ceil(q.el.offsetWidth * p.dpr) + 1); h = Math.max(h, Math.ceil(q.el.offsetHeight * p.dpr) + 1); } });
      sizeTo(gc, Math.max(gc.width, w), Math.max(gc.height, h));
    }
    function draw(p) {
      if (!E || !p.tex || !p.W) return;
      sheetFor(p);
      E.print(p);
      p.ctx.drawImage(gc, 0, gc.height - p.H, p.W, p.H, 0, 0, p.W, p.H);
    }
    /* a printed plate gives its tone back, unless its light still travels; with no tone left, the sheet goes too */
    function giveBack(p) {
      if (p.tex && E) E.gl.deleteTexture(p.tex);
      p.tex = null;
      clearTimeout(tidy);
      tidy = setTimeout(function () { if (gc && E && !plates.some(function (q) { return q.tex || q.coming; })) sizeTo(gc, 16, 16); }, 5000);
    }
    function rest(p) { if (p.dev >= 1 && !p.light && !p.anims.length) giveBack(p); }
    function resize(p) {
      if (!p.near || !p.canvas.width || !p.measure()) return;
      if (!E) { if (p.dev > 0) giveUp(p); return; }
      if (p.tex) { sizeTo(p.canvas, p.W, p.H); draw(p); return; }
      /* the size settles before the tone is asked for again; until then the browser stretches the last print */
      clearTimeout(p.settle);
      p.settle = setTimeout(function () { wake(p).then(function () { rest(p); }, function () {}); }, 120);
    }
    /* the tone in the GPU, and the plate printed as far as it was developed */
    function wake(p) {
      if (p.tex) return Promise.resolve();
      if (p.coming) return p.coming;
      p.coming = Promise.all([load(p.src), made]).then(function (got) { return inTurn(function () {
        var img = got[0];
        p.iw = img.naturalWidth || img.width; p.ih = img.naturalHeight || img.height;
        if (!E) throw new Error('context lost');
        p.tex = E.texture(img);
        p.measure();
        /* the sheet, then the print: each has its own idle moment, or together they would hold a frame */
        sheetFor(p);
      }); }).then(function () { return inTurn(function () {
        if (!E || !p.tex) throw new Error('context lost');
        p.measure();
        sizeTo(p.canvas, p.W, p.H);
        draw(p);
        p.lost = false;
        p.el.classList.add('is-live');
        p.mend(p.el);
      }); });
      p.coming.then(function () { p.coming = null; if (!p.near) sleep(p); }, function () { p.coming = null; });
      return p.coming;
    }
    function sleep(p) {
      p.near = false;
      if (p.anims.length || p.coming || p.lost || !E) return;
      giveBack(p);
      p.el.classList.remove('is-live');
      sizeTo(p.canvas, 1, 1);
    }
    function tick(now) {
      raf = 0;
      var again = false;
      plates.forEach(function (p) {
        if (!p.anims.length) return;
        var ends = [];
        p.anims = p.anims.filter(function (a) {
          if (!a.t0) a.t0 = now;
          var x = Math.min(1, (now - a.t0) / a.ms);
          a.step(x);
          if (x >= 1) ends.push(a);
          return x < 1;
        });
        draw(p);
        ends.forEach(function (a) { a.done(); });
        if (p.anims.length) again = true; else rest(p);
      });
      if (again && !raf) raf = requestAnimationFrame(tick);
    }
    function animate(p, ms, step) {
      return new Promise(function (done) {
        p.anims.push({ t0: 0, ms: ms, step: step, done: done });
        if (!raf) raf = requestAnimationFrame(tick);
      });
    }
    function add(el, opts) {
      boot();
      var p = plateOf(el, opts), first = true;
      p.src = opts.tone;
      p.canvas = el.querySelector('canvas');
      p.ctx = p.canvas.getContext('2d', { alpha: false });
      p.anims = [];
      p.fail = opts.fail; p.mend = opts.mend;
      p.near = false; p.lost = false;
      plates.push(p);
      var api = {
        /* resolves once the plate is printed; the tone is fetched when the plate comes within two screens */
        develop: function (ms) {
          if (api.printed) return api.printed;
          api.printed = wake(p).then(function () {
            if (p.dev >= 1 || opts.reduced) { p.dev = 1; draw(p); rest(p); return; }
            return animate(p, ms || 1200, function (x) { p.dev = out(x); });
          }, function () { if (!p.lost) giveUp(p); });
          return api.printed;
        },
        /* moves the light along the picture: from its current place to `x`, in `ms` */
        light: function (to, ms) {
          if (!p.light) return Promise.resolve();
          var from = p.light.slice();
          p.anims = p.anims.filter(function (a) { return !a.light; });
          var done = animate(p, opts.reduced || !ms ? 1 : ms, function (x) {
            var e = 1 - Math.pow(1 - x, 3);
            p.light = from.map(function (v, i) { return v + (to[i] - v) * e; });
          });
          p.anims[p.anims.length - 1].light = true;
          return done;
        },
        set reduced(v) { opts.reduced = v; if (v) { p.dev = 1; if (p.near) wake(p).then(function () { draw(p); rest(p); }, function () {}); } }
      };
      watch(el, function () {
        p.near = true;
        /* already here and printed: nothing to do */
        if (!first && el.classList.contains('is-live')) return;
        wake(p).then(function () {
          if (first) { first = false; new ResizeObserver(function () { resize(p); }).observe(el); }
          rest(p);
        }, function () { if (!p.lost) giveUp(p); });
      }, function () { sleep(p); });
      return api;
    }
    return { add: add };
  })();

  window.GlossaScreen = { mount: mount, press: press };
})();
