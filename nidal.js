// El Nidal: el lugar donde la persona encuentra su huevo. Ocho huevos alrededor de una isla; cada uno se porta distinto y nace de otra manera.
import * as T from "./lib/three.js";
import { torno, bola, cono, tubo, hoja, engranaje, monton, azarDe } from "./formas.js";
import { hacerHuevo } from "./motor.js";
import { HUEVOS } from "./diseno.js";
import { esc } from "./comun.js";
import { voz } from "./sonido.js";
import { ponerBoton, musica as Mu } from "./lugar.js";

const PI = Math.PI, CLAVES = ["sorpresa", "sol", "mar", "bosque", "luna", "tormenta", "metal", "hielo"], N = CLAVES.length, RADIO = 410, entre = (v, a, b) => Math.max(a, Math.min(b, v));
const JUEGOS = {
  sol: { t: "Quiere jugar", q: "Tócalo cuando venga bajando, tres veces." },
  bosque: { t: "Espera a que confíe", q: "Quédate completamente quieto." },
  mar: { t: "Revienta sus burbujas", q: "Son tres, y cada vez suben más rápido." },
  luna: { t: "Cántale", q: "Él canta primero. Después tocas las mismas estrellas." },
  tormenta: { t: "Atrápalo", q: "Tócalo tres veces. No se va a dejar." },
  metal: { t: "Escucha su ritmo", q: "Después, repítelo con golpes." },
  hielo: { t: "Dale calor", q: "Mantén la mano sobre él." },
};

// Cada huevo cambia quién canta la canción del nidal
const TIMBRES = { sorpresa: {}, sol: { mel: "marimba", arp: "cuerda" }, mar: { mel: "vibra", mel2: "silbo" }, bosque: { mel: "flauta", mel2: "kalimba" }, luna: { mel: "silbo", pad: "coro" }, tormenta: { mel: "piano", pad: "cuerdas" }, metal: { mel: "pizz", arp: "chip2" }, hielo: { mel: "cajita", arp: "vibra" } }, CANTO = [523, 659, 784, 1047];

