/* Klerote, the renderer. Every point of the paper is walked back through the gestures, last one first, until it lands
   in the ring it was laid in. Nothing is resampled: a hair of ink stays a hair at any size. One WebGL2 context in a
   worker serves the page; browsers without OffscreenCanvas run the same code on the page. */
(function (root) {
  'use strict';
  function engine(make) {
    var VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
    var LIB = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D uOps, uEdges; uniform int uN, uEW; uniform vec3 uHot; uniform float uWide;
float h1(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float vn(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
/* x: name of the ring (-1: bare water), y: 0 clear 1 ink, z: 0..1 across the ink, w: thickness of the band where it was laid */
struct Hit { float id, ink, u, w, tone, hot; vec2 q; };
Hit trace(vec2 p){
  Hit H; H.id=-1.; H.hot=0.; H.ink=0.; H.u=0.; H.w=0.; H.tone=0.; H.q=p;
  for(int i=uN-1;i>=0;i--){
    vec4 A=texelFetch(uOps,ivec2(0,i),0), B=texelFetch(uOps,ivec2(1,i),0);
    if(A.x<.5){
      vec2 d=p-A.yz; float q=dot(d,d);
      if(q<A.w){
        float s=A.w-q; int lo=int(B.x), hi=lo+int(B.y)-1, base=lo;
        for(int k=0;k<18;k++){ if(lo>=hi) break; int m=(lo+hi)>>1; if(texelFetch(uEdges,ivec2(m%uEW,m/uEW),0).y<s) lo=m+1; else hi=m; }
        vec2 E=texelFetch(uEdges,ivec2(lo%uEW,lo/uEW),0).xy; if(E.x<0.){ E.x=-E.x; H.hot=1.; } if(float(lo)==uHot.x) H.hot=1.; float from=lo>base?texelFetch(uEdges,ivec2((lo-1)%uEW,(lo-1)/uEW),0).y:0.;
        float id=float(lo)-B.z; H.id=id; H.q=d; H.tone=h1(vec2(id*.37+1.7,B.w*1.3));
        float ro=sqrt(max(0.,A.w-from)), ri=sqrt(max(0.,A.w-E.x)), r=sqrt(q);
        if(s<E.x){ H.ink=1.; H.w=ro-ri; H.u=(ro-r)/max(1e-7,H.w); }
        return H;
      }
      p=A.yz+d*sqrt(1.-A.w/q);
    } else if(A.x<1.5){
      vec2 D=A.yz; p-=D*B.y*sin(6.2831853*(dot(p,vec2(-D.y,D.x))-B.x)/A.w);
    } else if(A.x<2.5){
      vec2 d=p-A.yz; float an=-B.x*exp(-dot(d,d)/(A.w*A.w)), c=cos(an), s=sin(an); p=A.yz+vec2(c*d.x-s*d.y,s*d.x+c*d.y);
    } else {
      vec2 D=A.yz; float t=dot(p,vec2(-D.y,D.x))-B.x; p-=D*B.y*exp(-(sqrt(t*t+B.z*B.z)-B.z)/A.w);
    }
  }
  H.q=p; return H;
}
vec2 r2(int k,vec2 o){ return fract(vec2(.7548776662,.5698402910)*float(k)+o); }
vec3 enc(vec3 c){ return mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c)); }
`;
    /* the flat sheet, seen from above, as it lies on the page */
    /* uWiden: how many pixels a red ring keeps on each side of its line, so that it can be followed all the way round */
    var FLAT = LIB.replace('struct Hit', 'float gs, ga, gb; int gi; uniform float uWiden;\nstruct Hit').replace('H.id=-1.;', 'H.id=-1.; gs=0.; ga=1.; gb=0.; gi=-1;').replace('float id=float(lo)-B.z;', `if(uWiden>0.){ gs=s; gi=i; for(int k=0;k<7;k++){ int m=lo+((k&1)==1?(k+1)>>1:-(k>>1)); if(m<base||m>=base+int(B.y)) continue; float e=texelFetch(uEdges,ivec2(m%uEW,m/uEW),0).x; if(e<0.||float(m)==uHot.x){ ga=m>base?texelFetch(uEdges,ivec2((m-1)%uEW,(m-1)/uEW),0).y:0.; gb=abs(e); break; } } }
        float id=float(lo)-B.z;`) + `
uniform vec4 uView; uniform vec2 uRes; uniform int uSS, uSeed; uniform float uPx, uGrain, uMode, uOnly; uniform vec3 uGround, uInk, uRare, uDeep;
out vec4 o;
void main(){
  vec2 f=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y); vec3 acc=vec3(0.); float al=0.;
  for(int k=0;k<uSS;k++){
    vec2 u=r2(k+uSeed*uSS,vec2(.5)), t=2.*u-1., j=.5+sign(t)*(1.-sqrt(1.-abs(t)))*1.0;
    vec2 p=uView.xy+(floor(f)+j)*uView.z; Hit H=trace(p);
    if(uWiden>0.){ float g=length(vec2(dFdx(gs),dFdy(gs))); if(gb>ga&&fwidth(float(gi))<.5&&gs>ga-uWiden*g&&gs<gb+uWiden*g){ H.hot=1.; H.ink=1.; } }
    if(uOnly>-.5){ al+=(H.id==uOnly)?H.ink:0.; continue; }
    vec3 c=uGround;
    if(H.ink>.5){
      bool h=H.hot>.5;
      /* ink is laid unevenly: a loaded brush is dense, a dry one is smoke; it gathers at the rim of every ring */
      float wt=smoothstep(.0,.02,H.w), flow=vn(H.q*21.+H.id*3.1)*.6+vn(H.q*67.+H.id)*.4;
      float d=mix(.62,1.,smoothstep(.12,.55,H.tone)); d=mix(d,1.,step(.9,H.tone)); d*=mix(1.,.86+.24*flow,wt);
      float rim=1.-min(H.u,1.-H.u)*2.; d=clamp(d+pow(rim,6.)*.16*wt,0.,1.);
      vec3 ink=mix(uDeep,uInk,smoothstep(.55,1.,d)); if(h){ ink=uRare; d=1.; }
      c=mix(uGround,ink,h?1.:d);
    }
    acc+=c;
  }
  if(uOnly>-.5){ al=al/float(uSS); al=clamp(al*uWide,0.,1.); o=vec4(uRare_enc_placeholder*al,al); return; }
  vec3 c=acc/float(uSS); vec2 g=floor(f)/uPx;
  float n=(vn(g*.9)-.5)*.5+(vn(g*vec2(.22,1.1)+9.)-.5)*.4+(vn(g*vec2(1.2,.25)+31.)-.5)*.4+(vn(g*.045+3.)-.5)*.35;
  c*=1.+n*uGrain; o=vec4(enc(c)+(h1(f+.5)-.5)/255.,1.);
}`.replace('uRare_enc_placeholder', 'enc(uRare)');
    /* the night: the same water, where every ring turns from paper to black as it goes down. uView: x, y, width, height;
       uFall: how far down the night is whole; uRect, uTurn, uPush: the sheet that floats there, and how far it pushes the rings aside */
    var NIGHT = LIB.replace('struct Hit', 'float wide_=0.;\nstruct Hit').replace('Hit trace(vec2 p){', 'Hit trace_(vec2 p,int to,int from_){').replace('for(int i=uN-1;i>=0;i--)', 'for(int i=to-1;i>=from_;i--)').replace('if(s<E.x){ H.ink=1.;', '{ float re=sqrt(max(0.,A.w-texelFetch(uEdges,ivec2(lo%uEW,lo/uEW),0).y)); H.hot=clamp((ro-r)/max(1e-7,ro-re),0.,1.); wide_=r-re; }\n        if(s<E.x){ H.ink=1.;') + `
uniform vec4 uView, uRect, uMeet; uniform vec2 uRes, uLit; uniform int uSS, uSeed, uOver; uniform float uPx, uFall, uPush, uTurn, uDay, uFrom; out vec4 o;
vec3 lin(vec3 c){ return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c)); }
void main(){
  vec2 f=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y); vec3 acc=vec3(0.), P=lin(vec3(240.,236.,230.)/255.), N=lin(vec3(10.)/255.); float ct=cos(uTurn), st=sin(uTurn);
  for(int k=0;k<uSS;k++){
    vec2 u=r2(k+uSeed*uSS,vec2(.5)), t=2.*u-1., j=.5+sign(t)*(1.-sqrt(1.-abs(t))), p=uView.xy+(floor(f)+j)/uRes*uView.zw, q=p;
    if(uPush>0.){ /* nothing moves on the line where the fall comes to an end above */ float P=uPush*smoothstep(1.,1.08,p.y)+1e-5; vec2 e=p-uRect.xy; e=vec2(ct*e.x+st*e.y,ct*e.y-st*e.x); vec2 a=abs(e)-uRect.zw, m=max(a,0.); float d=length(m); if(d>0.){ vec2 n=sign(e)*m/d; q=p-vec2(ct*n.x-st*n.y,st*n.x+ct*n.y)*P*exp(-d/(uPush*1.6)); } else { /* under the sheet the push dies out the same way: nothing is torn when the sheet leaves */ vec2 b=max(-a,1e-6), n=sign(e)*b.yx/(b.x+b.y); q=p-vec2(ct*n.x-st*n.y,st*n.x+ct*n.y)*P*exp(-min(b.x,b.y)/(uPush*1.6)); } }
    /* the rings of the lit water were laid last in the same bath. Where one of them covers the point it is seen; elsewhere the point is walked back to where it was before them.
       uMeet: from where to where the water gives way to them, then from where to where the rings fill with paper again */
    float full_=0.; Hit H; H.id=-1.; if(uOver>0&&p.y>uMeet.x){ float up=max(0.,uMeet.y-p.y); vec2 b=q+uLit-vec2(0.,up*up*3.5); H=trace_(b,uN+uOver,uN); if(H.id<0.) q+=(H.q-b)*smoothstep(uMeet.x,uMeet.y,p.y); full_=smoothstep(uMeet.z,uMeet.w,p.y+(vn(p*2.3+4.)-.5)*.3); }
    bool isLit=H.id>=0.; if(!isLit) H=trace_(q,uN,0); float y=uFall<0.?2.:(p.y-uFrom)/uFall, g=smoothstep(.02,1.02,y+((H.tone-.5)*.34+(vn(p*2.3+4.)-.5)*.16)*smoothstep(0.,.34,y)), lit=mix(1.,.16,smoothstep(.45,1.12,y)); g=mix(g,isLit?.70+.29*H.tone:.52+.42*H.tone,full_);
    /* a ring that fills stays a line: no blot where a touch began */ float black=H.id<0.?step(.5,g):float(H.hot<min(g,.985-.12*H.tone)||full_>0.&&wide_>mix(.03,.009,full_)); if(uDay>.5){ float white=H.id<0.?step(.5,g):float(H.hot<min(g,mix(.985-.12*H.tone,1.01,smoothstep(.86,1.08,y+(H.tone-.5)*.12)))); float full=step(1.12,y); acc+=mix(N,P*mix(mix(.2,1.,smoothstep(.02,.62,y+(H.tone-.5)*.3)),1.,full),max(white,full)); } else acc+=mix(mix(N,P,lit),N,black); }
  vec3 c=acc/float(uSS); vec2 g=floor(f)/uPx; float n=(vn(g*.9)-.5)*.5+(vn(g*vec2(.22,1.1)+9.)-.5)*.4+(vn(g*vec2(1.2,.25)+31.)-.5)*.4; c*=1.+n*.05; o=vec4(enc(c)+(h1(f+.5)-.5)/255.,1.);
}`;
    /* which ring is under each pixel: 0 for bare water, else name + 1 */
    var ID = LIB + `
