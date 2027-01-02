// El misterio de la semana: qué se perdió, quién estaba y qué dijo cada uno. El caso sale del número de la semana, así que es igual para todos.
import { lee, guarda } from "./comun.js";
import { codificar, decodificar } from "./diseno.js";
const K = "amigovo.misterio", DIA = 864e5;
export const QUIENES = ["Yema", "Brote", "Chispa", "Tuerca", "Pingu"];
export const TONO = { Yema: "#FFC247", Brote: "#8FD6A6", Chispa: "#B394E6", Tuerca: "#9DB4CE", Pingu: "#3A3350" };
// Lo que todos saben de cada uno. n: cómo es. h, x: el rastro que deja alguien así
export const RASGOS = {
  moja: { n: "deja charcos", no: "no deja charcos", de: ["Brote", "Pingu"], h: "Un charco", x: "Anoche no llovió. Quien vino deja charcos." },
  migas: { n: "come galletas a toda hora", no: "no come galletas", de: ["Yema", "Chispa", "Pingu"], h: "Migas de galleta", x: "Son de anoche y siguen crujientes. Quien vino come galletas a toda hora." },
  alto: { n: "alcanza las cosas altas", no: "no alcanza las cosas altas", de: ["Chispa", "Tuerca"], h: "Polvo sin tocar", x: "Estaba en lo más alto y nadie movió una silla. Quien vino alcanza las cosas altas." },
  noche: { n: "se acuesta tarde", no: "se acuesta temprano", de: ["Chispa", "Tuerca", "Pingu"], h: "Un reloj botado", x: "Se cayó y quedó parado a las tres de la mañana. Quien vino se acuesta tarde." },
  silencio: { n: "camina sin hacer ruido", no: "hace ruido al caminar", de: ["Yema", "Brote", "Pingu"], h: "Una tabla que cruje", x: "Está justo al frente y nadie la oyó. Quien vino camina sin hacer ruido." },
  tibias: { n: "tiene las manos tibias", no: "tiene las manos frías", de: ["Yema", "Chispa", "Tuerca"], h: "Un chocolate derretido", x: "Lo tomaron y lo dejaron, con la marca de la mano. Quien vino tiene las manos tibias." },
  madruga: { n: "se levanta al alba", no: "no se levanta al alba", de: ["Yema", "Brote", "Tuerca"], h: "El diario ya leído", x: "Llega a las seis y a las seis y cinco estaba leído. Quien vino se levanta al alba." },
};
const LUGARES = ["el kiosco", "el embarcadero", "la biblioteca", "la feria", "el claro", "la montaña", "el faro", "el nidal"];
// Qué se perdió. p: qué confiesa cada uno, en el orden de QUIENES
export const COSAS = [
  { k: "campana", n: "la campana", de: "del kiosco", en: "el kiosco", t: "El concierto empezó igual, pero nadie supo cuándo terminar.", p: ["La usaba de despertador. No funcionó, como pueden ver por la hora.", "Un caracol la necesitaba de casa. Era por una noche. Pidió otra.", "Quería saber si suena debajo del agua. Suena. Mal, pero suena.", "Estaba medio tono baja. La afiné. De nada.", "Me la puse de sombrero y se atascó. Esperé a que se me pasara la vergüenza."] },
  { k: "tetera", n: "la tetera", de: "de la biblioteca", en: "la biblioteca", t: "Se perdió a la hora del té, que es la única hora que le importa a una tetera.", p: ["Invité a todos a tomar té y no tenía tetera. Después olvidé invitarlos.", "Planté menta adentro. Le gustó. Ahora no sé cómo decirle que se cambie.", "Silba igual que yo. Necesitaba una segunda voz.", "Botaba tres gotas por taza. Ahora bota cero. Las conté toda la noche.", "Quería té helado. La dejé afuera enfriándose y me quedé esperando con ella."] },
  { k: "paraguas", n: "el paraguas", de: "del faro", en: "el faro", t: "Es el único de la isla. El cielo está despejado y nadie se confía.", p: ["Vi una nube sospechosa y lo saqué por si acaso. Era el humo de mis tostadas.", "Había un hongo a pleno sol, sin sombra. No pude seguir caminando.", "Salté de un techo para ver si volaba. Llegué abajo antes que el paraguas.", "Tenía una varilla chueca. La enderecé. Después se veían chuecas las otras siete.", "Dado vuelta, flota. Crucé el lago sin mojarme. Fue una decepción."] },
  { k: "copa", n: "la copa", de: "de la carrera", en: "la montaña", t: "Sin copa nadie sabe quién ganó. Hay cinco versiones.", p: ["Quería ganármela, pero correr da sueño y ella estaba ahí.", "Tenía polvo. La lavé en la vertiente y se quedó secando con vista al valle.", "Era mía. O sea, iba a ser mía. Me adelanté a los hechos.", "El grabado decía «Canpeón». No podía dormir.", "Es del tamaño exacto de un helado. Lo comprobé cuatro veces."] },
  { k: "farol", n: "el farol", de: "de la feria", en: "la feria", t: "La feria abrió a oscuras. Vendieron lo mismo, pero nadie sabe qué compró.", p: ["Iba a leer un capítulo más. Fueron once.", "Me lo pidieron las polillas. Son muchas y muy insistentes.", "Hacía sombras en la pared. Me salió un monstruo tan bueno que salí corriendo.", "Parpadeaba. Lo arreglé. Ahora no parpadea y lo echo de menos.", "Salí a pescar de noche. Los peces creyeron que era una fiesta y hubo que quedarse."] },
  { k: "torta", n: "la torta", de: "del concurso", en: "la feria", t: "Iba a ganar. Era la única que participaba.", p: ["Solo iba a mirarla. Lo que pasó después no lo tengo tan claro.", "Le faltaban flores. Se las puse. Una era de verdad y pidió quedarse.", "Quise prenderle las velas desde lejos. Hubo que hacerle el techo de nuevo.", "Estaba inclinada dos grados. Le rebajé el lado alto, a cucharadas.", "Se iba a derretir. La guardé en el hielo y la cuidé toda la noche, con un tenedor."] },
  { k: "tuerca", n: "la tuerca grande", de: "de La Desarmaduría", en: "La Desarmaduría", t: "No sostenía nada. Aun así, todo se ve más suelto.", p: ["Rodaba tan bien que la seguí. Cuando miré, ya estábamos en mi casa.", "Era un macetero perfecto. La planta le tomó cariño y salió por el hoyo.", "Quise regalarle un anillo a la montaña. No era su talla.", "Nos parecemos. Quería conversar con alguien que me entendiera.", "La usé para jugar tejo en el hielo. Gané. Jugaba solo."] },
  { k: "reloj", n: "el reloj", de: "de la montaña", en: "la montaña", t: "Desde ayer son las que cada uno diga.", p: ["Le pedí cinco minutos más. Como no quiso, me lo llevé.", "El tictac ponía nerviosas a las semillas. Les gusta crecer sin que las apuren.", "Lo adelanté para que fuera viernes. Me pasé y fue lunes.", "Se atrasaba un segundo al mes. Con eso en la cabeza no se puede dormir.", "Quería congelar el tiempo. Se congeló el reloj, nada más."] },
  { k: "termometro", n: "el termómetro", de: "del veterinario", en: "el veterinario", t: "Hoy todos los pacientes tienen «más o menos» de temperatura.", p: ["Quería saber a cuántos grados queda lista una siesta. Treinta y uno.", "Sentí tibia la tierra y preferí asegurarme. Está sana.", "Estornudé cerca y se puso rojo. Me asusté y lo escondí.", "Mi resultado decía «encendido». Pedí una segunda opinión, en privado.", "Marcaba demasiado calor. Lo hice entrar en razón con un cubo de hielo."] },
  { k: "ancla", n: "el ancla", de: "del embarcadero", en: "el embarcadero", t: "El bote sigue ahí, pero porque quiere.", p: ["Soñé que la isla se iba flotando. Desperté y la amarré a mi cama.", "Tenía un alga enredada que nunca había visto una flor. La llevé a conocerlas.", "Quería levantarla con una mano. Lo logré. El problema fue bajarla.", "Le faltaba una mano de pintura. Le di cuatro. Hay que esperar entre una y otra.", "Me ayuda a quedarme abajo cuando buceo. Me quedé más de la cuenta."] },
  { k: "regadera", n: "la regadera", de: "del claro", en: "el claro", t: "Las flores preguntan la hora a cada rato. Es su forma de tener sed.", p: ["La llevé para regar y terminó de almohada. Es más cómoda llena.", "Las flores querían agua de lluvia. Salí a esperar la lluvia. No llovió.", "Tengo un plan contra incendios. También tengo la causa.", "De sus treinta y dos hoyos había uno tapado. Ya no.", "Me hice una ducha. Canté. Se me fue la noche."] },
  { k: "cojin", n: "el cojín", de: "del nidal", en: "el nidal", t: "Los huevos no dicen nada, pero se nota que están más duros.", p: ["Estaba tibio. No voy a decir más.", "Se le salió una pluma y fui a devolvérsela al pájaro. Caminaba rápido.", "Hubo una guerra de almohadas. Participé solo. Gané y perdí.", "Un lado estaba más blando. Lo di vuelta hasta que los huevos dejaron de quejarse.", "Bajé el cerro sentado en él. Subí. Bajé. Perdí la cuenta en diecinueve."] },
];
// Cómo lo dice cada uno. Lo escribe en su pantalla
const DICE = {
  Yema: { con: (x, l) => `Estaba en ${l} con ${x}. Nos quedamos dormidos a medias.`, solo: l => `Estaba en ${l}. No había nadie más, y se descansaba muy bien.`, o: (x, y) => `Lo pensé acostado: fue ${x} o fue ${y}.`, rasgo: n => `Solo sé una cosa: quien fue ${n}.`, norasgo: n => `Una cosa es segura: quien fue ${n}.`, no: x => `${x} no fue. Lo digo con los ojos abiertos.`, fue: x => `Fue ${x}. Me da pena decirlo, pero fue ${x}.` },
  Brote: { con: (x, l) => `En ${l}, con ${x}. Hablamos poco. Fue una buena noche.`, solo: l => `En ${l}. Sin nadie. Así me gusta.`, o: (x, y) => `${x} o ${y}. Uno de los dos. No me hagan elegir.`, rasgo: n => `Las hojas lo vieron: quien fue ${n}.`, norasgo: n => `Las hojas se fijan en todo: quien fue ${n}.`, no: x => `Dejen tranquilo a ${x}. No fue.`, fue: x => `Fue ${x}. Se le nota en la sombra.` },
  Chispa: { con: (x, l) => `En ${l}, con ${x}. Hicimos algo increíble que no puedo contar.`, solo: l => `En ${l}, sin público. Una lástima, estuve brillante.`, o: (x, y) => `Apuesto la cola: ${x} o ${y}.`, rasgo: n => `¡Es obvio! Quien fue ${n}.`, norasgo: n => `¡Se cae de maduro! Quien fue ${n}.`, no: x => `¿${x}? Ni en sueños. No fue.`, fue: x => `¡Fue ${x}! ¿Nadie más lo ve? ¡Fue ${x}!` },
  Tuerca: { con: (x, l) => `En ${l}, de 21:04 a 6:12. Me acompañaba ${x}.`, solo: l => `En ${l}, de 21:04 a 6:12. Testigos: cero.`, o: (x, y) => `Hice el cálculo dos veces. Quedan dos: ${x} o ${y}.`, rasgo: n => `Dato confirmado: quien fue ${n}.`, norasgo: n => `Dato verificado: quien fue ${n}.`, no: x => `Revisé a ${x}. Resultado: no fue.`, fue: x => `Resultado: ${x}. Margen de error: ninguno.` },
  Pingu: { con: (x, l) => `En ${l}, patinando con ${x}. Bueno, yo patinaba.`, solo: l => `En ${l}. No llegó nadie más. Hacía un frío precioso.`, o: (x, y) => `Fue ${x}. O ${y}. Uno de esos dos, se los firmo.`, rasgo: n => `Oigan, esto es serio: quien fue ${n}.`, norasgo: n => `Oigan, esto lo sé bien: quien fue ${n}.`, no: x => `${x} no fue. Pongo la aleta al fuego, y eso que me carga el fuego.`, fue: x => `Fue ${x}. Me lo dijo un pez.` },
};
export const OFENDE = { Yema: "No fui yo. Y me despertaste para esto.", Brote: "No fui. Me voy a ir a mirar una piedra hasta que se me pase.", Chispa: "¿Yo? Si hubiera sido yo, se habría enterado toda la isla.", Tuerca: "Incorrecto. Anoto la fecha y la hora.", Pingu: "No fui yo. Voy a esperar mis disculpas aquí, de pie." };
const azar = s => () => (s = (s * 16807) % 2147483647) / 2147483647, huella = t => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) % 2147483646; return h + 1; };
const baraja = (l, r) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; };

