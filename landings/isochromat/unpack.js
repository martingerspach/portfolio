/* Reads a stress field (tools/stress.py writes it): header, then deflated second differences. Runs as a worker so the page
   never waits for it; the bench can also call decode() directly where workers are refused. */
const F = new Float32Array(1), I = new Uint32Array(F.buffer);
const half = v => { F[0] = v; const x = I[0], s = x >>> 16 & 0x8000, e = (x >>> 23 & 255) - 112; return e <= 0 ? s : e >= 31 ? s | 0x7bff : s | e << 10 | x >>> 13 & 1023; };

export async function decode(buf) {
  const k = 4 + new DataView(buf).getUint32(0, true), o = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, k - 4)));
  const raw = new Uint8Array(await new Response(new Blob([new Uint8Array(buf, k)]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
  let at = 0; const planes = o.planes.map(({ n: [w, h], lo, hi, top }) => {
    const n = w * h, q = new Int32Array(n), a = new Float32Array(n), u = (hi - lo) / top;
    for (let i = 0; i < n; i++) { const z = raw[at + i] | raw[at + n + i] << 8; q[i] = (z >>> 1) ^ -(z & 1); }
    for (let i = w; i < n; i++) q[i] += q[i - w];
    for (let y = 0; y < h; y++) for (let x = 1; x < w; x++) q[y * w + x] += q[y * w + x - 1];
    for (let i = 0; i < n; i++) a[i] = lo + q[i] * u;
    at += 2 * n; return a;
  });
  const [sw, sh] = o.sn, [rw, rh] = o.planes[o.planes.length - 1].n, r = planes.pop(), s = planes.pop(), n = o.n[0] * o.n[1];
  const pair = i => { const t = new Uint16Array(n * 4); for (let c = 0; c < 4; c++) { const f = planes[i + c]; if (f) for (let j = 0; j < n; j++) t[j * 4 + c] = half(f[j]); } return t; };
  const S = new Uint16Array(sw * sh * 2);                                     // outline distance, and the relief brought up to the same grid
  for (let y = 0; y < sh; y++) {
    const v = Math.min(rh - 1.001, Math.max(0, (y + .5) * rh / sh - .5)), y0 = v | 0, fy = v - y0;
    for (let x = 0; x < sw; x++) {
      const u = Math.min(rw - 1.001, Math.max(0, (x + .5) * rw / sw - .5)), x0 = u | 0, fx = u - x0, j = y0 * rw + x0, i = y * sw + x;
      S[2 * i] = half(s[i]); S[2 * i + 1] = half((r[j] * (1 - fx) + r[j + 1] * fx) * (1 - fy) + (r[j + rw] * (1 - fx) + r[j + rw + 1] * fx) * fy);
    }
  }
  return { ...o, planes: null, f: planes, T0: pair(0), T1: planes.length > 4 ? pair(4) : null, S };
}

if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  try { const g = new OffscreenCanvas(1, 1).getContext('webgl2'); g?.getExtension('OES_texture_float_linear'); g?.getExtension('WEBGL_lose_context')?.loseContext(); } catch { /* the page asks for itself */ }
  self.postMessage({ id: 0 });
  self.onmessage = async ({ data: { id, buf } }) => {
  try {
    const o = await decode(buf);
    self.postMessage({ id, o }, [...o.f.map(a => a.buffer), o.T0.buffer, o.S.buffer, ...(o.T1 ? [o.T1.buffer] : [])]);
  } catch (e) { self.postMessage({ id, error: String(e) }); }
};
}