uniform vec4 uView; uniform vec2 uRes; out vec4 o;
void main(){ vec2 f=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y); Hit H=trace(uView.xy+f*uView.z); float v=H.id+1.; o=vec4(mod(v,256.),mod(floor(v/256.),256.),floor(v/65536.),255.*H.ink)/255.; }`;
    var gl, cv, progs = {}, par, tex, etex, etexFor = null, EW = 512, NAMES = ['uOps', 'uEdges', 'uN', 'uEW', 'uHot', 'uWide', 'uView', 'uRes', 'uSS', 'uSeed', 'uPx', 'uGrain', 'uMode', 'uOnly', 'uWiden', 'uGround', 'uInk', 'uRare', 'uDeep'], SHOW = { flat: FLAT, night: NIGHT, id: ID };
    function init() {
      if (gl !== undefined) return gl;
      cv = make(16, 16); gl = cv.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }) || null; if (!gl) return null;
      par = gl.getExtension('KHR_parallel_shader_compile'); gl.getExtension('EXT_color_buffer_float');
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      function t(unit, fmt, w, h) { var x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x); gl.texStorage2D(gl.TEXTURE_2D, 1, fmt, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); return x; }
      tex = t(0, gl.RGBA32F, 2, 512); etex = t(1, gl.RG32F, EW, 256); gl.enable(gl.SCISSOR_TEST); return gl;
    }
    /* the two programs are compiled side by side, away from the thread that draws the page; nothing asks for them before they are done */
    var begun = {};
    function begin(name, src) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, src]].forEach(function (s) { var x = gl.createShader(s[0]); gl.shaderSource(x, s[1]); gl.compileShader(x); gl.attachShader(p, x); }); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return begun[name] = p; }
    function warm(done) {
      if (!init()) return done(false); var L = Object.keys(SHOW).map(function (k) { return begin(k, SHOW[k]); }), t = 0; gl.flush();
      (function look() { if (!par || t++ > 200 || L.every(function (p) { return gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR); })) return done(Object.keys(SHOW).every(function (k) { return !!program(k, SHOW[k]); })); setTimeout(look, 16); })();
    }
    function program(name, src) {
      if (progs[name]) return progs[name]; if (!init()) return null;
      var p = begun[name] || begin(name, src); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error(name, gl.getProgramInfoLog(p), gl.getShaderInfoLog(gl.getAttachedShaders(p)[1])); return null; }
      var o = { p: p, u: {} }, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var nm = gl.getActiveUniform(p, i).name; o.u[nm] = gl.getUniformLocation(p, nm); }
      return progs[name] = o;
    }
    function lin(hex) { return [1, 3, 5].map(function (i) { var c = parseInt(hex.substr(i, 2), 16) / 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }); }
    var data = new Float32Array(512 * 8);
    function load(R, am) {
      var n = 0, own = 0; R.ops.concat(R.over || []).forEach(function (o, i) { if (i === R.ops.length) own = n;
        var a = am ? am[i] : 1, k = n * 8; if (a <= 0) return; n++;
        if (o.t === 0) { data[k] = 0; data[k + 1] = o.x; data[k + 2] = o.y; data[k + 3] = o.q * a; data[k + 4] = o.s; data[k + 5] = o.n; data[k + 6] = o.o || 0; data[k + 7] = o.i == null ? i : o.i; }
        else if (o.t === 1) { data[k] = 1; data[k + 1] = Math.cos(o.a); data[k + 2] = Math.sin(o.a); data[k + 3] = o.l; data[k + 4] = o.p; data[k + 5] = o.z * a; }
        else if (o.t === 2) { data[k] = 2; data[k + 1] = o.x; data[k + 2] = o.y; data[k + 3] = o.r; data[k + 4] = o.z * a; }
        else { data[k] = 3; data[k + 1] = Math.cos(o.a); data[k + 2] = Math.sin(o.a); data[k + 3] = o.c; data[k + 4] = o.p; data[k + 5] = o.z * a; data[k + 6] = o.e || .012; }
      });
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); if (n) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 2, n, gl.RGBA, gl.FLOAT, data.subarray(0, n * 8));
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, etex);
      if (etexFor !== R.id) { var rows = Math.ceil(R.n / EW), e = new Float32Array(rows * EW * 2); e.set(R.edges); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, EW, rows, gl.RG, gl.FLOAT, e); etexFor = R.id; }
      return R.over ? own : n;
    }
    /* job: {R, view:[x, y, width], w, h, ss, px, grain, look:{ground, ink, deep, rare}, hot:[..], amounts?, only?, wide?} */
    function draw(job, name, src, y0, y1) {
      var P = program(name, src); if (!P) return null; var R = job.R, u = P.u, L = job.look || {};
      if (cv.width < job.w || cv.height < job.h) { cv.width = Math.max(cv.width, job.w); cv.height = Math.max(cv.height, job.h); }
      var n = load(R, job.amounts); gl.useProgram(P.p); gl.viewport(0, 0, job.w, job.h);
      function f(k, v) { if (u[k] !== undefined) gl.uniform1f(u[k], v); } function i(k, v) { if (u[k] !== undefined) gl.uniform1i(u[k], v); } function v3(k, v) { if (u[k] !== undefined) gl.uniform3fv(u[k], v); }
      i('uOps', 0); i('uEdges', 1); i('uN', n); i('uEW', EW); i('uSS', job.ss || 4); i('uSeed', (job.seed || 0) % 97); f('uPx', job.px || 1); f('uGrain', job.grain == null ? .06 : job.grain); f('uOnly', job.only == null ? -1 : job.only); f('uWide', job.wide || 1); f('uWiden', job.widen || 0);
      v3('uHot', [job.hot == null ? -9 : job.hot, 0, 0]);
      if (job.night) { var Q = job.night; gl.uniform4f(u.uView, job.view[0], job.view[1], job.view[2], job.view[3]); gl.uniform4fv(u.uRect, Q.rect || [0, 0, 0, 0]); f('uFall', Q.fall || .4); f('uFrom', Q.from == null ? .6 : Q.from); f('uPush', Q.push || 0); f('uTurn', Q.turn || 0); f('uDay', Q.day ? 1 : 0); i('uOver', Q.meet && R.over ? R.over.length : 0); if (Q.meet) { gl.uniform4fv(u.uMeet, Q.meet); gl.uniform2fv(u.uLit, Q.lit); } }
      else if (u.uView !== undefined) gl.uniform4f(u.uView, job.view[0] + R.lay[0], job.view[1] + R.lay[1], job.view[2] / job.w, 0); if (u.uRes !== undefined) gl.uniform2f(u.uRes, job.w, job.h);
      if (L.ground) { v3('uGround', lin(L.ground)); v3('uInk', lin(L.ink)); v3('uDeep', lin(L.deep || L.ink)); v3('uRare', lin(L.rare)); }
      if (y0 == null) { y0 = 0; y1 = job.h; } gl.scissor(0, job.h - y1, job.w, y1 - y0); gl.drawArrays(gl.TRIANGLES, 0, 3); return cv;
    }
    function sync() { var b = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); }
    function copy(w, h) { var c = make(w, h); return { c: c, x: c.getContext('2d') }; }
    function take(o) { return o.c.transferToImageBitmap ? o.c.transferToImageBitmap() : o.c; }
    function kind(job) { return job.night ? 'night' : 'flat'; }
    function image(job) { var c = draw(job, kind(job), SHOW[kind(job)]), o; if (!c) return null; o = copy(job.w, job.h); o.x.drawImage(c, 0, c.height - job.h, job.w, job.h, 0, 0, job.w, job.h); return take(o); }
    var pace = 1.2e6;
    function fine(job, next) {
      if (!init()) return Promise.resolve(null); job.ss = job.ss || 48;
      var o = job.raw ? { width: job.w, height: job.h, data: new Uint8Array(job.w * job.h * 4) } : copy(job.w, job.h), band = Math.max(4, Math.floor(pace / job.ss / job.w)), y = 0;
      return new Promise(function (res) { (function step() { var t = performance.now(), e = Math.min(job.h, y + band), c = draw(job, kind(job), SHOW[kind(job)], y, e); if (!c) return res(null); if (job.raw) { var row = job.w * 4, some = new Uint8Array(row * (e - y)), i = 0; gl.readPixels(0, job.h - e, job.w, e - y, gl.RGBA, gl.UNSIGNED_BYTE, some); for (; i < e - y; i++) o.data.set(some.subarray(i * row, i * row + row), (e - 1 - i) * row); } else { o.x.drawImage(c, 0, c.height - job.h + y, job.w, e - y, 0, y, job.w, e - y); sync(); } /* a slice takes about five milliseconds, on any card: the page has its picture in between */ t = Math.max(.5, performance.now() - t); pace = Math.max(2e5, Math.min(4e6, (e - y) * job.ss * job.w * Math.max(.4, Math.min(1.5, 5 / t)))); band = Math.max(4, Math.floor(pace / job.ss / job.w)); y = e; if (y < job.h) next(step); else res(job.raw ? o : take(o)); })(); });
    }
    function ids(job) { if (!draw(job, 'id', ID)) return null; var b = new Uint8Array(job.w * job.h * 4), o = new Int32Array(job.w * job.h), x, y, k; gl.readPixels(0, 0, job.w, job.h, gl.RGBA, gl.UNSIGNED_BYTE, b); for (y = 0; y < job.h; y++) for (x = 0; x < job.w; x++) { k = ((job.h - 1 - y) * job.w + x) * 4; o[y * job.w + x] = b[k] + b[k + 1] * 256 + b[k + 2] * 65536; } return o; }
    function pixels(job) { if (!draw(job, 'flat', FLAT)) return null; var b = new Uint8Array(job.w * job.h * 4); gl.readPixels(0, 0, job.w, job.h, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; }
    function differ(a, b) { var p = pixels(a), q = pixels(b), n = 0; for (var i = 0; i < p.length; i += 4) if (p[i] !== q[i] || p[i + 1] !== q[i + 1] || p[i + 2] !== q[i + 2]) n++; return n; }
    return { warm: warm, image: image, fine: fine, ids: ids, differ: differ, raw: { init: init, program: program, load: load, lin: lin, LIB: LIB, VS: VS, gl: function () { return gl; }, cv: function () { return cv; } } };
  }
  function serve(engine) {
    var E = engine(function (w, h) { return new OffscreenCanvas(w, h); }), ch = new MessageChannel(), todo = [], sheets = {};
    ch.port1.onmessage = function () { todo.shift()(); }; function next(f) { todo.push(f); ch.port2.postMessage(0); }
    function answer(id, r) { self.postMessage({ id: id, r: r }, r && r.close ? [r] : r && r.buffer ? [r.buffer] : r && r.data ? [r.data.buffer] : []); }
    self.onmessage = function (e) {
      var m = e.data, j = m.job, o = m.other; if (m.f === 'sheet') { sheets[m.job.id] = m.job; return; } [j, o].forEach(function (k) { if (k) k.R = sheets[k.R]; });
      if (m.f === 'ok') E.warm(function (ok) { answer(m.id, ok); }); else if (m.f === 'fine') E.fine(j, next).then(function (r) { answer(m.id, r); }); else answer(m.id, E[m.f](j, o));
    };
  }
  var worker = null, local = null, calls = {}, count = 0, known = {}, up = null;
  function here() { return local || (local = engine(function (w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; })); }
  function name(R) { if (!R.id) R.id = ++count; if (worker && !known[R.id]) { known[R.id] = 1; worker.postMessage({ f: 'sheet', job: R }); } return R.id; }
  function pack(j) { if (!j) return null; var o = Object.assign({}, j); o.R = name(j.R); return o; }
  function ask(f, job, other) {
    return new Promise(function (res) {
      if (worker) { var a = pack(job), b = pack(other); calls[++count] = res; worker.postMessage({ id: count, f: f, job: a, other: b }); return; }
      var E = here(); if (job) name(job.R); if (other) name(other.R); if (f === 'ok') E.warm(res); else res(f === 'fine' ? E.fine(Object.assign({}, job), function (s) { setTimeout(s, 0); }) : E[f](job, other));
    });
  }
  function ready() {
    return up || (up = new Promise(function (res) {
      function start() {
        function plain() { if (worker) { worker.terminate(); worker = null; } ask('ok').then(res); }
        if (typeof OffscreenCanvas === 'undefined' || typeof Worker === 'undefined' || !OffscreenCanvas.prototype.transferToImageBitmap) return plain();
        var late; try { worker = new Worker(URL.createObjectURL(new Blob(['(' + serve + ')(' + engine + ')'], { type: 'text/javascript' }))); } catch (e) { worker = null; return plain(); }
        worker.onmessage = function (e) { var f = calls[e.data.id]; delete calls[e.data.id]; if (f) f(e.data.r); };
        worker.onerror = function () { clearTimeout(late); plain(); }; late = setTimeout(plain, 6000); ask('ok').then(function (ok) { clearTimeout(late); if (ok) res(true); else plain(); });
      }
      if (document.hidden) start(); else requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(start, 0); }); });
    }));
  }
  root.KleroteSheet = { ready: ready, engine: engine, image: function (j) { return ask('image', j); }, fine: function (j) { return ask('fine', j); }, ids: function (j) { return ask('ids', j); }, differ: function (a, b) { return ask('differ', a, b); } };
})(typeof window !== 'undefined' ? window : this);