// ---- Las semanas: un caso cada lunes ----
const LUNES = Date.UTC(2026, 9, 12); // el caso 1. Con doce semanas de archivo, al abrir ya están todos los objetos
export const semana = (t = new Date()) => Math.max(1, Math.floor((Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) - LUNES) / (7 * DIA)) + 1);
export const faltan = (t = new Date()) => 7 - (t.getDay() + 6) % 7;
export const archivo = (n = semana()) => Array.from({ length: Math.min(12, n) }, (_, i) => n - i);

// ---- Qué se puede concluir ----
// Quien lo hizo miente en todo y los demás dicen la verdad. ¿Pudo ser `c`, con estas pistas?
const tiene = (q, r) => RASGOS[r].de.includes(q);
export function pudo(c, P) {
  for (const e of P) { const s = e.s, x = e.x;
    if (e.t === "huella" && !tiene(c, e.r) || e.t === "inocente" && c === x) return false; if (!s) continue; const miente = s === c;
    if (e.t === "con") { if (!miente && (c === x || P.some(f => f.s === x && (f.t === "solo" || f.t === "con" && f.x !== s)))) return false; }
    else if (e.t === "o") { if (miente === (c === x || c === e.y)) return false; } else if (e.t === "rasgo") { if (miente === tiene(c, e.r)) return false; } else if (e.t === "norasgo") { if (miente !== tiene(c, e.r)) return false; }
    else if (e.t === "no") { if (c === x || miente) return false; } else if (e.t === "fue" && !miente && c !== x) return false; } return true;
}
export const quedan = P => QUIENES.filter(c => pudo(c, P));

