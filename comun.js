// Lo que comparten el creador y el veterinario.
import { PERSONAJES } from "./diseno.js";
export const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const lee = (k, x) => { try { return JSON.parse(localStorage.getItem(k)) ?? x; } catch { return x; } };
export const guarda = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const quienEs = d => d.nombre || Object.keys(PERSONAJES).find(n => { const p = PERSONAJES[n]; return p.cascaron === d.cascaron && JSON.stringify(Object.entries(p.piezas).sort()) === JSON.stringify(Object.entries(d.piezas).sort()); }) || "Tu Amigovo";
export function corazones(x, y, n = 6) {
  if (quieto()) return;
  for (let i = 0; i < n; i++) { const h = document.createElement("i"); h.className = "corazon"; h.style.cssText = `left:${x}px;top:${y}px;--x:${(Math.random() - .5) * 130}px;--r:${(Math.random() - .5) * 60}deg;--e:${.6 + Math.random() * .8};animation-delay:${i * 70}ms`; document.body.append(h); setTimeout(() => h.remove(), 1900); }
}
export function confeti(en, colores) {
  if (quieto()) return;
  for (let i = 0; i < 34; i++) { const c = document.createElement("i"); c.className = "trozo"; c.style.cssText = `left:${Math.random() * 100}%;background:${colores[i % colores.length]};--d:${2.2 + Math.random() * 1.8}s;--r:${Math.random() * 900 - 450}deg;animation-delay:${Math.random() * .7}s`; en.append(c); setTimeout(() => c.remove(), 5200); }
}
// Lo que dice cada parte del cuerpo al tocarla. Lo de adentro trae su texto en motor.js.
export const PIEZAS = { frente: "El frente del cuerpo", atras: "La tapa trasera", soporte: "El soporte de la energía", t_placa: "Tornillos de 2 x 8 mm", t_soporte: "Tornillos de 2 x 8 mm", t_tapa: "Tornillos de 2 x 8 mm", marco: "El marco de la pantalla", cascaron: "Su cascarón, se cambia sin herramientas", eje: "El eje que une las manos", palanca: "La palanca del eje", panel_derecha: "Los tres botones: sí, tal vez y no", panel_izquierda: "El costado liso, para usarlo con la otra mano", espalda: "Lo que lleva en la espalda", lado_derecha: "Una mano", lado_izquierda: "Una mano", abajo_derecha: "Una pata", abajo_izquierda: "Una pata", arriba_centro: "Su adorno de la cabeza", arriba_derecha: "Un encaje de la cabeza", arriba_izquierda: "Un encaje de la cabeza", abajo_centro: "La tapa de abajo" };
