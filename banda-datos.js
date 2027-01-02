// La banda: quién toca qué, las capas grabadas, cómo se ordena la canción y cómo viaja en un enlace.
import { lee, guarda } from "./comun.js";
import { codificar, decodificar } from "./diseno.js";
import { CANCIONES } from "./canciones.js";
import { anotado as delMar } from "./mar-datos.js";
const K = "amigovo.grupo"; export const PASOS = 32, TOPE = 6, VACIA = "0".repeat(PASOS);
// Todas las listas viajan en los enlaces: solo se agrega al final
export const ESTILOS = [["Alegre", "C Am7 F G", 112, "x..x..x.", "..x...x."], ["Nostálgica", "Am7 F C G", 88, "x.....x.", "..x...x."], ["Soñadora", "Fmaj7 Em7 Dm7 Cmaj7", 76, "x.......", "....x..."], ["Para bailar", "C F G7 F", 126, "x.x.x.x.", "..x...x."], ["Misteriosa", "Am7 Dm7 E7 Am7", 100, "x...x...", "...x...x"], ["De viaje", "F G Em7 Am7", 104, "x...x.x.", "..x...x."]];
export const TIEMPOS = [["Lenta", .84], ["Normal", 1], ["Rápida", 1.17]];
export const NOMBRES = ["Los Tornillos Sueltos", "Cáscara Dura", "La Última Siesta", "Ocho Patas y Media", "Los del Kiosco", "Sopa de Ayer", "Los Huevos Fritos", "Nadie Contó Cuatro", "Trío de Cinco", "La Junta de Vecinos", "Pantalla Negra", "Los Sin Ensayo", "Batería Baja", "El Trombón Perdido", "Viento en Contra", "Las Migas", "Lunes por la Noche", "Tres Botones", "Sin Permiso del Vecino", "El Otro Calcetín", "Casi Famosos de la Isla", "Humo de Tostadas", "La Marea Tiene Razón", "Se Cortó la Luz"];
// s: notas que se sostienen. o: más grave o más agudo. bate: qué golpe da cada tecla
export const INSTR = [
  { n: "Marimba", i: "marimba", v: .75, pan: -.25 }, { n: "Flauta", i: "flauta", v: .62, s: 1, pan: .2 }, { n: "Batería", bate: ["k", "s", "h", "t", "p", "c"], v: .8 }, { n: "Bajo", i: "bajo", v: .7, o: -24, s: 1 }, { n: "Cajita de música", i: "cajita", v: .6, pan: .35 }, { n: "Piano", i: "piano", v: .62, s: 1, pan: -.1 }, { n: "Charango", i: "charango", v: .55, pan: .3 },
  { n: "Acordeón", i: "acordeon", v: .62, s: 1, pan: -.35 }, { n: "Vibráfono", i: "vibra", v: .66, pan: .1 }, { n: "Coro", i: "coro", v: .62, o: -12, s: 1 }, { n: "Videojuego", i: "chip", v: .5, pan: -.2 }, { n: "Silbido", i: "silbo", v: .6, o: -12, s: 1, pan: .25 }, { n: "Cachivaches", bate: ["r", "l", "g", "b", "c", "p"], v: .8, pan: -.3 }, { n: "Arpa", i: "arpa", v: .7, pan: .15 },
];
export const GOLPES = { 2: ["Bombo", "Caja", "Platillo", "Tambor", "Palmas", "Lata"], 12: ["Aro", "Llave", "Güiro", "Escoba", "Lata", "Palmas"] };
// Quiénes pueden tocar. fav: el instrumento suyo. Los del mar vienen solo si te conocen
export const MUSICA = [
  { k: "Yema", fav: 0, col: "#FFC247", dice: "Toca lento y siempre llega a tiempo. Nadie entiende cómo." }, { k: "Brote", fav: 1, col: "#8FD6A6", dice: "Cierra los ojos desde la primera nota." }, { k: "Chispa", fav: 2, col: "#B394E6", dice: "Pregunta si puede ser más fuerte. Siempre puede." }, { k: "Tuerca", fav: 3, col: "#9DB4CE", dice: "Cuenta en voz baja. Nunca se ha perdido." }, { k: "Pingu", fav: 4, col: "#3A3350", dice: "Trajo su propio hielo para el escenario." },
  { k: "medusas", n: "Las medusas", fav: 8, col: "#F7A8BC", dice: "Son cuatro y cobran como una." }, { k: "caballito", n: "El caballito de mar", fav: 11, col: "#FFC247", dice: "Silba mirando hacia arriba." }, { k: "tortuga", n: "La tortuga", fav: 9, col: "#8FD6A6", dice: "Empezó a afinar el martes." }, { k: "cangrejo", n: "El cangrejo", fav: 12, col: "#FF7A5C", dice: "Trajo dos cachivaches, uno por pinza." }, { k: "manta", n: "La mantarraya", fav: 13, col: "#7DB3E8", dice: "Toca el arpa de una sola pasada." }, { k: "pulpo", n: "El pulpo", fav: 5, col: "#B394E6", dice: "Ocho brazos, un piano. Le sobra piano." }, { k: "linterna", n: "El pez linterna", fav: 10, col: "#C9F77A", dice: "Trae su propia luz de escenario." }, { k: "ballena", n: "La ballena", fav: 9, col: "#BFE3F5", dice: "Hubo que correr las sillas." },
];
export const invitados = () => { const s = delMar().s; return MUSICA.map((m, i) => i).filter(i => i < 5 || s.includes(MUSICA[i].k)); };
// ---- Una banda: e estilo, t tiempo, n nombre, d diseños que viajan, c capas {q quién, i instrumento, n notas}. q: 0 a 12 o "x0" a "x5" para un diseño ----
export const nueva = () => ({ e: 0, t: 1, n: Math.floor(Math.random() * NOMBRES.length), d: [], c: [] });
const capa = c => { const q = c?.q, ok = Number.isInteger(q) && MUSICA[q] || /^x[0-5]$/.test(q); return ok && INSTR[c.i] && /^[0-6]{32}$/.test(c.n) ? { q, i: +c.i, n: c.n } : null; };
export function revisar(b) { // lo que llega de un enlace o de lo guardado se revisa igual
  if (!b || !ESTILOS[b.e] || !TIEMPOS[b.t] || !NOMBRES[b.n] || !Array.isArray(b.c) || !Array.isArray(b.d)) return null; const d = b.d.slice(0, TOPE).filter(x => typeof x === "string" && decodificar(x)); if (d.length !== b.d.length) return null; const ya = new Set(), c = b.c.slice(0, TOPE).map(capa).filter(x => x && !ya.has(x.q) && ya.add(x.q) && (typeof x.q === "number" || d[+x.q[1]])); return { e: +b.e, t: +b.t, n: +b.n, d, c };
}
export const empacar = b => `${b.e}${b.t}${b.n.toString(36)}.${b.c.map(c => `${typeof c.q === "number" ? c.q.toString(36) : "uvwxyz"[c.q[1]]}${c.i.toString(36)}${c.n}`).join(".")}${b.d.map(d => "/" + d).join("")}`;
export function desempacar(t) { const m = /^(\d)(\d)([0-9a-z])\.((?:[0-9a-cu-z][0-9a-z][0-6]{32}\.?){1,6})((?:\/[^/]+){0,6})$/.exec(t); if (!m) return null; const b = revisar({ e: +m[1], t: +m[2], n: parseInt(m[3], 36), d: m[5] ? m[5].slice(1).split("/") : [], c: m[4].split(".").filter(Boolean).map(x => ({ q: /[u-z]/.test(x[0]) ? "x" + "uvwxyz".indexOf(x[0]) : parseInt(x[0], 36), i: parseInt(x[1], 36), n: x.slice(2) })) }); return b?.c.length ? b : null; }