// ---- Armar el caso ----
const BASE = [1, 0, 4, 1, 3, 0, 2, 4, 1, 2, 4, 3], hechos = {};
export function caso(n) {
  if (hechos[n]) return hechos[n]; const i = (n - 1) % 12, cosa = COSAS[i], c = QUIENES[(BASE[i] + Math.floor((n - 1) / 12)) % 5], otros = QUIENES.filter(q => q !== c), R = Object.keys(RASGOS);
  for (let va = 0; ; va++) {
    const r = azar(huella(`caso ${n}.${va}`)); for (let j = 0; j < 6; j++) r(); const H = baraja(R.filter(k => tiene(c, k)), r).slice(0, 2); if (H.includes("noche") && H.includes("madruga") || quedan(H.map(k => ({ t: "huella", r: k }))).length < 2) continue;
    const L = baraja(LUGARES.filter(l => l !== cosa.en), r), [a, b, d, e] = baraja(otros, r), A = { [a]: { t: "con", x: b, l: L[0] }, [b]: { t: "con", x: a, l: L[0] }, [d]: { t: "solo", l: L[1] }, [e]: { t: "solo", l: L[2] }, [c]: r() < .45 ? { t: "con", x: d, l: L[3] } : { t: "solo", l: L[3] } };
    const libres = baraja(R.filter(k => !H.includes(k)), r), B = {}; let acusa = false; for (const s of baraja(QUIENES, r)) { const q = r(), x = baraja(otros.filter(o => o !== s), r), de = f => { const j = libres.findIndex(f); return j < 0 ? null : libres.splice(j, 1)[0]; }; let k;
      if (s === c) B[s] = q < .32 ? { t: "fue", x: x[0] } : q < .55 ? { t: "o", x: x[0], y: x[1] } : q < .78 && (k = de(z => !tiene(c, z))) ? { t: "rasgo", r: k } : (k = de(z => tiene(c, z))) ? { t: "norasgo", r: k } : { t: "fue", x: x[1] };
      else if (q < .17 && !acusa) { acusa = true; B[s] = { t: "fue", x: c }; } else if (q < .42) { const y = r() < .5; B[s] = { t: "o", x: y ? c : x[0], y: y ? x[0] : c }; } else if (q < .62 && (k = de(z => tiene(c, z)))) B[s] = { t: "rasgo", r: k }; else if (q < .8 && (k = de(z => !tiene(c, z)))) B[s] = { t: "norasgo", r: k }; else B[s] = { t: "no", x: x[0] }; }
    const P = { h0: { t: "huella", r: H[0] }, h1: { t: "huella", r: H[1] } }; for (const s of QUIENES) { P[s + 0] = { s, ...A[s] }; P[s + 1] = { s, ...B[s] }; } const ids = Object.keys(P), T = Object.values(P);
    if (quedan(T).join() !== c || !acusa && B[c].t !== "fue" && A[c].t !== "con" || new Set(Object.values(B).map(x => x.t)).size < 3) continue;
    let suma = 0; for (let v = 0; v < 24; v++) { const o = baraja(ids, r), j = []; for (const id of o) { j.push(P[id]); if (quedan(j).length === 1) break; } suma += j.length; } if (suma / 24 < 4.8 || suma / 24 > 7.6) continue;
    return hechos[n] = { n, cosa, c, P, largo: suma / 24, va };
  }
}
export const frase = e => { const d = DICE[e.s], r = RASGOS[e.r]; return e.t === "con" ? d.con(e.x, e.l) : e.t === "solo" ? d.solo(e.l) : e.t === "o" ? d.o(e.x, e.y) : e.t === "rasgo" ? d.rasgo(r.n) : e.t === "norasgo" ? d.norasgo(r.no) : d[e.t](e.x); };
export const corta = e => { const r = RASGOS[e.r]; return { huella: () => `${r.h}: quien fue ${r.n}.`, inocente: () => `${e.x} no fue. Ya quedó claro.`, con: () => `Dice que estaba con ${e.x}.`, solo: () => `Dice que estaba en ${e.l} y que no había nadie más.`, o: () => `Dice que fue ${e.x} o ${e.y}.`, rasgo: () => `Dice que quien fue ${r.n}.`, norasgo: () => `Dice que quien fue ${r.no}.`, no: () => `Dice que ${e.x} no fue.`, fue: () => `Dice que fue ${e.x}.` }[e.t](); };
export const ficha = q => { const l = Object.values(RASGOS).filter(r => r.de.includes(q)).map(r => r.n); return `${q} ${l.slice(0, -1).join(", ")} y ${l.at(-1)}.`; };

