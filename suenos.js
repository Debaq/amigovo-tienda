// Lo que sueña: se duerme y entras a su sueño, cinco islas que flotan hechas con lo que vivió. Cuando recuerda las cinco cosas, despierta.
import * as T from "./lib/three.js";
import { torno, bola, cono, tubo, monton, azarDe } from "./formas.js";
import { cargarLiviano, hacerPersonaje } from "./personaje.js";
import { construir } from "./interior.js";
import { hacerCasa } from "./casa.js";
import { nuevo, decodificar, colorDe } from "./diseno.js";
import { esc, lee, confeti, quienEs } from "./comun.js";
import { INVENTOS, efectos } from "./inventos.js";
import { registrar, notasDe, cantar, TONOS } from "./cancion.js";
import { MUNDOS, ADENTRO, DUDAS, ERA, sonar, aparece, empacar, desempacar, guardar, guardados } from "./suenos-datos.js";
import { TESOROS, anota, caracter, cuida, nacer } from "./vida.js";
import { voz } from "./sonido.js";
import { vigilante, fina } from "./calidad.js";
import { lugar, musica as Mu } from "./lugar.js";
const $ = s => document.querySelector(s), PI = Math.PI, quieto = matchMedia("(prefers-reduced-motion: reduce)").matches, suave = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2, mezcla = (a, b, k) => a + (b - a) * k;
const mio = decodificar(lee("amigovo.diseno", "") || ""); if (mio) { mio.gen = caracter(mio.gen); nacer(); }
const ajeno = location.hash.startsWith("#sueno=") ? desempacar(location.hash.slice(7)) : null; let S = ajeno || sonar(mio || nuevo("Yema"), !!mio); const d = S.d, nombre = esc(quienEs(d));

// ---- La escena ----
const lienzo = $("#banco"), caja = $("#tarjeta"), velo = $("#velo"); let R; try { R = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true }); } catch { caja.innerHTML = '<h1>Lo que sueña</h1><p>Este equipo no puede mostrarlo en 3D.</p>'; throw Error("sin 3D"); }
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; const mundo = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, 20, 6000), hemi = new T.HemisphereLight("#EDE8FF", "#8C7FA8", 1.9), sol = new T.DirectionalLight("#FFF1DC", 2.1); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -200, right: 200, top: 260, bottom: -200, near: 100, far: 1300 }); sol.shadow.bias = -.0014; sol.shadow.normalBias = 1.6; mundo.add(hemi, sol, sol.target);
const B = bola(16, 10), b = bola(8, 5), Tb = tubo(16), K = cono(14), C = new T.BoxGeometry(1, 1, 1), cubo = (M, c, p, s, g) => M.pon(C, c, p, s, g, true), luz = (c, v) => ({ emissive: new T.Color(c), emissiveIntensity: v }), plano = c => new T.MeshBasicMaterial({ color: c, transparent: true });
const tirar = g => { g.removeFromParent(); g.traverse(m => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } }); };
const cielo = l => ["--a", "--b", "--c"].forEach((k, i) => document.body.style.setProperty(k, l[i]));

// La pieza donde duerme: una nube con su cama
const alcoba = new T.Group(); mundo.add(alcoba); { const M = monton(); for (const [x, y, z, r] of [[0, -22, 0, 92], [-88, -18, 12, 58], [88, -20, 8, 62], [-40, -24, 62, 54], [46, -24, 60, 56], [0, -20, -66, 66]]) M.pon(B, "#F2EFFF", [x, y, z], [r, r * .36, r * .8]); const n = M.malla(); alcoba.add(n, construir("m0")); const Q = monton(); Q.pon(B, "#FF9F86", [0, 38, 42], [56, 25, 33]); for (let i = -1; i < 2; i++) Q.pon(B, "#F2856F", [i * 27, 38.6, 42], [8, 25.4 - Math.abs(i) * 3.2, 31]); Q.pon(B, "#FFFFFF", [0, 50, -44], [44, 30, 14], [-.35, 0, 0]); alcoba.add(Q.malla()); const L = construir("m1"); L.position.set(92, 2, -34); L.scale.setScalar(.8); alcoba.add(L); alcoba.userData.luz = v => L.userData.noche(v); alcoba.userData.luz(true); }
const estrellas = new T.Group(); mundo.add(estrellas); { const M = monton(), az = azarDe(11); for (let i = 0; i < 110; i++) M.pon(b, i % 5 ? "#E6E1FF" : "#FFE9A8", [(az() - .5) * 3400, -500 + az() * 2700, -1900 - az() * 300], 2.4 + az() * 4); estrellas.add(new T.Mesh(M.malla().geometry, plano("#FFFFFF"))); estrellas.children[0].material.vertexColors = true; }

