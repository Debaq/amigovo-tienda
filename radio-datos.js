// Lo que transmite la radio del faro: las estaciones, las noticias, el concurso, las dedicatorias y la señal que nadie ha identificado.
import { cartelera } from "./cine-datos.js";
import { lee, guarda, quienEs } from "./comun.js";
import { codificar, decodificar } from "./diseno.js";
import { CANCIONES, MUSICOS, banda } from "./musica.js";
import { valida, suya, aprendidas } from "./cancion.js";
import { E, viene, estacion } from "./epoca.js";
import { PERDIDOS } from "./isla.js";
import { TESOROS, dia, vida } from "./vida.js";
import { guardados } from "./suenos-datos.js";
import { semana, caso, anotado } from "./misterio-datos.js";
const K = "amigovo.radio";
// f: décimas de MHz. loc: quién transmite. cielo: cómo se ve desde el faro mientras suena
export const ESTACIONES = [
  { k: "noticias", f: 893, n: "Faro Noticias", loc: "Tuerca", col: "#7DB3E8", cielo: ["#274C7F", "#6FA3CF", "#F7D9B0"], l: ["noticias", "piezas", "taller", "manual"] },
  { k: "isla", f: 920, n: "Radio Isla", loc: "Yema", col: "#FFC247", cielo: ["#3F57A6", "#C98FB5", "#FFD79A"], l: ["radio", "mundo", "lago", "feria", "globo", "casa", "carrera", "mudanza"] },
  { k: "musgo", f: 952, n: "Radio Musgo", loc: "Brote", col: "#8FD6A6", cielo: ["#10263F", "#1F5E62", "#8FC4A0"], l: ["musgo", "noche", "sueno", "claro", "nidal"] },
  { k: "concurso", f: 983, n: "La Tormenta", loc: "Chispa", col: "#B394E6", cielo: ["#2A1850", "#6B3F98", "#F08A7A"], l: ["tiempo", "carrera", "veterinario"] },
  { k: "hielo", f: 1016, n: "Pista de Hielo", loc: "Pingu", col: "#BFE3F5", cielo: ["#16305E", "#5C93C6", "#DFF1F7"], l: ["hielo"] },
  { k: "mia", f: 1064, n: "", loc: "", col: "#FF7A5C", cielo: ["#3A2460", "#C2607C", "#FFC58A"], l: [] },
];
export const DEDICADA = { k: "dedicada", f: 1040, n: "", loc: "", col: "#F7A8BC", cielo: ["#40215E", "#D0708F", "#FFD0A8"], l: [] };
export const SINTONIA = 2, LEJOS = 7; // a cuántas décimas se escucha limpia, y desde dónde empieza a colarse
// Lo que dice el locutor de cada canción. Lo escribe en su pantalla: no habla
export const COMENTA = {
  noticias: "La cortina del noticiero. Cronometrada.", piezas: "Compuesta con un destornillador y paciencia.", taller: "Para golpear la máquina donde corresponde.", manual: "Dura lo mismo que poner diez tornillos.",
  radio: "La que toca el faro cuando no mira nadie.", mundo: "La de siempre. Por algo es la de siempre.", lago: "Se toca con tres botones y muchos errores.", feria: "Si no estás bailando, revisa los pies.", globo: "Para quien va subiendo y para quien saluda de abajo.", casa: "Suena mejor sin zapatos.", carrera: "Llegó primera. La hicieron repetir.", mudanza: "Habla de una maleta, pero es de otra cosa.",
  musgo: "Creció sola, del lado donde no da el sol.", noche: "Baja la luz. Yo te espero.", sueno: "La escribí dormido y preferí no corregirla.", claro: "La flauta la puso un pájaro. No quiso crédito.", nidal: "La pedían ocho huevos. Ninguno quiso firmar.",
  tiempo: "Tres años en tres minutos.", veterinario: "Música de sala de espera. Valiente quien la baila.",
};
// El concurso: una melodía pelada, y hay que decir de qué lugar es
export const DEDONDE = { mundo: "El kiosco", nidal: "El nidal", piezas: "La Desarmaduría", veterinario: "El veterinario", manual: "La biblioteca", tiempo: "La montaña", lago: "El embarcadero", feria: "La feria", claro: "El claro", carrera: "La carrera", taller: "El taller de inventos", mudanza: "La mudanza", sueno: "Los sueños", casa: "Su casa", globo: "El globo", radio: "El faro" };
const azar = s => () => (s = (s * 16807) % 2147483647) / 2147483647, huella = t => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) % 2147483646; return h + 1; };
const baraja = (l, r) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; };
export function preguntas(semilla) { const r = azar(huella("concurso" + semilla)); for (let i = 0; i < 5; i++) r(); const T = Object.keys(DEDONDE); return baraja(T, r).slice(0, 5).map(k => ({ k, op: baraja([k, ...baraja(T.filter(x => x !== k), r).slice(0, 2)], r) })); }
let ronda = 0; export function pelada(k) { // primero la melodía sola; después se van sumando los demás
  const c = CANCIONES[k], corta = t => t.split("|").slice(0, 4).join("|"), id = "adivina" + ++ronda, a = c.sec[c.forma.find(f => / mel /.test(f + " ")).split(" ")[0]], toda = Object.keys(c.voces).filter(v => v !== "mel2").join(" ");
  Object.defineProperty(CANCIONES, id, { configurable: true, enumerable: false, value: { ...c, n: "¿De dónde es?", sola: true, voces: { ...c.voces, mel: { i: "piano", v: .95, o: c.voces.mel.o || 0 } }, sec: { A: { ac: a.ac.split(" ").slice(0, 4).join(" "), mel: corta(a.mel) } }, forma: ["A mel", "A mel bajo", ...Array(8).fill("A " + toda)] } }); return id;
}
export const TRAMO = k => 4 * CANCIONES[k].pulsos; // pulsos que dura cada ayuda

