// La isla: el terreno, los caminos y los lugares. Todo queda en una sola malla; lo que se mueve va aparte.
import * as T from "./lib/three.js";
import { torno, bola, cono, tubo, hoja, engranaje, monton, azarDe } from "./formas.js";
import { HUEVOS } from "./diseno.js";
import { E, estacion } from "./epoca.js";
import { TINTES } from "./fiestas.js";
const PI = Math.PI;
export const RADIO = 1120;
// x, z: dónde está. p: dónde se para quien llega. r: por dónde no se pasa. a: alto del letrero
export const LUGARES = {
  kiosco: { n: "El kiosco", x: 0, z: 0, r: 118, p: [0, 168], a: 268, can: "mundo", cielo: ["#5FA8DC", "#A9D8EC", "#FBE9C8"] },
  nidal: { n: "El nidal", x: 0, z: -640, r: 62, p: [0, -500], a: 320, can: "nidal", cielo: ["#6F68B5", "#D79BC0", "#FBD9AE"] },
  tiempo: { n: "La montaña", x: 590, z: -600, r: 205, p: [560, -350], a: 400, can: "tiempo", cielo: ["#27305F", "#7A6FB0", "#F3B7A0"] },
  veterinario: { n: "El veterinario", x: 760, z: -40, r: 128, p: [740, 120], a: 232, can: "veterinario", cielo: ["#55B4B0", "#A8DED5", "#F2F5E1"] },
  piezas: { n: "La Desarmaduría", x: 600, z: 480, r: 140, p: [560, 655], a: 262, can: "piezas", cielo: ["#3F6FAF", "#8DB5DE", "#FBD3A4"] },
  feria: { n: "La feria", x: 0, z: 600, r: 92, p: [0, 745], a: 232, can: "feria", cielo: ["#E0785A", "#F7B27A", "#FFE6AE"] },
  lago: { n: "El embarcadero", x: -610, z: 450, r: 176, p: [-560, 655], a: 150, can: "lago", cielo: ["#2F7FC4", "#7CC8E8", "#E4F4E4"] },
  biblioteca: { n: "La biblioteca", x: -770, z: -50, r: 124, p: [-730, 120], a: 262, can: "manual", cielo: ["#8A5E8C", "#D99A8E", "#FBE0B0"] },
  casa: { n: "Su casa", x: 330, z: 205, r: 76, p: [330, 322], a: 226, can: "casa", cielo: ["#6DB3D9", "#F2C6A0", "#FFE9C4"] },
  globo: { n: "El globo", x: -400, z: 262, r: 58, p: [-372, 372], a: 350, can: "globo", cielo: ["#4C9BE0", "#9FD4F5", "#FFE9C4"] },
  epoca: { n: E.obra, x: -195, z: -335, r: 60, p: [-195, -222], a: E.tipo === "navidad" ? 236 : E.tipo === "patrias" ? 176 : 190, can: E.can, cielo: ["#4C9BE0", "#9FD4F5", "#FFE9C4"] },
  faro: { n: "El faro", x: 345, z: 850, r: 42, p: [262, 930], a: 262, can: "radio", cielo: ["#3B4C9A", "#B88BC0", "#FFD7A8"] },
  agencia: { n: "La agencia", x: 492, z: -200, r: 62, p: [492, -80], a: 222, can: "misterio", cielo: ["#3A5F86", "#9C93BC", "#F6D2A2"] },
  cine: { n: "El cine", x: -350, z: 700, r: 104, p: [-350, 838], a: 262, can: "cine", cielo: ["#232355", "#8A5A94", "#F2A57E"] },
  claro: { n: "El claro", x: -560, z: -590, r: 0, p: [-540, -540], a: 130, can: "claro", cielo: ["#4E9F8C", "#A8DAA8", "#FDF0BE"] },
};
// Los músicos perdidos: dónde están y qué dice quien los vio
export const PERDIDOS = {
  campanas: { en: [285, -775], pista: "Se oían campanas detrás del árbol rosado." }, silbido: { en: [860, -330], pista: "Alguien silba entre la montaña y el veterinario." },
  charango: { en: [290, 520], pista: "Rasgueaban un charango camino a La Desarmaduría." }, tambor: { en: [850, 360], pista: "El bombo suena detrás de los fierros de La Desarmaduría." },
  acordeon: { en: [-215, 850], pista: "El acordeón se fue de fiesta, más abajo de la feria." }, flauta: { en: [-900, 300], pista: "Una flauta se escondió entre los juncos, al otro lado del lago." },
  marimba: { en: [-960, -260], pista: "La marimba se durmió detrás de la biblioteca." }, coro: { en: [-330, -860], pista: "Al fondo del claro hay un coro practicando." },
};
export const ARBOLES = [];
export function terreno() {
  const M = monton(), pon = M.pon, tinte = TINTES[estacion]; M.pon = (g, c, ...a) => pon(g, tinte[c] || c, ...a); const r = azarDe(4127), B = bola(10, 6), b = bola(7, 4), K = cono(6), K4 = (() => { const g = cono(4); g.applyMatrix4(new T.Matrix4().makeRotationY(PI / 4)); return g; })(), Tb = tubo(8), H = hoja(), caja = new T.BoxGeometry(1, 1, 1), D = torno([[1, 0], [.001, 0]], 40);
  const cubo = (c, x, y, z, w, h, d, g = [0, 0, 0]) => M.pon(caja, c, [x, y, z], [w, h, d], g, true), palo = (c, x, y, z, ra, h, g) => M.pon(Tb, c, [x, y, z], [ra, h, ra], g);
  const libre = (x, z, m = 0) => Object.values(LUGARES).every(l => Math.hypot(x - l.x, z - l.z) > Math.max(l.r, 90) + 46 + m && Math.hypot(x - l.p[0], z - l.p[1]) > 92 + m) && Object.values(LUGARES).every(l => lejosDe(x, z, [0, 60], l.p) > 40 + m * .4) && Object.values(PERDIDOS).every(p => Math.hypot(x - p.en[0], z - p.en[1]) > 60);
  // suelo
  M.pon(torno([[1085, -46], [1120, -26], [1092, -9], [1020, -1], [500, 0], [.001, 0]], 90), "#79B586", [0, 0, 0], 1);
  M.pon(torno([[.001, -620], [150, -560], [420, -430], [760, -290], [980, -150], [1092, -44]], 34, .5), "#9A7466", [0, 0, 0], 1, [0, 0, 0], true);
  for (let i = 0; i < 70; i++) { const a = r() * 7, R = Math.sqrt(r()) * 980; M.pon(D, ["#85BE8E", "#6EAB7D", "#8FC593"][i % 3], [Math.sin(a) * R, .2 + i * .008, Math.cos(a) * R], [46 + r() * 90, 1, 34 + r() * 60]); }
  // caminos de arena, del kiosco a cada lugar, y la plaza
  M.pon(D, "#EBD3A4", [0, 1.5, 40], [190, 1, 178]); M.pon(D, "#F3E0B8", [0, 1.9, 40], [150, 1, 140]);
  for (const k in LUGARES) { const l = LUGARES[k]; if (k === "kiosco") continue; const [x, z] = l.p, n = Math.ceil(Math.hypot(x, z - 60) / 24); for (let i = 3; i <= n; i++) { const t = i / n, c = Math.sin(t * PI) * 34 * (l.x > 0 ? 1 : -1); const X = x * t + c * .6, Z = 60 + (z - 60) * t + c; if (Math.hypot(X, Z - 40) < 160) continue; if (k === "nidal" && Math.hypot(X, Z) < 135) continue; M.pon(D, i % 2 ? "#EBD3A4" : "#E6CB98", [X + (k === "nidal" && Z > -200 ? 150 * Math.max(0, 1 - Math.abs(Z + 20) / 180) : 0), .9 + i % 2 * .25, Z], [30 + r() * 5, 1, 25 + r() * 4]); } M.pon(D, "#F0DBAE", [x, 1.6, z], [72, 1, 58]); }

  // --- El kiosco ---
  { const n = 8; M.pon(torno([[112, 0], [112, 16], [104, 20], [.001, 20]], n), "#F7EFE0", [0, 0, 0], 1, [0, PI / 8, 0], true); M.pon(torno([[122, 0], [122, 8], [112, 8]], n), "#D98F6B", [0, 0, 0], 1, [0, PI / 8, 0], true);
    for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + PI / 8, x = Math.sin(a) * 92, z = Math.cos(a) * 92; palo("#FFFDF9", x, 20, z, 4.4, 128); M.pon(B, "#FFC247", [x, 150, z], [8, 8, 8]); if (i !== 7) { const q = a + PI / 8; cubo("#FFFDF9", Math.sin(q) * 85, 52, Math.cos(q) * 85, 62, 4, 4, [0, q, 0]); } }
    for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, p = [], R = 122, da = PI / 16; for (const [u, y, v] of [[R, 142, -1], [R, 142, 1], [34, 206, 1], [34, 206, -1]]) p.push(Math.sin(a + da * v) * u, y, Math.cos(a + da * v) * u); const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(p), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); M.pon(g, i % 2 ? "#E4574C" : "#FFF6E6", [0, 0, 0], 1, [0, 0, 0], true); M.pon(B, i % 2 ? "#E4574C" : "#FFF6E6", [Math.sin(a) * R, 140, Math.cos(a) * R], [21, 8, 5], [0, a, 0]); }
    M.pon(K, "#E4574C", [0, 204, 0], [36, 34, 36]); M.pon(B, "#FFC247", [0, 242, 0], 9);
    cubo("#7A5038", 0, 38, 0, 52, 36, 40); cubo("#E8B93A", 0, 40, 20.6, 38, 22, 1); palo("#2A2536", 0, 56, 0, 20, 3); M.pon(torno([[3, 0], [5, 22], [12, 38], [30, 54], [33, 55], [28, 52]], 14), "#FFC247", [-12, 58, -4], 1, [.5, 0, .35]); }

  // --- El nidal: el mismo árbol, visto de lejos ---
  { const { x, z } = LUGARES.nidal; M.pon(torno([[48, -4], [29, 16], [21, 54], [19, 120], [26, 190]], 11), "#6B4A45", [x, 0, z], 1); for (let i = 0; i < 6; i++) { const a = i * PI / 3 + .4; M.pon(torno([[10, 0], [3, 1]], 7), "#6B4A45", [x + Math.sin(a) * 15, 2, z + Math.cos(a) * 15], [1.2, 70, 1.2], [Math.cos(a) * 1.45, 0, -Math.sin(a) * 1.45]); }
    for (let i = 0; i < 22; i++) { const a = i * 2.4, R = i ? 34 + i * 29 % 92 : 0; M.pon(B, ["#F2B8C4", "#F7CBD0", "#E79DB4", "#FBDDDA"][i % 4], [x + Math.sin(a) * R, 226 + i * 41 % 84 - R * .3, z + Math.cos(a) * R], [52 + i % 3 * 10, 40 + i % 4 * 5, 52 + i % 3 * 9]); }
    Object.values(HUEVOS).forEach((h, i, l) => { const a = -PI * .5 + (i + .5) / l.length * PI, X = x + Math.sin(a) * (128 + i % 2 * 26), Z = z + Math.cos(a) * 84 - 6; M.pon(B, "#8A6844", [X, 1, Z], [24, 7, 22]); M.pon(B, h.tono, [X, 25, Z], [16, 23, 15]); for (let j = 0; j < 7; j++) { const q = (j - 3) * .42, v = ((j * 5) % 7 - 3) * .24; M.pon(b, h.pintas, [X + Math.sin(q) * 15 * Math.cos(v), 25 + Math.sin(v) * 22, Z + Math.cos(q) * 14 * Math.cos(v)], [3.2, 3.6, 2.2]); } }); }

  // --- La montaña de los tres años: seis descansos en la subida ---
  { const { x, z } = LUGARES.tiempo; M.pon(torno([[212, -4], [176, 60], [150, 74], [132, 140], [104, 156], [86, 226], [58, 244], [30, 330], [.001, 352]], 15, .5), "#8C7FA8", [x, 0, z], 1, [0, 0, 0], true); M.pon(torno([[62, 240], [47, 281], [33, 322], [16, 348], [.001, 358]], 15, .5), "#F7F8FA", [x, 0, z], [1.05, 1, 1.05], [0, .1, 0], true);
    [["#8FD6A6", 1.05, 30, 200], ["#FFC247", .35, 66, 172], ["#FF7A5C", -.4, 100, 158], ["#7DB3E8", .5, 148, 134], ["#B394E6", -.2, 192, 108], ["#F7F8FA", .25, 252, 74]].forEach(([c, a, y, R]) => { const X = x + Math.sin(a) * R, Z = z + Math.cos(a) * R; M.pon(D, "#D9CDE8", [X, y, Z], [24, 1, 17]); palo("#7A5038", X + 9, y, Z, 1.6, 42); cubo(c, X + 20, y + 34, Z, 22, 14, 1.5); M.pon(B, "#FFF1D8", [X - 7, y + 9, Z], [6.5, 9, 6.5]); });
    for (let i = 0; i < 12; i++) { const a = r() * 7; M.pon(torno([[1, 0], [.9, .45], [.45, .85], [.001, 1]], 6, .5), ["#7D7099", "#9D91B8"][i % 2], [x + Math.sin(a) * 214, -3, z + Math.cos(a) * 214], [14 + r() * 18, 16 + r() * 26, 14 + r() * 12], [0, r() * 3, 0], true); } }

  // --- El veterinario ---
  { const { x, z } = LUGARES.veterinario, c = (q, ...a) => cubo(q, x + a[0], a[1], z + a[2], ...a.slice(3)); c("#FFFDF9", 0, 58, -14, 196, 116, 130); c("#DCEFEA", 0, 7, -14, 206, 14, 140); M.pon(K4, "#2FA8A2", [x, 112, z - 14], [158, 62, 112], [0, 0, 0], true);
    c("#2FA8A2", 0, 42, 52, 46, 84, 4); c("#BFE8F2", 0, 54, 54.5, 30, 40, 2); for (const s of [-1, 1]) { c("#2FA8A2", s * 64, 62, 52, 46, 44, 4); c("#BFE8F2", s * 64, 62, 54.5, 36, 34, 2); c("#8A5A33", s * 64, 36, 58, 46, 9, 12); for (let i = 0; i < 6; i++) M.pon(b, ["#FF7A5C", "#FFC247", "#F7A8BC"][i % 3], [x + s * 64 + (i - 2.5) * 7, 45 + i % 2 * 3, z + 59], 4.6); }
    palo("#FFFDF9", x, 137, z + 48, 34, 5, [PI / 2, 0, 0]); M.pon(B, "#F2645A", [x, 131, z + 55], [14, 11, 4]); for (const [u, v] of [[-16, 142], [-6, 151], [6, 151], [16, 142]]) M.pon(B, "#F2645A", [x + u, v, z + 55], [5.4, 7, 4]); }

  // --- La Desarmaduría ---
  { const { x, z } = LUGARES.piezas, c = (q, ...a) => cubo(q, x + a[0], a[1], z + a[2], ...a.slice(3)); for (let i = 0; i < 20; i++) c(i % 2 ? "#E58B4A" : "#D67B3C", -114 + i * 12, 66, -20, 12, 132, 140 + i % 2 * 3); c("#4B505A", 0, 136, -20, 254, 9, 158, [.06, 0, 0]); c("#2A2536", -22, 48, 52, 136, 96, 3); c("#8FA0B8", -22, 101, 56, 146, 10, 8);
    for (const y of [22, 50, 78]) { c("#7A5038", -22, y, 56, 124, 3, 10); for (let i = 0; i < 7; i++) { const k = (i * 7 + y) % 5; M.pon([B, caja, Tb, B, caja][k], ["#FFC247", "#FF7A5C", "#8FD6A6", "#7DB3E8", "#B394E6"][(i + y) % 5], [x - 74 + i * 17, y + (k === 2 ? 1 : 8), z + 57], k === 2 ? [5, 14, 5] : k % 3 ? [11, 12, 8] : [6, 7, 5]); } }
    c("#FFF1D8", 82, 74, 53, 34, 30, 3); c("#7DB3E8", 82, 74, 55, 28, 24, 2); for (const [u, v, q] of [[-148, 20, "#3E6FCB"], [-136, 48, "#F2645A"], [146, 30, "#2FA8A2"]]) { palo(q, x + u, 0, z + v, 17, 42); palo("#FFFDF9", x + u, 30, z + v, 17.4, 4); } M.pon(engranaje(12), "#8FA0B8", [x + 130, 14, z + 62], 24, [-1.2, 0, .3], true); M.pon(engranaje(9), "#C77B4A", [x - 104, 9, z + 84], 16, [-1.4, 0, 0], true); }

  // --- La feria ---
  { const { x, z } = LUGARES.feria; [[-64, ["#E4574C", "#FFF6E6"], "#FFC247"], [64, ["#2FA8A2", "#FFF6E6"], "#FF7A5C"]].forEach(([u, t, q]) => { cubo("#B98050", x + u, 22, z + 12, 104, 44, 42); cubo("#8A5A33", x + u, 45, z + 12, 112, 5, 50); cubo("#5E4031", x + u, 70, z - 26, 104, 92, 5); for (const s of [-1, 1]) palo("#FFFDF9", x + u + s * 52, 0, z + 38, 2.8, 120); for (let i = 0; i < 8; i++) { cubo(t[i % 2], x + u - 52 + i * 15, 126, z + 8, 15, 4, 92, [.24, 0, 0]); M.pon(B, t[i % 2], [x + u - 52 + i * 15, 114, z + 52], [7.5, 9, 3]); } for (let i = 0; i < 5; i++) { M.pon(B, [q, "#FFF1D8", "#8FD6A6", "#B394E6", "#7DB3E8"][i], [x + u - 38 + i * 19, 60, z + 12 + i % 2 * 8], [8, 11, 8]); cubo("#E2C08A", x + u - 38 + i * 19, 50, z + 12 + i % 2 * 8, 17, 7, 14); } });
    for (const s of [-1, 1]) { palo("#7A5038", x + s * 150, 0, z + 60, 3.4, 176); for (let i = 1; i < 12; i++) { const t = i / 12, X = x + s * 150 * (1 - t * 1), Y = 172 - Math.sin(t * PI * .5) * 30; M.pon(b, ["#FFC247", "#FF7A5C", "#8FD6A6", "#F7A8BC"][i % 4], [X, Y, z + 60], 5); } } }

  // --- El embarcadero ---
  { const { x, z } = LUGARES.lago; M.pon(D, "#EBD3A4", [x, 1.6, z], [198, 1, 176]); M.pon(D, "#4FA9CF", [x, 2.3, z], [176, 1, 154]); M.pon(D, "#67BEDD", [x - 10, 2.7, z - 8], [138, 1, 116]); for (let i = 0; i < 9; i++) cubo(i % 2 ? "#B98050" : "#A87144", x + 50, 9, z + 168 - i * 15, 62, 5, 13.4); for (const s of [-1, 1]) for (const v of [160, 110, 52]) palo("#7A5038", x + 50 + s * 33, 0, z + v, 4, 30);
    for (let i = 0; i < 26; i++) { const a = PI * .62 + r() * PI * 1.1, X = x + Math.sin(a) * (168 + r() * 24), Z = z + Math.cos(a) * (146 + r() * 24), h = 30 + r() * 34; palo("#4E8A68", X, 0, Z, 1.3, h); palo("#8A5A33", X, h - 3, Z, 3, 12); } { const X = x + 124, Z = z + 14; M.pon(B, "#F2645A", [X, 11, Z], [34, 19, 19]); palo("#F2645A", X - 7, 26, Z, 8, 14); M.pon(B, "#BFE8F2", [X + 19, 13, Z], [17, 17, 17]); palo("#FFC247", X - 7, 39, Z, 9, 3); palo("#C9CED8", X - 10, 40, Z, 1.4, 13); cubo("#C9CED8", X - 6, 53, Z, 9, 3, 3); } cubo("#F2645A", x - 90, 12, z + 62, 74, 14, 30, [0, .4, 0]); cubo("#FFF6E6", x - 90, 20, z + 62, 66, 3, 24, [0, .4, 0]); for (let i = 0; i < 7; i++) M.pon(D, "#5B9A62", [x - 120 + r() * 90, 3.6, z - 90 + r() * 70], [11 + r() * 6, 1, 10]); }

  // --- La biblioteca: una torre de libros ---
  { const { x, z } = LUGARES.biblioteca; let y = 0;[["#B5483F", 220, 46, 130, .03], ["#2F6FA8", 206, 38, 124, -.06], ["#E9A93B", 190, 44, 118, .08], ["#3C9A60", 176, 32, 112, -.04], ["#6B4BB8", 150, 40, 104, .12]].forEach(([c, w, h, d, g]) => { cubo(c, x, y + 3, z - 16, w, 6, d, [0, g, 0]); cubo("#FBF1DC", x + 4, y + h / 2, z - 18, w - 12, h - 10, d - 10, [0, g, 0]); cubo(c, x, y + h - 3, z - 16, w, 6, d, [0, g, 0]); cubo(c, x - Math.cos(g) * (w / 2 - 3), y + h / 2, z - 16 + Math.sin(g) * (w / 2 - 3), 7, h, d, [0, g, 0]); y += h; });
    cubo("#5E4031", x + 6, 42, z + 50, 48, 84, 6); cubo("#FFC247", x + 6, 42, z + 53, 40, 76, 3); M.pon(B, "#5E4031", [x + 20, 42, z + 56], 3.2); M.pon(K4, "#C7553F", [x, y, z - 16], [96, 46, 70], [0, 0, 0], true); for (const [u, v] of [[-62, 64], [70, 66], [-46, 106]]) { cubo("#5E4031", x + u, v, z + 46, 30, 30, 4); cubo("#FFE58A", x + u, v, z + 48, 23, 23, 2); } for (let i = 0; i < 4; i++) cubo(["#2F6FA8", "#E9A93B", "#F2645A", "#3C9A60"][i], x + 130 + i % 2 * 5, 5 + i * 9, z + 40, 44 - i * 3, 9, 32, [0, i * .35, 0]); }

  // --- El faro ---
  { const { x, z } = LUGARES.faro, entero = M.pon, k = .7; M.pon = (g, c, [X, Y, Z], s, ...o) => entero(g, c, [x + (X - x) * k, Y * k, z + (Z - z) * k], Array.isArray(s) ? s.map(q => q * k) : s * k, ...o); M.pon(torno([[74, -4], [66, 8], [56, 14], [.001, 14]], 13, .5), "#A79C94", [x, 0, z], 1, [0, 0, 0], true); [["#FFFDF9", 14, 62, 42, 38], ["#E4574C", 62, 108, 38, 34.5], ["#FFFDF9", 108, 152, 34.5, 31], ["#E4574C", 152, 194, 31, 28], ["#FFFDF9", 194, 232, 28, 25]].forEach(([c, a, h, p, q]) => M.pon(torno([[p, a], [q, h]], 24), c, [x, 0, z], 1));
    M.pon(torno([[25, 232], [42, 236], [42, 241], [.001, 241]], 24), "#4B505A", [x, 0, z], 1); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; palo("#4B505A", x + Math.sin(a) * 39, 241, z + Math.cos(a) * 39, 1, 15); } M.pon(new T.TorusGeometry(39, 1.2, 5, 30), "#4B505A", [x, 256, z], 1, [PI / 2, 0, 0]); palo("#FFE9A8", x, 241, z, 15, 32); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; palo("#4B505A", x + Math.sin(a) * 19, 241, z + Math.cos(a) * 19, 1.4, 34); } M.pon(torno([[25, 275], [15, 292], [.001, 300]], 20), "#E4574C", [x, 0, z], 1); palo("#4B505A", x, 298, z, 1.2, 46); for (const [u, y] of [[13, 318], [9, 328], [5, 338]]) cubo("#4B505A", x, y, z, u * 2, 1.6, 1.6);
    cubo("#5E4031", x, 36, z + 38, 27, 46, 9); M.pon(tubo(16), "#5E4031", [x, 59, z + 34], [13.5, 9, 13.5], [PI / 2, 0, 0]); M.pon(B, "#FFC247", [x + 8, 36, z + 43.5], 2); for (const y of [92, 140, 186]) { const q = 41 - y * .07; cubo("#4B505A", x, y, z + q - 2.4, 14, 19, 4); cubo("#FFE58A", x, y, z + q - .8, 9, 14, 3); } M.pon = entero; }

  // --- La agencia de misterios: una casa con sombrero ---
  { const { x, z } = LUGARES.agencia, c = (q, ...a) => cubo(q, x + a[0], a[1], z + a[2], ...a.slice(3)); M.pon(torno([[58, 0], [60, 8], [56, 12], [54, 104], [.001, 104]], 26), "#F2E3C6", [x, 0, z], 1); M.pon(torno([[61, 0], [61, 9], [55, 9]], 26), "#7A5038", [x, 0, z], 1);
    M.pon(torno([[20, 98], [88, 96], [93, 101], [86, 106], [60, 108], [59, 112]], 30), "#4A3D5C", [x, 0, z], 1, [.04, 0, 0]); M.pon(torno([[59, 108], [60, 122], [58, 124]], 30), "#F2645A", [x, 0, z], 1, [.04, 0, 0]); M.pon(torno([[58, 122], [55, 146], [44, 164], [24, 172], [.001, 170]], 30), "#57496B", [x, 0, z], 1, [.04, 0, 0]);
    c("#5E4031", -18, 36, 55, 36, 62, 6); M.pon(tubo(18), "#5E4031", [x - 18, 66, z + 52], [18, 6, 18], [PI / 2, 0, 0]); c("#C7553F", -18, 35, 58, 28, 56, 2); M.pon(B, "#FFC247", [x - 9, 36, z + 60], 2.4); M.pon(new T.TorusGeometry(15, 3, 7, 26), "#7A5038", [x + 25, 62, z + 50], 1, [0, .42, 0]); M.pon(tubo(20), "#FFE58A", [x + 24, 62, z + 47], [14, 3, 14], [PI / 2, 0, -.42]); M.pon(Tb, "#7A5038", [x + 35, 51, z + 46], [2.8, 26, 2.8], [0, 0, -2.35]);
    for (let i = 0; i < 5; i++) M.pon(b, "#3A3350", [x - 6 + i * 15, 2, z + 92 + i % 2 * 9], [5.5, 1, 8], [0, 1.3, 0]); }

  // --- El cine: una pantalla que se ve desde lejos ---
  { const { x, z } = LUGARES.cine, c = (q, ...a) => cubo(q, x + a[0], a[1], z + a[2], ...a.slice(3)); c("#B97A4A", 0, 13, -30, 270, 26, 52); c("#D9A970", 0, 27, -30, 276, 4, 58); for (const s of [-1, 1]) { c("#7A5038", s * 124, 138, -34, 11, 230, 11); M.pon(B, "#FFC247", [x + s * 124, 258, z - 34], 10); for (let i = 0; i < 3; i++) M.pon(torno([[11, 29], [8, 240]], 8), i % 2 ? "#C7453F" : "#E4574C", [x + s * (112 - i * 11), 0, z - 20 + i % 2 * 5], [1, 1, .6]); } c("#7A5038", 0, 248, -34, 262, 12, 12); c("#2B2640", 0, 142, -32, 226, 164, 5); c("#FFF6E0", 0, 142, -28.6, 206, 146, 2);
    c("#FF7A5C", 0, 118, -27, 206, 98, 1); M.pon(tubo(28), "#FFE58A", [x + 44, 150, z - 27.4], [30, 2, 30], [PI / 2, 0, 0]); for (let i = 0; i < 5; i++) c(i % 2 ? "#3A3566" : "#2B2A5A", -82 + i * 41, 84 + i * 13 % 22, -25.6, 40, 32 + i * 26 % 44, 1); M.pon(B, "#FFC247", [x - 34, 128, z - 25], [17, 22, 4]); c("#14112A", -34, 130, -20.6, 17, 15, 1); for (const s of [-1, 1]) M.pon(b, "#7CF0E0", [x - 34 + s * 4, 131, z - 20], [2, 3, 1]); for (let i = 0; i < 9; i++) M.pon(B, "#FFE9A8", [x - 112 + i * 28, 18, z - 2], 4.6);
    for (const k of [0, 1]) for (const s of [-1, 1]) { c("#A86B3C", s * 60, 13, 46 + k * 36, 92, 5, 18); for (const q of [-1, 1]) c("#7A5038", s * 60 + q * 36, 6, 46 + k * 36, 6, 12, 15); } }

  // --- El claro ---
  { const { x, z } = LUGARES.claro; M.pon(D, "#A4D690", [x, 1, z + 20], [176, 1, 150]); M.pon(D, "#B9E09C", [x, 1.4, z + 24], [130, 1, 106]); for (let i = 0; i < 11; i++) { const a = PI * .44 + i / 10 * PI * 1.12, X = x + Math.sin(a) * 168, Z = z + 20 + Math.cos(a) * 138, h = 22 + r() * 46; palo("#F5EADB", X, 0, Z, 5, h); M.pon(torno([[1, 0], [.9, .4], [.55, .75], [.001, .9]], 14), ["#FF7A5C", "#B394E6", "#FFC247", "#2FA8A2", "#F7A8BC"][i % 5], [X, h - 3, Z], 17 + r() * 14); } for (let i = 0; i < 60; i++) { const a = r() * 7, R = 105 + r() * 60; flor(x + Math.sin(a) * R, z + 20 + Math.cos(a) * R * .84); } }

  function flor(X, Z, h = 9 + r() * 12) { palo("#4E8A68", X, 0, Z, .8, h); M.pon(b, ["#FF7A5C", "#FFF1D8", "#FFC247", "#F7A8BC", "#B394E6"][Math.floor(r() * 5)], [X, h, Z], [4.6, 2.6, 4.6]); M.pon(b, "#FFC247", [X, h + 1.6, Z], 1.9); }
  // --- Bosque, flores y pasto ---
  for (let i = 0, n = 0; i < 900 && n < 74; i++) { const a = r() * 7, R = 240 + Math.sqrt(r()) * 830, X = Math.sin(a) * R, Z = Math.cos(a) * R; if (!libre(X, Z, 34)) continue; n++; const h = 62 + r() * 62; ARBOLES.push([X, Z, 58]); if (Math.abs(X - LUGARES.globo.x - 20) < 190 && Z > LUGARES.globo.z - 60 && Z < LUGARES.globo.z + 560) continue; // delante del globo queda despejado: ahí llegan las visitas y se sacan la foto
    if (n % 3) { palo("#7A5A4A", X, 0, Z, 6, h * .5); for (let j = 0; j < 4; j++) M.pon(B, ["#5FA27A", "#74B586", "#4E8F6C", "#9CCB7E"][(n + j) % 4], [X + (j - 1.5) * 11, h * .62 + j % 2 * 17, Z + (j % 3 - 1) * 9], [25 + j % 2 * 7, 22 + j % 3 * 4, 24]); } else { palo("#6B4A45", X, 0, Z, 5, h * .3); for (let j = 0; j < 3; j++) M.pon(cono(8), ["#3F7F62", "#4A8E6C", "#5A9F78"][j], [X, h * (.2 + j * .27), Z], [31 - j * 7, h * .5, 31 - j * 7]); } }
  for (let i = 0, n = 0; i < 900 && n < 170; i++) { const a = r() * 7, R = 210 + Math.sqrt(r()) * 850, X = Math.sin(a) * R, Z = Math.cos(a) * R; if (!libre(X, Z, -14)) continue; n++; if (estacion !== "invierno" && (estacion !== "otono" || n % 3 === 0)) { flor(X, Z); if (estacion === "primavera") flor(X + 16, Z + 9); } }
  for (let i = 0, n = 0; i < 1400 && n < 330; i++) { const a = r() * 7, R = 200 + Math.sqrt(r()) * 870, X = Math.sin(a) * R, Z = Math.cos(a) * R; if (!libre(X, Z, -20)) continue; n++; for (let k = 0; k < 3; k++) M.pon(K, ["#5A9C73", "#69A97B", "#98CB92"][k], [X + k * 2 - 2, -1, Z + r() * 3], [1.5, 9 + r() * 12, 1.5], [(r() - .5) * .7, 0, (r() - .5) * .7]); }
  for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2 + r() * .1, R = 1066 + r() * 24; M.pon(torno([[1, 0], [.9, .45], [.45, .85], [.001, 1]], 6, .5), ["#A79C94", "#8F857F"][i % 2], [Math.sin(a) * R, -10, Math.cos(a) * R], [12 + r() * 20, 14 + r() * 20, 12 + r() * 14], [0, r() * 3, 0], true); }
  // islotes que flotan lejos
  for (const [X, Y, Z, s] of [[-1700, 120, -1500, 1], [1750, 220, -1300, .8], [-300, 260, -2400, 1.3], [1000, -80, -2300, .9], [-1900, -60, 300, .7], [1900, 20, 500, .7]]) { M.pon(torno([[150, -14], [158, -6], [140, 0], [.001, 2]], 20), "#79B586", [X, Y, Z], s); M.pon(torno([[.001, -170], [60, -110], [118, -48], [150, -10]], 12, .5), "#9A7466", [X, Y, Z], s, [0, 0, 0], true); for (let j = 0; j < 5; j++) M.pon(cono(7), "#4A8E6C", [X + (j - 2) * 42 * s, Y, Z + j % 2 * 40 * s], [26 * s, (70 + j % 3 * 26) * s, 26 * s]); }
  return M.malla();
}
export function disco(n = 24) { return torno([[1, -1], [1, 0], [.001, 0]], n); }
function lejosDe(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); }
// una nota musical flotando
export function nota(color) { const M = monton(), B = bola(10, 7), Tb = tubo(7); M.pon(B, color, [-9, 0, 0], [8, 6, 6], [0, 0, .4]); M.pon(B, color, [11, -3, 0], [8, 6, 6], [0, 0, .4]); M.pon(Tb, color, [-2, 2, 0], [1.9, 32, 1.9]); M.pon(Tb, color, [18, -1, 0], [1.9, 32, 1.9]); M.pon(new T.BoxGeometry(1, 1, 1), color, [8, 32, 0], [23, 7, 3.6], [0, 0, -.15], true); const m = M.malla({ emissive: new T.Color(color), emissiveIntensity: .35 }); m.receiveShadow = false; return m; }
export function nube() { const M = monton(), B = bola(9, 6); [[0, 0, 0, 46], [-46, -8, 6, 32], [44, -6, 4, 36], [16, 16, -6, 34], [-20, 14, -8, 32], [78, -12, 0, 20]].forEach(([x, y, z, q]) => M.pon(B, "#FFFFFF", [x, y, z], [q, q * .62, q * .8])); const m = M.malla({ transparent: true, opacity: .9 }); m.castShadow = false; m.receiveShadow = false; return m; }