// ---- Cómo es cada mundo ----
function arbusto(M, w, x, z, az, h = 1) {
  const g = az() * 6.3;
  if (w === 0) { const c = ["#FF7A5C", "#F7A8BC", "#FFC247"][Math.floor(az() * 3)]; for (let i = 0; i < 5; i++) { const a = g + i * 1.26, l = (22 + az() * 20) * h; M.pon(Tb, c, [x, 0, z], [3.4, l, 3.4], [Math.cos(a) * .45, 0, Math.sin(a) * .45]); M.pon(B, c, [x - Math.sin(Math.sin(a) * .45) * l, Math.cos(.45) * l, z + Math.sin(Math.cos(a) * .45) * l], 5); } }
  if (w === 1) { const l = (30 + az() * 34) * h, c = ["#FFC247", "#FF9F86", "#B394E6", "#8FD6A6"][Math.floor(az() * 4)]; M.pon(Tb, "#F4E6D6", [x, 0, z], [4.4, l, 4.4]); M.pon(torno([[22, 0], [20, 8], [13, 16], [.001, 20]], 18), c, [x, l - 3, z], h); for (let i = 0; i < 4; i++) M.pon(b, "#FFFDF9", [x + Math.sin(g + i * 1.6) * 13 * h, l + 9 * h, z + Math.cos(g + i * 1.6) * 13 * h], 2.8); }
  if (w === 2) { if (az() < .5) { const l = 7 * h; for (let i = 0; i < 8; i++) M.pon(Tb, i % 2 ? "#F2645A" : "#FFFDF9", [x, i * l, z], [4, l + .2, 4]); for (let i = 0; i < 7; i++) { const a = i / 6 * PI; M.pon(B, i % 2 ? "#FFFDF9" : "#F2645A", [x + 11 - Math.cos(a) * 11, 8 * l + Math.sin(a) * 12, z], 4.6); } } else { const l = 44 * h, c = ["#8FD6A6", "#7DB3E8", "#FFC247"][Math.floor(az() * 3)]; M.pon(Tb, "#FFFDF9", [x, 0, z], [1.8, l, 1.8]); [[17, c], [12, "#FFFDF9"], [7.4, c], [3, "#FFFDF9"]].forEach(([r, k], i) => M.pon(Tb, k, [x, l + 12, z - 3 + i * .5], [r, 6, r], [PI / 2, 0, 0])); } }
  if (w === 3) { if (az() < .5) { const r = (17 + az() * 9) * h, t = (az() - .5) * .7; M.pon(Tb, ["#6B4BB8", "#2F8F8A", "#B9503F"][Math.floor(az() * 3)], [x, r * .8, z - 4], [r, 8, r], [PI / 2, 0, 0]); M.pon(Tb, "#FFF6E6", [x, r * .8, z + 4], [r * .84, 1, r * .84], [PI / 2, 0, 0]); for (let i = 0; i < 12; i++) M.pon(b, "#2B2640", [x + Math.sin(i * PI / 6) * r * .68, r * .8 + Math.cos(i * PI / 6) * r * .68, z + 5.4], i % 3 ? 1 : 2); cubo(M, "#2B2640", [x + Math.sin(-t * 3) * r * .22, r * .8 + Math.cos(t * 3) * r * .22, z + 6], [2.6, r * .5, 1], [0, 0, t * 3]); cubo(M, "#E4574C", [x + Math.sin(t * 5) * r * .28, r * .8 + Math.cos(t * 5) * r * .28, z + 6.5], [1.8, r * .62, 1], [0, 0, -t * 5]); } else { const l = 46 * h; M.pon(Tb, "#4E9F6C", [x, 0, z], [7, l, 7]); M.pon(B, "#4E9F6C", [x, l, z], 7); for (const s of [-1, 1]) { const y = l * (s > 0 ? .5 : .36); M.pon(Tb, "#4E9F6C", [x, y, z], [4.4, 17, 4.4], [0, 0, -s * PI / 2]); M.pon(Tb, "#4E9F6C", [x + s * 17, y, z], [4.4, 17, 4.4]); M.pon(B, "#4E9F6C", [x + s * 17, y, z], 4.4); M.pon(B, "#4E9F6C", [x + s * 17, y + 17, z], 4.4); } M.pon(b, "#F7A8BC", [x, l + 7, z], 4); } }
  if (w === 4) { M.pon(Tb, "#7A5038", [x, 0, z], [4, 14, 4]); for (let i = 0; i < 3; i++) { const r = (22 - i * 5.6) * h, y = (10 + i * 15) * h; M.pon(K, "#3F8F7C", [x, y, z], [r, 25 * h, r]); M.pon(K, "#FFFFFF", [x, y + 9 * h, z], [r * .7, 17 * h, r * .7]); } }
  if (w === 5) { M.pon(Tb, "#8A5A33", [x, 0, z], [2, 12, 2]); M.pon(B, ["#4FA06B", "#63B57E", "#E9A93B"][Math.floor(az() * 3)], [x, 18 * h, z], [10, 12, 10]); }
}
function isla(w, j, az) {
  const M = monton(), m = MUNDOS[w], n = new T.Group(); M.pon(torno([[.001, -84 - az() * 30], [34, -62], [84, -26], [113, -7], [116, -2], [112, 0], [.001, 0]], 26), m.t, [0, 0, 0], 1); M.pon(torno([[.001, -88 - az() * 34], [36, -66], [86, -30], [111, -11]], 15, .5), m.b, [0, -1, 0], [1.03, 1, 1.03], [0, 0, 0], true);
  for (let i = 0; i < 4; i++) { const a = PI + (i - 1.5) * .62 + (az() - .5) * .2, r = 84 + az() * 10; arbusto(M, w, Math.sin(a) * r, Math.cos(a) * r, az, .8 + az() * .5); } for (let i = 0; i < 12; i++) { const a = az() * 6.3, r = 60 + az() * 46; M.pon(b, w === 2 ? ["#FFFDF9", "#FFC247", "#7DB3E8"][i % 3] : w === 4 ? "#DCE8F6" : i % 2 ? m.b : "#FFFDF9", [Math.sin(a) * r, .6, Math.cos(a) * r], [3 + az() * 3, 1.6, 3 + az() * 3]); }
  n.add(M.malla(w === 1 ? luz("#FFB870", .1) : {})); if (w === 5) { const c = hacerCasa(j % 2 ? nuevo(["Brote", "Chispa", "Tuerca"][j % 3]) : d); c.scale.setScalar(.3); c.position.set(-66, 0, -44); c.rotation.y = .5; n.add(c); } return n;
}
function volador(w, i, az) { // lo que anda suelto por el aire
  const M = monton(), o = new T.Group(), c = ["#FF8A2B", "#7DB3E8", "#FFC247", "#F7A8BC", "#8FD6A6"][i % 5];
  if (w === 0) { M.pon(B, c, [0, 0, 0], [24, 15, 9]); M.pon(K, c, [-36, 0, 0], [15, 20, 4], [0, 0, -PI / 2]); M.pon(B, "#FFFDF9", [6, 0, 0], [3.4, 15, 9.4]); for (const s of [-1, 1]) { M.pon(b, "#FFFDF9", [14, 4, s * 7], 4); M.pon(b, "#14112A", [16, 4, s * 9.4], 2.2); } }
  if (w === 1) { const m = new T.Mesh(B, plano("#FFE58A")), h = new T.Mesh(B, plano("#FFC247")); m.scale.setScalar(4); h.scale.setScalar(11); h.material.opacity = .25; h.material.depthWrite = false; o.add(m, h); return o; }
  if (w === 2) { M.pon(B, c, [0, 0, 0], [13, 11, 11]); for (const s of [-1, 1]) M.pon(K, c, [s * 24, 0, 0], [10, 14, 10], [0, 0, s * PI / 2]); M.pon(Tb, "#FFFDF9", [-2, 0, 0], [13.2, 4, 11.4], [0, 0, PI / 2]); }
  if (w === 3) { M.pon(Tb, c, [0, 0, -4], [17, 8, 17], [PI / 2, 0, 0]); M.pon(Tb, "#FFF6E6", [0, 0, 3], [14, 2, 14], [PI / 2, 0, 0]); cubo(M, "#2B2640", [0, 4, 6], [2.4, 9, 1]); cubo(M, "#2B2640", [3.5, 0, 6], [8, 2, 1]); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) M.pon(B, "#FFFDF9", [s * (24 + k * 6), 6 - k * 2, -3], [11, 7 - k, 2], [0, 0, s * (.6 - k * .1)]); }
  if (w === 4) { for (let k = 0; k < 3; k++) cubo(M, "#FFFFFF", [0, 0, 0], [15, 2.2, 2.2], [0, 0, k * PI / 3]); M.pon(b, "#DCEBFA", [0, 0, 0], 3); }
  if (w === 5) for (const [x, y, r] of [[0, 0, 20], [-20, -4, 13], [20, -3, 14]]) M.pon(B, "#FFFFFF", [x, y, 0], [r, r * .6, r * .6]);
  const m = M.malla(w === 4 ? luz("#BFD8F5", .35) : {}); m.castShadow = false; o.add(m); return o;
}

