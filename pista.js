// La pista de la montaña y cómo se corre. Sin dibujos: la misma semilla da siempre la misma pista, y una carrera se guarda como lo avanzado cada segundo.
export const LARGO = 15000, PASO = 1 / 60;
export function crearPista(semilla) { // cosas en el camino: s dónde, c carril (0 a 2), t qué es: p piedra, r piedra que rueda, l tronco, a pluma
  let q = (semilla % 2147483646) + 1; const r = () => (q = q * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 9; i++) r();
  const l = []; let ult = ""; for (let s = 950; s < LARGO - 650; s += 345 - 95 * s / LARGO + r() * 90) {
    let u = r(), k = u < .46 ? "p" : u < .66 ? "l" : u < .86 ? "r" : "a"; if (k === ult && k !== "p") k = "p"; ult = k; const c = Math.floor(r() * 3);
    if (k === "l") l.push({ s, c: -1, t: "l" }); if (k === "r") { s += 150; l.push({ s, c, t: "r" }); if (r() < .5) l.push({ s: s + 30, c: (c + 1 + Math.floor(r() * 2)) % 3, t: "p" }); }
    if (k === "a") { l.push({ s, c, t: "a" }); l.push({ s: s + 40, c: (c + 1) % 3, t: "p" }); } if (k === "p") { const dos = r() < .35 + .4 * s / LARGO; for (let i = 0; i < 3; i++) if (dos ? i !== c : i === c) l.push({ s, c: i, t: "p" }); }
  } return l.map((o, i) => ({ ...o, i }));
}
export const nueva = () => ({ s: 0, v: 0, c: 1, x: 1, y: 0, vy: 0, t: 0, libre: 0, impulso: 0, golpes: 0, usadas: new Set(), rueda: {}, muestras: [], ult: 0, fin: false });
export const mover = (e, d) => { e.c = Math.max(0, Math.min(2, e.c + d)); }, saltar = e => { if (e.y > 0) return false; e.vy = 440; e.y = .01; return true; };
export const donde = (o, e) => o.t === "r" && e.rueda[o.i] ? o.s - (e.t - e.rueda[o.i]) * 130 : o.s;
// avanza un paso; devuelve lo que pasó: "golpe", "pluma", "cima" o nada
export function avanza(e, pista) {
  if (e.fin) return null; let pasa = null; const tope = 335 + 130 * e.s / LARGO + (e.t < e.impulso ? 190 : 0); e.v += (tope - e.v) * (1 - Math.exp(-PASO * (e.v < tope ? 1.9 : 2.6))); const antes = e.s; e.s += e.v * PASO; e.t += PASO;
  const dx = e.c - e.x; e.x += Math.sign(dx) * Math.min(Math.abs(dx), PASO * 7.5); if (e.y > 0) { e.vy -= 1280 * PASO; e.y = Math.max(0, e.y + e.vy * PASO); }
  for (const o of pista) { if (o.s > e.s + 1100 || o.s < e.s - 500) continue; if (o.t === "r" && !e.rueda[o.i] && o.s - e.s < 700) e.rueda[o.i] = e.t; if (e.usadas.has(o.i)) continue; const s = donde(o, e); if (Math.abs(s - e.s) > 36 || o.c >= 0 && Math.abs(o.c - e.x) > .58) continue;
    if (o.t === "a") { e.usadas.add(o.i); e.impulso = e.t + 1.5; pasa = "pluma"; } else if (e.t > e.libre && (o.t !== "l" || e.y < 30)) { e.usadas.add(o.i); e.v = 70; e.libre = e.t + .9; e.impulso = 0; e.golpes++; pasa = "golpe"; } }
  if (Math.floor(e.t) > e.muestras.length) { e.muestras.push([e.s, e.c]); }
  if (e.s >= LARGO) { e.t -= (e.s - LARGO) / e.v; e.s = LARGO; e.fin = true; e.muestras.push([LARGO, e.c]); pasa = "cima"; } return pasa;
}
// ---- La carrera en el enlace: dos letras por segundo ----
export const empacar = m => { let a = 0; return m.map(([s, c]) => { const d = Math.max(0, Math.min(431, Math.round((s - a) / 2))); a += d * 2; return (d * 3 + c).toString(36).padStart(2, "0"); }).join(""); };
export function desempacar(txt) { if (!/^([0-9a-z]{2}){5,240}$/.test(txt)) return null; let a = 0; return txt.match(/../g).map(x => { const n = parseInt(x, 36); a += Math.floor(n / 3) * 2; return [a, n % 3]; }); }
export function fantasma(m, total, t) { // dónde iba en el segundo t
  if (t >= total) return { s: LARGO, x: m.at(-1)[1], fin: true }; const i = Math.min(m.length - 1, Math.floor(t)), [a, ca] = i ? m[i - 1] : [0, 1], [b, cb] = m[i], dur = i === m.length - 1 ? Math.max(.05, total - i) : 1, f = Math.min(1, (t - i) / dur), g = Math.min(1, Math.max(0, f * 3 - 1)); return { s: a + (b - a) * f, x: ca + (cb - ca) * g, fin: false };
}
export const reloj = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")},${Math.floor(t * 10 % 10)}`;
