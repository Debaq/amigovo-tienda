// La mudanza: el que criaste en la web arma su maleta y se va al aparato. Por cable, por WiFi, o de mentira para ver cómo es.
import * as T from "./lib/three.js";
import { torno, bola, cono, tubo, monton, azarDe } from "./formas.js";
import { cargarLiviano, hacerPersonaje } from "./personaje.js";
import { nuevo, decodificar, colorDe } from "./diseno.js";
import { esc, lee, guarda, confeti, quienEs } from "./comun.js";
import { codigo, corto, rasgos } from "./mudanza-codigo.js";
import { suya, notasDe, cantar } from "./cancion.js";
import { sePuede, conectar } from "./aparato.js";
import { voz } from "./sonido.js";
import { vigilante, fina } from "./calidad.js";
import { caracter, anota, nacer } from "./vida.js";
import { lugar, musica as Mu } from "./lugar.js";
const $ = s => document.querySelector(s), PI = Math.PI, quieto = matchMedia("(prefers-reduced-motion: reduce)").matches, suave = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
const mio = decodificar(lee("amigovo.diseno", "") || ""); if (mio) nacer(); const d = mio || nuevo("Yema"); if (!d.nombre) { const q = quienEs(d); if (q !== "Tu Amigovo") d.nombre = q; }
const nombre = corto(d.nombre), quien = nombre || "Tu Amigovo", gen = caracter(d.gen), cancion = mio ? suya() : null, COD = codigo(d, gen, cancion);

// ---- La escena: a la izquierda la isla, a la derecha un velador con el aparato ----
const lienzo = $("#banco"), caja = $("#tarjeta"); let R; try { R = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true }); } catch { caja.innerHTML = '<h1>La mudanza</h1><p>Este equipo no puede mostrarla en 3D.</p>'; throw Error("sin 3D"); }
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; const mundo = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, 20, 5000), sol = new T.DirectionalLight("#FFE2C4", 2.2); sol.position.set(-240, 620, 480); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -420, right: 420, top: 420, bottom: -320, near: 100, far: 1500 }); sol.shadow.bias = -.0014; sol.shadow.normalBias = 1.6; mundo.add(new T.HemisphereLight("#EFE8FF", "#8C7FA8", 1.9), sol);
const B = bola(16, 10), b = bola(8, 5), Tb = tubo(20), K = cono(14), C = new T.BoxGeometry(1, 1, 1), cubo = (M, c, p, s, g) => M.pon(C, c, p, s, g, true), az = azarDe(7);
{ const M = monton(); M.pon(torno([[.001, -70], [60, -52], [112, -16], [122, -4], [118, 0], [.001, 0]], 30), "#7FBF83", [-150, 0, 0], 1); M.pon(torno([[.001, -71], [58, -54], [110, -18]], 30), "#9A6B47", [-150, -1, 0], [1.02, 1, 1.02]);
  M.pon(Tb, "#8A5A33", [-216, 0, -46], [7, 46, 7]); for (const [x, y, z, r] of [[-216, 74, -46, 34], [-238, 60, -38, 22], [-196, 62, -52, 24]]) M.pon(B, "#4FA06B", [x, y, z], r); for (let i = 0; i < 16; i++) { const a = az() * 6.3, r = 40 + az() * 66, x = -150 + Math.sin(a) * r, z = Math.cos(a) * r; M.pon(Tb, "#4E8A68", [x, 0, z], [.9, 7, .9]); M.pon(b, ["#FF7A5C", "#FFC247", "#F7A8BC", "#FFFDF9"][i % 4], [x, 8, z], [3.4, 2, 3.4]); }
  for (const [x, y, r] of [[-22, -3, 19], [22, -1, 16], [60, 0, 14]]) M.pon(torno([[.001, -16], [.7, -10], [1, -2], [.96, 0], [.001, 0]].map(([a, h]) => [a * r, h]), 16), "#CFC4E8", [x, y, 18], 1); // las piedras del camino
  M.pon(torno([[.001, -12], [104, -12], [108, -9], [108, -3], [104, 0], [.001, 0]], 40), "#A86F45", [162, 0, 0], 1); M.pon(Tb, "#8A5A33", [162, -150, 0], [13, 140, 13]); M.pon(torno([[74, 0], [74, 1.2], [.001, 1.4]], 40), "#F7E3C8", [162, 0, 0], 1);
  M.pon(Tb, "#FFC247", [226, 0, -50], [19, 5, 19]); M.pon(Tb, "#FFC247", [226, 5, -50], [2.6, 92, 2.6]); M.pon(torno([[34, 0], [20, 40], [18, 40], [32, 0]], 22), "#FFE9BE", [226, 92, -50], 1); for (const [y, c, g] of [[0, "#6B4BB8", .2], [9, "#2FA8A2", -.15]]) { cubo(M, c, [100, y + 4.5, -58], [52, 9, 38], [0, g, 0]); cubo(M, "#FFFDF9", [100 + Math.cos(g) * 2, y + 4.5, -57], [50, 6, 38], [0, g, 0]); }
  mundo.add(M.malla()); const E = monton(); for (let i = 0; i < 60; i++) { const a = -1.3 + az() * 2.6; E.pon(b, i % 5 ? "#DCD6FF" : "#FFE9A8", [Math.sin(a) * 1500, 120 + az() * 900, -1100 - Math.cos(a) * 200], 2 + az() * 3.4); } const e = new T.Mesh(E.malla().geometry, new T.MeshBasicMaterial({ vertexColors: true })); mundo.add(e); }
