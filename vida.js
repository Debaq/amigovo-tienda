// La vida del amigovo que creaste: se guarda en este navegador y avanza con los días de verdad. Si no vienes te extraña, pero nunca se muere ni pierde lo que tiene.
import { lee, guarda } from "./comun.js";
const H = 36e5, K = "amigovo.vida", LARGO = { c: 40, j: 30, s: 20 }; // en cuántas horas se vacía cada cosa: cariño, juego, descanso
export const dia = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const entre = (v, a, b) => Math.max(a, Math.min(b, v)), deQuien = () => lee("amigovo.origen", null)?.fecha || 0;
export const ETAPAS = [["bebe", "Bebé", 0, .76], ["nino", "Niño", 2, .84], ["joven", "Joven", 5, .93], ["adulto", "Adulto", 10, 1], ["sabio", "Sabio", 20, 1.04]]; // en la web crece más rápido: por días en que lo cuidaste
export const TESOROS = [["una concha", 1], ["un botón", 1], ["una pluma", 1], ["una tuerca", 1], ["una llave", 1], ["una hoja seca", 1], ["una tapa de bebida", 1], ["un dado", 1], ["una moneda", 1], ["una bellota", 1], ["una estrella de mar", 1], ["un anillo", 1]].map(x => x[0]);
export function vida() { const v = lee(K, null); return v && v.de === deQuien() ? v : null; }
const graba = v => (guarda(K, v), v);
export function nacer() { const t = Date.now(); return vida() || graba({ de: deQuien(), nace: t, c: [55, t], j: [55, t], s: [80, t], dias: 0, ultimo: "", visto: "", gen: {}, diario: [[t, "Llegó a vivir a la isla."]], tesoros: {}, preg: ["", 0], hechas: [], hoy: ["", {}], enfermo: false }); }
export const nivel = (v, k) => entre(v[k][0] - (Date.now() - v[k][1]) / (LARGO[k] * H) * 100, 0, 100);
export const etapa = v => ETAPAS.findLastIndex(e => v.dias >= e[2]);
export function anota(txt) { const v = vida(); if (!v) return; v.diario = [[Date.now(), txt], ...v.diario].slice(0, 40); graba(v); }
function cambiaGen(v, g, n) { v.gen[g] = entre((v.gen[g] || 0) + n, -40, 40); }
// sube una necesidad. La primera vez del día cuenta como día cuidado; devuelve la etapa nueva si creció
export function cuida(k, n) {
  const v = vida(); if (!v) return null; const antes = etapa(v), h = dia(); v[k] = [entre(nivel(v, k) + n, 0, 100), Date.now()]; if (v.hoy[0] !== h) v.hoy = [h, {}];
  if (!v.hoy[1][k]) { v.hoy[1][k] = 1; if (k === "c") cambiaGen(v, "timidez", -1); if (k === "j") cambiaGen(v, "energia", 1); if (k === "s") cambiaGen(v, "energia", -1); } // el trato lo va cambiando de a poco
  if (v.ultimo !== h) { v.ultimo = h; v.dias++; } const ya = etapa(v); if (ya > antes) v.diario = [[Date.now(), `Creció: ahora es ${ETAPAS[ya][1].toLowerCase()}.`], ...v.diario]; graba(v); return ya > antes ? ETAPAS[ya] : null;
}
export const avisos = new Set(); // quien quiera enterarse de que creció
export function jugo(txt, n = 45) { if (!vida()) return; if (txt) anota(txt); const e = cuida("j", n); if (e) for (const f of avisos) f(e); }
export function responde(i, g, n) { const v = vida(), h = dia(); if (v.preg[0] !== h) v.preg = [h, 0]; v.preg[1]++; v.hechas = [...v.hechas, i].slice(-12); if (g) cambiaGen(v, g, n); graba(v); }
export const quedan = v => v.preg[0] === dia() ? Math.max(0, 3 - v.preg[1]) : 3;
export function sano() { const v = vida(); if (v?.enfermo) { v.enfermo = false; v.diario = [[Date.now(), "Lo llevaste al veterinario y se le pasó el resfrío."], ...v.diario]; graba(v); } }
// al volver a la isla: cuánto faltaste y qué encontró mientras tanto
export function vuelve() {
  const v = nacer(), h = dia(); if (v.visto === h) return null; const fuera = v.visto ? Math.round((new Date(h + "T12:00") - new Date(v.visto + "T12:00")) / 864e5) : 0; v.visto = h; const halla = [];
  for (let i = 0; i < (fuera > 2 ? 2 : 1); i++) { const faltan = TESOROS.map((_, j) => j).filter(j => !v.tesoros[j]), de = faltan.length ? faltan : TESOROS.map((_, j) => j).filter(j => !halla.includes(j)), x = de[Math.floor(Math.random() * de.length)]; v.tesoros[x] = (v.tesoros[x] || 0) + 1; halla.push(x); }
  if (fuera > 6) v.enfermo = true; v.diario = [[Date.now(), `${fuera > 1 ? `Pasó ${fuera} días solo. ` : ""}Encontró ${halla.map(x => TESOROS[x]).join(" y ")}.`], ...v.diario].slice(0, 40); graba(v); return { fuera, halla, enfermo: v.enfermo };
}
export function caracter(gen) { const v = vida(), r = { ...gen }; if (v) for (const k in v.gen) r[k] = entre(Math.round(r[k] + v.gen[k]), 0, 100); return r; }