function paisaje() {
  const M = monton(), r = azarDe(77), B = bola(), K = cono(6), Tb = tubo(), H = hoja(), esp = (a, R, y = 0) => [Math.sin(a) * R, y, Math.cos(a) * R];
  // la isla: pasto arriba, tierra abajo
  M.pon(torno([[455, -34], [470, -20], [452, -7], [400, -1], [200, 1], [.001, 0]], 72), "#6FA77F", [0, 0, 0], [1.19, 1, 1.19]);
  M.pon(torno([[.001, -310], [60, -290], [190, -225], [330, -150], [420, -80], [456, -30]], 30, .5), "#9A7466", [0, 0, 0], [1.19, 1, 1.19], [0, 0, 0], true);
  for (let i = 0; i < 46; i++) { const a = r() * 7, R = 60 + r() * 450; M.pon(B, ["#7DB48A", "#659C78", "#88BD8C"][i % 3], esp(a, R, -2), [22 + r() * 34, 3.5, 18 + r() * 26]); }
  for (let i = 0; i < 340; i++) { const a = r() * 7, R = 110 + r() * 415, [x, y, z] = esp(a, R); if (Math.abs(((a / (PI * 2 / N) + .5) % 1) - .5) < .17 && R > RADIO - 82 && R < RADIO + 90) continue; for (let k = 0; k < 3; k++) M.pon(K, ["#4E8A68", "#5C9A6F", "#8DC088"][k], [x + k * 2 - 2, y - 1, z + r() * 3], [1.4, 8 + r() * 11, 1.4], [(r() - .5) * .7, 0, (r() - .5) * .7]); }
  // el árbol del medio
  M.pon(torno([[44, -4], [27, 14], [20, 50], [18, 110], [24, 170]], 11), "#6B4A45", [0, 0, 0], 1);
  for (let i = 0; i < 6; i++) { const a = i * PI / 3 + .4; M.pon(torno([[10, 0], [3, 1]], 7), "#6B4A45", esp(a, 14, 2), [1.2, 62, 1.2], [Math.cos(a) * 1.45, 0, -Math.sin(a) * 1.45]); }
  for (let i = 0; i < 19; i++) { const a = i * 2.4, R = i ? 30 + (i * 29 % 78) : 0; M.pon(B, ["#F2B8C4", "#F7CBD0", "#E79DB4", "#FBDDDA"][i % 4], esp(a, R, 196 + (i * 41 % 74) - R * .28), [46 + i % 3 * 9, 36 + i % 4 * 5, 46 + i % 3 * 8]); }
  // cada rincón mira hacia afuera: a los lados y atrás del huevo
  CLAVES.forEach((k, n) => {
    const a = n * PI * 2 / N, c = Math.cos(a), s = Math.sin(a), en = (x, y, z) => [s * (RADIO + z) + c * x, y, c * (RADIO + z) - s * x], g = (x = 0, y = 0, z = 0) => [x, y + a, z], lado = i => i % 2 ? 1 : -1;
    const nido = { sol: ["#E2B25C", "#C9913F", "#F0CB7E"], mar: ["#F6E3B8", "#E9CF97", "#FF9F86"], luna: ["#4A4580", "#383469", "#7A74B8"], bosque: ["#7A5A3C", "#5E4A34", "#6E8A4E"], tormenta: ["#5B5470", "#453F5A", "#6E6688"], metal: ["#8796AC", "#66758C", "#A9B6C7"], hielo: ["#DDEFF9", "#C4E1F2", "#F3FAFF"], sorpresa: ["#C98FB2", "#E8BE6A", "#7FB7C9"] }[k];
    for (let i = 0; i < 34; i++) { const b = i * 2.4, R = 37 + r() * 9; const q = en(Math.sin(b) * R, 2 + r() * 9, Math.cos(b) * R * .86); M.pon(Tb, nido[i % 3], q, [1.9, 34, 1.9], [PI / 2 + (r() - .5) * .5, b + a + PI / 2 + (r() - .5) * .5, 0]); }
    M.pon(B, nido[1], en(0, -1, 0), [40, 5, 34]);
    if (k === "sol") for (let i = 0; i < 15; i++) { const x = lado(i) * (56 + r() * 62), z = -58 + r() * 84, h = 26 + r() * 42, c1 = ["#FF7A5C", "#FFF1D8", "#FFC247", "#F7A8BC"][i % 4]; M.pon(Tb, "#4E8A68", en(x, 0, z), [1.3, h, 1.3]); for (let p = 0; p < 7; p++) { const e = p / 7 * PI * 2; M.pon(B, c1, en(x + Math.cos(e) * 6.4, h + Math.sin(e) * 6.4, z + 1), [4.6, 4.6, 1.8], g()); } M.pon(B, c1 === "#FFC247" ? "#8A5A33" : "#FFC247", en(x, h, z + 2.4), [4.6, 4.6, 2.6], g()); }
    if (k === "mar") { M.pon(torno([[1, 0], [.001, 0]], 40), "#F0DDAE", en(0, .8, 4), [122, 1, 92]); M.pon(torno([[1, 0], [.001, 0]], 40), "#57B4D2", en(0, 1.3, 6), [108, 1, 78]); M.pon(torno([[1, 0], [.001, 0]], 40), "#7DCBE0", en(4, 1.8, 8), [80, 1, 56]); for (let i = 0; i < 12; i++) { const x = lado(i) * (66 + r() * 46), z = -54 + r() * 62, h = 18 + r() * 26; for (let j = 0; j < 4; j++) { const t = (j - 1.5) * .42; M.pon(Tb, ["#FF7A5C", "#F7A8BC", "#FFC247", "#B394E6"][i % 4], en(x + Math.sin(t) * 4, 1, z), [2.6, h * (1 - Math.abs(t) * .4), 2.6], g(0, 0, -t)); M.pon(B, ["#FF7A5C", "#F7A8BC", "#FFC247", "#B394E6"][i % 4], en(x + Math.sin(t) * (4 + h * (1 - Math.abs(t) * .4)), Math.cos(t) * h * (1 - Math.abs(t) * .4), z), 3.6); } } for (let i = 0; i < 9; i++) M.pon(torno([[1, 0], [.8, .5], [.3, .85], [.001, .9]], 9), ["#FFF1D8", "#FFD3C4"][i % 2], en(lado(i) * (62 + r() * 54), 1, 24 + r() * 42), [6, 5, 5], g(0, r() * 3), true); }
    if (k === "luna") { M.pon(torno([[1, 0], [.001, 0]], 40), "#4F6B7E", en(0, .8, 0), [122, 1, 88]); M.pon(torno([[1, 0], [.001, 0]], 40), "#465A78", en(0, 1.3, 0), [92, 1, 66]); for (let i = 0; i < 13; i++) { const x = lado(i) * (56 + r() * 60), z = -58 + r() * 80, h = 14 + r() * 34; M.pon(Tb, "#CFC9F2", en(x, 0, z), [2.8, h, 2.8]); M.pon(torno([[1, 0], [.9, .4], [.55, .75], [.001, .9]], 12), ["#6F66C9", "#8E86E0", "#5A4FA8"][i % 3], en(x, h - 2, z), 9 + r() * 7); M.pon(B, "#FFF3B8", en(x, h + 2, z + 7), 1.8); } }
    if (k === "bosque") { for (let i = 0; i < 20; i++) { const x = lado(i) * (52 + r() * 66), z = -66 + r() * 76, h = 40 + r() * 44; M.pon(H, ["#3F7F58", "#2F6B4B", "#5B9A62"][i % 3], en(x, 0, z), [h * .9, h, h], g(0, lado(i) * (.4 + r() * .9))); } for (let i = 0; i < 5; i++) { const x = lado(i) * (62 + i * 9), z = 18 + r() * 24, h = 9 + r() * 8; M.pon(Tb, "#F3E6D2", en(x, 0, z), [3, h, 3]); M.pon(torno([[1, 0], [.86, .35], [.5, .68], [.001, .8]], 12), "#C7553F", en(x, h - 2, z), 10); } }
    if (k === "tormenta") for (let i = 0; i < 15; i++) { const x = lado(i) * (64 + r() * 62), z = -70 + r() * 92, h = 16 + r() * 50; M.pon(torno([[1, 0], [.9, .45], [.45, .85], [.001, 1]], 6, .5), ["#4D4668", "#3B3553", "#625A82"][i % 3], en(x, -3, z), [13 + r() * 12, h, 12 + r() * 9], g(0, r() * 3), true); }
    if (k === "metal") { for (let i = 0; i < 7; i++) { const x = lado(i) * (66 + r() * 56), z = -58 + r() * 60, h = 22 + r() * 62; M.pon(Tb, ["#8FA0B8", "#C77B4A", "#6C7C94"][i % 3], en(x, 0, z), [5, h, 5]); M.pon(Tb, "#5A6980", en(x, h - 4, z), [7.4, 6, 7.4]); M.pon(B, "#A9B6C7", en(x, h + 2, z), [6, 4, 6]); } M.pon(engranaje(12), "#C77B4A", en(76, 8, 26), 20, g(-1.1), true); M.pon(engranaje(9), "#8FA0B8", en(-80, 6, 30), 15, g(-1.3), true); }
    if (k === "hielo") { for (let i = 0; i < 9; i++) M.pon(B, "#F3FAFF", en((r() - .5) * 200, -2, -50 + r() * 110), [30 + r() * 26, 5, 24 + r() * 16]); for (let i = 0; i < 17; i++) { const x = lado(i) * (58 + r() * 62), z = -66 + r() * 80, h = 22 + r() * 62; M.pon(torno([[.7, 0], [1, .7], [.001, 1]], 6), ["#BFE3F7", "#93CBEC", "#E6F5FD"][i % 3], en(x, -2, z), [7 + r() * 6, h, 7 + r() * 6], g((r() - .5) * .5, r(), lado(i) * -.25), true); } }
    if (k === "sorpresa") for (let i = 0; i < 13; i++) { const x = lado(i) * (56 + r() * 62), z = -62 + r() * 84, h = 12 + r() * 40; M.pon(Tb, "#F5EADB", en(x, 0, z), [3.4, h, 3.4]); M.pon(torno([[1, 0], [.9, .4], [.55, .75], [.001, .9]], 14), ["#B394E6", "#FF7A5C", "#2FA8A2", "#FFC247", "#F7A8BC"][i % 5], en(x, h - 2, z), 11 + r() * 8); }
  });
  return M.malla();
}

