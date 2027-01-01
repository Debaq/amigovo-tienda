// La canción que cada persona le compone a su amigovo: dieciséis pasos, seis notas que siempre calzan entre sí, y un instrumento.
import { lee, guarda, quienEs, esc } from "./comun.js";
import * as Mu from "./musica.js";
const GRADOS = [1, 2, 3, 5, 6, 8], HZ = [523.25, 587.33, 659.25, 783.99, 880, 1046.5], COLORES = ["#B394E6", "#7DB3E8", "#8FD6A6", "#FFC247", "#FF9F6B", "#FF7A8C"];
export const VOCES = [["kalimba", "Kalimba"], ["flauta", "Flauta"], ["cajita", "Caja de música"], ["chip", "Videojuego"]];
export const valida = t => typeof t === "string" && /^[0-6]{16}[0-3]$/.test(t) && /[1-6]/.test(t.slice(0, 16)) ? t : null;
const melodia = t => { let largo = 9; const s = [...t.slice(0, 16)].map(c => { if (+c) { largo = 0; return GRADOS[c - 1]; } return ++largo < 3 ? "-" : "."; }); return s.slice(0, 8).join(" ") + " | " + s.slice(8).join(" "); };
export function registrar(k, t, de) {
  const m = melodia(t), i = VOCES[t[16]][0], dos = `${m} | ${m}`;
  Mu.CANCIONES[k] = { n: `La de ${de}`, bpm: 104, tono: 0, div: 2, pulsos: 4, swing: .08,
    voces: { mel: { i, v: i === "chip" ? 1.3 : i === "flauta" ? .7 : .95, o: i === "chip" ? -12 : 0 }, mel2: { i: i === "flauta" ? "vibra" : "silbo", v: .35 }, arp: { i: "cuerda", p: "0 2 1 3 2 1 3 2", v: .4 }, ac: { i: "cuerda", p: ". . x - . . x -", v: .28 }, bajo: { i: "bajo", p: "1 - - 1 5 - - .", v: .75 }, pad: { i: "colchon", v: .32 }, bat: { k: "x...x...", p: "..x...x.", h: ".x.x.x.x", v: .45 } },
    sec: { A: { ac: "C Am7 F C", mel: dos }, B: { ac: "F C Am7 G", mel: dos } },
    forma: ["A mel arp", "A mel arp bajo pad", "B mel arp bajo pad bat", "A mel mel2 ac bajo bat", "B mel mel2 arp bajo pad", "A mel ac bajo bat"] };
  Mu.recargar(k);
}
export const suya = () => valida(lee("amigovo.cancion", null));
// Las que aprendió de visitas: t la melodía, de quien la inventó, v por cuántos Amigovos pasó hasta llegar aquí
export const aprendidas = () => lee("amigovo.aprendidas", []).filter(x => x && valida(x.t));
export function aprender(t, de, v) { guarda("amigovo.aprendidas", [{ t, de, v }, ...aprendidas().filter(x => x.t !== t)].slice(0, 12)); registrarTodas(); }
function registrarTodas() { for (const k in Mu.CANCIONES) if (/^ap\d/.test(k)) delete Mu.CANCIONES[k]; aprendidas().forEach((x, i) => registrar("ap" + i, x.t, esc(x.de))); if (/^ap/.test(Mu.cual().fijada || "")) Mu.fijar(null); }
export const notasDe = t => [...t.slice(0, 16)].filter(c => +c).map(Number);
export const cantar = n => Mu.tono(HZ[n - 1], .45);
export { COLORES as TONOS };
// en el enlace: la melodía y, si no es de quien viaja, quién la inventó y por cuántos pasó
export const empacar = x => `c${x.t}${x.de ? `-${x.v}-${encodeURIComponent(x.de).replace(/\./g, "%2E")}` : ""}.`;
export function desempacar(t, v, de) { if (!valida(t)) return null; try { return { t, v: Math.min(999, +v || 0), de: de ? decodeURIComponent(de).slice(0, 24) : "" }; } catch { return { t, v: 0, de: "" }; } }
export function cargarSuya(d) { registrarTodas(); const t = suya(); if (t) registrar("suya", t, d ? esc(quienEs(d)) : "tu Amigovo"); return !!t; }
const inventa = () => { let n = 2 + Math.floor(Math.random() * 3), s = ""; const ritmo = ["1001001010101000", "1010100010101000", "1000101010010100", "1001010010010010"][Math.floor(Math.random() * 4)]; for (let i = 0; i < 16; i++) { if (ritmo[i] === "1") { n = Math.max(1, Math.min(6, n + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)])); s += n; } else s += "0"; } return s; };