// ---- La ayuda: explica un descarte que ya se puede hacer ----
export function ayuda(P, fuera) {
  const van = quedan(P), ya = QUIENES.filter(q => !van.includes(q) && !fuera.includes(q)), mal = fuera.find(q => van.includes(q)); if (mal) return { t: `Descartaste a ${mal}, pero con lo que hay todavía pudo ser.`, x: null, v: mal };
  for (const x of ya) for (const e of P) { if (pudo(x, [e])) continue; if (e.t === "huella") return { x, t: `${x} no pudo ser: la huella es de alguien que ${RASGOS[e.r].n}.` }; if (e.s === x) return { x, t: `${x} no pudo ser. Quien lo hizo miente en todo, y si fuera ${x}, lo que dijo sería verdad.` }; return { x, t: `${x} no pudo ser. Si ${e.s} dice la verdad, queda libre. Y si ${e.s} miente, entonces fue ${e.s}.` }; }
  for (const x of ya) for (const e of P) if (e.t === "con") { const f = P.find(g => g.s === e.x && g.t === "solo"); if (f && !pudo(x, [e, f])) return { x, t: `${e.s} dice que estaba con ${e.x}, pero ${e.x} no vio a nadie. Si mintiera ${e.x}, ${e.s} diría la verdad y habrían estado juntos. No cuadra. Revisa a ${e.s}.` }; }
  return van.length === 1 ? { x: null, t: `Ya está todo. Solo calza ${van[0]}.` } : { x: null, t: `Con lo que hay, todavía pudo ser ${van.slice(0, -1).join(", ")} o ${van.at(-1)}. Falta preguntar.`, nada: true };
}