// ---- Noticias: salen de lo que de verdad pasa en la isla ----
const CLIMA = { verano: "Sol toda la tarde. Se recomienda sombra y no discutir.", otono: "Hojas en casi toda la isla. Se barren solas si hay viento.", invierno: "Frío. El lago está duro y Pingu está insoportable de contento.", primavera: "Polen y optimismo. Se pasa con los dos." };
const OTRAS = ["Encontraron el tornillo que sobraba. Ahora falta otro.", "La montaña sigue en su lugar. La medimos dos veces.", "Una nube con forma de tetera pasó sobre la feria y no quiso declarar.", "Pingu asegura que no fue. Nadie había preguntado.", "El kiosco cumple otro día sin que se caiga el trombón.", "Chispa dice que subió a la cumbre. Seguimos sin testigos.", "Se perdió una sombra cerca del nidal. Quien la encuentre, que la pise con cuidado.", "Brote pidió silencio en el claro. El claro no contestó.", "El tercer libro de la biblioteca volvió a amanecer abierto en la misma página.", "Vecinos reportan un olor a pan. Nadie está reclamando."];
export function noticias(mio) {
  const l = [], v = vida(), r = azar(huella("noticias" + dia())), n = mio && quienEs(mio); for (let i = 0; i < 5; i++) r(); const g = guardados(), faltan = Object.keys(PERDIDOS).filter(k => !banda.has(k)), otras = baraja(OTRAS, r);
  l.push([E.n, `${E.llega || E.cuenta} ${viene}`]); if (faltan.length) { const k = faltan[Math.floor(r() * faltan.length)]; l.push(["Se busca", `${MUSICOS[k].n}. ${PERDIDOS[k].pista}`]); } l.push(["De último minuto", otras[0]]); const sem = semana(), { cosa } = caso(sem); l.push(["Espectáculos", cartelera().length ? "Siguen las funciones en el cine al aire libre. El público pide que alguien baje la cabeza." : "El cine al aire libre abrió sin película. Igual se llenó."]); l.push(["Policial", anotado(sem).fin ? `Apareció ${cosa.n} ${cosa.de}. La agencia no da nombres, pero todos miran al mismo.` : `Desapareció ${cosa.n} ${cosa.de}. Hay cinco sospechosos. La agencia recibe detectives sin experiencia.`]);
  if (mio && v?.diario?.length) l.push([`El diario de ${n}`, v.diario[0][1]]); l.push(["El tiempo", CLIMA[estacion]]); if (!captados().hoy) { const f = senal() / 10; l.push(["Interferencia", `Un auditor escuchó notas sueltas entre el ${Math.floor(f) - 1} y el ${Math.ceil(f) + 1}. Nadie se hizo cargo.`]); }
  if (mio && Object.keys(g.f).length) l.push(["Nocturnas", `${n} lleva ${Object.keys(g.f).length} ${Object.keys(g.f).length === 1 ? "mundo soñado" : "mundos soñados"} de seis. Las ovejas no quisieron dar cifras.`]); l.push(["Comunidad", otras[1]]);
  const q = v ? Object.keys(v.tesoros).length : 0; if (mio && q && q < TESOROS.length) l.push(["Economía", `${n} tiene ${q} de ${TESOROS.length} tesoros. El mercado de conchas sigue estable.`]); l.push(["Para terminar", otras[2]]); return l;
}