// ---- El sueño de esta noche ----
const LUG = [[-96, 0, 0], [118, 130, -110], [-122, 275, -215], [112, 420, -320], [-70, 565, -425]], LUNA = [60, 790, -560];
let W = null, yo = null, G = null, otro = null, modo = "pieza", en = -1, dicho = "", vuelo = null, cerca = null, ovejas = 0, fin = null; const P = { x: 0, y: 0, z: 0, a: 0, g: 0 };
const t0 = { x: -54, z: 36 }; // dónde se para en cada isla
function armar() {
  const az = azarDe(S.s), w = S.w, m = MUNDOS[w], raiz = new T.Group(), orden = ["tesoro", "invento", "cancion", "vecino", "sombra"]; for (let i = 4; i; i--) { const k = Math.floor(az() * (i + 1)); [orden[i], orden[k]] = [orden[k], orden[i]]; } if (orden[0] === "sombra") orden.push(orden.shift());
  const islas = orden.map((k, j) => { const n = isla(w, j, az), c = new T.Group(); n.position.set(...LUG[j]); c.position.set(36, 0, -12); n.add(c); raiz.add(n); const f = new T.Mesh(B, plano("#FFE58A")), h = new T.Mesh(B, plano("#FFC247")); h.scale.setScalar(2.1); h.material.opacity = .3; h.material.depthWrite = false; f.add(h); n.add(f); return { k, j, n, c, f, ...ESCENAS[k](c, n, az) }; });
  const luna = new T.Group(); { const M = monton(); M.pon(torno(Array.from({ length: 15 }, (_, i) => { const a = -PI / 2 + i / 14 * PI, s = Math.sin(a); return [Math.max(.001, Math.cos(a) * (s > 0 ? 1 - s * .16 : 1)), s * 1.24]; }), 26), "#FFF1C4", [0, 0, 0], 74); for (const [x, y, r] of [[-26, 30, 13], [24, -10, 17], [-16, -38, 9], [34, 38, 8]]) M.pon(B, "#F0D995", [x, y, Math.sqrt(Math.max(1, 74 ** 2 - x * x - (y / 1.24) ** 2)) - 3], [r, r, 4], [-y / 130, x / 90, 0]); const q = M.malla(luz("#FFE29A", .35)); q.castShadow = false; luna.add(q); } luna.position.set(...LUNA); raiz.add(luna); const chispas = orden.map((_, i) => { const q = new T.Mesh(b, plano("#FFE58A")); q.scale.setScalar(7); q.visible = false; raiz.add(q); return q; });
  const sueltos = Array.from({ length: w === 4 ? 26 : w === 1 ? 16 : 9 }, (_, i) => { const o = volador(w, i, az); raiz.add(o); return { o, a: az() * 6.3, r: 190 + az() * 190, y: -40 + az() * 760, v: (.1 + az() * .14) * (az() < .5 ? -1 : 1), i }; });
  raiz.visible = false; mundo.add(raiz); W = { raiz, islas, luna, chispas, sueltos, orden }; hemi.color.set(w === 1 ? "#E4D8FF" : "#F3F0FF"); hemi.groundColor.set(m.b); return W;
}
const hechas = () => W.islas.filter(i => i.ok).length, actual = () => en >= 0 ? W.islas[en] : null;