// ---- Lo que va quedando anotado ----
const todo = () => { const g = lee(K, {}); return g && typeof g === "object" ? g : {}; };
export const anotado = n => { const g = todo()[n] || {}; return { v: Array.isArray(g.v) ? g.v.filter(id => caso(n).P[id]) : [], mal: Array.isArray(g.mal) ? g.mal.filter(q => QUIENES.includes(q)) : [], fuera: Array.isArray(g.fuera) ? g.fuera.filter(q => QUIENES.includes(q)) : [], ay: +g.ay || 0, fin: +g.fin || 0, abierto: !!g.abierto }; };
export const anotar = (n, g) => { const t = todo(); t[n] = g; guarda(K, t); };
export const puntos = g => g.v.length + g.ay + g.mal.length * 3;
export const resueltos = () => { const t = todo(); return Object.keys(t).filter(n => /^\d+$/.test(n) && t[n]?.fin).map(Number); };
export const rango = p => p <= 4 ? "Olfato de leyenda" : p <= 6 ? "Detective de planta" : p <= 9 ? "Buen ojo" : p <= 13 ? "Con paciencia" : "A la antigua: preguntando todo";
export const empacar = (n, p, d) => `${n}.${p}/${codificar(d)}`;
export function leerReto(t) { const m = /^(\d{1,4})\.(\d{1,2})\/(.+)$/.exec(t), d = m && decodificar(m[3]); return d && +m[1] >= 1 && +m[1] <= semana() && +m[2] >= 1 ? { n: +m[1], p: +m[2], d } : null; }
