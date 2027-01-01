// Lo que viaja de la web al aparato, en una línea. Lo lee firmware/amigovo/mudanza.h: si cambia aquí, cambia allá.
import { CARAS, colorDe, PERSONAJES } from "./diseno.js";
const hex = n => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0"), solo = c => String(c).replace("#", "").toLowerCase().padStart(6, "0").slice(0, 6), bytes = t => new TextEncoder().encode(t).length;
// En su pantalla caben 15 bytes: las tildes y la ñ ocupan dos
export function corto(nombre) { let s = ""; for (const c of String(nombre || "").trim()) { if (bytes(s + c) > 15) break; s += c; } return s.trim(); }
export function codigo(d, gen, cancion) {
  const t = ["m1", Object.keys(CARAS).indexOf(d.cara) + (d.cascaron === "pinguino" ? "1" : "0"), solo(colorDe(d, "cara")), solo(colorDe(d, "pico")), hex(gen.energia) + hex(gen.timidez) + hex(gen.travesura), cancion || "-",
    [...new TextEncoder().encode(corto(d.nombre))].map(b => b > 47 && b < 58 || b > 64 && b < 91 || b > 96 && b < 123 ? String.fromCharCode(b) : "%" + hex(b).toUpperCase()).join("")].join(".");
  return `${t}.${hex([...t].reduce((s, c) => s + c.charCodeAt(0), 0) & 255)}`;
}
// Los mismos cinco rasgos que le calcula el aparato
export function rasgos({ energia, timidez, travesura }) { const e = energia / 100, t = timidez / 100, v = travesura / 100, r = x => Math.max(.05, Math.min(.95, x)); return { Mimoso: r(.75 - .35 * v), Miedoso: r(t), Nocturno: r(.5 - .35 * (e - .5) + .2 * (t - .5)), "Glotón": r(.3 + .35 * v), "Juguetón": r(.6 * e + .4 * v) }; }