// La maleta y lo que va adentro
const maleta = new T.Group(), tapa = new T.Group(); mundo.add(maleta); { const M = monton(), N = monton(); cubo(M, "#D9773F", [0, 8, 0], [52, 16, 34]); cubo(M, "#FFE0D6", [0, 16.3, 0], [46, .8, 28]); for (const s of [-15, 15]) cubo(M, "#7A4A2E", [s, 8, 0], [6, 16.6, 34.8]); cubo(N, "#D9773F", [0, 4, 17], [52, 8, 34]); for (const s of [-15, 15]) { cubo(N, "#7A4A2E", [s, 4, 17], [6, 8.6, 34.8]); cubo(N, "#FFC247", [s, 1, 34.6], [5, 6, 1.6]); } N.pon(new T.TorusGeometry(8, 1.8, 6, 14, PI), "#7A4A2E", [0, 4, 34], 1, [PI / 2, 0, 0]); maleta.add(M.malla()); tapa.add(N.malla()); tapa.position.set(0, 16, -17); maleta.add(tapa); }
const COSAS = { nombre: M => { cubo(M, "#FFFDF9", [0, 0, 0], [30, 17, 3]); M.pon(b, "#FF7A5C", [-10, 0, 2], [2.4, 2.4, 1]); cubo(M, "#2B2640", [3, 3, 1.7], [15, 2, .6]); cubo(M, "#2B2640", [1, -3, 1.7], [11, 2, .6]); }, cara: M => { cubo(M, "#14112A", [0, 0, 0], [24, 24, 4]); for (const s of [-5.4, 5.4]) M.pon(B, colorDe(d, "cara"), [s, 2, 2], [3.4, 4.6, 1]); }, caracter: M => { M.pon(B, "#FF6F91", [-5, 3, 0], [7.6, 7.6, 5]); M.pon(B, "#FF6F91", [5, 3, 0], [7.6, 7.6, 5]); M.pon(K, "#FF6F91", [0, 1, 0], [11.6, 15, 5], [PI, 0, 0]); }, cancion: M => { for (const s of [-7, 7]) { M.pon(B, "#FFC247", [s, -8, 0], [5, 4, 3.4]); M.pon(Tb, "#FFC247", [s + 4, -8, 0], [1.2, 19, 1.2]); } cubo(M, "#FFC247", [4, 11, 0], [15.4, 4, 2.4]); } };
const cosas = Object.fromEntries(Object.entries(COSAS).map(([k, f], i) => { const M = monton(), g = new T.Group(); f(M); g.add(M.malla()); mundo.add(g); return [k, { g, i, k: 0, va: false }]; }));
const chispas = Array.from({ length: 26 }, (_, i) => { const m = new T.Mesh(b, new T.MeshBasicMaterial({ color: ["#FFC247", "#FFFDF9", colorDe(d, "cara")][i % 3], transparent: true })); m.visible = false; mundo.add(m); return m; });
let tope = fina; const calidad = vigilante({ sombras(n) { R.shadowMap.autoUpdate = false; if (n === 2) sol.castShadow = false; }, nitidez(n) { tope = n; medir(); } });
let cerca = 0; const mezcla = (a, c) => a + (c - a) * suave(cerca); // de cerca se lee la pantalla del aparato
function medir() { const w = innerWidth, h = innerHeight, lado = w >= 860, W = lado ? w - 424 : w, t = lado ? 0 : Math.min(h * .6, caja.offsetHeight + 22), libre = Math.max(h * .32, h - t - 56), cs = Math.tan(cam.fov * PI / 360); R.setPixelRatio(Math.min(devicePixelRatio, tope)); R.setSize(w, h, false); cam.aspect = w / h; const z = Math.max(mezcla(560, 232) * w / W / (2 * cs * cam.aspect), mezcla(270, 168) * h / libre / (2 * cs)) + 40; const cx = mezcla(0, 140), cy = mezcla(52, 58); cam.position.set(cx, cy + 8 + z * .2, z * .98); cam.lookAt(cx, cy, 0); cam.setViewOffset(w, h, Math.round((w - W) / 2), Math.round(h / 2 - (56 + libre / 2)), w, h); cam.updateProjectionMatrix(); } addEventListener("resize", medir); new ResizeObserver(medir).observe(caja);

