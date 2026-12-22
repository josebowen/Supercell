// The storms. Kilometers and knots. x is east, y is north, h is height. The radar picture is sampled from this wind and rain field, gate by gate.
export const D = Math.PI / 180;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const mulberry = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v) * 2 - 1; };
export const fbm = (x, y) => vn(x, y) * 0.55 + vn(x * 2.1 + 7, y * 2.1) * 0.28 + vn(x * 4.3, y * 4.3 + 3) * 0.17;
export const vec = (deg) => [Math.sin(deg * D), Math.cos(deg * D)]; // compass heading, degrees clockwise from north
export const heading = (x, y) => ((Math.atan2(x, y) / D) + 360) % 360;
export const KT = 1.852 / 60; // km per minute for one knot
// ---------- one storm in its own frame: u is downwind (its motion), v is to the left of its motion
export const toLocal = (s, x, y) => { const [a, b] = vec(s.hd), dx = x - s.x, dy = y - s.y; return [dx * a + dy * b, -dx * b + dy * a]; };
const g2 = (u, v, a, b) => Math.exp(-(u * u) / (a * a) - (v * v) / (b * b));
function arc(u, v, r0, a0, a1, w) { // spiral band round the updraft, angles counterclockwise from downwind
  const r = Math.hypot(u, v); let a = Math.atan2(v, u) / D; if (a < 0) a += 360; const t = (a - a0) / (a1 - a0); if (t < -0.15 || t > 1.15) return 0; const rr = r0 * (1.12 - 0.3 * t), e = ss(-0.15, 0.05, t) * (1 - ss(0.9, 1.15, t)); return e * Math.exp(-(((r - rr) / w) ** 2));
}
export function dbz(s, x, y) {
  let [u, v] = toLocal(s, x, y); const k = s.size || 1; u /= k; v /= k; const n = fbm(x * 0.42 + s.id * 9, y * 0.42), m = fbm(x * 0.16 + 5, y * 0.16 + s.id * 3); u += n * 0.9; v += m * 1.6; let z;
  if (s.type === 'spin') { const core = 64 * g2(u - 6.5, v - 5, 6.4, 4), tail = 50 * g2(u - 15, v - 9.5, 14, 7.5), hook = 54 * arc(u, v, 3.1, 92, 292, 0.85), notch = 1 - 0.9 * g2(u - 2.2, v + 1.4, 2.9, 2.5) * (1 - clamp(hook / 40, 0, 1)); z = Math.max(core, tail, 30 * g2(u - 9, v - 7, 20, 12)) * notch; z = Math.max(z, hook, 46 * g2(u + 0.6, v - 4.4, 3, 2.4), 33 * g2(u, v, 2.5, 2.5)); }
  else if (s.type === 'burst') z = Math.max(70 * g2(u, v, 6.2, 5.2), 44 * g2(u - 4, v - 1, 12, 9));
  else z = Math.max(58 * g2(u - 4, v - 3, 6.6, 4.6), 42 * g2(u - 9, v - 5, 13, 8), 40 * arc(u, v, 4, 100, 215, 1.5)) * (1 - 0.35 * g2(u - 1, v + 2.5, 2.6, 2));
  return z + n * 6 + m * 3 - 3;
}
export function wind(s, x, y) { // storm-relative wind near the ground, knots, [east, north]
  const [u, v] = toLocal(s, x, y), r = Math.hypot(x - s.x, y - s.y) + 1e-3, dx = (x - s.x) / r, dy = (y - s.y) / r; let vt = 0, vr = 0; const fall = Math.exp(-((r / 17) ** 2));
  if (s.type === 'spin') vt = s.v * (r < s.rm ? r / s.rm : (s.rm / r) ** 0.85); else if (s.type === 'broad') vt = s.v * (r < s.rm ? r / s.rm : (s.rm / r) ** 0.8); else vr = s.v * (r < s.rm ? r / s.rm : (s.rm / r) ** 0.6);
  const [a, b] = vec(s.hd), infl = (s.type === 'burst' ? 7 : 11) * fall * ss(-6, 5, u - v * 0.4), back = s.type === 'spin' ? 12 * g2(u + 4, v + 2, 4, 5) : 0; // inflow toward the storm ahead of it, outflow behind the hook
  return [-dy * vt + dx * vr - a * infl + a * back, dx * vt + dy * vr - b * infl + b * back];
}
// ---------- radar
export const NAZ = 720, NR = 460, DR = 0.25;
export const cell = (sc, x, y) => { let b = null, d = 1e9; for (const s of sc.storms) { const q = Math.hypot(x - s.x, y - s.y); if (q < d) { d = q; b = s; } } return b; };
export function gate(sc, i, j, out = [0, 0]) { // reflectivity and storm-relative velocity at one gate. negative is toward the radar
  const az = ((i + 0.5) / NAZ) * 360, r = (j + 0.5) * DR, [ex, ey] = vec(az), x = sc.radar[0] + ex * r, y = sc.radar[1] + ey * r; let z = -9; for (const s of sc.storms) if (Math.hypot(x - s.x, y - s.y) < 46) z = Math.max(z, dbz(s, x, y)); z += (hash(i, j) - 0.5) * 4; out[0] = z; if (z < 14) { out[1] = NaN; return out; } const s = cell(sc, x, y), w = wind(s, x, y); out[1] = w[0] * ex + w[1] * ey + (hash(i + 991, j) - 0.5) * 5; return out;
}
export function scan(sc) { const Z = new Float32Array(NAZ * NR), Vv = new Float32Array(NAZ * NR), o = [0, 0]; for (let i = 0; i < NAZ; i++) for (let j = 0; j < NR; j++) { gate(sc, i, j, o); Z[i * NR + j] = o[0]; Vv[i * NR + j] = o[1]; } return { Z, V: Vv }; }
export const gateAt = (sc, x, y) => { const dx = x - sc.radar[0], dy = y - sc.radar[1], r = Math.hypot(dx, dy), i = Math.floor((heading(dx, dy) / 360) * NAZ) % NAZ, j = Math.floor(r / DR); return j < NR ? [i, j] : null; };
export const gatePos = (sc, i, j) => { const [a, b] = vec(((i + 0.5) / NAZ) * 360), r = (j + 0.5) * DR; return [sc.radar[0] + a * r, sc.radar[1] + b * r]; };
export function read(sc, R, x, y) { const g = gateAt(sc, x, y); if (!g) return null; const k = g[0] * NR + g[1]; return { z: R.Z[k], v: R.V[k], g, p: gatePos(sc, ...g) }; }
export function peaks(sc, R, s, rad = 7) { // strongest toward and away near a storm, smoothed over neighboring gates
  let a = null, b = null; for (let i = 0; i < NAZ; i++) for (let j = 2; j < NR - 2; j++) { const p = gatePos(sc, i, j); if (Math.abs(p[0] - s.x) > rad || Math.abs(p[1] - s.y) > rad || Math.hypot(p[0] - s.x, p[1] - s.y) > rad) continue; let t = 0, n = 0; for (const [q, w] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = R.V[((i + q + NAZ) % NAZ) * NR + j + w]; if (!Number.isNaN(v)) { t += v; n++; } } if (n < 4) continue; t /= n; if (!a || t < a.v) a = { v: t, p }; if (!b || t > b.v) b = { v: t, p }; } return { a, b, vrot: a && b ? (b.v - a.v) / 2 : 0 };
}
export function across(sc, p, q) { // 0 when the pair lies along the beam (spreading), 90 when it lies across it (turning). sign tells the direction of turn
  const m = [(p[0] + q[0]) / 2 - sc.radar[0], (p[1] + q[1]) / 2 - sc.radar[1]], d = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...m) * Math.hypot(...d) || 1, cr = (m[0] * d[1] - m[1] * d[0]) / l, dt = (m[0] * d[0] + m[1] * d[1]) / l; return { ang: Math.atan2(Math.abs(cr), Math.abs(dt)) / D, ccw: cr < 0, out: dt > 0 };
}
// ---------- the setting
export const NEED = 30; // knots. National Weather Service warning training: at 30 or more, with a supportive environment, a tornado warning is likely needed
export const CALLS = { spin: 'Strong rotation', broad: 'Weak rotation', burst: 'Winds spreading out' };
const NAMES = ['Harlan Mill', 'Dry Creek', 'Osage Bend', 'Fairlow', 'Kessler', 'Two Rivers', 'Bluestem', 'Marlow Junction', 'Cottonwood', 'Santa Rita', 'Ellis Grove', 'Red Fork'];
export function scene(seed) {
  const r = mulberry(seed), steer = 38 + r() * 26, sp = 32 + r() * 10, turn = 24 + r() * 12, radar = [[-6, -30], [30, -30], [-34, -6], [34, 8]][Math.floor(r() * 4)].map((v) => v + (r() - 0.5) * 6);
  const slots = [[-27, 15], [0, -4], [22, 21]].map(([x, y]) => [x + (r() - 0.5) * 6, y + (r() - 0.5) * 6]).sort(() => r() - 0.5), types = ['spin', 'burst', 'broad'];
  let storms = types.map((type, i) => ({ type, x: slots[i][0], y: slots[i][1], id: i + 1, size: type === 'spin' ? 1 : 0.92 + r() * 0.16 })); storms.sort((a, b) => a.x - b.x).forEach((s, i) => { s.name = 'ABC'[i]; });
  for (const s of storms) { if (s.type === 'spin') Object.assign(s, { hd: steer + turn, kt: sp * 0.78, v: 50 + r() * 20, rm: 1.1 + r() * 0.35 }); else if (s.type === 'broad') Object.assign(s, { hd: steer + (r() - 0.5) * 6, kt: sp, v: 17 + r() * 5, rm: 2.6 }); else Object.assign(s, { hd: steer + (r() - 0.5) * 6, kt: sp, v: 38 + r() * 9, rm: 3.1 }); }
  const S = storms.find((s) => s.type === 'spin'), track = path(S, r), towns = [], nm = NAMES.slice().sort(() => r() - 0.5), put = (x, y, pop, tag) => { towns.push({ name: nm[towns.length], x, y, pop, tag }); };
  const at = (hd, km, off) => { const [a, b] = vec(hd), [c, d] = vec(hd + 90); return [S.x + a * km + c * off, S.y + b * km + d * off]; }, len = S.kt * KT * 30;
  const p1 = track[Math.round(10 + r() * 3)], p2 = track[Math.round(22 + r() * 4)]; put(p1[0] + (r() - 0.5) * 0.6, p1[1] + (r() - 0.5) * 0.6, 1800 + Math.floor(r() * 2600), 'hit'); put(p2[0] + (r() - 0.5) * 0.6, p2[1] + (r() - 0.5) * 0.6, 3200 + Math.floor(r() * 5200), 'hit');
  put(...at(steer, len * (0.95 + r() * 0.25), 0), 9000 + Math.floor(r() * 9000), 'decoy'); put(...at(S.hd, len * 0.62, 11 + r() * 3), 5200 + Math.floor(r() * 5000), 'side'); for (let t = 0; towns.length < 9 && t < 200; t++) { const x = -42 + r() * 84, y = -26 + r() * 60; if (towns.every((q) => Math.hypot(q.x - x, q.y - y) > 9) && storms.every((q) => Math.hypot(q.x - x, q.y - y) > 7) && track.every((q) => Math.hypot(q[0] - x, q[1] - y) > 7) && Math.hypot(x - radar[0], y - radar[1]) > 5) put(x, y, 700 + Math.floor(r() * r() * 9000), 'far'); }
  return { seed, radar, steer, sp, storms, S, track, towns, past: [15, 10, 5].map((m) => { const [a, b] = vec(S.hd), w = (r() - 0.5) * 0.9; return [S.x - a * S.kt * KT * m + b * w, S.y - b * S.kt * KT * m - a * w, m]; }) };
}
function path(s, r) { const P = [], c = 2 + r() * 3, sg = r() < 0.5 ? -1 : 1, ph = r() * 6; let x = s.x, y = s.y; for (let m = 0; m <= 30; m++) { P.push([x, y]); const h = s.hd + sg * c * Math.sin((m / 30) * Math.PI) + 2 * Math.sin(m * 0.5 + ph), [a, b] = vec(h); x += a * s.kt * KT; y += b * s.kt * KT; } return P; }
// ---------- the warning: a box that opens out from the storm along an arrow
export function box(w) { const [a, b] = vec(w.hd), [c, d] = vec(w.hd + 90), P = (k, o) => [w.x + a * k + c * o, w.y + b * k + d * o], e = w.half + w.len * Math.tan(w.open * D); return [P(-w.half, -w.half), P(w.len, -e), P(w.len, e), P(-w.half, w.half)]; }
export const inside = (B, x, y) => { let c = false; for (let i = 0, j = B.length - 1; i < B.length; j = i++) { const [a, b] = B[i], [d, e] = B[j]; if (b > y !== e > y && x < ((d - a) * (y - b)) / (e - b) + a) c = !c; } return c; };
export const area = (B) => Math.abs(B.reduce((s, p, i) => { const q = B[(i + 1) % B.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
export const RURAL = 4; // people per square km outside towns
export function judge(sc, w) {
  const B = box(w), T = sc.track, cov = T.filter((p) => inside(B, p[0], p[1])).length / T.length, hit = sc.towns.filter((t) => T.some((p) => Math.hypot(p[0] - t.x, p[1] - t.y) < 1.6)), warned = sc.towns.filter((t) => inside(B, t.x, t.y)), A = area(B), ref = area(box(best(sc))), missed = hit.filter((t) => !warned.includes(t)), idle = warned.filter((t) => !hit.includes(t));
  return { cov, hit, warned, missed, idle, A, ref, ratio: A / ref, off: Math.abs(((w.hd - sc.S.hd + 540) % 360) - 180), people: Math.round(A * RURAL + warned.reduce((a, t) => a + t.pop, 0)), exposed: hit.reduce((a, t) => a + t.pop, 0), lead: hit.map((t) => { let k = 0, d = 1e9; T.forEach((p, i) => { const q = Math.hypot(p[0] - t.x, p[1] - t.y); if (q < d) { d = q; k = i; } }); return { t, min: k, ok: warned.includes(t) }; }), start: Math.hypot(w.x - sc.S.x, w.y - sc.S.y) };
}
export const best = (sc) => ({ x: sc.S.x, y: sc.S.y, hd: sc.S.hd, len: sc.S.kt * KT * 30 + 2, half: 3, open: 9 });
export const lazy = (sc, s) => ({ x: s.x, y: s.y, hd: sc.steer, len: sc.sp * KT * 30, half: 3, open: 9 });
// ---------- versions
const AB = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; export const newCode = () => Array.from({ length: 5 }, () => AB[Math.floor(Math.random() * AB.length)]).join('');
const seedOf = (t) => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
export const FAULTS = { storm: 'It is on the wrong storm', dir: 'It points the wrong way', wide: 'It is far bigger than it needs to be', ok: 'Nothing is wrong with it' };
export function good(seed) { for (let k = 0; k < 60; k++) { const sc = scene(seed + k * 7919), j = judge(sc, best(sc)), l = judge(sc, lazy(sc, sc.S)), xy = [...sc.track, ...sc.towns.map((t) => [t.x, t.y])]; if (j.cov === 1 && j.hit.length >= 2 && !j.missed.length && l.missed.length >= 1 && xy.every((p) => Math.abs(p[0]) < 48 && p[1] > -34 && p[1] < 44) && sc.storms.every((s) => Math.hypot(s.x - sc.radar[0], s.y - sc.radar[1]) > 17)) return sc; } return scene(seed); }
export function version(code) {
  code = (code || newCode()).toUpperCase().replace(/[^A-Z0-9]/g, '').padEnd(5, 'A').slice(0, 5); const h = seedOf(code), r = mulberry(h), sc = good(h % 1e9), s2 = good((h ^ 0x5bd1e995) >>> 1), fk = ['storm', 'dir', 'wide', 'ok'][Math.floor(r() * 4)], b = best(s2), w = fk === 'storm' ? { ...b, ...(({ x, y, hd }) => ({ x, y, hd }))(s2.storms.find((s) => s.type === 'burst')) } : fk === 'dir' ? { ...b, hd: s2.steer - 4 } : fk === 'wide' ? { ...b, half: 7, open: 30, len: b.len * 1.35 } : b;
  return { code, sc, tornado: r() < 0.55, audit: { sc: s2, w, fault: fk, j: judge(s2, w) } };
}
