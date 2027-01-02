// De qué están hechos los sueños. Cada noche sale uno de lo que vivió: sus tesoros, sus inventos, quién lo visitó y su canción al revés.
import { lee, guarda, quienEs } from "./comun.js";
import { codificar, decodificar, nuevo } from "./diseno.js";
import { suya, valida } from "./cancion.js";
import { INVENTOS, hechos } from "./inventos.js";
import { TESOROS, dia, vida } from "./vida.js";
import { quien } from "./visitas.js";
const K = "amigovo.suenos", VECINOS = ["Yema", "Brote", "Chispa", "Tuerca", "Pingu"];
// El orden viaja en los enlaces: solo se agregan al final. c: cielo, t: suelo, b: por debajo, l: luz
export const MUNDOS = [
  { n: "El mar al revés", s: "el mar al revés", c: ["#0E2A55", "#1F6C8F", "#8FD8CE"], t: "#F3DFB2", b: "#B98E5E", l: "#CFF4FF", q: "Los peces van por arriba y nadie se moja." },
  { n: "El bosque de lámparas", s: "un bosque de lámparas", c: ["#1B1440", "#4A2F7E", "#C06C9B"], t: "#3C8577", b: "#5B4468", l: "#FFE3B8", q: "Aquí las plantas se prenden al pasar." },
  { n: "La ciudad de azúcar", s: "una ciudad de azúcar", c: ["#6D4BA6", "#F08FB0", "#FFE0B8"], t: "#F9B7C9", b: "#D99A5B", l: "#FFF1DC", q: "Todo se puede morder, menos las puertas." },
  { n: "El desierto de relojes", s: "un desierto de relojes", c: ["#2A1F5C", "#C2566B", "#FFC27A"], t: "#EDB274", b: "#A45F48", l: "#FFDDB0", q: "Son todas las horas, menos la de levantarse." },
  { n: "La nieve tibia", s: "nieve tibia", c: ["#24386F", "#6F9AD0", "#F6D8DF"], t: "#F7FAFD", b: "#8FA8CC", l: "#FFFFFF", q: "Cae para arriba y no da frío." },
  { n: "La isla en miniatura", s: "la isla, pero él era gigante", c: ["#1C4E8C", "#6DB9E8", "#FCE7BE"], t: "#86C98A", b: "#9A6B47", l: "#FFF4DC", q: "Es la isla de siempre. El que cambió de tamaño es él." },
];
// Qué pasa al abrir cada tesoro gigante, en el orden de TESOROS
export const ADENTRO = ["Adentro estaba guardado el mar. Pidió que cerraran la puerta.", "Era el botón que abrocha la noche con la mañana.", "Pesaba más que un piano. Igual la levantó con una mano.", "Era la tuerca que sujeta el cielo. La apretó un poco.", "Abría una puerta, y detrás de la puerta estaba la misma llave.", "Crujía como la lluvia. Se quedó a escuchar.", "Por dentro era una plaza y había gente bailando.", "Salió ocho.", "De un lado estaba su cara. Del otro, la tuya.", "Adentro había un bosque esperando su turno.", "Se había caído de otro cielo. La devolvió.", "Pasó por el medio y salió ayer."];
// Lo que pregunta quien aparece en el sueño: sí lo agranda, no lo achica, tal vez lo deja de cabeza
export const DUDAS = [
  ["¿Soy más grande de noche?", "Creció hasta tapar una nube.", "Se dio vuelta para pensarlo mejor.", "Se achicó hasta caber en una taza."],
  ["¿Aquí también hay lunes?", "Se agrandó del susto.", "Quedó patas arriba, como los lunes.", "Se achicó de puro alivio."],
  ["¿Este sueño es mío?", "Creció para ocuparlo entero.", "Lo miró de cabeza, por si acaso.", "Se hizo a un lado para no molestar."],
  ["¿Alguien dejó prendida la luna?", "Creció para ir a apagarla.", "Se colgó de ella a mirar.", "La dejó prendida y se guardó en un bolsillo."],
  ["¿Me veo bien en este sueño?", "Creció de orgullo.", "Probó cómo se veía del otro lado.", "Le dio vergüenza y se achicó."],
  ["¿Falta mucho para mañana?", "Creció, porque ya esperó bastante.", "Dio vuelta el reloj y se dio vuelta con él.", "Se achicó para que alcanzara el rato."],
];
// Lo que era la pesadilla cuando por fin la miró
export const ERA = [["un calcetín", "Era un calcetín. Le faltaba el otro y por eso gritaba."], ["una tetera", "Era una tetera. Solo quería avisar que ya estaba."], ["un abrigo", "Era un abrigo colgado. De día es muy amable."], ["una polilla", "Era una polilla buscando la luz. Le prestó la suya."], ["un gato", "Era un gato. Lleva toda la noche siendo un gato."]];
export const guardados = () => ({ f: {}, ov: 0, hoy: ["", 0], ...lee(K, {}) });
const azar = s => () => (s = (s * 16807) % 2147483647) / 2147483647, huella = t => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) % 2147483646; return h + 1; };
const elige = (l, r) => l[Math.floor(r() * l.length)];
// El de ahora: si cierras la página y vuelves, es el mismo hasta que despierte
export function sonar(d, mio) {
  const g = guardados(), h = dia(), v = vida(), s = huella(`${h}/${g.hoy[0] === h ? g.hoy[1] : 0}/${codificar(d)}`), r = azar(s); for (let i = 0; i < 5; i++) r();
  const nuevos = [0, 1, 2, 3, 4].filter(i => !g.f[i]), w = nuevos.length ? elige(nuevos, r) : g.f[5] ? Math.floor(r() * 6) : 5; // primero los que no conoce; la isla en miniatura, al final
  const tes = Object.keys(v?.tesoros || {}).map(Number).filter(i => TESOROS[i]), inv = hechos().l.filter(i => INVENTOS[i]), vi = mio ? lee("amigovo.visitas", []).filter(x => decodificar(x.c) && quien(x.c) !== quien(codificar(d))) : [];
  const t = tes.length ? elige(tes, r) : Math.floor(r() * 12), i = inv.length ? elige(inv, r) : Math.floor(r() * INVENTOS.length), otros = VECINOS.filter(n => nuevo(n).cascaron !== d.cascaron);
  return { s, w, t, i, hizo: inv.includes(i), tiene: tes.includes(t), v: vi.length && r() < .7 ? elige(vi, r).c : elige(otros, r), q: Math.floor(r() * DUDAS.length), e: Math.floor(r() * ERA.length), c: mio ? suya() : null, d };
}
export const aparece = s => VECINOS.includes(s.v) ? { n: s.v, d: nuevo(s.v) } : (() => { const d = decodificar(s.v); return { n: quienEs(d), d }; })();
export const empacar = s => [s.s, [s.w, s.t, s.i, s.q, s.e, +s.hizo, +s.tiene].join("-"), s.c || "", s.v, codificar(s.d)].join("/");
export function desempacar(t) {
  const p = t.split("/"); if (p.length !== 5) return null; const [w, a, i, q, e, hizo, tiene] = p[1].split("-").map(Number), d = decodificar(p[4]), s = +p[0];
  return d && MUNDOS[w] && TESOROS[a] && INVENTOS[i] && DUDAS[q] && ERA[e] && Number.isInteger(s) && s > 0 && s < 2147483647 && (VECINOS.includes(p[3]) || decodificar(p[3])) ? { s, w, t: a, i, q, e, hizo: !!hizo, tiene: !!tiene, c: valida(p[2]), v: p[3], d } : null;
}
// Al despertar queda en su frasco. Devuelve si ese mundo era nuevo
export function guardar(s, ovejas) { const g = guardados(), h = dia(), nuevo = !g.f[s.w]; g.f[s.w] = (g.f[s.w] || 0) + 1; g.ov = Math.max(g.ov, ovejas); g.hoy = [h, (g.hoy[0] === h ? g.hoy[1] : 0) + 1]; guarda(K, g); return nuevo; }