// ---- Lo que muestra la pantalla del aparato ----
function partir(c, t, ancho) { const l = []; let s = ""; for (const p of t.split(" ")) { if (c.measureText(s + " " + p).width > ancho && s) { l.push(s); s = p; } else s = s ? s + " " + p : p; } return [...l, s]; }
const negra = c => { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = "#07060F"; c.fillRect(0, 0, 512, 512); };
const pregunta = (c, otro) => { negra(c); c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillStyle = "#FF9628"; c.font = "700 46px ui-monospace,monospace"; c.fillText("Llegó alguien", 34, 72); c.fillRect(34, 92, 444, 5); c.fillStyle = "#FFEECD"; c.font = "600 38px ui-monospace,monospace"; partir(c, otro ? `¿Le pones el nombre, la cara y la canción de ${nombre || "alguien"}? Lo que aprendió no se borra.` : `${nombre || "Alguien"} quiere vivir aquí. ¿Lo dejas entrar?`, 448).slice(0, 7).forEach((l, i) => c.fillText(l, 34, 150 + i * 45)); c.fillStyle = "#9A9AAC"; c.fillRect(34, 440, 444, 3); c.font = "700 40px ui-monospace,monospace"; c.fillText("sí", 34, 486); c.textAlign = "right"; c.fillText("no", 478, 486); };