export function crearComponer({ mio, yo, rehacer, caja }) {
  let t = suya() || "0".repeat(16) + "0", mitad = 0, suena = false, paso = -1; const nombre = () => esc(mio ? quienEs(mio) : yo.nombre);
  const hay = () => /[1-6]/.test(t.slice(0, 16));
  function guardar() { if (hay()) { guarda("amigovo.cancion", t); registrar("suya", t, nombre()); } else { guarda("amigovo.cancion", null); parar(); if (Mu.cual().fijada === "suya") Mu.fijar(null); delete Mu.CANCIONES.suya; } }
  function parar() { if (!suena) return; suena = false; paso = -1; Mu.fijar(null); }
  function tocar() { if (!hay()) return; suena = true; if (!Mu.cual().activa) Mu.encender(true); Mu.fijar("suya"); yo.p?.sentir("feliz", 2600); }
  const celdas = () => { let h = ""; for (let f = 6; f; f--) for (let i = 0; i < 8; i++) { const q = mitad * 8 + i, si = +t[q] === f; h += `<button data-cc="${q}.${f}" aria-pressed="${si}" aria-label="Paso ${q + 1}, nota ${f}" style="--n:${COLORES[f - 1]}"></button>`; } return h; };
  return {
    get suena() { return suena; }, dejar: parar,
    tarjeta: () => `<h2>La canción de ${nombre()}</h2><p>Toca las casillas. Todo calza.</p><div class="cc-m" role="group" aria-label="Parte de la canción">${["Mitad 1", "Mitad 2"].map((n, i) => `<button data-cm="${i}" aria-pressed="${mitad === i}">${n}</button>`).join("")}</div><div class="cc">${celdas()}</div><div class="ta-b"><button class="boton f" data-ca="toca" ${hay() ? "" : "disabled"}>${suena ? "Parar" : "Escuchar"}</button><button class="boton b" data-ca="inventa">Que invente una</button>${hay() ? '<button class="enlace" data-ca="borra">Borrar</button>' : ""}</div><div class="ta-g" role="group" aria-label="Instrumento">${VOCES.map(([, n], i) => `<button data-cv="${i}" aria-pressed="${+t[16] === i}">${n}</button>`).join("")}</div>${hay() ? `<p class="ta-n">Queda guardada en la rocola${mio ? `, y ${nombre()} se la puede enseñar a otro cuando sale de visita` : ""}.</p>` : ""}`,
    clic(d) {
      if (d.cc) { const [q, f] = d.cc.split(".").map(Number), antes = hay(); t = t.slice(0, q) + (+t[q] === f ? 0 : f) + t.slice(q + 1); if (+t[q] && !suena) Mu.tono(HZ[f - 1], .5); guardar(); const ya = hay() === antes; if (ya) caja.querySelectorAll(`[data-cc^="${q}."]`).forEach(b => b.setAttribute("aria-pressed", t[q] === b.dataset.cc.split(".")[1])); else rehacer(); }
      if (d.cm) { mitad = +d.cm; rehacer(); } if (d.cv) { t = t.slice(0, 16) + d.cv; if (hay()) guardar(); else Mu.tono(HZ[3], .4); rehacer(); }
      if (d.ca === "toca") { suena ? parar() : tocar(); rehacer(); } if (d.ca === "inventa") { t = inventa() + t[16]; guardar(); tocar(); rehacer(); } if (d.ca === "borra") { t = "0".repeat(16) + t[16]; guardar(); rehacer(); }
    },
    cuadro() { // la columna que suena se ilumina
      if (!suena || caja.hidden) return; const p = Mu.pulso(); if (!p || p.n < 0) return; const q = Math.floor((p.n + p.f) * 2) % 16; if (q === paso) return; paso = q; if ((q >> 3) !== mitad && !caja.contains(document.activeElement?.closest?.(".cc"))) { mitad = q >> 3; rehacer(); }
      caja.querySelectorAll(".cc .va").forEach(b => b.classList.remove("va")); caja.querySelectorAll(`[data-cc^="${q}."]`).forEach(b => b.classList.add("va")); if (+t[q]) yo.p?.brincar();
    },
  };
}