// ---- La señal sin nombre: cada día en otro hueco del dial. Contesta una vez al día y cuenta una historia ----
export const MENSAJES = ["¿Hay alguien? Aquí está oscuro y tibio.", "Gracias por contestar. Pensé que estaba hablando solo.", "Desde aquí se ve una isla. De noche le brilla un faro.", "¿Ese eres tú? Mueve algo. Ya, te vi.", "Hoy conté cráteres. Me dio hambre en el cuarenta.", "Aprendí una canción escuchando tu radio. La canto mal, pero completa.", "Pasó un conejo. No quiso decir qué hacía aquí.", "¿Cómo es el mar? Descríbelo sin usar la palabra agua.", "Me está quedando chica la pieza. Creo que soy yo.", "Hice un hoyo con el pie. Fue sin querer. Entró luz.", "Estoy juntando valor. Queda lejos, pero es de bajada.", "Ya bajé. El huevo que dejé arriba de la radio es mi maleta. No la muevan."];
export const senal = (h = dia()) => [906, 936, 967, 1000, 1028][huella("onda" + h) % 5];
export const notasHoy = (h = dia()) => { const r = azar(huella("notas" + h)), l = []; for (let i = 0; i < 5; i++) r(); while (l.length < 5) { const n = 1 + Math.floor(r() * 6); if (n !== l.at(-1)) l.push(n); } return l; };
const estado = () => ({ m: 0, dia: "", mejor: 0, conc: ["", 0], ...lee(K, {}) });
export const captados = () => { const g = estado(); return { n: Math.max(0, Math.min(MENSAJES.length, +g.m || 0)), hoy: g.dia === dia() }; };
export function captar() { const g = estado(); if (g.dia === dia()) return; g.m = Math.min(MENSAJES.length, (+g.m || 0) + 1); g.dia = dia(); guarda(K, g); }
export const puntajes = () => { const g = estado(); return { mejor: g.mejor, hoy: g.conc[0] === dia() ? g.conc[1] : null }; };
export function anotar(f, pts) { const g = estado(); g.mejor = Math.max(g.mejor, pts); if (f === dia() && g.conc[0] !== f) g.conc = [f, pts]; guarda(K, g); }

// ---- Los enlaces. Las frases solo se agregan al final ----
export const FRASES = ["Para quien se quedó despierto conmigo.", "Para quien siempre llega tarde y siempre llega.", "Para alguien que hoy tuvo un día largo.", "Para quien me debe una visita.", "Para quien cumple un año más y no lo anda diciendo.", "Para quien baila solo en la cocina.", "Para quien dijo que no iba a llorar.", "Porque sí. No hace falta más."];
export const mias = () => [...(suya() ? ["suya"] : []), ...aprendidas().map((_, i) => "ap" + i)];
const delCatalogo = k => Object.keys(CANCIONES).includes(k) && !/^(suya|ap\d+|reves|dedicada|fiesta|disco)$/.test(k);
export const dedicables = () => [...mias(), ...Object.keys(CANCIONES).filter(delCatalogo)];
export function empacarDedica(k, f, d) { const x = k === "suya" ? { t: suya(), de: quienEs(d) } : /^ap/.test(k) ? aprendidas()[+k.slice(2)] : null; return `${x ? `m${x.t}-${encodeURIComponent(x.de)}` : "k" + k}/${f}/${codificar(d)}`; }
export function leerDedica(t) {
  const p = t.split("/"), d = p.length === 3 && decodificar(p[2]); if (!d || !FRASES[p[1]] || !/^\d$/.test(p[1])) return null; if (p[0][0] === "k") return delCatalogo(p[0].slice(1)) ? { k: p[0].slice(1), f: +p[1], d } : null;
  const m = /^m(\d{17})-(.*)$/.exec(p[0]); if (!m || !valida(m[1])) return null; try { return { t: m[1], de: decodeURIComponent(m[2]).slice(0, 24), f: +p[1], d }; } catch { return null; }
}
export const empacarReto = (f, pts, d) => `${f}.${pts}/${codificar(d)}`;
export function leerReto(t) { const m = /^(\d{4}-\d\d-\d\d)\.(\d{1,2})\/(.+)$/.exec(t), d = m && decodificar(m[3]); return d && +m[2] <= 15 ? { f: m[1], pts: +m[2], d } : null; }