// ---- Estado ----
let modo = "maleta", yo = null, el = null, paso = null, aparato = null, otro = "", dicho = "", turno = 0; const lista = new Set(), DE = { x: -150, z: 30 }, A = { x: 92, z: 44 }, pos = { ...DE, a: .25, y: 0, e: 1, anda: 0 };
const r5 = Object.entries(rasgos(gen)).map(([k, v]) => [k, v - ({ Mimoso: .575, "Glotón": .475 }[k] || .5)]).sort((a, c) => c[1] - a[1]), MALETA = { nombre: ["Su nombre", esc(nombre || "Todavía no tiene")], cara: ["Su cara", `${{ tierno: "Tierna", feliz: "Feliz", travieso: "Traviesa", robot: "De robot", sorpresa: "De sorpresa", calma: "En calma" }[d.cara]}${d.cascaron === "pinguino" ? ", con pico" : ""}`], caracter: ["Su carácter", `${r5[0][0]} y ${r5[1][0].toLowerCase()}`], cancion: ["Su canción", cancion ? "La que le compusiste" : "No tiene: allá inventa"] };
const bot = (a, t, f = 1) => `<button class="boton ${f ? "f" : "b"}" data-a="${a}">${t}</button>`;
function html() {
  if (modo === "maleta") { const n = lista.size; return `<h1>La mudanza</h1><p role="status">${dicho || (n === 4 ? "Está todo. Ya se puede ir." : mio ? `${esc(quien)} se va a vivir al aparato. Toca cada cosa para guardarla.` : "Yema te muestra cómo es. Toca cada cosa para guardarla.")}</p><div class="mu-c">${Object.entries(MALETA).map(([k, [t, q]]) => `<button data-m="${k}" aria-pressed="${lista.has(k)}">${t}<small>${q}</small></button>`).join("")}</div>${n === 4 ? `<div class="ta-b">${bot("cerrar", "Cerrar la maleta")}</div>` : ""}`; }
  if (modo === "camino") return `<h1>¿Por dónde se va?</h1>${mio ? `<p>Con un teléfono, por WiFi. Con un computador, por el cable.</p><div class="ta-b">${bot("wifi", "Por WiFi")}${sePuede() ? bot("cable", "Por cable", 0) : ""}${bot("prueba", "Verlo sin el aparato", 0)}</div>` : `<p>Cuando tengas el tuyo va a poder irse de verdad. Por ahora mira cómo es.</p><div class="ta-b">${bot("prueba", "Verlo sin el aparato")}<a class="boton b" href="crear.html?nuevo">Buscar mi huevo</a></div>`}<p class="ta-n">En la isla también se queda. Lo que cambie allá no vuelve para acá.</p>`;
  if (modo === "wifi") return `<h1>Por WiFi</h1><ol class="mu-p"><li>En el aparato, abre el menú y elige <b>Recibir a alguien</b>. Te muestra una red y su clave.</li><li>Copia su código, por si acaso.<div class="mu-k"><input readonly value="${COD}" aria-label="Su código">${bot("copia", dicho || "Copiar", 0)}</div></li><li>Conecta este teléfono a esa red, desde los ajustes de WiFi, y vuelve aquí.</li><li>Haz que pase y contesta en el aparato.</li></ol><div class="ta-b"><a class="boton f" data-pasa href="http://192.168.4.1/#mudanza=${COD}" target="_blank" rel="noopener">Hacerlo pasar</a>${bot("atras", "Volver", 0)}</div><p class="ta-n">Si al conectarte se abre sola una ventana del Amigovo, sirve igual: pega ahí el código, en Ajustes. Si el aparato ya usa el WiFi de tu casa, entra por <a href="http://amigovo.local/#mudanza=${COD}" target="_blank" rel="noopener">amigovo.local</a>.</p>`;
  if (modo === "cable") return `<h1>Por cable</h1><p role="status">${dicho || "Enchúfalo al computador con un cable que pase datos y elígelo en la lista."}</p><div class="ta-b">${bot("busca", "Buscarlo")}${bot("atras", "Volver", 0)}</div>`;
  if (modo === "ocupado") return `<h1>Ahí ya vive ${esc(otro)}</h1><p>Si sigues, va a tomar el nombre, la cara y la canción de ${esc(quien)}. Lo que ${esc(otro)} aprendió, su edad y su carácter no se tocan.</p><div class="ta-b">${bot("sigue", "Seguir")}${bot("suelta", "Mejor no", 0)}</div>`;
  if (modo === "anda") return `<h1>Va en camino</h1><p>Lleva la maleta cerrada con las dos correas.</p>`;
  if (modo === "pregunta") return `<h1>Toca la puerta</h1><p role="status">En su pantalla dice: <b>${otro ? `¿Le pones el nombre, la cara y la canción de ${esc(quien)}?` : `${esc(quien)} quiere vivir aquí. ¿Lo dejas entrar?`}</b> ${aparato ? "Contesta ahí, con sus botones." : "Estos son sus tres botones."}</p>${aparato ? "" : `<div class="mu-b"><button data-a="si">Sí</button><button data-a="talvez">Tal vez</button><button data-a="no">No</button></div>`}`;
  if (modo === "entra") return `<h1>Adentro</h1><p>Está buscando dónde dejar la maleta.</p>`;
  if (modo === "vive") return `<h1>${esc(quien)} ya vive ahí</h1><p role="status">${turno === "real" ? "Llegó con su nombre, su cara y su canción." : "Así se va a ver. Con el aparato de verdad, lo tienes en la mano."}</p><div class="ta-b">${bot("canta", "Que cante")}${turno === "real" ? '<a class="boton b" href="index.html#casa">Volver a la isla</a>' : `${bot("otra", "Repetir", 0)}<a class="boton b" href="index.html#feria">Elegir el mío</a>`}</div>`;
  return `<h1>Se quedó afuera</h1><p role="status">${dicho}</p><div class="ta-b">${bot("otra", "Intentarlo de nuevo")}<a class="boton b" href="index.html#casa">Volver a la isla</a></div>`;
}
function pintar(foco) { const f = document.activeElement?.closest?.("#tarjeta") && Object.entries(document.activeElement.dataset)[0]; caja.innerHTML = html(); if (f) caja.querySelector(`[data-${f[0]}="${f[1]}"]`)?.focus({ preventScroll: true }); if (foco) { const t = caja.querySelector("h1"); t.tabIndex = -1; t.focus({ preventScroll: true }); } caja.scrollTop = 0; }
const ir = (m, t = "") => { modo = m; dicho = t; pintar(true); };
// Un tramo: f va de 0 a 1 en ms; después sigue
const tramo = (ms, f) => new Promise(si => { paso = { t0: performance.now(), ms: quieto ? Math.min(ms, 250) : ms, f, si }; });
const espera = ms => new Promise(s => setTimeout(s, ms));
function canta(p) { const n = cancion ? [...cancion.slice(0, 16)].map(Number) : [1, 0, 3, 0, 5, 0, 6, 5, 3, 0, 5, 0, 1, 0, 0, 0]; Mu.bajar(5, .12); n.forEach((x, i) => x && setTimeout(() => { cantar(x); p?.brincar(); }, i * 288)); p?.sentir("feliz", 4700); }