// ---- Las cinco cosas. Cada una: html(), a(acción), toca(), cuadro(t, dt) ----
const bot = (a, t, f = 1) => `<button class="boton ${f ? "f" : "b"}" data-a="${a}">${t}</button>`;
function lista(texto, emo = "feliz") { const i = actual(); if (!i || i.ok) return; i.ok = true; i.fue = texto; i.cuando = performance.now(); voz("orden"); yo?.p.sentir(emo, 2400); const q = W.chispas[i.j]; q.visible = true; q.userData = { t0: performance.now(), de: [LUG[i.j][0] + 36, LUG[i.j][1] + 70, LUG[i.j][2]] }; pintar(true); setTimeout(() => { if (modo === "sueno" && actual() === i && !vuelo) cerca = false; }, 1500); }
const ESCENAS = {
  tesoro(c) {
    const o = construir("t" + S.t.toString(36)), la = /^una /.test(TESOROS[S.t]), cosa = TESOROS[S.t].replace(/^una? /, ""); o.userData.muro(true); o.scale.setScalar(2.35); c.add(o); let n = 0, gira = 0, v = 0;
    return { toca() { if (n > 2) return; n++; v = 7 + n * 5; voz(n < 3 ? "golpe" : "nace"); yo?.p.brincar(); if (n > 2) setTimeout(() => lista(ADENTRO[S.t], "sorpresa"), 700); else pintar(); }, a() { this.toca(); },
      html: () => `<h1>${la ? "Una" : "Un"} ${cosa} gigante</h1><p role="status">${n ? ["", "Se movió.", "Ya casi se abre."][n] || "Se está abriendo." : S.tiene ? `Es ${la ? "la" : "el"} que encontró en la isla. Creció mientras dormía.` : "Todavía no encuentra una así despierto.".replace("una", la ? "una" : "uno")}</p><div class="ta-b">${n < 3 ? bot("x", n ? "Otra vez" : "Abrir") : ""}</div>`,
      cuadro(t, dt) { v *= Math.exp(-dt * 1.3); gira += dt * (.35 + v); o.rotation.y = quieto ? -.3 : gira; o.position.y = 74 + (quieto ? 0 : Math.sin(t * 1.4) * 6); o.scale.setScalar(2.35 * (1 + Math.min(.16, v * .012))); } };
  },
  invento(c, isla) {
    const o = construir("i" + S.i), x = INVENTOS[S.i], giro = new T.Group(); o.scale.setScalar(1.25); o.position.y = -50; giro.add(o); giro.position.y = 62; giro.rotation.z = PI; c.add(giro); const Ef = efectos(isla, quieto); let usado = 0, extra = "";
    return { toca() { if (usado) return; usado = performance.now(); voz("crac"); }, a() { this.toca(); }, Ef,
      html: () => `<h1>${x.n}, al revés</h1><p role="status">${usado ? extra || x.q : S.hizo ? "Lo inventó él. En el sueño alguien lo dio vuelta." : "Todavía no lo inventa. En el sueño ya existe."}</p><div class="ta-b">${usado ? "" : bot("x", "Darlo vuelta")}</div>`,
      cuadro(t, dt) {
        const k = usado ? Math.min(1, (performance.now() - usado) / 900) : 0; giro.rotation.z = PI * (1 - suave(k)); giro.position.y = 62 + (k < 1 && !quieto ? Math.sin(t * 1.6) * 5 : 0); o.userData.mueve(t); if (k === 1 && !this.va) { this.va = performance.now(); Ef.usa(S.i, { en: () => [P.lx ?? t0.x, 1, P.lz ?? t0.z, P.a], radio: 62, techo: 70, avisa(a, e) { extra = `${a} ${e}`; if (en === isla.userData.j) pintar(); }, llama: () => ["Contestó él mismo.", "Dijo que no podía hablar, porque estaba durmiendo."] }); pintar(); setTimeout(() => lista(x.q), [3, 7].includes(S.i) ? 6500 : S.i === 9 ? 4200 : 4800); }
        const corre = Ef.activo === 3 || Ef.activo === 7; if (en === isla.userData.j && !vuelo) { if (corre && !quieto) { const a = (performance.now() - this.va) / (Ef.activo === 3 ? 480 : 900) - 1; P.lx = Math.sin(a) * 84; P.lz = Math.cos(a) * 84; P.a = a + PI / 2; P.camina = Ef.activo === 7 ? 1 : 0; } else if (P.lx !== undefined) { delete P.lx; delete P.lz; P.camina = 0; P.a = .5; } P.alza = Ef.alto(); } Ef.cuadro(t, dt);
      } };
  },
  cancion(c, isla) {
    const suya = !!S.c, n = notasDe(S.c || "13565301000000000").reverse().slice(0, 8); while (n.length < 5) n.push(n[n.length % 2] === 3 ? 5 : 3); let va = 0; const H = Array.from({ length: 6 }, (_, i) => { const M = monton(), g = new T.Group(), a = -.92 + i * .368, h = 13 + i * 5; M.pon(Tb, "#FFF6E6", [0, 0, 0], [3.4, h, 3.4]); M.pon(torno([[15, -3], [15, 2], [10, 11], [.001, 14]], 18), TONOS[i], [0, h, 0], 1); const m = M.malla(luz(TONOS[i], 0)); m.position.y = 0; g.add(m); g.position.set(Math.sin(a) * 104 - 36, 0, Math.cos(a) * 88 + 12 - (i < 3 ? 0 : (i - 2) * 9)); c.add(g); return { g, m, k: 0 }; });
    const sigue = { toca(i) { if (va >= n.length || i === undefined) return; cantar(i + 1); H[i].k = 1; if (n[va] !== i + 1) { voz("hipo"); return; } va++; yo?.p.brincar(); if (va === n.length) { Mu.bajar(.6, .5); if (suya) { registrar("reves", [...S.c.slice(0, 16)].reverse().join("") + S.c[16], `${nombre} al revés`); if (Mu.cual().activa) Mu.fijar("reves"); } setTimeout(() => lista(suya ? "Al revés también es su canción." : "La inventó dormido y mañana no se va a acordar."), 700); } pintar(); }, a(x) { this.toca(+x); }, honda: H,
      html: () => `<h1>Su canción al revés</h1><p role="status">${va ? `${va} de ${n.length}.` : suya ? "Aquí las canciones parten por el final. Toca la que se ilumina." : "No tiene canción despierto, pero dormido sí. Toca la que se ilumina."}</p><div class="vi-n">${TONOS.map((t, i) => `<button data-a="${i}" class="${n[va] === i + 1 ? "toca" : ""}" style="background:${t}" aria-label="Nota ${i + 1}${n[va] === i + 1 ? ", toca esta" : ""}"></button>`).join("")}</div>`,
      cuadro(t, dt) { H.forEach((h, i) => { h.k = Math.max(0, h.k - dt * 2.4); const s = n[va] === i + 1; h.m.material.emissiveIntensity = h.k + (s ? .45 + Math.sin(t * 6) * .25 : 0); h.g.scale.set(1 + h.k * .2, 1 - h.k * .3 + (s && !quieto ? Math.abs(Math.sin(t * 3)) * .12 : 0), 1 + h.k * .2); }); } }; return sigue;
  },
  vecino(c) {
    const q = aparece(S), D = DUDAS[S.q], n = esc(q.n), g = new T.Group(); c.add(g); let p = null, r = null, k = 0, tam = 1, giro = 0; return { persona(G) { p = otro = hacerPersonaje(G, q.d); g.add(p.n); }, toca() { if (!r) { p?.brincar(); voz("nombre", q.n); } }, a(x) { if (r) return; r = { si: 1, tal: 2, no: 3 }[x]; if (!r) return; voz({ si: "nace", tal: "mareo", no: "hipo" }[x]); p?.sentir({ si: "feliz", tal: "mareo", no: "sorpresa" }[x], 5000); pintar(); setTimeout(() => lista(D[r]), 1800); },
      html: () => `<h1>${n} te pregunta algo</h1><p role="status">${r ? D[r] : `«${D[0]}»`}</p>${r ? "" : `<div class="ta-s"><button data-a="si" style="background:#8FD6A6">Sí</button><button data-a="tal" style="background:#FFC247">Tal vez</button><button data-a="no" style="background:#FF9F86">No</button></div>`}`,
      cuadro(t, dt, beat) { if (r) k = Math.min(1, k + dt * .9); const e = suave(k); tam = r === 1 ? 1 + e * .75 : r === 3 ? 1 - e * .68 : 1; giro = r === 2 ? e * PI : 0; g.scale.setScalar(.82 * tam); g.rotation.z = giro; g.position.y = (quieto ? 0 : 7 + Math.sin(t * 1.3) * 6) * (r === 1 ? 1 - e : 1) + (r === 2 ? e * (p?.alto || 110) * .86 : 0); g.rotation.y = -.42; p?.mover(t, dt, 0, beat, quieto); } };
  },
  sombra(c) {
    const g = new T.Group(), M = monton(), az = azarDe(S.s + 5); for (let i = 0; i < 13; i++) { const a = i * 2.4, r = i ? 27 : 0; M.pon(B, i % 2 ? "#221C40" : "#2D2552", [Math.sin(a) * r, 42 + Math.cos(i * 1.7) * 27, Math.cos(a) * r * .7], 24 + az() * 11); } g.add(M.malla({ roughness: 1 })); const ojos = Array.from({ length: 7 }, (_, i) => { const o = new T.Mesh(B, plano("#FFF1C4")), p = new T.Mesh(b, plano("#14112A")); p.scale.set(.5, .5, .4); p.position.z = .8; o.add(p); o.position.set((az() - .5) * 64, 22 + i * 10, 46 - Math.abs(i - 3) * 3); o.userData.r = 4.4 + az() * 4; g.add(o); return o; }); c.add(g); const cosa = new T.Group(); cosa.visible = false; c.add(cosa); era(cosa, S.e);
    let s = 1 + d.gen.timidez / 250, mira = false, fue = false, dice = ""; const fuera = () => { if (fue) return; fue = true; mira = false; g.visible = false; cosa.visible = true; voz("feliz"); setTimeout(() => lista(ERA[S.e][1]), 500); };
    return { aprieta(v) { if (!fue) { mira = v; if (v) voz("latido"); } }, toca() { }, a() { if (!fue) { s -= .28; voz("latido"); if (s < .2) fuera(); } }, nivel: () => s,
      html: () => `<h1>Una pesadilla</h1><p role="status">Crece cuando nadie la mira. Mantén apretado y mírenla juntos.</p><button class="mira" data-a="x" data-mira>Mirarla sin soltar</button>`,
      cuadro(t, dt) { if (fue) { cosa.position.y = quieto ? 0 : Math.abs(Math.sin(t * 2)) * 4; cosa.rotation.y = quieto ? 0 : Math.sin(t) * .4; return; } if (actual()?.k === "sombra" && !vuelo) { const tope = 1.45; if (mira) { s -= dt * .36; yo?.p.sentir("calma", 300, false); if (s < .2) fuera(); } else { s = Math.min(tope, s + dt * .05); yo?.p.sentir("triste", 300, false); } } g.scale.set(s * (1 + (quieto ? 0 : Math.sin(t * 2.3) * .04)), s * (1 + (quieto ? 0 : Math.sin(t * 1.7) * .05)), s); g.position.x = mira && !quieto ? Math.sin(t * 31) * 2 : 0; ojos.forEach((o, i) => { const c = Math.sin(t * .9 + i * 2.1) > .93 ? .1 : 1; o.scale.set(o.userData.r, o.userData.r * c, o.userData.r * .6); }); } };
  },
};
function era(g, e) { // lo que había debajo de la pesadilla
  const M = monton();
  if (e === 0) { M.pon(Tb, "#F2645A", [-4, 18, 0], [12, 40, 10]); M.pon(Tb, "#FFFDF9", [-4, 50, 0], [12.6, 9, 10.6]); M.pon(B, "#F2645A", [-4, 16, 2], [13, 13, 12]); M.pon(B, "#F2645A", [14, 11, 3], [24, 11, 11]); M.pon(B, "#FFFDF9", [31, 11, 3], [9, 9, 10]); for (const y of [28, 38]) M.pon(Tb, "#FFC247", [-4, y, 0], [12.4, 4, 10.4]); }
  if (e === 1) { M.pon(B, "#7DB3E8", [0, 24, 0], [25, 22, 25]); M.pon(Tb, "#5E97D0", [0, 42, 0], [13, 4, 13]); M.pon(b, "#FFC247", [0, 50, 0], 5); M.pon(Tb, "#7DB3E8", [20, 22, 0], [4.4, 30, 4.4], [0, 0, -.9]); M.pon(new T.TorusGeometry(14, 3, 8, 18, PI * 1.1), "#5E97D0", [-22, 25, 0], 1, [0, 0, 1.4]); }
  if (e === 2) { M.pon(Tb, "#7A5038", [0, 0, 0], [18, 4, 18]); M.pon(Tb, "#7A5038", [0, 0, 0], [3, 92, 3]); M.pon(torno([[26, 12], [22, 40], [17, 70], [8, 80], [.001, 82]], 18), "#3E6FCB", [0, 0, 4], [1, 1, .6]); for (const s of [-1, 1]) M.pon(B, "#355FB0", [s * 20, 48, 4], [6, 24, 7], [0, 0, s * .24]); for (const y of [30, 44, 58]) M.pon(b, "#FFC247", [0, y, 18 - (y - 30) * .14], 2.4); }
  if (e === 3) { M.pon(B, "#8A6A4A", [0, 46, 0], [5, 15, 5]); for (const s of [-1, 1]) { M.pon(B, "#E8D2A8", [s * 18, 52, -2], [18, 13, 2], [0, 0, s * .4]); M.pon(B, "#D9B98A", [s * 13, 36, -2], [12, 9, 2], [0, 0, -s * .5]); M.pon(b, "#F2856F", [s * 20, 54, .6], [4, 4, 1]); M.pon(Tb, "#6B4E36", [s * 2, 58, 0], [.9, 13, .9], [0, 0, -s * .5]); } M.pon(Tb, "#FFC247", [0, 0, 0], [11, 5, 11]); M.pon(Tb, "#FFF1C4", [0, 5, 0], [5, 17, 5]); M.pon(B, "#FFB13B", [0, 27, 0], [3.4, 6, 3.4]); }
  if (e === 4) { M.pon(B, "#4B505A", [-6, 20, 0], [26, 19, 17]); M.pon(B, "#4B505A", [20, 36, 3], [15, 14, 14]); for (const s of [-1, 1]) { M.pon(K, "#4B505A", [20 + s * 8, 44, 3], [5, 14, 5]); M.pon(b, "#C9F77A", [20 + s * 6, 38, 16], [3, 4, 1.6]); M.pon(Tb, "#FFFDF9", [-6 + s * 14, 0, 8], [5, 9, 5]); } M.pon(b, "#F7A8BC", [20, 33, 17], 2); for (let i = 0; i < 7; i++) M.pon(B, "#4B505A", [-30 - i * 2, 20 + i * 6, -3 + Math.sin(i * .7) * 4], 5); }
  g.add(M.malla()); g.scale.setScalar(1.15);
}

