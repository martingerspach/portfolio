/* Klerote, the end of the page. One water from the ticket to the name: the page keeps scrolling by itself, and the scroll lowers
   the eye and draws it back. It is one marble, computed as one: the rings of the night go around the lit rings of the first screen, and
   nothing covers it, neither band nor mask; under the words it is only darker, and that shade has no edge. The ticket lies down on it, and
   the name rises at the far edge of the lit rings.
   Without WebGL or with reduced motion nothing of this is set up: the form, then the name, one under the other. */
window.KleroteEnd = function (K, pool) {
  'use strict';
  var $ = K.$, foot = $('.foot'), start = $('.start'), water = $('.start__water'), pic = $('.foot__pic'), sheet = $('[data-ticket]'), words = $('.foot__in'), form = $('.start__l'), head = $('.start__t');
  if (K.still.matches) return;
  /* three layers, one over the other: the night of the form, the picture of the page on its own dark, the scene. Each comes and goes whole: a name and its water are never two pictures.
     In a layer the name is cut by the lower edge of the form, in the page itself: however late a picture is, the name cannot be behind the words */
  function layer(name, low, named) { var g = K.make('div', 'foot__layer ' + name), a; if (low) { a = K.make('div', 'foot__stage'); a.append(low); g.append(a); } if (named) { a = K.make('div', 'foot__over'); a.append(K.make('div')); a.firstChild.append(K.make('div', 'foot__stage')); a.firstChild.firstChild.append(named); g.append(a); } return g; }
  var cv = K.make('canvas', 'tilt'), cn = K.make('canvas', 'tilt tilt--name'), xn = null, gl = null; if (!window.WebGL2RenderingContext) return;
  var TRAVEL = .875, CALM = .93, moved = 0, img = $('img', pic), near = null, low = null, far = null, ready = 0, s = 0, want = 0, raf = 0, G = {}, stale = true;
  function clamp(v) { return Math.max(0, Math.min(1, v)); } function mix(a, b, u) { return a + (b - a) * u; } function step(a, b, v) { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); }
  var tall = matchMedia('(max-width: 640px), (max-width: 1100px) and (max-aspect-ratio: 1/1)').matches;
  /* the camera that took the picture of the name (tools/bake_a.py): where its horizon is, its lens, its height, the place on the water it stood over */
  var HZ = tall ? .25 : 545 / 1120, FOCAL = tall ? 1.05 : 1.5, HIGH = tall ? .2 : .235, LINE = tall ? .4354 : .7129, UNIT = tall ? .76 : 900 / 1120, WIDE = tall ? 430 * 1.12 / 1000 : 1440 * 1.12 / 1120, SHORE = FOCAL * HIGH / ((LINE - HZ) / UNIT), CAM = tall ? [.92, 1.02] : [.95, 1.06], /* what is hidden before the name rises, and its own height in the picture */ TALL = tall ? .16 : .325, NAME = tall ? .0987 : .2989,
    /* where the far edge of the lit water lies, in heights of the screen under the top of the form */ EDGE = tall ? 1.451 : 1.1, BATH = [.10, -.42, 1.66, 1.28],
    /* where the light of the picture goes down, and what its red carries more than the paper */ FALL = tall ? [.6, 1] : [.69, 1.04], RED = tall ? [1, 1, 1] : [1.6, 1.2, 1.2],
    /* low in the water the name is not mirrored any more: there it only broke into splinters */ SPLIT = tall ? 0 : .9;
  function n5(v) { return v.toFixed(5); }
  var VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}', FS = `#version 300 es
precision highp float; precision highp int; uniform sampler2D uNear, uFar, uName, uBath, uLean, uSheet, uLow, uText; uniform vec2 uR, uAt, uSoft; uniform vec4 uRectN, uRectF, uRectL, uPic, uCam, uEye, uTicket, uBoxA, uBoxB; uniform vec3 uSpin, uMix, uLight; uniform vec4 uDim; uniform float uLag, uSink; out vec4 o;
/* uCam: x, y on the water, height, pitch. uEye: focal, centre of the view x, y (pixels from the top left), pixels for one unit. uRectN, uRectL, uRectF: the parts of the water that were drawn: under the form, under the name, all around.
   uPic: the picture of the name on the screen. uTicket: centre and half size of the ticket on the water, uSpin: its angle, its light, the middle of the water. uAt: where the middle of the ticket is on the screen, from the centre of the view: its two sides lean alike, wherever it is; and how much of its words is left.
   uSink: how far the water has come over the ticket. uBoxA, uBoxB: the words of the page, on the screen; uSoft: how far their shade spreads, how deep it is.
   uMix: how far the dark behind the edge has closed, how far the name has risen, how far the scene has come to rest. uLight: how much of the night is left, lit water, sheen */