async function guardar(k) {
  const c = cosas[k]; if (lista.has(k)) { lista.delete(k); c.va = false; c.k = 0; dicho = ""; voz("tic"); pintar(); return; } lista.add(k); c.va = true; c.k = 0;
  if (k === "nombre") { voz("nombre", nombre || "amigo"); yo?.p.sentir("feliz", 1600); } if (k === "cara") { yo?.p.sentir(d.cara, 1800); voz("tic"); } if (k === "caracter") { yo?.p.sentir(r5[0][0] === "Miedoso" ? "triste" : r5[0][0] === "Mimoso" ? "amor" : "travieso", 1800); voz("feliz"); } if (k === "cancion") { if (cancion) notasDe(cancion).slice(0, 6).forEach((n, i) => setTimeout(() => cantar(n), i * 210)); else voz("no"); yo?.p.sentir("feliz", 1800); }
  dicho = ""; pintar();
}
async function viajar() { // camina con la maleta hasta el aparato
  ir("anda"); voz("nace"); el && (el.pinta = negra); await tramo(3000, k => { pos.x = DE.x + (A.x - DE.x) * k; pos.z = DE.z + (A.z - DE.z) * k; pos.a = k < .94 ? PI / 2 : 1.1; pos.anda = k < .97 ? 1 : 0; pos.y = Math.max(0, Math.sin(Math.max(0, (pos.x + 46) / 118) * PI * 3)) * (pos.x > -46 && pos.x < 72 ? 16 : 0); }); pos.anda = 0; pos.y = 0;
  for (let i = 0; i < 2; i++) { voz("golpe"); yo?.p.brincar(); await espera(260); }
}
async function entrar() { ir("entra"); voz("orden"); el.pinta = c => { negra(c); const k = performance.now() / 120; c.fillStyle = colorDe(d, "cara"); for (let i = 0; i < 9; i++) c.fillRect(256 + Math.sin(k + i * .7) * 150 * (i / 9) - 9, 256 + Math.cos(k + i * .7) * 150 * (i / 9) - 9, 18, 18); }; lanzar(); await tramo(1500, k => { const e = suave(k); pos.x = A.x + (162 - A.x) * e; pos.z = A.z + (34 - A.z) * e; pos.y = Math.sin(k * PI) * 60 + 50 * e; pos.e = Math.max(.01, 1 - e); }); pos.e = 0; el.pinta = null; el.sentir("feliz", 3200); voz("feliz"); confeti(document.body, [colorDe(d, "cuerpo"), "#FFC247", "#FF7A5C", "#8FD6A6"]); ir("vive"); setTimeout(() => modo === "vive" && canta(el), 900); }
function volver() { Object.assign(pos, { ...DE, a: .25, y: 0, e: 1, anda: 0 }); if (el) el.pinta = negra; soltar(); }
function soltar() { aparato?.cerrar(); aparato = null; }
let t0c = -9e9; const lanzar = () => t0c = performance.now();