// ---- Las ovejas: saltan por el sueño y se pueden contar ----
const oveja = new T.Group(); { const M = monton(); for (const [x, y, z, r] of [[0, 20, 0, 13], [-11, 20, 2, 10], [11, 21, 1, 10], [-4, 27, -2, 10], [7, 28, 0, 9], [0, 17, 7, 10]]) M.pon(B, "#FFFDF9", [x, y, z], r); M.pon(B, "#3A3454", [23, 25, 2], [8, 7, 6.4]); for (const s of [-1, 1]) { M.pon(B, "#3A3454", [19, 29, 2 + s * 7], [2.4, 2.4, 5]); M.pon(b, "#FFFDF9", [27, 27, 2 + s * 4], 1.8); for (const x of [-9, 9]) M.pon(Tb, "#3A3454", [x, 0, s * 5], [2.2, 12, 2.2]); } const m = M.malla(); m.castShadow = false; oveja.add(m); } oveja.visible = false; mundo.add(oveja);
const Ov = { t0: 0, prox: 0, lado: 1, y: 0, ya: false };
function contar() { if (Ov.ya) return; Ov.ya = true; Ov.t1 = performance.now(); ovejas++; Mu.tocarEncima(ovejas % 6, "kalimba"); const o = $("#ov"); o.hidden = false; o.textContent = `${ovejas} ${ovejas === 1 ? "oveja" : "ovejas"}`; }