const float HZ=${n5(HZ)}, F=${n5(FOCAL)}, HIGH=${n5(HIGH)}, SHORE=${n5(SHORE)}, UNIT=${n5(UNIT)}, WIDE=${n5(WIDE)}, TALL=${n5(TALL)}, EDGE=${n5(EDGE)}; const vec2 CAM=vec2(${n5(CAM[0])},${n5(CAM[1])}), LAY=vec2(-.1499939,.0899963); const vec4 BATH=vec4(${BATH.map(n5)}); const vec3 N=vec3(10./255.);
vec3 enc(vec3 c){ return mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c)); } vec3 lin(vec3 c){ return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c)); }
float h1(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float vn(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float swell(vec2 p){ return vn(p*2.1+3.)*.6+vn(p*4.7+11.)*.28+vn(p*11.+5.)*.12; }
float half_(float x){ float t=1./(1.+.3275911*abs(x)); float e=1.-t*(.254829592+t*(-.284496736+t*(1.421413741+t*(-1.453152027+t*1.061405429))))*exp(-x*x); return .5+.5*sign(x)*e; }
float shade(vec2 f,vec4 b){ vec2 s=vec2(1.41421356*uSoft.x); return (half_((f.x-b.x)/s.x)-half_((f.x-b.z)/s.x))*(half_((f.y-b.y)/s.y)-half_((f.y-b.w)/s.y)); }
/* when the water comes to each point of the ticket: by its lower edge, the left corner first, in four uneven tongues, as in the film */
float tongue(vec2 u,vec4 k){ float x=(u.x-k.x-k.y*u.y)/k.z; return k.w*exp(-x*x); }
float reach(vec2 u){ u.y=1.-u.y; return u.y+.15*u.x+.012*sin(u.x*23.+u.y*9.)-(tongue(u,vec4(.12,.10,.15,.11))+tongue(u,vec4(.38,-.06,.11,.06))+tongue(u,vec4(.64,.08,.14,.12))+tongue(u,vec4(.90,-.02,.10,.06)))*smoothstep(-.05,.40,u.y)*(1.15-.6*u.y); }
/* what the water mirrors: a long low window far behind the bath, and next to nothing above */
vec3 sky(vec3 d){ float win=exp(-pow((d.z-.17)/.085,2.))*exp(-pow((d.x+.18)/.55,2.)), high=exp(-pow((d.z-.62)/.3,2.))*.05; return vec3(.72,.84,1.)*(win*1.5+high); }
/* the name, standing at the far edge: x from the middle, height above the water. What has not risen yet is under it */
float name(float x,float z,float lod){ z+=(1.-uMix.y)*TALL; vec2 n=vec2(.5+F*x/SHORE*UNIT/WIDE,HZ-F*(z-HIGH)/SHORE*UNIT); return clamp((textureLod(uName,n,lod).r-N.r)/(.88-N.r),0.,1.)*step(z,TALL); }
void main(){
  vec2 f=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y), q=vec2(f.x-uEye.y,uEye.z-f.y)/uEye.w; float cp=cos(uCam.w), sp=sin(uCam.w);
  vec3 d=vec3(q.x,uEye.x*cp+q.y*sp,-uEye.x*sp+q.y*cp), col=lin(N); float t=uCam.z/max(-d.z,.004), wet=step(d.z,-.004); vec2 g=d.xy*t, p=vec2(uCam.x+g.x,uCam.y-g.y), px=dFdx(p), py=dFdy(p); float foot=length(py), dist=length(vec3(g,uCam.z)), back=EDGE-p.y;
  /* the ticket opens the water around it wherever it goes, as it does under the form */
  vec2 e=vec2((q.x-uAt.x)*t,p.y-uTicket.y), ex=dFdx(e), ey=dFdy(e), v=p; float ct=cos(uSpin.x), st=sin(uSpin.x); e=vec2(ct*e.x+st*e.y,ct*e.y-st*e.x); vec2 a=abs(e)-uTicket.zw, am=max(a,0.); float ad=length(am); if(ad>0.&&ad<uDim.w*11.&&uSink<1.5){ /* once the ticket is under, the water closes where it was */ float hold=uSink<-.1?1.:smoothstep(-.34,-.02,reach(clamp(e/(2.*uTicket.zw)+.5,0.,1.))-uSink); vec2 n=sign(e)*am/ad; v-=vec2(ct*n.x-st*n.y,st*n.x+ct*n.y)*uDim.w*hold*mix(smoothstep(0.,.08,p.y),1.,smoothstep(0.,.2,uDim.z))*exp(-ad/(uDim.w*1.6)); }
  vec2 un=(v-uRectN.xy)/uRectN.zw, uf=(v-uRectF.xy)/uRectF.zw, uw=(v-uRectL.xy)/uRectL.zw; vec3 tn=textureGrad(uNear,un,px/uRectN.zw,py/uRectN.zw).rgb, tf=textureGrad(uFar,uf,px/uRectF.zw,py/uRectF.zw).rgb, tw=textureGrad(uLow,uw,px/uRectL.zw,py/uRectL.zw).rgb;
  vec2 bp=vec2(CAM.x+p.x-uSpin.z,CAM.y-SHORE+p.y-EDGE), ub=(bp-BATH.xy)/BATH.zw, gx=px/BATH.zw, gy=py/BATH.zw, ul=vec2(ub.x,clamp(ub.y,.004,.996)/3.); vec2 lx=vec2(gx.x,gx.y/3.), ly=vec2(gy.x,gy.y/3.), kx=lx, ky=ly;
  /* the lens of the picture: sharp on the red ring, softer behind it and before it */ float soft=1.+uDim.z*clamp(.0045*abs(dist-.78)/.78*F/max(dist,.05)*uEye.w*1.5,0.,9.); gx*=soft; gy*=soft; lx*=max(soft,1.6); ly*=max(soft,1.6);
  /* the picture may be narrower than the window: its water goes dark before its sides */ float px_=(f.x-uPic.x)/uPic.z, side=smoothstep(0.,.07,px_)*smoothstep(0.,.07,1.-px_);
  vec3 body=textureGrad(uBath,ub,gx,gy).rgb; vec3 lean=vec3(textureGrad(uLean,ul,lx,ly).r,textureGrad(uLean,ul+vec2(0.,1./3.),lx,ly).r,textureGrad(uLean,ul+vec2(0.,2./3.),kx*soft*.5,ky*soft*.5).r);
  if(wet>.5){
    /* the night: threads of paper on black. Where they come closer than a pixel and a half they go out; where the light falls, the lit rings take their place */
    vec2 m=min(un,1.-un)*uRectN.zw, m2=min(uw,1.-uw)*uRectL.zw; vec3 w=mix(tf,tw,smoothstep(0.,.05,min(m2.x,m2.y))); w=mix(w,tn,smoothstep(0.,.05,min(m.x,m.y))); float fin=smoothstep(0.,.12,min(min(uf.x,1.-uf.x)*uRectF.z,min(uf.y,1.-uf.y)*uRectF.w));
    float calm=1.-smoothstep(.0045,.0125,foot); vec2 lp=(bp-vec2(.92,.36))/vec2(.40,.24); float pool=exp(-dot(lp,lp));
    col+=max(vec3(0.),lin(w*(1.+.5*smoothstep(1.,1.5,p.y)))-lin(N*1.02))*fin*calm*uLight.x*(1.-smoothstep(.03,.5,pool))*exp(-max(0.,dist-1.7)*.95);
    /* the lit water: its ink from straight above, and what its surface mirrors from here */
    vec3 dir=normalize(d); vec2 sw=swell(bp+LAY)-vec2(swell(bp+LAY+vec2(.02,0.)),swell(bp+LAY+vec2(0.,.02))); sw=vec2(-sw.x,sw.y)*.5; sw/=1.+length(sw)*.6; vec2 gr=sw+(lean.xy-.5)/.35*mix(1.,.6,uDim.z)*step(0.,ub.x)*step(ub.x,1.)*step(0.,ub.y)*step(ub.y,1.);
    vec3 n=normalize(vec3(-gr,1.)); float c=clamp(-dot(dir,n),0.,1.), fr=.02+.98*pow(1.-c,5.), ed=smoothstep(0.,.05,min(min(ub.x,1.-ub.x),min(ub.y,1.-ub.y)));
    vec3 ub_=lin(body); ub_*=mix(vec3(1.),vec3(${RED.map(n5).join(',')}),smoothstep(.5,.85,1.-ub_.g/max(ub_.r,.004))); vec3 lit=ub_*1.3*2.7*ed*mix(1.,smoothstep(-.07,.13,bp.y),uLight.x)*uLight.y+sky(reflect(dir,n))*fr*1.15*(pool*.85+.15)*uLight.z*(1.-lean.z*.35);
    float ny=HZ+F*HIGH/max(EDGE+SHORE-p.y,.02)*UNIT-uLag;
    if(back<0.&&uMix.y>0.){ vec3 r=reflect(dir,normalize(vec3(-gr*vec2(.35,1.),1.))); if(r.y>1e-4){ float k=-back/r.y, z=r.z*k; if(z>0.) lit+=vec3(1.306,1.224,1.057)*.82*smoothstep(0.,.012,z)*name(p.x+r.x*k-uSpin.z,z,2.4)*mix(.06,1.,pow(1.-c,2.2))*1.15*(1.-min(1.,lean.z*1.35)*.8)*(1.-${n5(SPLIT)}*smoothstep(.82,.90,ny)); } }
    /* towards the eye the light goes down, as in the picture */
    /* the dark of the foot comes up with the words that stand on it */ float dn=1.-smoothstep(${n5(FALL[0])},${n5(FALL[1])},ny); dn=dn*dn*(3.-2.*dn); dn*=1.-clamp((ny-uDim.x)/(uDim.y-uDim.x),0.,1.)*uDim.z; lit*=dn*mix(1.,side,uDim.z); lit=lit*(1.+lit*.09)/(1.+lit*.72); col+=lit;
    /* under the words the water is darker, without an edge */
    float dark=1.-(1.-uSoft.y*shade(f,uBoxA))*(1.-uSoft.y*shade(f,uBoxB)); if(dark>.001) col=lin(mix(enc(col),N,dark));
    /* the ticket on the water, and its shadow */
    vec2 a2=abs(e-vec2(.007,.013))-uTicket.zw+.006; float sd=length(max(a2,0.)), near_=length(am); col*=1.-uSpin.y*(1.-smoothstep(.1,.9,uSink))*(.34*exp(-near_/.0035)+.30*exp(-sd*sd/.0008)+.08*exp(-sd*sd/.012));
    float ew=max(length(vec2(ct*ex.x+st*ex.y,ct*ey.x+st*ey.y)),1e-5), eh=max(length(vec2(ct*ex.y-st*ex.x,ct*ey.y-st*ey.x)),1e-5), in_=clamp(.5-a.x/ew,0.,1.)*clamp(.5-a.y/eh,0.,1.);
    if(in_>0.&&uSink<1.5){ vec2 us=e/(2.*uTicket.zw)+.5; vec2 g1=vec2(ct*ex.x+st*ex.y,ct*ex.y-st*ex.x)/(2.*uTicket.zw), g2=vec2(ct*ey.x+st*ey.y,ct*ey.y-st*ey.x)/(2.*uTicket.zw); vec3 pa=textureGrad(uSheet,us,g1,g2).rgb; if(uAt.y>0.) pa=mix(pa,vec3(18.,17.,15.)/255.,textureGrad(uText,us,g1,g2).r*uAt.y); float dry=1., line_=0.; vec3 sheet_=lin(pa)*uSpin.y;
      /* the front has a body: the paper is still seen through the first sixty points of it, it shades the paper just before it, and its round edge catches the lamp */
      if(uSink>-.1){ float F0=reach(us), pt=uR.y/900., run=(F0-uSink)/max(length(vec2(reach(us+g1),reach(us+g2))-F0),1e-5)/pt; dry=smoothstep(-.7,.7,run); sheet_*=1.-.30*exp(-max(run,0.)/3.); dry+=(1.-dry)*.27*pow(clamp(1.+run/80.,0.,1.),1.5); line_=.5*exp(-(run+1.)*(run+1.)/1.4)*smoothstep(-.1,-.02,uSink); }
      col=mix(col,sheet_,in_*dry); col+=vec3(.80,.78,.73)*line_*in_*uSpin.y; }
    /* behind the name the water goes into the dark: from far away first, then up to its feet. What floats there goes with it */
    if(back>0.) col=mix(lin(N),col,exp(-back*uMix.x));
  }
  vec3 c3=enc(col);
  if(d.y>0.){ float k=(uCam.y-EDGE)/d.y, z=uCam.z+d.z*k; if(k>0.&&uMix.y>0.){ float zz=z+(1.-uMix.y)*TALL, x=uCam.x+d.x*k-uSpin.z; vec2 n=vec2(.5+F*x/SHORE*UNIT/WIDE,HZ-F*(zz-HIGH)/SHORE*UNIT); vec3 l=texture(uName,n).rgb; float up=clamp(z/max(fwidth(z),1e-6)+.5,0.,1.), a=clamp((l.r-N.r)/(.88-N.r),0.,1.)*step(zz,TALL)*up; c3=mix(c3,max(l,vec3(0.)),a); } }
  /* at rest the picture itself takes over: same water, same place, more light in it */
  vec2 pn=(f-uPic.xy)/uPic.zw; if(uMix.z>0.){ vec3 l=N; if(pn.x>0.&&pn.x<1.&&pn.y<1.&&pn.y>0.) l=mix(N,texture(uName,pn).rgb,side); l=mix(l,N,clamp((pn.y-uDim.x)/(uDim.y-uDim.x),0.,1.)); c3=mix(c3,l,uMix.z); }
  o=vec4(c3+(h1(f+.5)-.5)/255.,1.); }`;

  /* the context is opened when its turn comes: opened with the page, it kept the first picture waiting */
  var p, u = {}, par, held = [], aniso, MAX = 1;
  function open() {
    gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return false; aniso = gl.getExtension('EXT_texture_filter_anisotropic'); if (aniso) MAX = Math.min(16, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT));
    p = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (z) { var x = gl.createShader(z[0]); gl.shaderSource(x, z[1]); gl.compileShader(x); gl.attachShader(p, x); }); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); par = gl.getExtension('KHR_parallel_shader_compile');
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.viewport(0, 0, cv.width, cv.height); return true;
  }
  function linked() { return new Promise(function (ok, no) { var n = 0; (function wait() { if (par && n++ < 300 && !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) return setTimeout(wait, 30); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return no(gl.getProgramInfoLog(p) + gl.getShaderInfoLog(gl.getAttachedShaders(p)[1])); gl.useProgram(p); ['uNear', 'uFar', 'uName', 'uBath', 'uLean', 'uSheet', 'uLow', 'uText'].forEach(function (n, i) { gl.uniform1i(gl.getUniformLocation(p, n), i); }); ['uR', 'uRectN', 'uRectF', 'uPic', 'uCam', 'uEye', 'uTicket', 'uSpin', 'uMix', 'uLight', 'uDim', 'uRectL', 'uBoxA', 'uBoxB', 'uSoft', 'uAt', 'uLag', 'uSink'].forEach(function (n) { u[n] = gl.getUniformLocation(p, n); }); ok(); })(); }); }
  function texture(unit, source, later) { var t = gl.createTexture(), W = source.width, H = source.height, y = 0; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(W, H))) + 1, gl.RGBA8, W, H); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, MAX);
    /* a picture this large is handed over in strips, one per frame: whoever is scrolling at that moment feels nothing. Whoever waits for the scene gets larger ones */
    return new Promise(function (done) { (function go() { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); if (y >= H) { gl.generateMipmap(gl.TEXTURE_2D); if (source.close) source.close(); if (later) { finer[unit] = t; look(1); } else put(unit, t); return done(); } var strip = hurry && ready < 2 ? 640 : 160, h = Math.min(strip, H - y); if (source.data) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, W, h, gl.RGBA, gl.UNSIGNED_BYTE, source.data, y * W * 4); else { gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, W, h, gl.RGBA, gl.UNSIGNED_BYTE, source); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); } y += strip; requestAnimationFrame(go); })(); }); }
  /* a finer picture of the same water takes its place while the scene is not seen */
  var hurry = false, finer = []; function put(unit, t) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); if (held[unit]) gl.deleteTexture(held[unit]); held[unit] = t; }

  /* the two parts of the page share one ground */
  var home = [water, pic].map(function (e) { return [e, e.parentNode, e.nextSibling]; });
  /* a browser that opens no context: the form, then the name, as in the page itself */
  function back() { removeEventListener('scroll', rolled); home.reverse().forEach(function (h) { h[1].insertBefore(h[0], h[2]); }); [night, plate, live].forEach(function (e) { e.remove(); }); foot.classList.remove('is-one'); start.classList.remove('is-over', 'is-bare'); s = want = 0; }
  foot.classList.add('is-one'); start.classList.add('is-over'); var night = layer('foot__night', water), plate = layer('foot__plate', null, pic), live = layer('foot__live', cv, cn), stage = night.firstChild; foot.prepend(night, plate, live);
  function measure() {
    var W = innerWidth, H = document.documentElement.clientHeight, SH = start.offsetHeight; H = Math.min(H, SH); water.dataset.unit = H; foot.style.setProperty('--sh', SH + 'px'); foot.style.setProperty('--vh', H + 'px'); foot.style.setProperty('--travel', Math.round(H * TRAVEL) + 'px'); foot.style.setProperty('--words', words.offsetHeight + 'px');
    var k = Math.min(2, devicePixelRatio || 1) * Math.min(1, 2100 / W); if (cv.width !== Math.round(W * k) || cv.height !== Math.round(H * k)) { cv.width = Math.round(W * k); cv.height = Math.round(H * k); cn.width = cv.width; cn.height = cv.height; xn = null; if (gl) gl.viewport(0, 0, cv.width, cv.height); }
    var t = getComputedStyle(sheet), m = new DOMMatrix(t.transform === 'none' ? '' : t.transform), lean = Math.atan2(m.b, m.a), a = stage.getBoundingClientRect(), b = img.getBoundingClientRect(), f = pic.getBoundingClientRect(), c = sheet.offsetParent.getBoundingClientRect(), v = start.getBoundingClientRect(), up = SH - H, fh = f.height || 1;
    G = { lean: lean, W: W, H: H, SH: SH, up: up, k: k, top: start.offsetTop + SH - H, pic: [b.left - a.left, b.top - a.top - up, b.width, b.height], dim: [(f.top + (parseFloat(getComputedStyle(pic, '::after').top) || fh * .7) - b.top) / b.height, (f.bottom - b.top) / b.height], foot: Math.max(0, ...[].slice.call(form.querySelectorAll(sheet.classList.contains('is-sent') ? '.done > *' : '.form__do')).map(function (e) { return e.getBoundingClientRect().bottom - v.top - up; })), sheet: [c.left - v.left + sheet.offsetLeft, c.top - v.top + sheet.offsetTop - up, sheet.offsetWidth, sheet.offsetHeight] }; foot.style.setProperty('--edge', Math.round(G.foot + G.up + 6) + 'px'); /* the lowest of what leaves, and the top of the name */ G.low = Math.max(G.foot, G.sheet[1] + G.sheet[3]); G.name = G.pic[1] + G.pic[3] * (LINE - NAME);
    /* the shade under the words is the one of the style sheet: the same boxes, spread the same way */
    var z = getComputedStyle(start), grow = parseFloat(z.getPropertyValue('--calm-grow')) || 0; G.soft = (parseFloat(z.getPropertyValue('--calm')) || 0) / 2; G.box = [head, form].map(function (e) { var r = e.getBoundingClientRect(), q = getComputedStyle(e, '::before'); /* it stands two screens to the left of its shadow */ return [r.left - v.left + parseFloat(q.left) + 2 * innerWidth - grow, r.top - v.top - up - grow, r.right - v.left - parseFloat(q.right) + 2 * innerWidth + grow, r.bottom - v.top - up + grow]; });
    /* the words stand under the sheet: it leaves with them, as long as they do. The eye goes down once the words have left the lower third of the screen */
    G.under = form.getBoundingClientRect().top - v.top - up > G.sheet[1] + G.sheet[3] * .8; G.from = Math.max(tall && !G.under ? .13 : .05, Math.min(.36, (G.foot / H - 2 / 3) / TRAVEL));
  }
  /* the eye at a given moment: at first it is above the water and goes up it at the pace of the page; then it stands back and comes down, until it looks at the edge of the lit rings from close to the water */
  var TO = .78, /* the ticket goes under before the first letter comes out */ SUNK = tall ? [.16, .60] : [.16, .57]; function sunk(s) { return mix(-.1, 1.55, walk((s - SUNK[0]) / (SUNK[1] - SUNK[0]))); } function walk(v) { v = clamp(v); return mix(v, v * v * (3 - 2 * v), .5); }
  function eye(s, out) {
    var A = G.from, u = clamp((s - A) / (TO - A)), e = u * u * u * (u * (u * 6 - 15) + 10), sin = Math.cos(Math.PI / 2 * Math.pow(e, .8)), D = mix(FOCAL, SHORE * .9, e), y0 = .5 + A * TRAVEL, run = (TO - A) * TRAVEL, end = EDGE + SHORE * .1, u2 = u * u, u3 = u2 * u, T = u > 0 ? (2 * u3 - 3 * u2 + 1) * y0 + (u3 - 2 * u2 + u) * run + (3 * u2 - 2 * u3) * end : .5 + out;
    return { f: FOCAL, h: D * sin + HIGH * (1 - sin), a: Math.asin(sin), x: G.W / 2 / G.H, y: T + D * Math.sqrt(1 - sin * sin), px: G.W / 2, py: mix(G.H / 2, G.pic[1] + G.pic[3] * HZ, e), unit: mix(G.H, G.pic[3] * UNIT, e), e: e };
  }
  /* who is seen. As long as the scene is not there, the picture of the page comes by itself once the words have left its place, and goes when they come back.
     The scene takes over where nothing jumps: before it begins, at the end, where it is that same picture, or, in between, once the page is at rest, by melting in over what is there */
  var lead = false, melting = null, shown = false, later = 0;
  function show(v, cut) { if (v === shown) return; shown = v; plate.classList.toggle('is-cut', cut); plate.classList.toggle('is-on', v); }
  /* what the water does has a pace of its own: however fast the page is scrolled, the ticket goes under and the name comes out in a third of a second at least, one after the other, and the picture at rest waits for the name to be in its place. The places stay those of the page */
  var pace = null; function follow(a, to, dt, w) { var d = a.x - to, k = (a.v + w * d) * dt, e = Math.exp(-w * dt); a.v = (a.v - w * k) * e; a.x = to + (d + k) * e; }
  function flow(sink, up) {
    var now = performance.now(), dt; /* a leap of the page lands on a finished picture; whoever scrolls before its melt is over does not */ if (!pace || Math.abs(s - pace.s) > .3 && document.documentElement.classList.contains('is-leaping')) { pace = { s: s, sink: { x: sink, v: 0 }, up: { x: up, v: 0 }, rest: { x: up > .998 ? 1 : 0, v: 0 }, t: now }; return; }
    dt = Math.min(.05, (now - pace.t) / 1000); pace.t = now; pace.s = s; up *= 1.004; var rest = pace.up.x > .998 ? 1.004 : 0; follow(pace.sink, sink, dt, tall ? 6 : 8); follow(pace.up, up * step(1, 1.25, pace.sink.x), dt, 13); follow(pace.rest, rest, dt, 18);
    if (Math.abs(pace.sink.x - sink) + Math.abs(pace.up.x - up) + Math.abs(pace.rest.x - rest) > .002 && !raf) raf = requestAnimationFrame(loop);
  }
  function draw() {
    var H = G.H, out = Math.max(0, scrollY - G.top) / H, begun = s > .0005, last = s > .998 && !(lead && pace && pace.rest.x < 1), clear = begun && (s > .97 || G.low - out * H < G.name - 24);
    if (!begun) { pace = null; if (melting) melting(); } if (!lead && ready > 1 && !stale) { var idle = performance.now() - moved; if (!begun || last || !clear && idle > 150) { lead = true; if (begun) melt(last); } else if (!clear) { clearTimeout(later); later = setTimeout(draw, 170); } }
    var on = lead && begun, moving = on && (!last || !!melting); foot.classList.toggle('is-moving', moving); foot.classList.toggle('is-there', last); start.classList.toggle('is-leaving', on); start.classList.toggle('is-bare', clear && !lead); if (!lead) show(clear, false); else if (!melting) show(on, true);
    if (!moving) { finer.forEach(function (t, unit) { put(unit, t); }); finer = []; return; }
    var k = G.k, S = G.sheet, E = eye(s, out), A = G.from, ca = Math.cos(E.a), sa = Math.sin(E.a), hw = S[2] / 2 / H, hh = S[3] / 2 / H, cx = (S[0] + S[2] / 2) / H, cy = (S[1] + S[3] / 2) / H;
    /* where a line of the screen meets the water, and the other way round */
    function meets(row) { var v = (E.py / H - row) * H / E.unit, z = E.f * sa - v * ca; return z > .02 ? E.y - E.h * (E.f * ca + v * sa) / z : null; } function depth(y) { return (E.y - y) * ca + E.h * sa; }
    /* the ticket floats: beside the words it goes up a little more slowly than they do; above them it goes with them, its lower edge first */
    var ty; if (G.under) { ty = meets(cy + hh - out); ty = ty === null ? -99 : ty - hh; } else if (tall) { ty = meets(cy + hh - out); ty = mix(ty === null ? cy : ty - hh, cy, step(.2, .62, s)); } else { var lag = out - .15 * (1 - Math.exp(-out / .15)); ty = cy + come * .11 * (1 - Math.exp(-lag / .11)); }
    var z = depth(ty), tx = E.px + (cx - E.x) * E.f / z * E.unit, turn = G.lean * (1 - step(A, A + .22, s)), said = 1 - step(A - .02, A + .09, s);
    var shut = 2.6 * step(.48, .66, s) + 60 * Math.pow(step(.6, .92, s), 3), rise = clamp((s - .56) / .38), line = G.pic[1] + G.pic[3] * LINE, up = (1 - Math.pow(1 - rise, 1.7)) * step(0, .42, rise); flow(sunk(s), up); up = clamp(pace.up.x); if (up < .001) up = 0; /* the name never climbs into the words that are still leaving */ up = Math.min(up, clamp(1 - (NAME * G.pic[3] - (line - (G.foot - out * H) - 24)) / (TALL * FOCAL / SHORE * UNIT * G.pic[3])));
    gl.uniform2f(u.uR, cv.width, cv.height); gl.uniform4fv(u.uRectN, near); gl.uniform4fv(u.uRectF, far); gl.uniform4f(u.uCam, E.x, E.y, E.h, E.a); gl.uniform4f(u.uEye, E.f, E.px * k, E.py * k, E.unit * k); gl.uniform4f(u.uPic, G.pic[0] * k, G.pic[1] * k, G.pic[2] * k, G.pic[3] * k);
    gl.uniform4fv(u.uRectL, low); gl.uniform4f(u.uTicket, cx, ty, hw, hh); gl.uniform2f(u.uAt, (tx - E.px) / E.unit, said); gl.uniform3f(u.uSpin, turn, pace.sink.x < 1.5 ? mix(1, .7, step(A + .03, .6, s)) : 0, G.W / 2 / H); gl.uniform1f(u.uSink, pace.sink.x > -.098 ? pace.sink.x : -1); gl.uniform3f(u.uMix, shut, up, step(.955, .996, s) * clamp(pace.rest.x) * step(.994, .998, up)); gl.uniform3f(u.uLight, 1 - step(.66, .94, s), 1, step(.1, .5, s) * mix(1, .62, step(.55, .9, s))); gl.uniform4f(u.uDim, G.dim[0], G.dim[1], step(.35, .8, s), pool.push()); gl.uniform1f(u.uLag, Math.max(0, TRAVEL - out) * H / G.pic[3]);
    gl.uniform2f(u.uSoft, G.soft * k, CALM); G.box.forEach(function (b, i) { gl.uniform4f(i ? u.uBoxB : u.uBoxA, b[0] * k, (b[1] - out * H) * k, b[2] * k, (b[3] - out * H) * k); });
    /* with the name, two pictures: the one that holds it, from a little above the edge of the form down, and the water alone, from the top to a little under that edge */
    var named = up > 0, edge = G.foot - out * H, more = H * .4; foot.classList.toggle('is-named', named); if (!named) { gl.disable(gl.SCISSOR_TEST); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    else {
      var y0 = Math.round(clamp((edge - more) / H) * cv.height), h0 = cv.height - y0, h1 = Math.round(clamp((edge + more) / H) * cv.height); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, cv.width, h0); gl.drawArrays(gl.TRIANGLES, 0, 3); xn = xn || cn.getContext('2d', { alpha: false }); xn.drawImage(cv, 0, y0, cv.width, h0, 0, y0, cv.width, h0);
      if (h1 > 0) { gl.uniform3f(u.uMix, shut, 0, 0); gl.scissor(0, cv.height - h1, cv.width, h1); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    }
  }
  /* one position for the whole scene, the one of the page: the ticket, the water, the name and the form move in the same picture, at any speed and both ways */
  function loop() { raf = 0; s = want = where(); draw(); } function where() { return clamp((scrollY - G.top) / (G.H * TRAVEL)); }
  function rolled() { moved = performance.now(); look(); }
  function look(now) { want = where(); if ((now === 1 || want !== s || want > 0 && want < 1) && !raf) raf = requestAnimationFrame(loop); }

  /* there is one ticket. Its picture is taken from the sheet as it stands, every time something is written on it */
  var paper = null, seal = null; function picture(url) { return fetch(url).then(function (r) { return r.blob(); }).then(createImageBitmap); }
  function url(el) { return getComputedStyle(el).backgroundImage.replace(/^url\(["']?|["']?\)$/g, ''); }
  function print() {
    var w = G.sheet[2], h = G.sheet[3], q = Math.min(3, Math.max(1.5, G.k * 1.5), 2400 / h), c = document.createElement('canvas'), x = c.getContext('2d', { alpha: false, willReadFrequently: true }), copy = sheet.cloneNode(true); c.width = Math.round(w * q); c.height = Math.round(h * q);
    copy.removeAttribute('data-ticket'); copy.setAttribute('aria-hidden', 'true'); copy.className = 'sheet sheet--copy' + (sheet.classList.contains('is-sent') ? ' is-sent' : ''); copy.style.width = w + 'px'; copy.style.height = h + 'px'; stage.append(copy); var o = copy.getBoundingClientRect(), walk = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT), R = document.createRange(), node;
    x.drawImage(paper, 0, 0, c.width, c.height); var mark = $('.sheet__s', copy), b = mark.getBoundingClientRect(), z = Math.min(b.width / seal.width, b.height / seal.height), w2; w2 = document.createElement('canvas'); w2.width = c.width; w2.height = c.height; x.imageSmoothingQuality = 'high'; x.drawImage(seal, (b.left - o.left + (b.width - seal.width * z) / 2) * q, (b.top - o.top) * q, seal.width * z * q, seal.height * z * q); var flat = c; c = w2; x = c.getContext('2d', { alpha: false, willReadFrequently: true }); x.scale(q, q); x.textBaseline = 'alphabetic';
    while ((node = walk.nextNode())) { if (!node.data.trim()) continue; var cs = getComputedStyle(node.parentNode); if (+cs.opacity === 0 || +getComputedStyle(node.parentNode.closest('p, .hex__c') || node.parentNode).opacity === 0) continue; x.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; x.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing; x.fillStyle = '#fff'; var line = '', top = null, x0 = 0, up = x.measureText('x').fontBoundingBoxAscent;
      function put() { if (line.trim()) x.fillText(line.replace(/\s+$/, ''), x0 - o.left, top - o.top + up); line = ''; } for (var i = 0; i < node.length; i++) { R.setStart(node, i); R.setEnd(node, i + 1); var r = R.getClientRects()[0]; if (!r) continue; if (top === null || Math.abs(r.top - top) > r.height * .4) { put(); top = r.top; x0 = r.left; } line += node.data[i]; } put(); }
    copy.remove(); return texture(5, flat).then(function () { return texture(7, c); }).then(function () { stale = false; });
  }
  /* whoever comes here before the scene is ready scrolls over the picture of the page: the scene then melts in, whole, it does not cut. At the end it is the same picture: only what is left of the ticket melts away */
  function melt(last) {
    if (K.still.matches || !cv.animate) return; var t = 380, t0 = performance.now(), go = [sheet.animate({ visibility: ['visible', 'visible'], opacity: [1, 0] }, t)]; if (last) return; start.classList.add('is-late'); foot.classList.add('is-melting'); go.push(live.animate({ opacity: [0, 1] }, t));
    melting = function () { melting = null; go.forEach(function (a) { a.cancel(); }); start.classList.remove('is-late'); foot.classList.remove('is-melting'); };
    /* the ticket of the scene starts where the one of the page is, and takes its own pace after that */
    come = 0; (function f() { var e = performance.now() - t0, k = clamp((e - t) / 700); if (melting && e >= t) melting(); come = k * k * (3 - 2 * k); draw(); if (k < 1) requestAnimationFrame(f); })();
  }
  var come = 1, wait = 0; function changed() { clearTimeout(wait); wait = setTimeout(function () { if (ready > 1) { measure(); print().then(draw); } }, 60); }
  window.KleroteEnd.g = function () { return G; };
  function prepare() {
    measure(); var a = G.W / G.H, c = a / 2, half = Math.min(2.4, a * .9 + .75), k = Math.min(2, devicePixelRatio || 1), /* the plate of the night starts at the top of the part, which can be higher than the screen */ U = G.up / G.H, wide = Math.min(2.5, a * 1.35 + .3), meet = [2 + U, 2.36 + U, 2.02 + U, 2.6 + U], lit = [CAM[0] - .95, CAM[1] - SHORE - EDGE - 1 - U]; near = [-.05, -.3, a + .1, 1.36]; low = [c - wide / 2, .9, wide, 1.45]; far = [c - half, -2.7, half * 2, 4.5];
    function part(r, w, ss) { return pool.field([r[0], r[1] + U, r[2], r[3]], w, ss, meet, lit); }
    var set = [[0, near, Math.min(3072, Math.round(near[2] * G.H * k * 1.25)), 24, .8], [6, low, Math.min(tall ? 1600 : 2880, Math.round(low[2] * Math.min(1500, G.H * k * 1.25))), 24, .5], [1, far, Math.min(tall ? 1600 : 2880, Math.round(far[2] * 620)), 20, .4]];
    /* the first time, a quick drawing of the three, so that the scene is there when it is asked for; the fine one is made after it, while nobody scrolls */
    function draft() { return set.reduce(function (before, f) { return before.then(function () { return part(f[1], Math.round(f[2] * f[4]), 4); }).then(function (m) { if (!m) throw 0; return texture(f[0], m); }); }, Promise.resolve()); }
    function fine(later) { var me = ++turn; return set.reduce(function (before, f) { return before.then(function () { return later && calm(); }).then(function () { return me === turn && part(f[1], f[2], f[3]); }).then(function (m) { return m && me === turn && texture(f[0], m, later); }); }, Promise.resolve()); }
    if (ready > 1) return fine(false).then(print).then(function () { look(); draw(); });
    return Promise.all([draft(), first]).then(function () { measure(); return print(); }).then(function () { ready = 2; s = want = where(); draw(); look(); fine(true).catch(console.error); });
  }
  var turn = 0; function calm() { return new Promise(function (ok) { (function wait() { if (performance.now() - moved > 900) return ok(); setTimeout(wait, 300); })(); }); }
  measure(); addEventListener('scroll', rolled, { passive: true });
  /* a field that is asked for while the scene has begun: the page comes back to the form, whole */
  form.addEventListener('focusin', function (e) { want = where(); if (want < .02 || e.target.matches('[data-done]')) return; var y = scrollY + e.target.getBoundingClientRect().top - 120; requestAnimationFrame(function () { scrollTo({ top: Math.min(G.top, y), behavior: 'smooth' }); }); });
  var small = tall ? '-s' : '', base = img.src.replace(/[^/]*$/, '');
  /* everything at once: the program is put together while the water is drawn and the pictures come. They are handed to the card one after the other */
  var first = null; function load() {
    img.loading = 'eager'; if (!open()) return back(); var line = linked(), shots = [[2, (img.decode ? img.decode().catch(function () {}) : Promise.resolve()).then(function () { return picture(img.currentSrc || img.src); })], [3, picture(base + 'bath.webp')], [4, picture(base + 'bath-lean' + small + '.webp')]];
    first = Promise.all([picture(url(sheet)), picture(url($('.sheet__s', sheet))), document.fonts.ready]).then(function (r) { paper = r[0]; seal = r[1]; return shots.reduce(function (before, p) { return before.then(function () { return p[1]; }).then(function (b) { return texture(p[0], b); }); }, line); });
    return prepare().then(function () { new MutationObserver(changed).observe(sheet, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'data-long'] }); }).catch(console.error);
  }
  var go = K.ahead(foot, load, '150% 0px');
  /* whoever is about to press a button that leads here finds the scene ready: it is made as soon as the button is looked at */
  K.$$('a[href="#start"]').forEach(function (a) { ['pointerenter', 'focus', 'pointerdown', 'click'].forEach(function (k) { a.addEventListener(k, function () { hurry = true; go(); }, { passive: true }); }); });
  var rt; new ResizeObserver(function () { clearTimeout(rt); rt = setTimeout(function () { if (ready > 1) prepare().catch(console.error); else measure(); look(); }, 160); }).observe(start);
};