async function buscar() {
  soltar(); let f; try { dicho = "Buscándolo…"; pintar(); aparato = await conectar(); f = await aparato.ficha(); } catch (e) { soltar(); return ir("cable", e.name === "NotFoundError" ? "" : e.antiguo ? "Su versión todavía no sabe recibir a nadie." : "No contestó. Revisa el cable, que no tenga otra página abierta, y prueba otra vez."); }
  const [a, c] = f.version.split(".").map(Number); if (!a && c < 4) { soltar(); return ir("cable", `Tiene la versión ${esc(f.version)}, que todavía no sabe recibir a nadie.`); }
  otro = f.etapa === "huevo" ? "" : f.nombre || "alguien"; if (otro) return ir("ocupado"); pasar();
}
async function pasar() {
  await viajar(); el.pinta = c => pregunta(c, otro); ir("pregunta"); turno = aparato ? "real" : "prueba"; if (!aparato) return; let e; try { e = await aparato.mudanza(COD); while (e === "espera") { await espera(700); e = await aparato.mudanza(); } } catch { e = "corte"; }
  if (e === "si") { soltar(); guarda("amigovo.mudado", Date.now()); anota("Se fue a vivir al aparato. En la isla también se queda."); return entrar(); } afuera(e === "corte" ? "Se cortó la conexión. Mira su pantalla: si alcanzaste a decir que sí, ya está adentro." : e === "mala" ? "El código no llegó entero." : "En el aparato dijeron que no, o nadie contestó.");
}
async function afuera(t) { soltar(); el.pinta = negra; voz("no"); yo?.p.sentir("triste", 2600, false); ir("fuera", t); }
caja.onclick = e => {
  if (e.target.closest("[data-pasa]")) { anota("Lo mandaste al aparato por WiFi."); return; } const q = e.target.closest("button")?.dataset; if (!q) return; if (q.m) return guardar(q.m); const a = q.a;
  if (a === "cerrar") { voz("golpe"); yo?.p.brincar(); ir("camino"); } if (a === "wifi" || a === "cable") { voz("tic"); ir(a); } if (a === "atras") { voz("tic"); ir("camino"); } if (a === "prueba") { soltar(); otro = ""; pasar(); } if (a === "busca") buscar(); if (a === "sigue") pasar(); if (a === "suelta") { soltar(); ir("camino"); } if (a === "otra") { volver(); ir("camino"); } if (a === "canta") canta(el);
  if (a === "si") entrar(); if (a === "no") afuera("Le dijeron que no. Se sentó sobre la maleta a esperar."); if (a === "talvez") { voz("hipo"); yo?.p.sentir("sorpresa", 1600); caja.querySelector("[role=status]").textContent = "Un tal vez no abre la puerta. Decide."; }
  if (a === "copia") { const i = caja.querySelector(".mu-k input"); i.select(); (navigator.clipboard?.writeText(COD) || Promise.reject()).then(() => { dicho = "Copiado"; pintar(); }, () => { document.execCommand?.("copy"); dicho = "Copiado"; pintar(); }); }
};
addEventListener("pagehide", soltar);

