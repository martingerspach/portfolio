/* The photographs of this page. Every view is set up on a reference frame, then cropped like `object-fit: cover`,
   so the stored picture and the live exposure fall on the same pixels at any size. The parts and pair 0417 in plain light are taken by another darkroom, tools/volume. */
export const NIGHT = [.00182, .00182, .00182];                                         // --night, in linear light
const lit = { gap: 8, amb: 0 };
export const DARK = { leak: [.0032, .0032, .0032], lift: NIGHT, sky: [.96, .96, .96] };
/* the first screen: its ground is one even value, the page's own night, so no step can show in it */
const OPENING = { ...DARK, leak: [0, 0, 0] };
/* and five details are retouched in the stored picture: the ghost rings on the top of the frame, the small rainbow that ended in a point beside them, a black hole beside the right lens, and two flat brown bands, along the left arm and above the right lens. The live print takes them from it, through soft ellipses:
   x, y of the middle, half axes (in widths of the picture), angle */
const RETOUCHED = { wide: [[.4195, .5325, .125, .06, -17], [.369, .58, .05, .026, -8], [.7105, .326, .034, .056, 0], [.0613, .882, .095, .024, -29], [.1822, .742, .095, .024, -26], [.303, .625, .09, .023, -22], [.715, .104, .066, .059, -36], [.79, -.01, .065, .071, -34]], tall: [[.48, .4285, .267, .125, -17], [.35, .448, .094, .052, -8], [.088, .494, .133, .046, -25], [.254, .462, .128, .055, -20]] };
export const opening = p => { queueMicrotask(() => retouch(p.cv)); return OPENING; };      // the microtask runs after the print and before the screen shows it
function retouch(cv) {
  const im = cv.parentElement.querySelector('img'), w = im.naturalWidth, h = im.naturalHeight, x = cv.getContext('2d'); if (!im.complete || !w) return im.addEventListener('load', () => retouch(cv), { once: true });
  const s = Math.max(cv.width / w, cv.height / h), X = (cv.width - w * s) / 2, Y = (cv.height - h * s) / 2;
  for (const [u, v, a, b, t] of RETOUCHED[w > h ? 'wide' : 'tall']) {
    const cx = Math.round(X + u * w * s), cy = Math.round(Y + v * h * s), R = Math.ceil(Math.max(a, b) * w * s * 1.3), c = Object.assign(document.createElement('canvas'), { width: 2 * R, height: 2 * R }), o = c.getContext('2d'), g = o.createRadialGradient(0, 0, 0, 0, 0, 1.3);
    g.addColorStop(0, '#000'); g.addColorStop(.77, '#000'); g.addColorStop(1, '#0000'); o.translate(R, R); o.rotate(t * Math.PI / 180); o.scale(a * w * s, b * w * s); o.fillStyle = g; o.fillRect(-1.3, -1.3, 2.6, 2.6);
    o.resetTransform(); o.globalCompositeOperation = 'source-in'; o.drawImage(im, X - cx + R, Y - cy + R, w * s, h * s); x.drawImage(c, cx - R, cy - R);
  }
}
const cover = (v, W, H, w, h) => { const s = Math.max(W / w, H / h); return { ...v, w: v.w * W / (w * s), crop: [1, 1, v.side || 0, (v.low || 0) * h * s / H] }; };      // low, side: how far under the middle of the screen, and to its left, the point looked at sits
const wide = (W, H) => W / H > .85;

/* the wide frame is 1980 x 900: a wide screen sees more of the pair on both sides, and never less above the bridge */
const SHOT = { load: [1, 1], x: 0, y: -16, w: 77, yaw: -.3, pitch: .95, roll: .48, dist: 84, aper: 2.4, focus: [-9.3, -13.3, 2.3] }, HERO = [{ ...SHOT, low: -.225 }, { ...SHOT, x: -8.6, y: -12.6, w: 37, low: -.14 }];
/* pool: the lamp under the light table. It lights the bridge and dies out before the upper right corner, where the header speaks: its words keep a contrast of 4.5 over every pixel (tools/head.py).
   amb: what the walls of the room send into the sides of the plastic. Without it, whatever the lamp does not reach is a black hole. */
export const hero = (W, H) => { const l = wide(W, H); return cover({ ...HERO[l ? 0 : 1], ...lit, amb: .07, room: 1.4, pool: l ? [-11, -11, 30, 29, 3, 0, 0] : [-1, 1, 38, 21, 2.4, 0, 0] }, W, H, ...(l ? [1980, 900] : [390, 844])); };
/* the name, moulded, at the foot of the page */
export const WORD = { x: 310.1, y: -37.5, w: 620.2, load: [1, .42], room: .8 };