// ---- Las capas se vuelven canción ----
const compases = (n, ins) => Array.from({ length: 4 }, (_, j) => { const l = []; for (let p = 0; p < 8; p++) { const k = j * 8 + p; if (n[k] === "0") continue; let d = 1; while (d < 4 && n[(k + d) % PASOS] === "0") d++; l.push([p, n[k] - 1, ins.s ? d * .95 : 1]); } return l; });
const fija = (id, c) => (Object.defineProperty(CANCIONES, id, { configurable: true, enumerable: id === "disco", value: c }), id);
export function forma(n) { const l = Array.from({ length: n }, (_, i) => "c" + i), f = []; for (let i = 1; i < n; i += n > 4 ? 2 : 1) f.push(l.slice(0, i)); f.push(l, l); if (n > 1) f.push([l[0]], n > 2 ? l.slice(0, 3) : l); f.push(l, l); return f; } // entran de a uno, se juntan, uno queda solo y cierran todos
export function componer(id, b, entera) {
  const [, ac, bpm, k, h] = ESTILOS[b.e], voces = { pad: { i: "colchon", v: .3 }, bat: { k, b: h, v: .3 } }; b.c.forEach((c, j) => { const I = INSTR[c.i]; voces["c" + j] = { ...I, pads: compases(c.n, I) }; }); const con = b.c.map((_, j) => "c" + j).join(" ");
  return fija(id, { n: NOMBRES[b.n], bpm: Math.round(bpm * TIEMPOS[b.t][1]), tono: 0, div: 2, pulsos: 4, swing: 0, sola: true, voces, sec: { A: { ac, mel: ". | . | . | ." } }, forma: entera ? forma(b.c.length).map(f => `A ${f.join(" ")} pad bat`) : [`A ${con} pad bat`] });
}
// ---- Que se le ocurra algo: ritmos que funcionan y notas que caminan de a poco ----
const RITMOS = ["x..x..x.", "x.x.x.x.", "x...x.x.", "..x..x..", "x.xx.x..", "x.......", "x..xx...", ".x.x.x.x"], LARGOS = ["x...x...", "x.......", "x..x....", "x.....x."], GRAVES = ["x..x..x.", "x...x...", "x.x...x.", "x..xx..."], BATE = [["1.3.2.3.", "1.3.2.33"], ["1..12.1.", "1..12.22"], ["1.1.2.1.", "1.142444"], ["13332333", "13332353"]], CHIVA = [["..1...1.", "..1.1.16"], ["3.333.33", "3.3.3.6."], ["5...2...", "5...2.2."], ["4.4.4.4.", "4.4.6.6."]];
const uno = l => l[Math.floor(Math.random() * l.length)];
export function ocurre(ins) {
  const I = INSTR[ins]; if (I.bate) { const [a, c] = uno(ins === 2 ? BATE : CHIVA); return (a + a + a + c).replace(/\./g, "0"); } const grave = ins === 3, rs = grave ? GRAVES : I.s ? LARGOS : RITMOS, r = uno(rs), r2 = uno(rs); let p = grave ? 0 : 1 + Math.floor(Math.random() * 3); const f = (x, fin) => [...x].map((c, i) => { if (c === ".") return "0"; if (grave) p = i ? uno([0, 0, 2, 3]) : 0; else { p += uno([-1, 1, 1, -1, 2, -2, 0]); p = p < 0 ? 1 : p > 5 ? 4 : p; } if (fin && i === x.lastIndexOf("x") && !grave) p = uno([0, 3]); return p + 1; }).join(""); const a = f(r); return a + f(r2) + a + f(r2, true);
}
export const cuantas = n => [...n].filter(c => c !== "0").length;
// ---- Guardado: la que se está armando y el disco ----
const todo = () => { const g = lee(K, {}); return g && typeof g === "object" ? g : {}; };
export const actual = () => revisar(todo().b); export const guardar = b => guarda(K, { ...todo(), b });
export const disco = () => (Array.isArray(todo().l) ? todo().l : []).map(x => typeof x === "string" ? desempacar(x) : null).filter(Boolean);
export function alDisco(b) { const t = empacar(b), g = todo(), l = (Array.isArray(g.l) ? g.l : []).filter(x => x !== t); guarda(K, { ...g, l: [t, ...l].slice(0, 12) }); ponerDisco(); }
export function ponerDisco() { const b = disco()[0]; if (b) componer("disco", b, true); } // la última queda también en la rocola
export const mio = d => codificar(d);