// ---- La cámara ----
let tope = fina; const calidad = vigilante({ sombras(n) { R.shadowMap.autoUpdate = false; if (n === 2) sol.castShadow = false; }, nitidez(n) { tope = n; medir(); } }), V = { x: 0, y: 46, z: 0, w: 290, h: 220, e: .28 };
function quiere() {
  if (modo === "pieza" || modo === "duerme" || modo === "fin" || modo === "frascos") return { x: 0, y: 46, z: 0, w: 290, h: 215, e: .42 }; if (modo === "luna") return { x: LUNA[0], y: LUNA[1] + 4, z: LUNA[2], w: 330, h: 290, e: .04 };
  const q = vuelo ? [P.x, P.y, P.z] : LUG[Math.max(0, en)]; if (cerca && !vuelo) return { x: q[0] + 2, y: q[1] + 52, z: q[2], w: 262, h: 222, e: .2 }; const faltan = W.islas.some(i => !i.ok && i.j > en); return { x: q[0] * .35, y: q[1] + (vuelo ? 60 : faltan || hechas() === 5 ? 150 : 20), z: q[2] - 40, w: 430, h: 430, e: .1 };
}
let ancho = 1; function medir() { R.setPixelRatio(Math.min(devicePixelRatio, tope)); R.setSize(innerWidth, innerHeight, false); } addEventListener("resize", medir);
let altoC = 200; new ResizeObserver(() => altoC = caja.offsetHeight).observe(caja);
function encuadrar(dt) {
  const q = quiere(), f = quieto ? 1 : 1 - Math.exp(-dt * (vuelo ? 3.4 : 2.6)); for (const k in V) V[k] += (q[k] - V[k]) * f; const w = innerWidth, h = innerHeight, lado = w >= 860, L = lado ? w - 424 : w, t = lado ? 0 : Math.min(h * .6, altoC + 22), libre = Math.max(h * .32, h - t - 58), cs = Math.tan(cam.fov * PI / 360); cam.aspect = w / h; ancho = L;
  const z = Math.max(V.w * w / L / (2 * cs * cam.aspect), V.h * h / libre / (2 * cs)) + 40, l = Math.hypot(1, V.e); cam.position.set(V.x, V.y + z * V.e / l, V.z + z / l); cam.lookAt(V.x, V.y, V.z); cam.setViewOffset(w, h, Math.round((w - L) / 2), Math.round(h / 2 - (58 + libre / 2)), w, h); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); V.d = z;
  sol.target.position.set(V.x, V.y, V.z); sol.position.set(V.x - 170, V.y + 420, V.z + 380); estrellas.position.set(V.x * .8, V.y * .8, V.z * .8);
}
const v3 = new T.Vector3(), pantalla = (x, y, z) => { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * innerWidth, (1 - v3.y) / 2 * innerHeight]; };

// ---- Ir de una isla a otra ----
const apagon = async f => { velo.classList.add("ya"); await espera(quieto ? 100 : 750); f(); await espera(80); velo.classList.remove("ya"); }, espera = ms => new Promise(s => setTimeout(s, ms));
function volar(a, al, ms = 1900) { return new Promise(si => { delete P.lx; delete P.lz; P.alza = P.camina = 0; cerca = null; vuelo = { de: { ...P }, a, t0: performance.now(), ms: quieto ? 300 : ms, vuelta: Math.random() < .45 && !quieto, si: () => { vuelo = null; al?.(); si(); } }; voz("hipo"); yo?.p.sentir("feliz", ms); }); }
function ir(j) { if (vuelo || modo !== "sueno" || j === en) return; en = j; const i = W.islas[j], [x, y, z] = LUG[j]; for (const q of W.islas) q.aprieta?.(false); volar([x + t0.x, y, z + t0.z, .5], () => { cerca = !i.ok; voz("golpe"); if (i.k === "sombra" && !i.ok) voz("trueno"); if (i.k === "vecino" && !i.ok) voz("nombre", aparece(S).n); pintar(true); }); pintar(); }
const siguiente = () => { const l = W.islas.filter(i => !i.ok).sort((a, c) => Math.abs(a.j - en - .4) - Math.abs(c.j - en - .4)); return l[0]; };

async function dormir() {
  modo = "duerme"; voz("bostezo"); alcoba.userData.luz(false); yo?.p.sentir("sueno", 9000, false); Mu.bajar(2.4, .3); dicho = "Se le cierran los ojos."; pintar(true); await espera(quieto ? 300 : 2000); await apagon(() => { alcoba.visible = false; W.raiz.visible = true; cielo(MUNDOS[S.w].c); modo = "sueno"; en = -1; Object.assign(P, { x: LUG[0][0] + t0.x, y: 430, z: t0.z, a: .5, g: 0 }); Object.assign(V, { x: 0, y: 330, z: -60, w: 520, h: 560, e: .1 }); if (yo) yo.p.sentir("sorpresa", 2600, false); Mu.vestir([{ mel: "flauta" }, null, { mel: "cajita", ac: "pizz" }, { mel: "marimba" }, { mel: "cajita" }, { mel: "kalimba" }][S.w]); });
  en = 0; const cae = volar([LUG[0][0] + t0.x, 0, t0.z, .5], null, 2600); pintar(); await cae; en = -1; vuelo = null; dicho = ""; Ov.prox = performance.now() + 5000; en = 0; cerca = false; intro = true; pintar(true);
}
let intro = false;
async function despertar() {
  modo = "luna"; pintar(true); await volar([LUNA[0], LUNA[1] - 20, LUNA[2] + 110, 0], null, 2600); voz("crac"); await espera(450); voz("crac"); W.luna.userData.abre = performance.now(); yo?.p.sentir("sorpresa", 1500); await espera(quieto ? 200 : 1100);
  let crecio = null, nuevo_ = false; if (mio && !ajeno) { nuevo_ = guardar(S, ovejas); const r = resumen(); anota(`${r.t} ${r.x}`); crecio = cuida("s", 100); } fin = { nuevo: nuevo_, crecio };
  await apagon(() => { W.raiz.visible = false; alcoba.visible = true; oveja.visible = false; modo = "fin"; cielo(["#6DB0E4", "#F7C4A4", "#FFE9C4"]); Mu.vestir(null); if (Mu.cual().fijada === "reves") Mu.fijar(null); yo?.p.sentir("feliz", 3000); }); voz("feliz"); if (fin.nuevo) confeti(document.body, MUNDOS[S.w].c.concat("#FFC247")); pintar(true);
}
const resumen = () => ({ t: `Soñó con ${MUNDOS[S.w].s}.`, x: `Había ${TESOROS[S.t]} gigante. ${ADENTRO[S.t]}` }), frasco = (w, n) => `<li${n ? "" : ' class="no"'}><i${n ? ` style="--a:${MUNDOS[w].c[0]};--b:${MUNDOS[w].c[1]};--c:${MUNDOS[w].c[2]}"` : ""}></i>${n ? MUNDOS[w].n : "No lo ha soñado"}${n > 1 ? `<small>${n} noches</small>` : ""}</li>`;
const enlace = () => `${location.origin}${location.pathname}#sueno=${empacar(S)}`;

