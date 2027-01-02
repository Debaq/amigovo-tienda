// El fondo del mar: quién vive abajo, qué música le gusta a cada uno y dónde quedó lo que se hundió.
import { lee, guarda } from "./comun.js";
import { dia } from "./vida.js";
const K = "amigovo.mar";
export const FONDO = -2600, METRO = 10, centro = y => Math.sin(y / 430) * 230 * Math.min(1, -y / 300), MEDIO = 450; // el cañón: por dónde baja y cuánto mide a cada lado
export const ZONAS = [["La bahía", 0, "mar"], ["El bosque de algas", -620, "mar"], ["Lo oscuro", -1420, "hondo"], ["El fondo", -2160, "hondo"]];
export const zona = y => ZONAS.findLastIndex(z => y <= z[1]);
// g: qué le gusta oír. ve: lo que se alcanza a ver. pista: qué hace cuando no le gusta. fin: cuando ya es amiga
export const SERES = [
  { k: "medusas", n: "Las medusas", y: -210, dx: -150, g: "altas", col: "#F7A8BC", ve: "Unas luces chicas suben y bajan. Flotan muy arriba, como si les pesara poco la música.", pista: "Se hundieron un poco. Lo grave las aplasta.", fin: "Les gustan las notas agudas. Ahora alumbran la bahía." },
  { k: "caballito", n: "El caballito de mar", y: -470, dx: 170, g: "suben", col: "#FFC247", ve: "Algo curvo está enrollado en un alga. Mira siempre hacia arriba.", pista: "Se enrolló más. Quería ir hacia arriba, nota por nota.", fin: "Le gusta la música que sube. Se soltó del alga." },
  { k: "tortuga", n: "La tortuga", y: -760, dx: -170, g: "lentas", col: "#8FD6A6", ve: "Alguien enorme mastica un alga. Lleva así desde el martes.", pista: "Cerró los ojos. Le tocaste demasiado apurado.", fin: "Le gustan las notas con tiempo entre medio. Te va a seguir, pero sin apuro." },
  { k: "cangrejo", n: "El cangrejo", y: -1040, dx: 190, g: "dos", col: "#FF7A5C", ve: "Un cangrejo se mueve en la oscuridad. Un paso a la izquierda, uno a la derecha. Otra vez.", pista: "Perdió el paso. Él va de un lado al otro, y vuelta.", fin: "Le gustan dos notas que se turnan. Así camina." },
  { k: "manta", n: "La mantarraya", y: -1310, dx: -140, g: "bajan", col: "#7DB3E8", ve: "Una sombra ancha planea y cae, planea y cae.", pista: "Se alejó hacia arriba. No era por ahí: ella siempre va bajando.", fin: "Le gusta la música que baja. Planea mejor así." },
  { k: "pulpo", n: "El pulpo", y: -1640, dx: 160, g: "rapidas", col: "#B394E6", ve: "Ocho brazos tamborilean en la roca. Se aburre fácil.", pista: "Bostezó por los ocho brazos. Más rápido.", fin: "Le gustan las notas seguidas y rápidas. Aplaude por cuatro." },
  { k: "linterna", n: "El pez linterna", y: -1950, dx: -170, g: "misma", col: "#C9F77A", ve: "Una luz se prende y se apaga. Siempre la misma, siempre igual.", pista: "Se apagó. Él no cambia de tema.", fin: "Le gusta la misma nota, insistida. No se siente solo: se siente entendido." },
  { k: "ballena", n: "La ballena", y: -2360, dx: 40, g: "hondas", col: "#BFE3F5", ve: "El fondo respira. Lo que creías que era una pared tiene un ojo.", pista: "El ojo se cerró. Te habla grave y muy lento, y espera lo mismo.", fin: "Le gustan las notas graves y lentas. Te ofrece llevarte arriba." },
];
// ¿Le gustó la última nota? 1 sí, 0 da lo mismo, -1 no. h: [nota 0 a 5, cuándo en milisegundos]
export function gusto(g, h) {
  const [i, t] = h.at(-1), a = h.at(-2), pasa = a ? t - a[1] : Infinity, sigue = a && pasa < 4000;
  if (g === "altas") return i >= 4 ? 1 : i === 3 ? 0 : -1; if (g === "hondas") return i > 1 ? -1 : !sigue && pasa !== Infinity || pasa > 800 ? 1 : -1; if (!a) return 0;
  if (g === "lentas") return pasa > 900 ? 1 : pasa > 650 ? 0 : -1; if (!sigue) return 0;
  if (g === "suben") return i > a[0] ? 1 : a[0] >= 4 && i <= 1 ? 0 : -1; if (g === "bajan") return i < a[0] ? 1 : a[0] <= 1 && i >= 4 ? 0 : -1; if (g === "misma") return i === a[0] ? 1 : -1;
  if (g === "rapidas") return pasa < 340 ? 1 : pasa < 500 ? 0 : -1; if (g === "dos") { const b = h.at(-3); return i === a[0] ? -1 : !b || t - b[1] > 7000 ? 0 : i === b[0] ? 1 : -1; } return 0;
}
export const SUBE = { rapidas: .1, hondas: .17 }, sube = g => SUBE[g] || .2;
// Lo hundido. El orden viaja en los enlaces de las casas: solo se agrega al final
export const DONDE = [[-330, 1], [-610, -1], [-900, 1], [-1180, -1], [-1480, 1], [-1800, -1], [-2120, 1], [-2530, -1]]; // altura y lado
export const BOTELLAS = ["Si encontraste esto, ya somos dos los que bajamos.", "Se me cayó un sándwich por aquí. No lo busques.", "Le escribí a alguien y llegó a ti. Ahora eres ese alguien.", "El mar no está hondo. Uno está muy arriba.", "Devuelvo la botella. El barco me lo quedo.", "Querido yo del futuro: trae abrigo.", "No es un mensaje de auxilio. Solo quería contarle a alguien.", "Aquí abajo también es lunes. Se nota menos.", "Le presté mi linterna a un pez y no me la ha devuelto.", "Perdón por el ruido de anoche. Era la tortuga.", "Vale por un abrazo. No tiene fecha de vencimiento.", "Si escuchas cantar muy grave, no es tu estómago.", "Receta: agua, sal. Esperar.", "Tiré esta botella tres veces. Siempre vuelve. Te toca."];
const azar = s => () => (s = (s * 16807) % 2147483647) / 2147483647, huella = t => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) % 2147483646; return h + 1; };
export function botella(h = dia()) { const r = azar(huella("botella" + h)); for (let i = 0; i < 5; i++) r(); const y = -250 - r() * 2000; return { y, x: centro(y) + (r() - .5) * 500, t: BOTELLAS[Math.floor(Date.parse(h) / 864e5) % BOTELLAS.length] }; }
export const anotado = () => { const g = lee(K, {}) || {}; return { s: (Array.isArray(g.s) ? g.s : []).filter(k => SERES.some(s => s.k === k)), o: (Array.isArray(g.o) ? g.o : []).filter(i => DONDE[i]), b: typeof g.b === "string" ? g.b : "", nb: +g.nb || 0, max: +g.max || 0, viaje: !!g.viaje }; };
export const anotar = g => guarda(K, g);
