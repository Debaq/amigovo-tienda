// El cine: géneros, decorados, lo que puede pasar, los guiones y cómo viaja una película en un enlace.
import { lee, guarda } from "./comun.js";
import { decodificar } from "./diseno.js";
import { MUSICA } from "./banda-datos.js";
import { desempacar as leerBanda } from "./banda-datos.js";
const K = "amigovo.cine"; export const TOPE = 10, DUR = 6.4, LARGO = 70;
// Todas las listas viajan en los enlaces: solo se agrega al final
// n, canción, filtro, luz del cielo, luz del sol, [fuerza del cielo, del sol], qué cae del cielo
export const GENEROS = [
  { n: "Aventura", m: 0, f: "saturate(1.12) contrast(1.04)", c: "#F0F6FF", s: "#FFE3AE", v: [1.9, 2.4], cae: "huevo" },
  { n: "Terror", m: 1, f: "saturate(.62) contrast(1.16) brightness(.86)", c: "#8FA6E0", s: "#C4D2FF", v: [1, 1.5], cae: "piano" },
  { n: "Romance", m: 2, f: "saturate(1.1) sepia(.12)", c: "#FFE3EC", s: "#FFC9A0", v: [1.9, 2.1], cae: "huevo" },
  { n: "Cine mudo", m: 3, f: "grayscale(1) contrast(1.22) sepia(.16)", c: "#FFFFFF", s: "#FFFFFF", v: [1.7, 2.5], cae: "piano" },
  { n: "Del oeste", m: 4, f: "sepia(.38) saturate(1.3) contrast(1.06)", c: "#FFEBC8", s: "#FFD08A", v: [1.7, 2.7], cae: "piano" },
  { n: "Del espacio", m: 5, f: "saturate(1.15) hue-rotate(-8deg) contrast(1.08)", c: "#B9C8FF", s: "#E8F0FF", v: [1.4, 2.2], cae: "meteoro" },
];
export const MUSICAS = [["verano", "De sol"], ["suspenso", "De miedo"], ["globo", "De viaje"], ["cine", "De acordeón"], ["oeste", "De espuelas"], ["hondo", "Del vacío"], ["ballena", "Épica"], ["sospecha", "De detectives"], ["fiesta", "De fiesta"], ["noche", "De cuna"]];
export const SITIOS = ["La ciudad", "El desierto", "La luna", "El castillo", "El bosque", "La playa", "La nave", "Una cocina gigante"];
export const CAMARAS = ["Abierta", "De cerca", "En movimiento", "Temblorosa"];
// dos: necesita a alguien más. t: lo que se lee abajo. {h} es quien protagoniza y {o} quien acompaña
export const HECHOS = [
  { n: "Llega caminando", t: ["{h} volvió. Nadie lo había notado.", "Era martes y {h} no tenía plan.", "Aquí empezó todo. Aquí y en la otra esquina.", "{h} llegó tarde, pero con estilo."] },
  { n: "Conversan", dos: 1, t: ["«¿Trajiste las llaves?» «Pensé que las tenías tú.»", "«No soy quien crees.» «Yo tampoco.»", "«Tenemos que hablar.» «Estamos hablando.»", "«Te busqué por todas partes.» «Estaba en la cocina.»"] },
  { n: "Persecución", dos: 1, t: ["{o} solo quería devolverle un paraguas.", "«¡Detente!» «¡Dime por qué!»", "Llevaban tres días corriendo. Nadie recordaba el motivo.", "{h} iba ganando hasta que miró atrás."] },
  { n: "Se ponen a bailar", t: ["Hay problemas que solo se arreglan así.", "Nadie les avisó que la música era de la película.", "El baile no estaba en el guion.", "{h} llevaba años guardando este paso."] },
  { n: "Encuentra un cofre", t: ["Adentro había una nota: «Ya te lo gastaste».", "Brillaba. Siempre es mala señal.", "Era justo lo que buscaba. O lo que buscaba a {h}.", "Estaba lleno de botones. {h} lloró un poco."] },
  { n: "Cae algo del cielo", t: ["El pronóstico decía nublado.", "«Eso no estaba ahí.»", "Por un metro. Siempre por un metro.", "Alguien, arriba, pidió disculpas."] },
  { n: "Se enamoran", dos: 1, t: ["{h} olvidó lo que iba a decir. {o} también.", "Se conocían desde hacía cuatro minutos.", "«Tienes algo en la pantalla.» «Eres tú.»", "El resto de la isla dejó de hacer ruido."] },
  { n: "Un duelo", dos: 1, t: ["Solo cabía uno en este pueblo. Era un pueblo muy chico.", "Ganaba quien pestañeara después.", "{o} sabía caer. Lo había practicado.", "«A la cuenta de tres.» «¿Con o sin el tres?»"] },
  { n: "Sale volando", t: ["Nadie le había dicho que no podía.", "Desde arriba todo parecía tener arreglo.", "{h} apagó el miedo con el botón del medio.", "Le faltaba bajar. Eso lo vería después."] },
  { n: "Aparece un gigante", dos: 1, t: ["{o} había comido bien esa semana.", "«¿Me veo más alto?», preguntó {o}.", "{h} recordó que había dejado algo en otra parte.", "La tierra tembló con educación."] },
  { n: "Llueve", t: ["Ese día llovió hasta en los recuerdos.", "{h} no lloraba. Era la lluvia, dijo.", "Todo se puede mojar menos la esperanza y la batería.", "Hay despedidas que necesitan agua."] },
  { n: "Explota todo", t: ["{h} no miró atrás. Tenía jabón en los ojos.", "«¿Cerraste el gas?»", "El presupuesto se fue completo en esta escena.", "Nadie salió herido. El decorado, sí."] },
  { n: "Se va para siempre", t: ["Volvió a los diez minutos por sus cosas.", "Y si alguna vez escuchas un ronroneo, ya sabes.", "{h} caminó hacia el horizonte. Quedaba más lejos de lo que parecía.", "Nunca más se supo. Bueno, el jueves."] },
];
const TITULOS = [
  ["{h} y la tuerca perdida", "La isla que no estaba", "Más allá del embarcadero", "{h} contra el martes", "El mapa estaba al revés"], ["No apagues la luz", "La cosa del segundo piso", "{h} escuchó un ruido", "Alguien comió aquí", "El huevo número trece"], ["Nos vimos en la feria", "Dos baterías, un corazón", "{h} llegó tarde", "Querer con tres botones", "La última vuelta en globo"],
  ["El sombrero ajeno", "{h} pierde el tren", "La escalera y el piano", "Un día sin palabras", "El mozo equivocado"], ["Por un puñado de tuercas", "{h} cabalga solo", "El pueblo de una calle", "Llegó con el polvo", "Nadie desenchufa a {h}"], ["La luna no contesta", "{h} en órbita", "Señales del faro", "Faltan dos planetas", "Regreso a la isla"],
];
const GUIONES = [[[0, 4, 2, 8], [0, 1, 4, 9, 8], [4, 5, 2, 11]], [[0, 10, 9, 2], [0, 4, 9, 12], [10, 1, 5, 9]], [[0, 1, 6, 3], [10, 1, 6, 12], [0, 5, 6, 3]], [[0, 5, 2, 3], [0, 4, 2, 11], [1, 7, 5, 3]], [[0, 1, 7, 12], [0, 2, 7, 11], [4, 1, 7, 12]], [[0, 5, 9, 8], [8, 4, 2, 11], [0, 1, 5, 8]]], DONDE = [[1, 4, 5, 3], [3, 4, 0], [5, 0, 4], [0, 7, 3], [1], [2, 6]];
const uno = l => l[Math.floor(Math.random() * l.length)];
export const baja = n => n.replace(/^(El|La|Las) /, a => a.toLowerCase());
export const pone = (t, h, o) => t.replace(/\{([ho])\}/g, (_, k, i) => { const n = k === "h" ? h : o || "alguien"; return !i || /[.?!«…] ?$/.test(t.slice(0, i)) ? n[0].toUpperCase() + n.slice(1) : baja(n); }); // el pulpo, pero El pulpo al empezar
export const textoDe = e => typeof e.t === "string" ? e.t : HECHOS[e.q].t[e.t], tituloDe = p => typeof p.n === "string" ? p.n : TITULOS[p.g][p.n];
export function guion(g, d, otros, antes) { // una película entera, lista para mirar o cambiar
  const l = uno(GUIONES[g].filter(x => JSON.stringify(x) !== JSON.stringify(antes?.e.map(e => e.q)))), o = uno(otros), a = uno(DONDE[g]); let s = a; return { g, m: GENEROS[g].m, n: Math.floor(Math.random() * 5), d: d ? [d] : [], b: null, e: l.map((q, i) => { if (i && Math.random() < .55) s = uno(DONDE[g]); return { l: s, q, o: HECHOS[q].dos || Math.random() < .3 ? o : -1, c: q === 9 || q === 5 ? 3 : q === 1 || q === 10 ? 1 : i % 3 === 1 ? 2 : 0, t: Math.floor(Math.random() * 4) }; }) };
}
// o: -1 nadie, 0 a 12 alguien de la isla o del mar, "x1" a "x5" un diseño que viaja
const limpio = t => [...String(t).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, "").trim()].slice(0, LARGO).join("");
export const escrito = limpio;
export function revisar(p) {
  if (!p || !GENEROS[p.g] || !Array.isArray(p.e) || !Array.isArray(p.d)) return null; const d = p.d.slice(0, 6); if (d.some(x => typeof x !== "string" || !decodificar(x))) return null; const n = typeof p.n === "string" ? limpio(p.n).slice(0, 40) : p.n; if (!(typeof n === "string" ? n : TITULOS[p.g][n])) return null; const b = typeof p.b === "string" && leerBanda(p.b) ? p.b : null, m = p.m === "b" && b ? "b" : MUSICAS[p.m] ? +p.m : GENEROS[p.g].m;
  const e = p.e.slice(0, TOPE).map(x => { if (!x || !SITIOS[x.l] || !HECHOS[x.q] || !CAMARAS[x.c]) return null; const t = typeof x.t === "string" ? limpio(x.t) : HECHOS[x.q].t[x.t] ? +x.t : null, o = x.o === -1 ? HECHOS[x.q].dos ? 0 : -1 : Number.isInteger(x.o) && MUSICA[x.o] ? x.o : /^x[1-5]$/.test(x.o) && d[+x.o[1]] ? x.o : null; return t === null || o === null ? null : { l: +x.l, q: +x.q, o, c: +x.c, t }; }); return e.length && !e.includes(null) ? { g: +p.g, m, n, d, b: m === "b" ? b : null, e } : null;
}
const enc = t => encodeURIComponent(t).replace(/[.!~*'()]/g, c => "%" + c.charCodeAt(0).toString(16).toUpperCase()), A36 = n => n.toString(36);
export const empacar = p => [`${p.g}${p.m}${typeof p.n === "string" ? "-" + enc(p.n) : p.n}`, p.e.map(e => `${A36(e.l)}${A36(e.q)}${e.o === -1 ? "z" : typeof e.o === "string" ? "tuvwxy"[e.o[1]] : A36(e.o)}${e.c}${typeof e.t === "string" ? "-" + enc(e.t) : e.t}`).join("."), p.b ? enc(p.b) : "", ...p.d].join("/");
export function desempacar(t) {
  try { const [c, s, b, ...d] = t.split("/"), m = /^(\d)([\db])(?:(\d)|-(.+))$/.exec(c); if (!m || !s) return null; return revisar({ g: +m[1], m: m[2] === "b" ? "b" : +m[2], n: m[4] ? decodeURIComponent(m[4]) : +m[3], b: b ? decodeURIComponent(b) : null, d, e: s.split(".").map(x => { const r = /^([0-9a-z])([0-9a-z])([0-9a-z])(\d)(?:(\d)|-(.*))$/.exec(x); return r && { l: parseInt(r[1], 36), q: parseInt(r[2], 36), o: r[3] === "z" ? -1 : /[t-y]/.test(r[3]) ? "x" + "tuvwxy".indexOf(r[3]) : parseInt(r[3], 36), c: +r[4], t: r[6] !== undefined ? decodeURIComponent(r[6]) : +r[5] }; }) }); } catch { return null; }
}
const todo = () => { const g = lee(K, {}); return g && typeof g === "object" ? g : {}; };
export const actual = () => revisar(todo().p), guardar = p => guarda(K, { ...todo(), p }), cartelera = () => (Array.isArray(todo().l) ? todo().l : []).map(x => typeof x === "string" ? desempacar(x) : null).filter(Boolean);
export function estrenada(p) { const t = empacar(p), g = todo(); guarda(K, { ...g, l: [t, ...(Array.isArray(g.l) ? g.l : []).filter(x => x !== t)].slice(0, 9) }); }