// ---- La tarjeta ----
function html() {
  const q = ajeno ? `<a class="boton b" href="${mio ? "suenos.html" : "crear.html?nuevo"}">${mio ? "Ver qué sueña el mío" : "Buscar mi huevo"}</a>` : "";
  if (modo === "pieza") { const g = guardados(), n = Object.keys(g.f).length; return `<h1>${ajeno ? `El sueño de ${nombre}` : `${nombre} tiene sueño`}</h1><p>${ajeno ? "Te lo mandaron para que entres a verlo." : mio ? "Apaga la luz y entra con él a lo que sueña. Cada noche es otra cosa." : "Así sueñan los Amigovos: con lo que les pasó. Apaga la luz y entra."}</p><div class="ta-b">${bot("duerme", "Apagar la luz")}${ajeno ? q : n ? bot("frascos", "Sus sueños", 0) : ""}</div>`; }
  if (modo === "duerme") return `<h1>Shh</h1><p role="status">${dicho}</p>`; if (modo === "luna") return "<h1>Va a despertar</h1><p>La luna era un huevo. Hay que abrirlo por adentro.</p>";
  if (modo === "frascos") { const g = guardados(); return `<h1>Sus sueños</h1><p>${Object.keys(g.f).length} de ${MUNDOS.length}. Cada mundo se guarda en su frasco.</p><ul class="su-f">${MUNDOS.map((_, w) => frasco(w, g.f[w])).join("")}</ul>${g.ov ? `<p class="ta-n">Lo más que han contado: ${g.ov} ${g.ov === 1 ? "oveja" : "ovejas"}.</p>` : ""}<div class="ta-b">${bot("volver", "Volver")}</div>`; }
  if (modo === "fin") { const r = resumen(), de = [...W.islas].find(i => i.k === "sombra").fue; return `<h1>${r.t.slice(0, -1)}</h1><p>${r.x}</p><p>${de.replace(/^Era/, "La pesadilla era")}${ovejas ? ` Contaron ${ovejas === 1 ? "una oveja" : `${ovejas} ovejas`}.` : ""}</p>${ajeno || !mio ? "" : `<p class="ta-n">${fin.nuevo ? "Quedó en un frasco nuevo." : "Quedó en su diario."}${fin.crecio ? ` Y despertó más grande: ahora es ${fin.crecio[1].toLowerCase()}.` : ""}</p>`}<div class="ta-b">${ajeno ? q : bot("contar", dicho || "Contarlo") + (mio ? bot("frascos", "Sus sueños", 0) : '<a class="boton b" href="crear.html?nuevo">Buscar mi huevo</a>')}${bot("otra", ajeno ? "Verlo otra vez" : mio ? "Dormir otro rato" : "Soñar de nuevo", 0)}</div>`; }
  const i = actual(), n = hechas(), puntos = `<div class="su-p" role="img" aria-label="Recordó ${n} de 5">${W.islas.map((_, k) => `<i class="${k < n ? "ya" : ""}"></i>`).join("")}</div>`;
  if (vuelo) return `<h1>${MUNDOS[S.w].n}</h1><p>Aquí pesa menos que una pluma.</p>${puntos}`;
  if (intro) return `<h1>${MUNDOS[S.w].n}</h1><p>${MUNDOS[S.w].q} Hay cinco islas y en cada una, algo que recordar. Si pasa una oveja, cuéntala.</p><div class="ta-b">${bot("parte", "Mirar la primera")}</div>`;
  if (!i.ok) return i.html(); return `<h1>${n === 5 ? "Ya se acuerda de todo" : n === 4 ? "Falta una" : `Faltan ${5 - n}`}</h1><p role="status">${i.fue}</p>${puntos}<div class="ta-b">${n === 5 ? bot("luna", "Saltar a la luna") : bot("sigue", "Otra isla")}</div>`;
}
function pintar(foco) { const f = document.activeElement?.closest?.("#tarjeta") && document.activeElement.dataset.a; caja.innerHTML = html(); if (f) caja.querySelector(`[data-a="${f}"]`)?.focus({ preventScroll: true }); if (foco) { const t = caja.querySelector("h1"); t.tabIndex = -1; t.focus({ preventScroll: true }); } caja.scrollTop = 0; }
async function compartir() { const u = enlace(), t = `Mira lo que soñó ${quienEs(d)}`; try { if (navigator.share) { await navigator.share({ title: t, text: t, url: u }); return; } await navigator.clipboard.writeText(u); dicho = "Enlace copiado"; } catch (e) { if (e.name === "AbortError") return; dicho = ""; const p = document.createElement("input"); p.className = "vi-e"; p.readOnly = true; p.value = u; p.setAttribute("aria-label", "Enlace del sueño"); caja.querySelector(".vi-e")?.remove(); caja.append(p); p.select(); return; } pintar(); setTimeout(() => { dicho = ""; if (modo === "fin") pintar(); }, 2200); }
function otra() { tirar(W.raiz); otro = null; if (!ajeno && mio) S = sonar(mio, true); ovejas = 0; $("#ov").hidden = true; armar(); for (const i of W.islas) { i.n.userData.j = i.j; i.persona?.(G); } cielo(["#171B45", "#3A3A78", "#7A6FB0"]); dicho = ""; fin = null; dormir(); }
caja.addEventListener("click", e => {
  const x = e.target.closest("button"), a = x?.dataset.a; if (!a || !yo) return; if (a === "duerme") return void dormir(); if (a === "frascos") { antes = modo; modo = "frascos"; voz("tic"); return pintar(true); } if (a === "volver") { modo = antes; voz("tic"); return pintar(true); } if (a === "contar") return void compartir(); if (a === "otra") return otra();
  if (modo !== "sueno" || vuelo) return; if (a === "parte") { intro = false; cerca = true; voz("tic"); return pintar(true); } if (a === "sigue") return ir(siguiente().j); if (a === "luna") return void despertar(); const i = actual(); if (i.ok) return; if ("mira" in x.dataset && e.detail) return; i.a(a);
}); let antes = "pieza";
// La pesadilla se mira apretando el botón, o a ella misma
const suelta = () => W?.islas.forEach(i => i.aprieta?.(false)); caja.addEventListener("pointerdown", e => { if (e.target.closest("[data-mira]") && !vuelo) actual()?.aprieta?.(true); }); for (const k of ["pointerup", "pointercancel", "blur"]) addEventListener(k, suelta); caja.addEventListener("contextmenu", e => e.target.closest("[data-mira]") && e.preventDefault());
lienzo.addEventListener("pointerdown", e => {
  if (!yo) return; if (modo === "pieza") { yo.p.sentir("feliz", 1200, false); voz("nombre", d.nombre || "amigo"); return; } if (modo !== "sueno") return; const X = e.clientX, Y = e.clientY, dist = (x, y, z) => { const [a, c] = pantalla(x, y, z); return Math.hypot(a - X, c - Y); };
  if (oveja.visible && dist(oveja.position.x, oveja.position.y + 22, oveja.position.z) < 58) return contar(); if (vuelo) return; const i = actual();
  if (i && !i.ok && cerca) { const [x, y, z] = LUG[i.j]; if (i.honda) { const l = i.honda.map((h, k) => [k, (h.g.getWorldPosition(v3), dist(v3.x, v3.y + 30, v3.z))]).sort((a, c) => a[1] - c[1])[0]; if (l[1] < 46) i.toca(l[0]); return; } if (dist(x + 36, y + 56, z - 12) < 110) { i.aprieta ? i.aprieta(true) : i.toca(); } return; }
  const l = W.islas.filter(q => !q.ok).map(q => [q.j, dist(LUG[q.j][0], LUG[q.j][1] + 30, LUG[q.j][2])]).sort((a, c) => a[1] - c[1])[0]; if (intro && l && l[0] === en && l[1] < 110) { intro = false; cerca = true; return pintar(true); } if (l && l[1] < 110) { intro = false; if (l[0] === en) { cerca = true; pintar(); } else ir(l[0]); } else if (hechas() === 5 && dist(...LUNA) < 130) despertar(); else { yo.p.brincar(); voz("tic"); }
});