// ---- Cuadro a cuadro ----
let ant = performance.now(), cierra = 0;
function cuadro(ms) {
  requestAnimationFrame(cuadro); if (document.hidden) { ant = ms; return; } const real = Math.min(.5, (ms - ant) / 1000), dt = Math.min(.1, real), t = ms / 1000, pul = Mu.pulso(), beat = pul ? pul.f : null; calidad.cuadro(ms - ant); if (calidad.toca()) R.shadowMap.needsUpdate = true; ant = ms;
  const quiere = /pregunta|entra|vive/.test(modo) || modo === "fuera" ? 1 : 0; if (cerca !== quiere) { cerca = quieto ? quiere : quiere ? Math.min(1, cerca + real * .9) : Math.max(0, cerca - real * 1.4); medir(); }
  if (paso) { const p = paso, k = Math.min(1, (ms - p.t0) / p.ms); p.f(Math.max(0, k)); if (k >= 1) { paso = null; p.si(); } }
  const lleva = modo !== "maleta"; cierra += ((lleva ? 1 : 0) - cierra) * (1 - Math.exp(-real * 9)); tapa.rotation.x = -2 * (1 - cierra); const s = Math.max(.01, pos.e); maleta.scale.setScalar(s); maleta.position.set(pos.x + Math.cos(pos.a) * 58 * s, pos.y + (pos.anda ? 14 + Math.abs(Math.sin(t * 9)) * 5 : 0), pos.z + 22 - Math.sin(pos.a) * 30 * s);
  for (const k in cosas) { const c = cosas[k]; c.k = Math.min(1, c.k + real * 1.7); const e = suave(c.k), a = -1.05 + c.i * .7, x0 = DE.x + Math.sin(a) * 92, y0 = 112 + Math.cos(a) * 42, mx = maleta.position.x, mz = maleta.position.z; if (c.va) { c.g.position.set(x0 + (mx - x0) * e, y0 + (14 - y0) * e + Math.sin(c.k * PI) * 30, 20 + (mz - 20) * e); c.g.scale.setScalar(Math.max(.01, 1 - e * .5)); } else { c.g.position.set(x0, y0 + (quieto ? 0 : Math.sin(t * 2 + c.i * 1.7) * 4), 20); c.g.scale.setScalar(Math.max(.01, e)); } c.g.visible = !(lleva && c.va); c.g.rotation.y = quieto ? 0 : Math.sin(t * 1.1 + c.i) * .4; }
  const kc = (ms - t0c) / 1700; chispas.forEach((m, i) => { const k = kc * 1.5 - i / 52; m.visible = k > 0 && k < 1; if (!m.visible) return; m.position.set(162 + Math.sin(i * 2.4 + k * 5) * 80 * (1 - k), 60 + Math.cos(i * 1.9 + k * 4) * 70 * (1 - k), 40 + 30 * (1 - k)); m.scale.setScalar(4.5 * Math.sin(k * PI)); });
  if (yo) { const n = yo.p.n; n.visible = pos.e > .02; n.scale.setScalar(.9 * s); n.position.set(pos.x, pos.y, pos.z); n.rotation.y = pos.a; yo.p.mover(t, dt, pos.anda, beat, quieto); } if (el) { el.n.position.set(162, 1, 4); el.n.rotation.y = -.16; el.mover(t, dt, 0, modo === "vive" ? beat : null, quieto, modo === "vive" ? .5 : 0); } R.render(mundo, cam);
}
pintar(); medir(); requestAnimationFrame(cuadro); lugar("mudanza", $("#sonido"));
cargarLiviano().then(G => { el = hacerPersonaje(G, d); el.pinta = negra; el.n.scale.setScalar(.9); mundo.add(el.n); yo = { p: hacerPersonaje(G, d) }; mundo.add(yo.p.n); yo.p.sentir("feliz", 1600); }).catch(e => console.error(e));
window.__m = { COD, get modo() { return modo; }, get yo() { return yo; }, get el() { return el; }, set aparato(a) { aparato = a; }, pasar, buscar, info: () => ({ ms: Math.round(calidad.ms), tri: R.info.render.triangles, dib: R.info.render.calls }) };
