// El lugar que rodea al amigovo en cada página. Va lejos, detrás de la cámara cuando gira, y en una sola malla.
import * as T from "./lib/three.js";
import { torno, bola, cono, tubo, engranaje, monton, azarDe } from "./formas.js";
const PI = Math.PI;
export function escenario(k) {
  const M = monton(), r = azarDe(311), B = bola(10, 6), b = bola(7, 4), Tb = tubo(8), K = cono(8), D = torno([[1, 0], [.001, 0]], 64), caja = new T.BoxGeometry(1, 1, 1), en = (a, R, y = 0) => [Math.sin(a) * R, y, Math.cos(a) * R];
  const cubo = (c, a, R, y, w, h, d, g = 0) => M.pon(caja, c, en(a, R, y), [w, h, d], [0, a + g, 0], true), palo = (c, x, y, z, ra, h) => M.pon(Tb, c, [x, y, z], [ra, h, ra]);
  if (k === "jardin") {
    M.pon(torno([[690, -40], [712, -18], [680, -3], [560, -.8], [.001, -.8]], 72), "#86BF90", [0, 0, 0], 1); M.pon(D, "#9BCB98", [0, -.6, 0], [210, 1, 190]); M.pon(D, "#EBD3A4", [0, -.4, 0], [112, 1, 100]);
    for (let i = 0; i < 30; i++) { const a = i / 30 * PI * 2 + r() * .12, R = 470 + r() * 180, h = 90 + r() * 90, [x, , z] = en(a, R); if (i % 3) { palo("#7A5A4A", x, 0, z, 8, h * .5); for (let j = 0; j < 4; j++) M.pon(B, ["#6BAE84", "#7FBE8E", "#5C9E79", "#F2B8C4"][(i + j) % 4], [x + (j - 1.5) * 15, h * .68 + j % 2 * 22, z + (j % 3 - 1) * 12], [36, 30, 34]); } else { palo("#6B4A45", x, 0, z, 7, h * .3); for (let j = 0; j < 3; j++) M.pon(K, ["#4A8E6C", "#57997A", "#67A985"][j], [x, h * (.2 + j * .27), z], [42 - j * 9, h * .5, 42 - j * 9]); } }
    for (let i = 0; i < 90; i++) { const a = r() * 7, [x, , z] = en(a, 150 + r() * 330), h = 7 + r() * 10; palo("#4E8A68", x, 0, z, .9, h); M.pon(b, ["#FF7A5C", "#FFF1D8", "#FFC247", "#F7A8BC", "#B394E6"][i % 5], [x, h, z], [4.6, 2.6, 4.6]); }
    for (let i = 0; i < 12; i++) { const a = r() * 7, [x, , z] = en(a, 250 + r() * 190), h = 20 + r() * 30; palo("#F5EADB", x, 0, z, 5, h); M.pon(torno([[1, 0], [.9, .4], [.55, .75], [.001, .9]], 14), ["#FF7A5C", "#B394E6", "#FFC247", "#2FA8A2"][i % 4], [x, h - 2, z], 15 + r() * 9); }
  }
  if (k === "taller") { // tonos parejos para que las piezas de vidrio se lean encima
    M.pon(torno([[340, -26], [346, -20], [340, -.8], [.001, -.8]], 64), "#C9A37A", [0, 0, 0], 1); M.pon(D, "#D6B48C", [0, -.6, 0], [300, 1, 300]); M.pon(D, "#6F8FB8", [0, -240, 0], [1500, 1, 1500]);
    for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2, R = 1120; cubo(i % 2 ? "#7F9FC8" : "#87A7CF", a, R + 40, 220, 400, 920, 8); for (let y = 0; y < 3; y++) { cubo("#6283AE", a, R, -60 + y * 200, 330, 12, 70); for (let j = 0; j < 6; j++) { const c = ["#A9C1E0", "#9DB7D9", "#B7CBE4", "#C2CFE3"][(i + j + y) % 4], q = (j - 2.5) * 50 / R; if ((i + j) % 3 === 0) M.pon(engranaje(9), c, en(a + q, R - 14, -22 + y * 200), 30, [0, a, 0], true); else if ((i + j) % 3 === 1) cubo(c, a + q, R - 8, -28 + y * 200, 38, 50, 40); else M.pon(B, c, en(a + q, R - 8, -26 + y * 200), [20, 27, 20]); } } }
  }
  if (k === "clinica") {
    M.pon(D, "#B5DAD4", [0, -84, 0], [1100, 1, 1100]); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, R = 820; cubo(i % 2 ? "#CDE9E3" : "#D6EEE9", a, R + 30, 300, 332, 780, 8); cubo("#8FC9C4", a, R + 24, -44, 332, 90, 10); if (i % 4 === 0) { cubo("#FFFDF9", a, R + 20, 330, 200, 210, 8); cubo("#A5DCEE", a, R + 15, 330, 176, 186, 8); cubo("#FFFDF9", a, R + 10, 330, 8, 190, 8); } else if (i % 4 === 2) { cubo("#FFFDF9", a, R, 60, 230, 270, 70); for (const y of [0, 86, 150]) for (let j = 0; j < 5; j++) M.pon(Tb, ["#FF9F86", "#FFD27A", "#A9DDB8", "#A9CDF0", "#CDB8EE"][(i + j) % 5], en(a + (j - 2) * .046, R - 40, y + 12), [12, 40, 12]); cubo("#8FC9C4", a, R - 36, 8, 230, 6, 30); cubo("#8FC9C4", a, R - 36, 94, 230, 6, 30); } else { M.pon(torno([[24, 0], [34, 56], [.001, 56]], 12), "#FF9F86", en(a, R - 50, -84), 1); for (let j = 0; j < 7; j++) M.pon(B, ["#6BAE84", "#7FBE8E", "#5C9E79"][j % 3], en(a + (j - 3) * .022, R - 50, 8 + j * 31 % 84), [24, 40, 20]); } }
  }
  if (k === "biblioteca") {
    M.pon(torno([[420, -30], [428, -22], [420, -1.2], [.001, -1.2]], 64), "#D9B98E", [0, 0, 0], 1); M.pon(D, "#E5CBA4", [0, -1, 0], [370, 1, 370]); M.pon(D, "#B98E78", [0, -300, 0], [1900, 1, 1900]);
    for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2, R = 1420; cubo("#E9D3B8", a, R + 60, 260, 506, 1200, 8); for (let y = 0; y < 4; y++) { cubo("#CFAE8C", a, R, -130 + y * 200, 440, 14, 90); let x = -200; for (let j = 0; x < 190; j++) { const w = 22 + r() * 22, h = 110 + r() * 50; if (r() < .88) cubo(["#DDA79B", "#A9BFD6", "#E8CB95", "#AECBB0", "#C4B3DA"][Math.floor(r() * 5)], a + (x + w / 2) / R, R - 4, -123 + y * 200 + h / 2, w, h, 66); x += w + 2; } } }
  }
  const m = M.malla(); m.castShadow = false; m.receiveShadow = false; return m;
}