export async function abrirNidal(donde, { elegido, nacido, salir, volver } = {}) {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  donde.innerHTML = `<canvas aria-label="El nidal en 3D. Arrastra para recorrerlo."></canvas><div class="nd-arriba"><h1>El nidal</h1><div><a class="nd-b" href="index.html#nidal">La isla</a>${volver ? `<button class="nd-b" data-n="volver">Volver con ${esc(volver)}</button>` : ""}<button class="nd-b" data-n="sonido"></button></div></div><div class="nd-abajo" id="nd"></div><p class="oculto" role="status" id="nd-av"></p>`;
  const lienzo = donde.querySelector("canvas"), pie = donde.querySelector("#nd"), aviso = t => { donde.querySelector("#nd-av").textContent = t; };
  const R = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
  const mundo = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, 10, 4000), luz = new T.Group(); mundo.add(luz, new T.HemisphereLight("#FFF1E6", "#8C86B8", 1.9));
  const sol = new T.DirectionalLight("#FFDDB0", 2.6); sol.position.set(-190, 260, RADIO + 190); sol.target.position.set(0, 20, RADIO); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -240, right: 240, top: 220, bottom: -200, near: 20, far: 900 }); sol.shadow.bias = -.0015; sol.shadow.normalBias = 1.4;
  const contra = new T.DirectionalLight("#B7A4F5", 1.1); contra.position.set(200, 120, 0); contra.target.position.set(0, 30, RADIO); luz.add(sol, sol.target, contra, contra.target);
  mundo.add(paisaje());

  // ---- Los huevos ----
  const huevos = CLAVES.map((k, i) => {
    const a = i * PI * 2 / N, sitio = new T.Group(), c = new T.Group(), h = hacerHuevo(HUEVOS[k].tono, HUEVOS[k].pintas, 1, 132, 28); sitio.position.set(Math.sin(a) * RADIO, 3, Math.cos(a) * RADIO); sitio.rotation.y = a; c.add(h.n); sitio.add(c); mundo.add(sitio);
    if (k === "metal") for (const m of [h.arriba, h.abajo]) { m.material.roughness = .28; m.material.metalness = .35; }
    return { k, a, c, sitio, ...h, cerca: 0, fase: i * 1.7, x: 0, y: 0, z: 0, gx: 0, gz: 0, ap: 0, hojas: null, golpe: 0 };
  });
  { // las hojas que esconden al del bosque, la nube del de tormenta y los engranajes del de metal
    const b = huevos.find(h => h.k === "bosque"), H = hoja(); b.hojas = Array.from({ length: 9 }, (_, i) => { const M = monton(), e = (i - 4) * .36; M.pon(H, ["#4C8E5E", "#3A7A52", "#67A56B"][i % 3], [0, 0, 0], [74, 74 + i % 3 * 9, 58]); const g = new T.Group(), m = M.malla(); m.rotation.y = PI; g.add(m); g.position.set(Math.sin(e) * 50, 0, Math.cos(e) * 46); g.rotation.y = e; b.sitio.add(g); return g; });
    const t = huevos.find(h => h.k === "tormenta"), M = monton(), B = bola(); [[0, 0, 0, 30], [-30, -5, 4, 22], [30, -4, 2, 24], [-12, 12, -6, 24], [16, 11, -4, 22], [52, -9, 0, 14], [-52, -9, 0, 13]].forEach(([x, y, z, r]) => M.pon(B, y > 5 ? "#9B93BE" : "#7C74A3", [x, y, z], [r, r * .72, r * .8])); t.nube = M.malla(); t.nube.position.set(0, 168, -14); t.sitio.add(t.nube);
    const Y = new T.BufferGeometry(); Y.setAttribute("position", new T.BufferAttribute(new Float32Array([4, 0, 0, -10, -26, 0, 0, -26, 0, 4, 0, 0, 0, -26, 0, 12, 0, 0, 0, -22, 0, -12, -52, 0, 10, -22, 0]), 3)); t.rayo = new T.Mesh(Y, new T.MeshBasicMaterial({ color: "#FFE58A", side: T.DoubleSide })); t.rayo.position.set(34, 152, -6); t.rayo.visible = false; t.sitio.add(t.rayo);
    const s = huevos.find(h => h.k === "mar"); s.burbujas = Array.from({ length: 6 }, (_, i) => { const q = new T.Mesh(bola(16, 11), new T.MeshStandardMaterial({ color: "#E6FBFF", transparent: true, opacity: .55, roughness: .08, emissive: new T.Color("#5FC4DD"), emissiveIntensity: .35 })); q.userData = { i, y: i * 31, v: 26 + i * 5, r: 4 + i % 3 * 2.5, x: (i % 2 ? 1 : -1) * (48 + i * 7) }; s.sitio.add(q); return q; });
    const l = huevos.find(h => h.k === "luna"); l.estrellas = CANTO.map((_, i) => { const p = []; for (const z of [-3, 3]) for (let j = 0; j < 10; j++) { const a = j / 10 * PI * 2, R = j % 2 ? 5.6 : 12.5; p.push(Math.sin(a) * R, Math.cos(a) * R, j % 2 ? z * .5 : 0); } const ix = []; p.push(0, 0, -4, 0, 0, 4); for (let j = 0; j < 10; j++) ix.push(20, (j + 1) % 10, j, 21, 10 + j, 10 + (j + 1) % 10); const G = new T.BufferGeometry(); G.setAttribute("position", new T.BufferAttribute(new Float32Array(p), 3)); G.setIndex(ix); const u = G.toNonIndexed(); u.computeVertexNormals(); const c = ["#FFC247", "#FF9F86", "#8FE0C0", "#9DC8FF"][i], q = new T.Mesh(u, new T.MeshStandardMaterial({ color: c, emissive: new T.Color(c), emissiveIntensity: .4, side: T.DoubleSide })); q.userData = { i, luz: 0 }; l.sitio.add(q); return q; });
    { const p = [], ix = [], n = 22; for (let i = 0; i <= n; i++) { const a = -PI * .78 + i / n * PI * 1.56, e = Math.sin(i / n * PI); p.push(-Math.cos(a) * 30, Math.sin(a) * 30, 0, -Math.cos(a) * 30 + e * 21, Math.sin(a) * (30 - e * 3), 0); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k - 1, k + 1, k); } } const G = new T.BufferGeometry(); G.setAttribute("position", new T.BufferAttribute(new Float32Array(p), 3)); G.setIndex(ix); l.luna = new T.Mesh(G, new T.MeshBasicMaterial({ color: "#FFF0B8", side: T.DoubleSide })); l.luna.position.set(-66, 148, -52); l.sitio.add(l.luna); }
    const m = huevos.find(h => h.k === "metal"); m.ruedas = [[-88, 62, -48, 34, 12, "#C77B4A"], [-46, 104, -52, 20, 9, "#8FA0B8"], [86, 54, -50, 27, 10, "#8FA0B8"]].map(([x, y, z, r, d, c]) => { const M = monton(); M.pon(engranaje(d), c, [0, 0, 0], r, [0, 0, 0], true); const q = M.malla({ roughness: .4 }); q.position.set(x, y, z); m.sitio.add(q); return q; });
  }
  const luces = Array.from({ length: 18 }, (_, i) => { const m = new T.Mesh(bola(6, 4), new T.MeshBasicMaterial({ color: i % 3 ? "#FFE9A8" : "#FFFFFF" })); m.scale.setScalar(1.6 + i % 3 * .6); mundo.add(m); return m; });

  // ---- Estado ----
  let giro = 0, vel = 0, foco = 0, meta = 0, jugando = null, D = 1250, alto = 620, vivo = true, arr = null, primera = true, ant = performance.now(), fin = false;
  let nitidez = 1, lentos = 0, cuadros = 0, media = 16; // si el equipo no da, baja la calidad sola
  function cuidar(ms) {
    if (++cuadros < 12 || ms > 1200) return; media += (Math.min(ms, 400) - media) * .1; if (cuadros % 14 || media < 38 || lentos >= 3) return;
    lentos++; if (lentos === 1) nitidez = Math.min(1, 1 / Math.min(2, devicePixelRatio)); if (lentos === 2) { nitidez *= .75; R.shadowMap.autoUpdate = false; } if (lentos === 3) { nitidez *= .7; sol.castShadow = false; } medir();
  }
  const ray = new T.Raycaster(), V = new T.Vector3(), h0 = () => huevos[foco], norma = i => ((i % N) + N) % N;
  function medir() { const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return; R.setPixelRatio(Math.min(devicePixelRatio, 2) * nitidez); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  const ojo = new ResizeObserver(medir); ojo.observe(lienzo); medir();
  function ir(i, habla = true) { meta = i; const f = norma(Math.round(i)); if (f === foco && !habla) return; foco = f; h0().fase = performance.now() / 1000; Mu.vestir(TIMBRES[h0().k]); pintar(); if (habla) voz("tic"); }

  // ---- Textos ----
  const puntos = h => (HUEVOS[h.k].cuerpo ? [...new Set([...HUEVOS[h.k].cuerpo.slice(0, 4), HUEVOS[h.k].pieza[0]])].map(n => `<i style="background:${TONOS[n]}"></i>`).join("") : '<i class="nd-q">?</i><i class="nd-q">?</i><i class="nd-q">?</i>');
  const TONOS = Object.fromEntries((await import("./diseno.js")).COLORES);
  function pintar() {
    const x = HUEVOS[h0().k], f = document.activeElement?.dataset?.n; pie.innerHTML = `<div class="nd-fila"><button class="nd-f" data-n="antes" aria-label="Huevo anterior">‹</button><div class="nd-que"><h2>${x.n}</h2><p>${x.q}</p><div class="nd-col" aria-hidden="true">${puntos(h0())}</div></div><button class="nd-f" data-n="despues" aria-label="Huevo siguiente">›</button></div><button class="boton f" data-n="elige">Elegir este huevo</button><button class="enlace" data-n="directo">Ya sé cómo lo quiero</button>`;
    if (f) pie.querySelector(`[data-n="${f}"]`)?.focus({ preventScroll: true }); aviso(`${x.n}. ${x.q}`);
  }
  const dice = (t, q) => { if (t) pie.querySelector("h2").textContent = t; if (q !== undefined) pie.querySelector("p").textContent = q; };
  const marca = () => pie.querySelectorAll(".nd-av i").forEach((n, i) => n.classList.toggle("ya", i < Math.floor(jugando.p + .001)));
  ponerBoton(donde.querySelector('[data-n="sonido"]')); Mu.poner("nidal");

  // ---- Los juegos: cada uno suma hasta 3 y el huevo se raja de a tercios ----
  function avanza(v) {
    const j = jugando, antes = Math.floor(j.p + .001); j.p = Math.min(3, v); const n = Math.floor(j.p + .001), h = h0();
    if (n > antes) { voz("crac"); h.golpe = 1; h.rajar([0, .22, .6, 1][n]); marca(); if (n >= 3) return termina(); } return n > antes;
  }
  function termina() { if (fin) return; fin = true; const h = h0(); jugando.listo = true; Mu.bajar(.4, .3); Mu.vestir(); pie.classList.add("callado"); setTimeout(() => nacido(h.k), quieto ? 100 : 750); }
  function empezar() {
    const h = h0(), k = h.k === "sorpresa" ? ["sol", "tormenta", "metal", "hielo", "bosque"][Math.floor(Math.random() * 5)] : h.k, J = JUEGOS[k]; meta = Math.round(meta); voz("nombre", HUEVOS[h.k].n.split(" ").at(-1));
    jugando = { k, p: 0, t: 0, y: 0, vy: 0, baja: false, ronda: 0, toques: [], toca: 0, fallas: 0, quieto: 0, lat: 0, gira: 0, pausa: 0, bur: 0, canto: [] }; if (k === "metal" || k === "luna") Mu.bajar(90, .1); donde.classList.add("jugando");
    pie.innerHTML = `<h2 tabindex="-1">${J.t}</h2><p role="status">${J.q}</p><div class="nd-av" aria-hidden="true"><i></i><i></i><i></i></div><div class="nd-pie">${k === "luna" ? [1, 2, 3, 4].map(i => `<button class="nd-tecla" data-e="${i - 1}">Estrella ${i}</button>`).join("") : ""}<button class="nd-tecla" data-n="toca"${k === "luna" ? " hidden" : ""}>${{ mar: "Reventar", hielo: "Dar calor", metal: "Golpear", bosque: "Esperar" }[k] || "Tocar"}</button><button class="enlace" data-n="otro">Elegir otro</button><button class="enlace" data-n="salta">Saltar</button></div>`;
    pie.querySelector("h2").focus({ preventScroll: true }); elegido?.(h.k); if (k === "metal") setTimeout(() => tocarRitmo(), 900); if (k === "luna") setTimeout(() => cantar(), 1000);
  }
  function dejar() { clearTimeout(jugando?.reloj); Mu.bajar(.1, 1); jugando = null; donde.classList.remove("jugando"); const h = h0(); h.rajar(0); for (const m of [h.arriba, h.abajo]) m.material.color?.set("#ffffff"); pintar(); pie.querySelector('[data-n="elige"]').focus({ preventScroll: true }); }

  const RITMOS = [[2, 2], [1, 1, 2], [2, 1, 1, 2]], PULSO = 290;
  function tocarRitmo() {
    const j = jugando; if (!j || j.k !== "metal" || j.listo) return; clearTimeout(j.reloj); j.escucha = false; j.toques = []; dice("Escucha su ritmo", "Él primero."); let t = 350; const r = RITMOS[Math.min(2, Math.floor(j.p))], da = () => { if (jugando === j) { voz("golpe"); h0().golpe = 1; } };
    setTimeout(da, t); for (const g of r) { t += g * PULSO; setTimeout(da, t); } setTimeout(() => { if (jugando !== j || j.listo) return; j.escucha = true; dice("Te toca", `${r.length + 1} golpes, igual que él.`); j.reloj = setTimeout(tocarRitmo, 7000); }, t + 380);
  }
  function golpear(t) {
    const j = jugando; if (!j.escucha) return; voz("golpe"); h0().golpe = 1; j.toques.push(t); clearTimeout(j.reloj); const r = RITMOS[Math.min(2, Math.floor(j.p))], g = j.toques.slice(1).map((x, i) => x - j.toques[i]);
    if (j.toques.length <= r.length) { j.reloj = setTimeout(() => { if (jugando === j) { dice("Casi", "Faltaron golpes. Escúchalo otra vez."); j.reloj = setTimeout(tocarRitmo, 1100); } }, 2200); return; }
    j.escucha = false; const sg = g.reduce((a, b) => a + b, 0), sr = r.reduce((a, b) => a + b, 0), bien = j.fallas >= 2 || g.every((x, i) => Math.abs(x / sg - r[i] / sr) < .5 * r[i] / sr + .04);
    j.reloj = setTimeout(() => { if (jugando !== j) return; if (bien) { j.fallas = 0; voz("feliz"); dice("Eso", "Te contestó."); avanza(Math.floor(j.p) + 1); if (!j.listo) j.reloj = setTimeout(tocarRitmo, 1000); } else { j.fallas++; voz("no"); dice("Casi", "Ese no era. Escúchalo otra vez."); j.reloj = setTimeout(tocarRitmo, 1100); } }, 260);
  }
  // La luna: él canta mirando sus estrellas y hay que repetirlo
  const brilla = i => { huevos.find(h => h.k === "luna").estrellas[i].userData.luz = 1; Mu.tono(CANTO[i], .5); h0().golpe = .5; };
  function cantar() {
    const j = jugando; if (!j || j.k !== "luna" || j.listo) return; clearTimeout(j.reloj); const n = 2 + Math.floor(j.p + .001) - (j.fallas > 1 ? 1 : 0); if (!j.repite) j.canto = Array.from({ length: n }, () => Math.floor(Math.random() * 4)); j.canto.length = Math.min(j.canto.length, n); j.repite = false; j.escucha = false; j.va = 0; dice("Escucha", "Está soñando una canción.");
    let i = 0; const da = () => { if (jugando !== j) return; if (i < j.canto.length) { brilla(j.canto[i++]); j.reloj = setTimeout(da, 620); } else { j.escucha = true; dice("Te toca", "Toca las mismas estrellas."); j.reloj = setTimeout(() => { j.repite = true; cantar(); }, 9000); } }; j.reloj = setTimeout(da, 500);
  }
  function estrella(i) {
    const j = jugando; if (!j?.escucha || j.listo) return; clearTimeout(j.reloj); brilla(i);
    if (i !== j.canto[j.va]) { j.escucha = false; j.fallas++; j.repite = true; dice("Casi", "Esa no era. Escúchalo otra vez."); j.reloj = setTimeout(cantar, 1300); return; }
    if (++j.va === j.canto.length) { j.escucha = false; j.fallas = 0; j.reloj = setTimeout(() => { if (jugando !== j) return; dice("Eso", ["Se movió.", "Abrió un ojo.", "Despertó."][Math.floor(j.p + .001)]); avanza(Math.floor(j.p + .001) + 1); if (!j.listo) j.reloj = setTimeout(cantar, 1400); }, 420); } else j.reloj = setTimeout(() => { j.repite = true; cantar(); }, 9000);
  }
  const cercaDe = (o, x, y) => { const r = lienzo.getBoundingClientRect(); o.getWorldPosition(V).project(cam); return Math.hypot(x - (V.x + 1) / 2 * r.width - r.left, y - (1 - V.y) / 2 * r.height - r.top); };
  function reventar(x, y, tecla) {
    const j = jugando, l = huevos.find(h => h.k === "mar").burbujas.filter(q => q.userData.viva), px = lienzo.clientHeight / (2 * Math.tan(cam.fov * PI / 360) * D); const q = tecla ? l.sort((a, b) => b.position.y - a.position.y)[0] : l.find(q => cercaDe(q, x, y) < Math.max(30, q.scale.x * px * 1.5)); if (!q) return;
    q.userData.viva = false; q.visible = false; voz("hipo"); avanza(Math.floor(j.p + .001) + 1); dice("", ["", "Quedan dos.", "Queda una.", ""][Math.floor(j.p + .001)] || "");
  }
  function sobre(x, y, ancho = 1) { // ¿el dedo cayó en el huevo, o muy cerca?
    const r = lienzo.getBoundingClientRect(), h = h0(); V.set(0, 50, 0).applyMatrix4(h.c.matrixWorld).project(cam); const px = (V.x + 1) / 2 * r.width + r.left, py = (1 - V.y) / 2 * r.height + r.top, e = r.height / (2 * Math.tan(cam.fov * PI / 360) * D) * 50; return Math.hypot((x - px) / 1, (y - py) / 1.15) < e * 1.15 * ancho;
  }
  function toque(x, y, tecla) {
    const j = jugando; if (!j || j.listo) return; if (j.k === "mar") return reventar(x, y, tecla); if (j.k === "luna") { const s = huevos.find(h => h.k === "luna").estrellas.map(q => [cercaDe(q, x, y), q.userData.i]).sort((a, b) => a[0] - b[0])[0]; if (s[0] < 46) estrella(s[1]); return; } const da = tecla || sobre(x, y, j.k === "tormenta" ? 1.15 : 1);
    if (j.k === "metal") return void (da && golpear(performance.now()));
    if (!da) return; if (j.k === "sol") { if (j.y > 8 && j.vy > 0) return; if (j.y > 8 || tecla) { j.vy = 250 + j.p * 30; voz("hipo"); avanza(Math.floor(j.p) + 1); dice("", ["", "¡Otra!", "¡Una más!", ""][Math.floor(j.p)] || ""); } else { j.vy = 210; voz("tic"); dice("", "Espera a que salte y baje."); } }
    if (j.k === "tormenta" && !j.pausa) { j.pausa = .75; voz("trueno"); h0().rayar = performance.now() + 260; avanza(Math.floor(j.p) + 1); dice("", ["", "Se soltó. Otra vez.", "Ahora va más rápido.", "Lo tienes."][Math.floor(j.p)]); }
    if (j.k === "bosque") asustar();
  }
  function asustar() { const j = jugando; if (!j || j.k !== "bosque" || j.listo || j.t < 1) return; if (j.quieto > .25) { dice("", "Se asustó. Quédate quieto."); j.p = Math.floor(j.p + .001); } j.quieto = -.4; }

  // ---- Cuadro a cuadro ----
  function portarse(h, t, dt) { // cómo es cada uno mientras lo miran
    const f = h.cerca, j = jugando && h === h0() ? jugando : null, s = (w, p = 0) => Math.sin(t * w + h.fase + p); let k = j ? j.k : h.k; if (h.k === "sorpresa" && !j) k = ["sol", "metal", "hielo", "tormenta", "bosque"][Math.floor(t / 3.2) % 5];
    let x = 0, y = 0, z = 0, gx = 0, gz = 0, ap = 0, esc2 = 0; const q = quieto && !j ? 0 : 1;
    if (k === "sol") { if (j) { j.vy -= 520 * dt; j.y += j.vy * dt; if (j.y <= 0) { j.y = 0; if (!j.listo) j.vy = 190; else j.vy = 0; esc2 = .1; } y = j.y; gz = Math.sin(t * 5) * .1; } else { const b = Math.abs(s(4.2)); y = b * 26 * f * q; esc2 = b < .25 ? .07 * f * q : 0; gz = s(2.1) * .06 * f; } }
    if (k === "bosque") { const asoma = j ? entre(.12 + j.p / 2.2, 0, 1) : f > .6 ? Math.max(0, s(.9) - .25) * .6 : .55; y = -46 * (1 - asoma) * (j || f > .6 ? 1 : .5); ap = asoma; gz = s(1.3) * .03; }
    if (k === "tormenta") { if (j) { if (j.pausa) { j.pausa = Math.max(0, j.pausa - dt); } else if (!j.listo) j.gira += dt * (1.5 + j.p * .55); const w = Math.min(88, Math.max(30, 74 * cam.aspect)); x = Math.sin(j.gira) * w; z = 20 + Math.sin(j.gira * 2) * 14; y = Math.abs(Math.sin(j.gira * 3)) * 9; gz = j.pausa ? Math.sin(t * 60) * .12 : -Math.cos(j.gira) * .42; } else { x = s(1.5) * 34 * f * q; gz = -s(1.5) * .42 * f * q; } }
    if (k === "mar") { y = (Math.sin(t * 1.3 + 1) * 5 + 3) * q; gz = Math.sin(t * .9) * .09 * q; x = Math.sin(t * .6) * 6 * f * q; }
    if (k === "luna") { const so = j ? 1 - j.p / 3 : 1; esc2 = Math.sin(t * 1.15) * .018 * q; gz = .13 * so * f + Math.sin(t * .5) * .03 * q; }
    if (k === "metal") { const p = (t * 1.1) % 2; gz = j ? 0 : (p < 1 ? 1 : -1) * .1 * f * q * Math.min(1, (p % 1) * 9); }
    if (k === "hielo") { const frio = j ? 1 - j.p / 3 : .8; x = Math.sin(t * 47) * 1.5 * frio * f * q; gz = Math.sin(t * 39) * .022 * frio * f * q; }
    h.golpe *= Math.exp(-dt * 7); gz += Math.sin(t * 46) * h.golpe * .12; y += h.golpe * 5;
    const m = 1 - Math.exp(-dt * (j ? 26 : 11)); for (const [n, v] of [["x", x], ["y", y], ["z", z], ["gx", gx], ["gz", gz]]) h[n] += (v - h[n]) * m; h.ap += (ap - h.ap) * (1 - Math.exp(-dt * 4)); h.c.position.set(h.x, h.y, h.z); h.c.rotation.set(h.gx, 0, h.gz); h.c.scale.set(1 + esc2, 1 - esc2, 1 + esc2);
    h.hojas?.forEach((g, i) => { g.rotation.x = .05 + h.ap * .95 + s(1.6, i) * .03; });
    if (h.nube) { h.nube.position.x = h.x * .6 + s(.5) * 8; h.nube.position.y = 168 + s(.9) * 4; if (!quieto && f > .6 && Math.random() < dt * .35 && !(h.rayar > performance.now())) h.rayar = performance.now() + 170; h.rayo.visible = h.rayar > performance.now() && (performance.now() / 45 | 0) % 2 === 0; h.rayo.position.x = h.nube.position.x + 20; }
    h.burbujas?.forEach((b, i) => { const u = b.userData, juega = j?.k === "mar"; if (juega) { if (i > 2) { b.visible = false; return; } if (!u.juega) { u.juega = true; u.viva = true; u.y = -20 - i * 55; } if (!u.viva) return; b.visible = true; u.y += dt * (34 + i * 9 + j.p * 9) * (quieto ? .6 : 1); if (u.y > 150) u.y = -14; const w = Math.min(74, Math.max(38, 66 * cam.aspect)); b.position.set([-1, 1, -.45][i] * w + Math.sin(t * 1.4 + i * 2) * 7, 10 + u.y, 30); b.scale.setScalar([13, 11.5, 10][i] * Math.min(1, Math.max(.01, (u.y + 20) / 24))); } else { u.juega = false; b.visible = f > .05; u.y = quieto ? 20 + i * 18 : (u.y + dt * u.v) % 170; b.position.set(u.x + Math.sin(t * 1.6 + i) * 5, 4 + u.y, 8 + i % 3 * 9); b.scale.setScalar(u.r * Math.min(1, (170 - u.y) / 20, u.y / 12 + .05)); } });
    h.estrellas?.forEach((b, i) => { const u = b.userData, e = (i - 1.5), w = Math.min(44, Math.max(25, 40 * cam.aspect)); u.luz *= Math.exp(-dt * 3.4); b.position.set(e * w, 122 - e * e * 5 + (quieto ? 0 : Math.sin(t * 1.1 + i * 1.9) * 3), 16); b.rotation.z = quieto ? 0 : Math.sin(t * .8 + i) * .2; b.scale.setScalar((j ? 1.12 : .72) * (1 + u.luz * .55)); b.material.emissiveIntensity = .35 + u.luz * .9; });
    h.ruedas?.forEach((g, i) => { g.rotation.z = quieto ? 0 : (i % 2 ? -1.7 : 1) * Math.floor(t * 2) * .13 + (i % 2 ? -1.7 : 1) * .13 * Math.min(1, (t * 2 % 1) * 6); });
    if (h.k === "sorpresa") { const c = [h.arriba.material.color, h.abajo.material.color], u = quieto ? .7 : t * .07; c.forEach(o => o.setRGB(.72 + .28 * Math.cos(6.28 * u), .72 + .28 * Math.cos(6.28 * (u + .33)), .72 + .28 * Math.cos(6.28 * (u + .67)))); }
    if (h.k === "hielo") { const c = j ? j.p / 3 : 0; for (const o of [h.arriba, h.abajo]) o.material.color.setRGB(.86 + .14 * c, .95 - .03 * c, 1 - .2 * c); }
  }
  function cuadro(ahora) {
    if (!vivo) return; requestAnimationFrame(cuadro); if (document.hidden) { ant = ahora; return; } const real = Math.min(.5, (ahora - ant) / 1000), dt = Math.min(.1, real), t = ahora / 1000; cuidar(ahora - ant); ant = ahora;
    if (!arr?.mueve) { giro += (meta - giro) * (quieto ? 1 : 1 - Math.exp(-real * 5.5)); } const a = giro * PI * 2 / N, j = jugando, flaco = cam.aspect < 1;
    const dM = j?.k === "luna" ? flaco ? 690 : 560 : j ? flaco ? 500 : 420 : flaco ? 690 : 590, aM = j ? 84 : 124, v = quieto ? 1 : 1 - Math.exp(-real * (primera ? 1.5 : 3.4)); D += (dM - D) * v; alto += (aM - alto) * v; if (Math.abs(D - dM) < 30) primera = false;
    const Rc = RADIO + D; cam.position.set(Math.sin(a) * Rc, alto, Math.cos(a) * Rc); const baja = (flaco ? .15 : .11) * D; cam.lookAt(Math.sin(a) * RADIO, 52 - baja, Math.cos(a) * RADIO); luz.rotation.y = a;
    huevos.forEach((h, i) => { let d = Math.abs(((giro - i) % N + N) % N); d = Math.min(d, N - d); h.cerca = entre(1.25 - d * 1.5, 0, 1); portarse(h, t, dt); });
    if (j && !j.listo) { j.t += real;
      if (j.k === "bosque" && j.t > 1) { j.quieto += real; if (j.quieto > .5) { const p = Math.floor(j.p + .001); avanza(j.p + real / 2.1); if (!j.listo) { const n = Math.floor(j.p + .001); dice("", j.quieto < 1 ? "Así. No te muevas." : ["Se está asomando.", "Ya te vio. Sigue quieto.", "Le caes bien."][Math.min(2, n)]); } } }
      if (j.k === "hielo") { if (j.baja) { avanza(j.p + real / 1.9); j.lat -= real; if (j.lat <= 0) { j.lat = .95; voz("latido"); } if (!j.listo) dice("", ["Está helado. No lo sueltes.", "Ya no tiembla tanto.", "Se está entibiando."][Math.min(2, Math.floor(j.p))]); } else if (j.p % 1 > .001) j.p = Math.max(Math.floor(j.p), j.p - dt * .25); } }
    luces.forEach((m, i) => { const e = i * 2.4 + t * .05 * (1 + i % 3), r = 120 + i * 53 % 320; m.position.set(Math.sin(e) * r, 46 + i * 31 % 120 + Math.sin(t * .8 + i) * 12, Math.cos(e) * r); m.visible = (t * .4 + i * .37) % 1 > .22; });
    R.render(mundo, cam);
  }

  // ---- Manos ----
  lienzo.addEventListener("contextmenu", e => e.preventDefault());
  lienzo.addEventListener("pointerdown", e => {
    lienzo.setPointerCapture?.(e.pointerId); arr = { x: e.clientX, y: e.clientY, g: giro, mueve: false, t: performance.now() };
    if (jugando) { arr.fijo = true; if (jugando.k === "hielo") jugando.baja = sobre(e.clientX, e.clientY, 1.15); else toque(e.clientX, e.clientY); }
  });
  let ux = 0, uy = 0;
  addEventListener("pointermove", mueve); function mueve(e) {
    if (jugando?.k === "bosque" && Math.hypot(e.clientX - ux, e.clientY - uy) > 5) { ux = e.clientX; uy = e.clientY; asustar(); }
    if (!arr || arr.fijo) { if (jugando?.k === "hielo" && arr) jugando.baja = sobre(e.clientX, e.clientY, 1.3); return; } const dx = e.clientX - arr.x; if (!arr.mueve && Math.abs(dx) > 7) arr.mueve = true;
    if (arr.mueve) { giro = arr.g - dx / Math.min(520, lienzo.clientWidth * .8); const f = norma(Math.round(giro)); if (f !== foco) { foco = f; h0().fase = 0; Mu.vestir(TIMBRES[h0().k]); pintar(); voz("tic"); } }
  }
  const suelta = e => {
    if (!arr) return; const a = arr, dx = e.clientX - a.x; arr = null; if (jugando) { jugando.baja = false; return; }
    if (a.mueve) { const rapido = performance.now() - a.t < 320 && Math.abs(dx) > 30; ir(rapido ? Math.round(a.g - Math.sign(dx)) : Math.round(giro), false); return; }
    const r = lienzo.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); let mejor = null; huevos.forEach((h, i) => { const q = ray.intersectObject(h.c, true)[0]; if (q && (!mejor || q.distance < mejor.d)) mejor = { d: q.distance, i }; });
    if (!mejor) return; if (mejor.i === foco) { h0().golpe = 1; voz("golpe"); } else { let s = mejor.i - foco; if (s > N / 2) s -= N; if (s < -N / 2) s += N; ir(Math.round(meta) + s); }
  }; lienzo.addEventListener("pointerup", suelta); lienzo.addEventListener("pointercancel", () => { arr = null; if (jugando) jugando.baja = false; });
  const clic = e => {
    const s = e.target.closest("[data-e]"); if (s) return estrella(+s.dataset.e); const n = e.target.closest("[data-n]")?.dataset.n; if (!n) return;
    if (n === "antes") ir(Math.round(meta) - 1); if (n === "despues") ir(Math.round(meta) + 1); if (n === "elige") empezar(); if (n === "otro" && !fin) dejar();
    if (n === "salta" && !fin) { h0().rajar(1); termina(); } if (n === "toca" && jugando?.k !== "hielo" && jugando?.k !== "bosque") toque(0, 0, true); if (n === "directo") salir?.(); if (n === "volver") salir?.(true);
  }; donde.addEventListener("click", clic);
  const tecla = e => {
    if (jugando) { if (jugando.k === "luna" && e.type === "keydown" && !e.repeat && /^[1-4]$/.test(e.key)) return estrella(+e.key - 1); if (jugando.k === "hielo" && document.activeElement?.dataset?.n === "toca" && /^( |Enter)$/.test(e.key)) { jugando.baja = e.type === "keydown"; e.preventDefault(); } return; }
    if (e.type === "keydown" && !e.repeat) { if (e.key === "ArrowLeft") ir(Math.round(meta) - 1); if (e.key === "ArrowRight") ir(Math.round(meta) + 1); }
  }; addEventListener("keydown", tecla); addEventListener("keyup", tecla);
  pintar(); requestAnimationFrame(cuadro);
  const punto = o => { const r = lienzo.getBoundingClientRect(); o.getWorldPosition(V).project(cam); return [(V.x + 1) / 2 * r.width + r.left, (1 - V.y) / 2 * r.height + r.top]; };
  window.__n = { burbuja() { const q = huevos.find(h => h.k === "mar").burbujas.find(q => q.userData.viva && q.visible && q.position.y > 20); return q && punto(q); }, canto: () => jugando.canto.map(i => punto(huevos.find(h => h.k === "luna").estrellas[i])) }; // para las pruebas
  return { info: () => ({ ms: Math.round(media), nitidez, triangulos: R.info.render.triangles, dibujos: R.info.render.calls }), cerrar() { vivo = false; clearTimeout(jugando?.reloj); jugando = null; removeEventListener("pointermove", mueve); removeEventListener("keydown", tecla); removeEventListener("keyup", tecla); donde.removeEventListener("click", clic); ojo.disconnect(); R.dispose(); R.forceContextLoss?.(); } };
}
