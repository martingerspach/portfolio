/* The reel: every project printed on one strip of film, wound into a helix and drawn in WebGL2.
   The geometry follows the reference portfolio (a strip on a cylinder, six frames per turn, a slight
   look down), but the strip is a real textured mesh: perspective-correct mapping, mipmaps, MSAA and
   a depth buffer, so turns cross cleanly and the far side never bands or shimmers.

     u   position along the strip, in frames (0 = the gate, the frame facing us)
     v   across the strip, from -1 (bottom edge) to 1 (top edge)
     R   coil radius, K its drop per radian, W strip width, LEN = hypot(R, K)

   Motion: the strip slides along itself, so motion blur is a blur along the strip, in texture space,
   sampled across frame borders (blur, in frames). The side and vertical fades are computed per pixel
   from the screen position, on smootherstep curves, and dithered so they never band.            */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const TURN = 6;           // frames per revolution
  const SEG = 30;           // mesh segments per frame along the strip
  const SLOTS = 11;         // frames drawn on each side of the gate
  const FOV = 1500;         // camera distance, in CSS px
  const LOOK = -0.07;       // radians: a slight look down on the coil

  const VS = `#version 300 es
  precision highp float;
  in vec3 aPos;                     // x: slot (integer), y: s along the frame 0..1, z: v across -1..1
  uniform float uFrac, uBase;
  uniform float uR, uK, uLen, uW;
  uniform vec2 uView;               // viewport, CSS px
  uniform vec2 uCenter;             // coil centre on screen, CSS px
  uniform float uDepth, uZoom;
  uniform float uMorphFrame, uMorphK;
  uniform vec4 uMorphRect;          // x, y, w, h (CSS px)
  uniform float uRibbon;            // how far the strip on both sides follows the flat frame, in frames (0: it does not)
  uniform vec2 uSpan;               // the piece of strip there is, in absolute frames (the opening unwinds it)
  out vec2 vUV;
  out float vV, vFacing;
  flat out float vFrame;
  flat out float vMorph;
  out float vLift;
  uniform float uLight;             // the print catches the light as it bends (the opening's throw; 0 on the page)
  uniform vec2 uShift;              // CSS px: the shadow is the strip drawn again, beside itself
  out vec3 vN;
  // a point of the strip near this one, on the screen and in depth, wherever it is between flat and wound
  vec3 near_(float u, float v, float along) {
    float th = u * ${(TAU / TURN).toFixed(8)}, sn = sin(th), cs = cos(th), h = 0.5 * uW * v;
    float x = uR * sn + h * uK * cs / uLen, y = uK * th - h * uR / uLen, z = uR * cs - h * uK * sn / uLen;
    float cl = cos(${LOOK.toFixed(4)}), sl = sin(${LOOK.toFixed(4)}), yt = y * cl - z * sl, zt = y * sl + z * cl, k = ${FOV.toFixed(1)} / (${FOV.toFixed(1)} - zt);
    float e = uMorphK * (1.0 - smoothstep(0.0, max(uRibbon, 1e-3), max(-along, along - 1.0)));
    return mix(vec3(uCenter + vec2(x, yt) * k * uZoom, zt * k), vec3(uMorphRect.xy + vec2(along, (1.0 - v) * 0.5) * uMorphRect.zw, uR * ${FOV.toFixed(1)} / (${FOV.toFixed(1)} - uR)), e);
  }
  void main() {
    float slot = aPos.x, s = aPos.y, v = aPos.z;
    s = clamp(uBase + slot + s, uSpan.x, uSpan.y) - uBase - slot;   // beyond the cut, the mesh folds onto it: nothing is drawn
    float u = slot + s - uFrac - 0.5;
    float th = u * ${(TAU / TURN).toFixed(8)};
    float sn = sin(th), cs = cos(th);
    float half_ = 0.5 * uW * v;
    float x = uR * sn + half_ * uK * cs / uLen;
    float y = uK * th - half_ * uR / uLen;
    float z = uR * cs - half_ * uK * sn / uLen;
    float cl = cos(${LOOK.toFixed(4)}), sl = sin(${LOOK.toFixed(4)});
    float yt = y * cl - z * sl;
    float zt = y * sl + z * cl;
    float k = ${FOV.toFixed(1)} / (${FOV.toFixed(1)} - zt);
    vec2 scr = uCenter + vec2(x, yt) * k * uZoom;  // CSS px, y down
    float w = 1.0 / k;
    float depth = clamp(-zt / uDepth, -0.98, 0.98);

    float frame = uBase + slot;
    float isMorph = step(abs(frame - uMorphFrame), 0.5);
    vMorph = isMorph;
    // the strip is one ribbon: beside the flat frame it starts in the same plane, then winds back onto the coil
    float along = frame - uMorphFrame + s;
    float e = uMorphK * max(isMorph, uRibbon > 0.0 ? 1.0 - smoothstep(0.0, uRibbon, max(-along, along - 1.0)) : 0.0);
    vLift = smoothstep(0.0, 0.28, e);
    if (e > 0.0) {
      vec2 flat_ = uMorphRect.xy + vec2(along, (1.0 - v) * 0.5) * uMorphRect.zw;
      scr = mix(scr, flat_, e);
      w = mix(w, 1.0, e);
      depth = mix(depth, -0.99, smoothstep(0.0, 0.15, e));
    }
    // carried by its ribbon, the strip is one surface between flat and wound: each point at its own distance
    if (uRibbon > 0.0) depth = clamp(-near_(u, v, along).z / (3.0 * uDepth), -0.98, 0.98);
    vN = vec3(0.0, 0.0, 1.0);
    if (uLight > 0.0) vN = cross(near_(u, v + 0.05, along) - near_(u, v - 0.05, along), near_(u + 0.02, v, along + 0.02) - near_(u - 0.02, v, along - 0.02));
    scr += uShift;
    vUV = vec2(s, (1.0 - v) * 0.5);
    vV = v;
    vFacing = cs;
    vFrame = frame;
    vec2 ndc = vec2(scr.x / uView.x * 2.0 - 1.0, 1.0 - scr.y / uView.y * 2.0);
    gl_Position = vec4(ndc * w, depth * w, w);
  }`;

  const FS = `#version 300 es
  precision highp float;
  precision highp sampler2DArray;
  uniform sampler2DArray uTex;
  uniform vec3 uBg, uInk, uTile;
  uniform float uReady[32];
  uniform float uDark, uN;
  uniform vec2 uView, uCenter;      // CSS px
  uniform float uDpr, uR;
  uniform vec4 uFade;               // vertical fade: top start, top end, bottom start, bottom end (CSS px)
  uniform float uMorphK, uOthers;
  uniform vec4 uCrop;               // the leaving frame's crop: offset xy, scale zw
  uniform sampler2D uLive;          // the living cover: the film of the project in the gate...
  uniform float uLiveLayer, uLiveK; // ...its place on the strip, and how much of it shows over the still
  uniform float uBlur;              // motion blur along the strip, in frames
  uniform int uTaps;
  in vec2 vUV;
  in float vV, vFacing;
  flat in float vFrame;
  uniform float uRibbon;
  flat in float vMorph;
  in float vLift;                   // 1: flat, free of the coil's fades
  in vec3 vN;
  uniform float uLight, uShade;     // uShade 1: this pass is the strip's shadow on the page
  uniform vec2 uSpan;               // no print beyond the cut
  uniform vec2 uSoft;               // frames: how gently the strip begins and ends while it runs out (0: a clean cut)
  float ends() { float s = vFrame + vUV.x; return (uSoft.x > 0.0 ? smoothstep(0.0, uSoft.x, s - uSpan.x) : 1.0) * (uSoft.y > 0.0 ? smoothstep(0.0, uSoft.y, uSpan.y - s) : 1.0); }
  out vec4 o;

  float smoother(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }
  float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }

  // One sample of the strip at s along the current frame; s may run into the neighbouring frames.
  vec3 strip(float s, float t, bool back, vec2 gx, vec2 gy, float fu) {
    float f = vFrame + floor(s);
    float ls = fract(s);
    float layer = mod(f, uN);
    vec2 uv = vec2(back ? 1.0 - ls : ls, t);
    vec3 c = mix(uTile, textureGrad(uTex, vec3(uv, layer), gx, gy).rgb, uReady[int(layer + 0.5)]);
    if (uLiveK > 0.0 && abs(layer - uLiveLayer) < 0.5) c = mix(c, textureGrad(uLive, uv, gx, gy).rgb, uLiveK);
    float gut = (1.0 - smoothstep(0.0, fu, min(ls, 1.0 - ls))) * (1.0 - smoothstep(0.0, 0.2, uMorphK * vMorph));   // the frame line, like the gutter of a contact sheet
    return mix(c, uBg, gut * 0.55);
  }

  void main() {
    if (uShade > 0.0) {
      vec2 q = vec2(gl_FragCoord.x, uView.y * uDpr - gl_FragCoord.y) / uDpr;
      float on = (1.0 - smoother(0.66, 1.02, abs(q.x - uCenter.x) / max(uR, 1.0))) * smoother(uFade.x, uFade.y, q.y) * (1.0 - smoother(uFade.z, uFade.w, q.y));
      o = vec4(mix(on * (vFacing < 0.0 ? 0.35 : 1.0), 1.0, vLift) * ends());
      return;
    }
    bool back = !gl_FrontFacing && (vMorph < 0.5 || uRibbon > 0.0);   // carried by its ribbon, the flat frame has a back too
    vec2 gx = dFdx(vUV), gy = dFdy(vUV);
    float fu = max(fwidth(vUV.x), 1e-4);
    vec3 c;
    if (vMorph > 0.5 && (uRibbon <= 0.0 || uTaps <= 1)) {
      // the leaving frame: cropped like a cover image toward the shape of the page it opens
      float layer = mod(vFrame, uN);
      vec2 uv = uCrop.xy + vec2(back ? 1.0 - vUV.x : vUV.x, vUV.y) * uCrop.zw;
      c = mix(uTile, textureGrad(uTex, vec3(uv, layer), gx * uCrop.zw, gy * uCrop.zw).rgb, uReady[int(layer + 0.5)]);
      if (uLiveK > 0.0 && abs(layer - uLiveLayer) < 0.5) c = mix(c, textureGrad(uLive, uv, gx * uCrop.zw, gy * uCrop.zw).rgb, uLiveK);
      float gut = 1.0 - smoothstep(0.0, fu, min(vUV.x, 1.0 - vUV.x));
      c = mix(c, uBg, gut * 0.55 * (1.0 - smoothstep(0.0, 0.2, uMorphK)));
    } else if (uTaps <= 1) {
      c = strip(vUV.x, vUV.y, back, gx, gy, fu);
    } else {
      // a soft shutter: taps spread along the strip, weighted by a raised cosine, jittered per pixel
      float n = float(uTaps), sum = 0.0;
      float j = (hash(gl_FragCoord.xy) - 0.5) * 0.35 / n;   // a little jitter hides the steps between taps
      c = vec3(0.0);
      for (int i = 0; i < 33; i++) {
        if (i >= uTaps) break;
        float x = clamp((float(i) + 0.5) / n * 2.0 - 1.0 + j * 2.0, -1.0, 1.0);
        float wt = 0.5 + 0.5 * cos(3.14159265 * x);
        c += strip(clamp(vUV.x + x * 0.5 * uBlur, uSpan.x - vFrame + 1e-3, uSpan.y - vFrame - 1e-3), vUV.y, back, gx, gy, fu) * wt;
        sum += wt;
      }
      c /= max(sum, 1e-4);
    }
    if (back) {
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(l), c, 0.55);                          // washed back: desaturated...
      // ...and pushed toward the page. By day the back is paper: the print shows through it as a tint of the page's
      // own colour (a multiply), where a plain mix turned the dark covers into cold grey slabs
      c = mix(uBg * mix(vec3(1.0), 0.42 + 0.58 * c, 0.62), mix(uBg, c, 0.26), uDark);
    }
    // a glossy print: the light turns with the bend, and a soft band of it stands still while the strip runs through.
    // Measured against the strip laid flat, which shows its colours exactly
    if (uLight > 0.0) {
      vec3 n = normalize(vN);
      if (n.z < 0.0) n = -n;
      float d = (0.5 + 0.5 * dot(n, vec3(-0.5007, -0.2003, 0.8421))) / 0.92105, sp = pow(max(dot(n, vec3(-0.2611, -0.1044, 0.9597)), 0.0), 60.0) - 0.0847;
      c = c * mix(1.0, d * d, uLight * (back ? 0.5 : 0.9)) + uLight * (back ? 0.05 : 0.20) * max(sp, 0.0) * (0.45 + 0.55 * c);
    }
    // hairlines on both edges, so the flow of the strip stays readable where turns cross
    float fv = max(fwidth(vV), 1e-4);
    float edge = 1.0 - smoothstep(0.0, 1.25 * fv, 1.0 - abs(vV));
    float face = abs(vFacing);
    c = mix(c, uInk, edge * 0.26 * face * step(0.14, face) * (1.0 - vLift));

    // fades, per pixel: the flanks of the coil dissolve into the page, and so do its top and bottom
    vec2 p = vec2(gl_FragCoord.x, uView.y * uDpr - gl_FragCoord.y) / uDpr;
    float hx = abs(p.x - uCenter.x) / max(uR, 1.0);
    float side = 1.0 - smoother(0.74, 1.02, hx);
    float vert = smoother(uFade.x, uFade.y, p.y) * (1.0 - smoother(uFade.z, uFade.w, p.y));
    float a = mix(side * vert, 1.0, vLift) * mix(uOthers, 1.0, vMorph) * ends();
    a = clamp(a + (hash(gl_FragCoord.yx + 7.0) - 0.5) / 255.0, 0.0, 1.0);   // dither: no banding in the long fades
    o = vec4(c * a, a);
  }`;

  function compile(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(sh);
      gl.deleteShader(sh);
      throw new Error('Reel shader: ' + log);
    }
    return sh;
  }

  class Reel {
    constructor(canvas, frames) {
      this.canvas = canvas;
      this.frames = frames;                 // urls, in strip order
      this.N = frames.length;
      const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
      if (!gl) throw new Error('no webgl2');
      this.gl = gl;
      this.setup();
      this.ready = new Float32Array(32);
      this.queue = [];
      this.loaded = 0;
      this.first = -1;          // a frame to fetch before the others (the opening's cover, set before layout), or -1
      this.pick = null;         // (url, width) => the url of a smaller copy of the cover at that width, or null (app.js)
      this.hold = false;        // no upload while it is set (the opening's winding)
      this.mips = false;
      this.dirty = true;
      this.theme = { bg: [0.957, 0.949, 0.937], ink: [0.12, 0.125, 0.118], tile: [0.9, 0.89, 0.875], dark: 0 };
      this.morph = { frame: -1e6, k: 0, rect: [0, 0, 1, 1], others: 1, crop: [0, 0, 1, 1], ribbon: 0 };
      this.span = [-1e6, 1e6];  // the strip is whole; the opening lets it out from one cover (absolute frames)
      this.soft = [0, 0];       // and its two ends fade over this much of it, in frames
      this.blur = 0;            // motion blur length, in frames
      this.light = 0;           // how much the print catches the light, 0..1 (the opening's throw)
      this.lift = 0;            // how far the strip is off the page, 0..1: its shadow (the opening's throw)
      this.zoom = 1;            // the camera pulls back a little while the reel runs fast
      this.gateDevice = 600;
      this.L = null;
      /* The browser may take the context back (a phone left in the background, a graphics driver restarting):
         without this the canvas stays empty for good. The loss is accepted, and when the context returns the
         program, the mesh and the covers are made again; the page's loop then draws as before. */
      this.live = { layer: -1, k: 0, video: null, fresh: false, tex: null, w: 0, h: 0 };
      this.lost = false;
      canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; });
      canvas.addEventListener('webglcontextrestored', () => {
        this.lost = false;
        this.setup();
        this.tex = null;
        this.live.tex = null; this.live.k = 0;
        if (this.L) this.allocTextures(this.gateDevice);
        this.dirty = true;
      });
    }

    /* Everything that lives in the context: the program, its uniforms, the mesh. */
    setup() {
      const gl = this.gl;
      const pr = gl.createProgram();
      gl.attachShader(pr, compile(gl, gl.VERTEX_SHADER, VS));
      gl.attachShader(pr, compile(gl, gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('Reel link: ' + gl.getProgramInfoLog(pr));
      this.pr = pr;
      this.u = {};
      const n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) {
        const info = gl.getActiveUniform(pr, i);
        const name = info.name.replace(/\[0\]$/, '');
        this.u[name] = gl.getUniformLocation(pr, info.name);
      }
      this.buildMesh();
      this.sh = null;
    }

    buildMesh() {
      const gl = this.gl;
      const verts = [];
      const idx = [];
      let base = 0;
      for (let slot = -SLOTS; slot <= SLOTS; slot++) {
        for (let i = 0; i <= SEG; i++) {
          const s = i / SEG;
          verts.push(slot, s, 1, slot, s, -1);       // top, bottom
        }
        for (let i = 0; i < SEG; i++) {
          const a = base + i * 2, b = a + 1, c = a + 2, d = a + 3;
          idx.push(a, b, c, c, b, d);
        }
        base += (SEG + 1) * 2;
      }
      this.count = idx.length;
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      const vb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vb);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(this.pr, 'aPos');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0);
      const ib = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      this.vao = vao;
    }

    /* Texture size follows the size of the frame in the gate, in device pixels. */
    allocTextures(gateDevicePx) {
      const gl = this.gl;
      const want = gateDevicePx * 1.08;
      const TW = want > 1100 ? 1600 : want > 900 ? 1280 : want > 700 ? 1024 : want > 520 ? 800 : 640;
      if (this.lost || (this.tex && this.TW >= TW)) return;
      const TH = TW * 3 / 4;
      if (this.tex) gl.deleteTexture(this.tex);
      this.TW = TW; this.TH = TH;
      this.tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tex);
      const levels = Math.floor(Math.log2(Math.max(TW, TH))) + 1;
      gl.texStorage3D(gl.TEXTURE_2D_ARRAY, levels, gl.RGBA8, TW, TH, this.N);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const an = gl.getExtension('EXT_texture_filter_anisotropic');
      if (an) gl.texParameterf(gl.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      this.ready.fill(0);
      this.loaded = 0;
      this.mips = false;
      this.queue.length = 0;
      this.gen = (this.gen || 0) + 1;
      const gen = this.gen;
      // the frame asked first has the line to itself (on a slow one, a dozen downloads at once share it and the
      // opening's cover came after its part); the others follow as soon as it is here
      // (or after 1.2 s, if it is that long in coming)
      const first = this.first;
      let sent = false;
      const others = () => { if (sent || gen !== this.gen) return; sent = true; this.frames.forEach((url, i) => { if (i !== first) this.fetchFrame(url, i, gen); }); };
      if (first >= 0 && this.frames[first]) { this.fetchFrame(this.frames[first], first, gen).then(others); setTimeout(others, 1200); }
      else this.frames.forEach((url, i) => this.fetchFrame(url, i, gen));
    }

    async fetchFrame(url, i, gen) {
      try {
        // a copy of the cover at the texture's size when there is one (less to download and to decode), else the
        // cover itself; a copy that does not come falls back on the cover
        const src = this.pick ? this.pick(url, this.TW) : url;
        let res = await fetch(src);
        if (!res.ok && src !== url) res = await fetch(url);
        if (!res.ok) return;
        const blob = await res.blob();
        let bmp;
        try {
          bmp = await createImageBitmap(blob, { resizeWidth: this.TW, resizeHeight: this.TH, resizeQuality: 'high' });
        } catch (e) {
          const img = await createImageBitmap(blob);
          const c = document.createElement('canvas');
          c.width = this.TW; c.height = this.TH;
          c.getContext('2d').drawImage(img, 0, 0, this.TW, this.TH);
          bmp = c;
        }
        if (gen !== this.gen) return;
        if (i === this.first) this.queue.unshift({ i, bmp }); else this.queue.push({ i, bmp });
        this.dirty = true;
      } catch (e) {
        /* a missing frame keeps its tile colour */
      }
    }

    upload() {
      if (!this.queue.length || this.lost || this.hold) return false;
      const gl = this.gl;
      const { i, bmp } = this.queue.shift();     // one frame per animation frame keeps uploads off the critical path
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, this.TW, this.TH, 1, gl.RGBA, gl.UNSIGNED_BYTE, bmp);
      if (bmp.close) bmp.close();
      this.ready[i] = 1;
      this.loaded++;
      if (this.loaded === this.N) {
        gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        this.mips = true;
      }
      this.dirty = true;
      return true;
    }

    /* Layout. cx, cy: coil centre; R: radius; fade: [top0, top1, bot0, bot1] in CSS px. */
    layout({ vw, vh, cx, cy, R, fade, dpr }) {
      let RISE = vh * 0.45;
      let K = 0, LEN = 0;
      for (let pass = 0; pass < 6; pass++) {
        K = RISE / TAU;
        RISE = 0.75 * Math.hypot(R, K) * (TAU / TURN) * 1.95;
      }
      K = RISE / TAU;
      LEN = Math.hypot(R, K);
      const W = 0.75 * LEN * (TAU / TURN);
      this.L = { vw, vh, cx, cy, R, K, LEN, W, RISE, fade, dpr };
      const c = this.canvas;
      const pw = Math.round(vw * dpr), ph = Math.round(vh * dpr);
      if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; }
      const gateCss = LEN * (TAU / TURN) * (FOV / (FOV - R));
      this.gateDevice = gateCss * dpr;
      this.allocTextures(gateCss * dpr);
      this.dirty = true;
      return this.L;
    }

    setTheme(t) { this.theme = t; this.dirty = true; }

    /* The living cover: the project at rest in the gate shows the film of its cover, laid over the still on the strip
       itself. The film starts on the still's own frame, so nothing jumps when it comes in or leaves (live.k).
       film(layer, video) sets it, film(-1) takes it off; the page asks for a new picture (live.fresh) as the video
       delivers one, and sets live.k (app.js, liveCover). */
    film(layer, video) {
      const l = this.live;
      l.layer = layer; l.video = video || null; l.fresh = false; l.shown = false; l.k = 0;
      this.dirty = true;
    }
    filmFrame() {
      const l = this.live, v = l.video, gl = this.gl;
      if (!l.fresh || !v || this.lost || v.readyState < 2 || !v.videoWidth) return;
      l.fresh = false;
      gl.activeTexture(gl.TEXTURE1);
      if (!l.tex || l.w !== v.videoWidth || l.h !== v.videoHeight) {
        if (l.tex) gl.deleteTexture(l.tex);
        l.w = v.videoWidth; l.h = v.videoHeight;
        l.tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, l.tex);
        gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(l.w, l.h))) + 1, gl.RGBA8, l.w, l.h);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        const an = gl.getExtension('EXT_texture_filter_anisotropic');
        if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      }
      gl.bindTexture(gl.TEXTURE_2D, l.tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, v);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.activeTexture(gl.TEXTURE0);
      l.shown = true;
    }

    /* The projected corners of one piece of the strip, as the vertex shader computes them. */
    project(u, v) {
      const { R, K, LEN, W, cx, cy } = this.L;
      const th = u * TAU / TURN;
      const sn = Math.sin(th), cs = Math.cos(th);
      const h = 0.5 * W * v;
      const x = R * sn + h * K * cs / LEN;
      const y = K * th - h * R / LEN;
      const z = R * cs - h * K * sn / LEN;
      const cl = Math.cos(LOOK), sl = Math.sin(LOOK);
      const yt = y * cl - z * sl;
      const zt = y * sl + z * cl;
      const k = FOV / (FOV - zt) * this.zoom;
      return { x: cx + x * k, y: cy + yt * k, z: zt };
    }

    /* Frame under the pointer (absolute index along the strip), front faces only, nearest first. */
    hit(px, py, pos) {
      if (!this.L) return null;
      const base = Math.floor(pos), frac = pos - base;
      let best = null;
      const SUB = 10;
      const cross = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
      const inTri = (p, a, b, c) => {
        const s1 = cross(a, b, p), s2 = cross(b, c, p), s3 = cross(c, a, p);
        return (s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0);
      };
      const P = { x: px, y: py };
      const { fade, R, cx } = this.L;
      for (let slot = -4; slot <= 4; slot++) {
        for (let i = 0; i < SUB; i++) {
          const u0 = slot + i / SUB - frac - 0.5, u1 = u0 + 1 / SUB;
          const A = this.project(u0, 1), B = this.project(u0, -1), C = this.project(u1, 1), D = this.project(u1, -1);
          // front faces wind clockwise on a y-down screen
          if (cross(A, B, C) > 0) continue;
          const y = (A.y + B.y) / 2;
          if (y < fade[1] || y > fade[2]) continue;
          if (Math.abs((A.x + C.x) / 2 - cx) > R * 0.9) continue;    // the dissolved flanks are not clickable
          if (inTri(P, A, B, C) || inTri(P, C, B, D)) {
            const z = (A.z + C.z) / 2;
            if (!best || z > best.z) best = { frame: base + slot, z };
          }
        }
      }
      return best ? best.frame : null;
    }

    /* Screen quad of an absolute frame (for the morph start, or a focus ring). */
    quadOf(frame, pos) {
      const u0 = frame - pos - 0.5;
      return [this.project(u0, 1), this.project(u0 + 1, 1), this.project(u0 + 1, -1), this.project(u0, -1)];
    }

    /* The strip's shadow on the page, laid under what is drawn: its silhouette, small, blurred twice, wider as the strip
       rises. Made the first time it is asked for (the opening does, while its caret waits). */
    shadow(dark) {
      const gl = this.gl, u = this.u, h = this.lift, { vw, vh } = this.L, w4 = Math.ceil(vw / 4), h4 = Math.ceil(vh / 4);
      if (!this.sh) {
        const VQ = `#version 300 es
          out vec2 vP; void main() { vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0); vP = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;
        const make = (fs) => {
          const q = gl.createProgram();
          gl.attachShader(q, compile(gl, gl.VERTEX_SHADER, VQ)); gl.attachShader(q, compile(gl, gl.FRAGMENT_SHADER, fs)); gl.linkProgram(q);
          return { q, k: gl.getUniformLocation(q, 'uK') };
        };
        this.sh = { w: 0, h: 0, empty: gl.createVertexArray(), t: [gl.createTexture(), gl.createTexture()], f: [gl.createFramebuffer(), gl.createFramebuffer()],
          blur: make(`#version 300 es
          precision highp float; uniform sampler2D uM; uniform vec2 uK; in vec2 vP; out vec4 o;
          void main() { float a = 0.0, w = 0.0; for (int i = -6; i <= 6; i++) { float g = exp(-float(i * i) / 14.0); a += texture(uM, vP + float(i) * uK).r * g; w += g; } o = vec4(a / w); }`),
          lay: make(`#version 300 es
          precision highp float; uniform sampler2D uM; uniform vec2 uK; in vec2 vP; out vec4 o;
          float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
          void main() { float a = texture(uM, vP).r * uK.x; o = vec4(0.0, 0.0, 0.0, a <= 0.0 ? 0.0 : clamp(a + (hash(gl_FragCoord.xy) - 0.5) / 255.0, 0.0, 1.0)); }`) };
      }
      const S = this.sh, step = (5 + 17 * h) / 15;
      gl.activeTexture(gl.TEXTURE0);
      if (S.w !== w4 || S.h !== h4) {
        S.w = w4; S.h = h4;
        S.t.forEach((t, i) => {
          gl.bindTexture(gl.TEXTURE_2D, t);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w4, h4, 0, gl.RED, gl.UNSIGNED_BYTE, null);
          [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
          gl.bindFramebuffer(gl.FRAMEBUFFER, S.f[i]);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
        });
      }
      gl.disable(gl.DEPTH_TEST);
      gl.viewport(0, 0, w4, h4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, S.f[0]);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendEquation(gl.MAX);              // where the strip crosses itself, its shadow is one
      gl.uniform1f(u.uLight, 0); gl.uniform1f(u.uShade, 1);
      gl.uniform1f(u.uDpr, w4 / vw);
      gl.uniform2f(u.uShift, 8 * h, 26 * h);
      gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0);
      gl.disable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD);
      gl.bindVertexArray(S.empty);
      gl.useProgram(S.blur.q);
      for (let i = 0; i < 4; i++) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, S.f[1 - i % 2]);
        gl.bindTexture(gl.TEXTURE_2D, S.t[i % 2]);
        gl.uniform2f(S.blur.k, i % 2 ? 0 : step / w4, i % 2 ? step / h4 : 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.useProgram(S.lay.q);
      gl.bindTexture(gl.TEXTURE_2D, S.t[0]);
      gl.uniform2f(S.lay.k, dark * h, 0);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE_MINUS_DST_ALPHA, gl.ONE);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
    }

    render(pos) {
      const gl = this.gl;
      if (!this.L || this.lost) return;
      this.upload();
      this.filmFrame();
      const { vw, vh, cx, cy, R, K, LEN, W, fade } = this.L;
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clearDepth(1);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LESS);
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.BLEND);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(this.pr);
      const u = this.u;
      const base = Math.floor(pos);
      gl.uniform1f(u.uFrac, pos - base);
      gl.uniform1f(u.uBase, base);
      gl.uniform1f(u.uN, this.N);
      gl.uniform1f(u.uR, R);
      gl.uniform1f(u.uK, K);
      gl.uniform1f(u.uLen, LEN);
      gl.uniform1f(u.uW, W);
      gl.uniform2f(u.uView, vw, vh);
      gl.uniform2f(u.uCenter, cx, cy);
      gl.uniform1f(u.uDpr, this.canvas.width / vw);
      gl.uniform1f(u.uDepth, R + W + 40);
      gl.uniform1f(u.uZoom, this.zoom);
      gl.uniform4f(u.uFade, fade[0], fade[1], fade[2], fade[3]);
      const m = this.morph;
      gl.uniform1f(u.uMorphFrame, m.frame);
      gl.uniform1f(u.uMorphK, m.k);
      gl.uniform4f(u.uMorphRect, m.rect[0], m.rect[1], m.rect[2], m.rect[3]);
      gl.uniform4f(u.uCrop, m.crop[0], m.crop[1], m.crop[2], m.crop[3]);
      gl.uniform1f(u.uOthers, m.others);
      gl.uniform1f(u.uRibbon, m.ribbon || 0);
      gl.uniform2f(u.uSpan, this.span[0], this.span[1]);
      gl.uniform2f(u.uSoft, this.soft[0], this.soft[1]);
      // blur taps: about one every 1.6 device pixels of smear in the gate, so high-contrast edges stay clean
      const smear = this.blur * this.gateDevice;
      const taps = this.blur > 0.0015 ? Math.min(33, Math.max(3, Math.ceil(smear / 1.6) | 1)) : 1;
      gl.uniform1f(u.uBlur, taps > 1 ? this.blur : 0);
      gl.uniform1i(u.uTaps, taps);
      gl.uniform1f(u.uLight, this.light);
      gl.uniform1f(u.uShade, 0);
      gl.uniform2f(u.uShift, 0, 0);
      const t = this.theme;
      gl.uniform3f(u.uBg, t.bg[0], t.bg[1], t.bg[2]);
      gl.uniform3f(u.uInk, t.ink[0], t.ink[1], t.ink[2]);
      gl.uniform3f(u.uTile, t.tile[0], t.tile[1], t.tile[2]);
      gl.uniform1f(u.uDark, t.dark);
      gl.uniform1fv(u.uReady, this.ready);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tex);
      gl.uniform1i(u.uTex, 0);
      const lv = this.live;
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, lv.tex);
      gl.uniform1i(u.uLive, 1);
      gl.uniform1f(u.uLiveLayer, lv.layer);
      gl.uniform1f(u.uLiveK, lv.tex && lv.shown ? lv.k : 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindVertexArray(this.vao);
      gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0);
      if (this.lift > 0.002) this.shadow(t.dark ? 0.5 : 0.24);
      gl.bindVertexArray(null);
      this.dirty = this.queue.length > 0;
    }
  }

  Reel.TURN = TURN;
  window.Reel = Reel;
})();