// ---- Cuadro a cuadro ----
let ant = performance.now();
function cuadro(ms) {
  requestAnimationFrame(cuadro); if (document.hidden) { ant = ms; return; } const real = Math.min(.25, (ms - ant) / 1000), dt = Math.min(.1, real), t = ms / 1000, pul = Mu.pulso(), beat = pul ? pul.f : null; calidad.cuadro(ms - ant); if (calidad.toca()) R.shadowMap.needsUpdate = true; ant = ms;
  if (vuelo) { const q = vuelo, k = Math.min(1, (ms - q.t0) / q.ms), e = suave(Math.max(0, k)), [x, y, z, a] = q.a, alto = Math.max(50, 90 - Math.abs(y - q.de.y) * .2); P.x = mezcla(q.de.x, x, e) + Math.sin(k * PI) * (x > q.de.x ? -26 : 26); P.y = mezcla(q.de.y, y, e) + Math.sin(k * PI) * alto; P.z = mezcla(q.de.z, z, e) + Math.sin(k * PI) * 46; P.a = mezcla(q.de.a, a, e); P.g = q.vuelta ? e * PI * 2 : Math.sin(k * PI) * .3 * (x > q.de.x ? -1 : 1); if (k >= 1) { P.g = 0; q.si(); } }
  const sueno = modo === "sueno" || modo === "luna";
  if (yo) { const n = yo.p.n; if (sueno) { const [ix, , iz] = LUG[Math.max(0, en)], f = P.lx !== undefined && !vuelo; n.position.set(f ? ix + P.lx : P.x, P.y + (P.alza || 0) + (vuelo || quieto ? 0 : Math.max(0, Math.sin(t * 1.5)) * 5), f ? iz + P.lz : P.z); n.rotation.set(0, P.a, P.g); n.scale.setScalar(.86 * (modo === "luna" && W.luna.userData.abre ? Math.max(.01, 1 - (ms - W.luna.userData.abre) / 1000) : 1)); } else { const s = modo === "fin" || (modo === "frascos" && antes === "fin"); n.scale.setScalar(.84); if (s) { n.position.set(0, 32, 4); n.rotation.set(0, 0, 0); } else { n.position.set(0, 27, 22); n.rotation.set(-.62, 0, 0); } if (modo === "pieza" && yo.p.siente() === null) yo.p.sentir("sueno", 2500, false); } yo.p.mover(t, dt, sueno ? P.camina || 0 : 0, sueno ? beat : null, quieto || modo === "pieza" || modo === "duerme", 0); alcoba.children[2].visible = !(modo === "fin" || modo === "frascos" && antes === "fin"); }
  if (W?.raiz.visible) {
    for (const i of W.islas) { i.n.position.y = LUG[i.j][1] + (quieto || i.j === en ? 0 : Math.sin(t * .8 + i.j * 1.9) * 5); i.cuadro(t, dt, beat); i.f.visible = !i.ok && !(i.j === en && cerca); i.f.position.set(0, 150 + (quieto ? 0 : Math.sin(t * 2.2 + i.j) * 7), 0); i.f.scale.setScalar(8 + Math.sin(t * 3 + i.j) * 1.2); }
    W.luna.rotation.y = quieto ? 0 : Math.sin(t * .4) * .2; const ab = W.luna.userData.abre; W.luna.scale.setScalar(ab ? 1 + Math.min(1, (ms - ab) / 900) * .7 : 1 + (hechas() === 5 && !quieto ? Math.sin(t * 3) * .04 : 0)); W.chispas.forEach((q, i) => { if (!q.visible) return; const k = Math.min(1, (ms - q.userData.t0) / 2200), e = suave(k), a = i * 1.257 + t * .5, [x, y, z] = q.userData.de; q.position.set(mezcla(x, LUNA[0] + Math.sin(a) * 118, e), mezcla(y, LUNA[1] + Math.cos(a) * 118, e) + Math.sin(k * PI) * 60, mezcla(z, LUNA[2], e)); });
    for (const s of W.sueltos) { const a = s.a + (quieto ? 0 : t * s.v), arriba = S.w === 4 ? (s.y + t * 26) % 900 - 60 : s.y + (quieto ? 0 : Math.sin(t * .9 + s.i) * 16); s.o.position.set(Math.sin(a) * s.r, arriba, -260 + Math.cos(a) * s.r * .55 - arriba * .2); s.o.rotation.set(0, S.w === 0 ? a + (s.v > 0 ? 0 : PI) : S.w === 3 || S.w === 5 ? 0 : t * .6 + s.i, S.w === 4 || S.w === 2 ? t * .7 + s.i : 0); }
    if (modo === "sueno") { if (!oveja.visible && ms > Ov.prox && !vuelo) { oveja.visible = true; Ov.t0 = ms; Ov.ya = false; Ov.lado *= -1; Ov.y = .12 + Math.random() * .3; } if (oveja.visible) { const dur = quieto ? 7000 : 5200, k = (ms - Ov.t0) / dur, f = .5 * V.d * Math.tan(cam.fov * PI / 360) * 2 * Math.min(cam.aspect * ancho / innerWidth, 1.1), x = (k * 2 - 1) * (f + 40) * Ov.lado, sale = Ov.ya ? Math.max(0, 1 - (ms - Ov.t1) / 500) : 1; oveja.position.set(V.x + x, V.y + V.h * (Ov.y - .1) + Math.abs(Math.sin(k * PI * 4)) * V.h * .13 + (Ov.ya ? (1 - sale) * 60 : 0), V.z + 10); oveja.rotation.y = Ov.lado > 0 ? .25 : PI - .25; oveja.scale.setScalar(Math.max(.01, V.h / 290 * sale)); if (k >= 1 || sale <= 0) { oveja.visible = false; Ov.prox = ms + 3500 + Math.random() * 5000; } } }
  }
  encuadrar(real); R.render(mundo, cam);
}
armar(); for (const i of W.islas) i.n.userData.j = i.j; cielo(["#171B45", "#3A3A78", "#7A6FB0"]); pintar(); medir(); requestAnimationFrame(cuadro); lugar("sueno", $("#sonido"));
cargarLiviano().then(g => { G = g; yo = { p: hacerPersonaje(G, d) }; mundo.add(yo.p.n); for (const i of W.islas) i.persona?.(G); }).catch(e => console.error(e));
window.__s = { get S() { return S; }, get W() { return W; }, get modo() { return modo; }, get en() { return en; }, get vuelo() { return !!vuelo; }, get listo() { return !!yo; }, get cerca() { return cerca; }, get ovejas() { return ovejas; }, oveja, Ov, pantalla, enlace, info: () => ({ ms: Math.round(calidad.ms), tri: R.info.render.triangles, dib: R.info.render.calls }) };
