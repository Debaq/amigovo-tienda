// La entrada de la web: una isla que se recorre con tu amigovo. Cada sección es un lugar.
import * as T from "./lib/three.js";
import { LUGARES, PERDIDOS, RADIO, ARBOLES, terreno, nota, nube, disco } from "./isla.js";
import { monton, engranaje, bola } from "./formas.js";
import { cargarLiviano, hacerPersonaje } from "./personaje.js";
import { hacerHuevo } from "./motor.js";
import { PERSONAJES, HUEVOS, nuevo, decodificar } from "./diseno.js";
import { FORMATOS, pesos, desde } from "./precios.js";
import { esc, lee, guarda, corazones, confeti, quienEs } from "./comun.js";
import { voz } from "./sonido.js";
import { vigilante, fina } from "./calidad.js";
import { crearVisitas, leerVisita, quien } from "./visitas.js";
import { crearComponer, cargarSuya } from "./cancion.js";
import { crearEscondidas } from "./escondidas.js";
import { crearCasa, hacerCasa } from "./casa.js";
import { caracter, jugo } from "./vida.js";
import { E, estacion, viene, tiene, halla } from "./epoca.js";
import { cosa as hacerCosa, obra as hacerObra, clima, guirnalda, fuegos, sitios } from "./fiestas.js";
import { enmarcar, guardarFoto, verFoto } from "./album.js";
import { lugar as prepararLugar, abrirRocola, musica as Mu } from "./lugar.js";

const $ = s => document.querySelector(s), entre = (v, a, b) => Math.max(a, Math.min(b, v)), quieto = matchMedia("(prefers-reduced-motion: reduce)").matches, CLAVES = Object.keys(LUGARES), MUS = Mu.MUSICOS, TODOS = Object.keys(MUS).length;
$$desde(); function $$desde() { document.querySelectorAll("[data-desde]").forEach(n => n.textContent = pesos(desde)); }

// ---- La escena ----
const lienzo = $("#mundo"); let R; try { R = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true }); } catch { location.replace("pagina.html"); throw Error("sin 3D"); }
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
const mundo = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, 20, 7000), hemi = new T.HemisphereLight("#FFF6EA", "#8C9CC0", 2); mundo.add(hemi);
const sol = new T.DirectionalLight("#FFE6BF", 2.5); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -520, right: 520, top: 520, bottom: -520, near: 50, far: 1900 }); sol.shadow.bias = -.0012; sol.shadow.normalBias = 2.2; mundo.add(sol, sol.target); if (estacion === "invierno") { sol.color.set("#EAF0FF"); hemi.color.set("#E6F0FF"); } if (estacion === "otono") sol.color.set("#FFD29A");
mundo.add(terreno());
const nubes = Array.from({ length: 7 }, (_, i) => { const n = nube(); n.position.set(-1500 + i * 480, 330 + i * 67 % 200, -1150 + i * 311 % 900); n.scale.setScalar(.9 + i % 3 * .4); mundo.add(n); return n; });
const rueda = (() => { const M = monton(); M.pon(engranaje(14), "#FFC247", [0, 0, 0], 46, [0, 0, 0], true); const m = M.malla({ roughness: .5 }); m.position.set(LUGARES.piezas.x + 40, 168, LUGARES.piezas.z + 10); mundo.add(m); return m; })();
const ondas = Array.from({ length: 3 }, (_, i) => { const m = new T.Mesh(new T.TorusGeometry(1, .012, 5, 48), new T.MeshBasicMaterial({ color: "#E9FAFF", transparent: true })); m.rotation.x = Math.PI / 2; m.position.set(LUGARES.lago.x - 50 + i * 46, 4, LUGARES.lago.z - 40 + i * 52 % 80); mundo.add(m); return m; });
const BOTONES = [["Sí", "#8FD6A6", 659], ["Tal vez", "#FFC247", 523], ["No", "#FF7A5C", 392]].map(([n, c, f], i) => { const M = monton(); M.pon(disco(28), c, [0, 12, 0], [27, 12, 27]); const m = M.malla({ emissive: new T.Color(c), emissiveIntensity: 0 }); m.position.set(LUGARES.lago.x - 62 + i * 62, 2, LUGARES.lago.z + 88 - (i === 1 ? 24 : 0)); mundo.add(m); return { n, c, f, m, luz: 0 }; });
// ---- La época: lo que cae, lo que se busca y lo que se arma ----
const caen = clima(estacion, mundo, quieto), Ob = hacerObra(E), cosas = {}; let fiestaE = null; Ob.n.position.set(LUGARES.epoca.x, 0, LUGARES.epoca.z); mundo.add(Ob.n); if (E.guirnalda) mundo.add(guirnalda(E.guirnalda));
{ const ya = tiene(), en = sitios(E.N, E.clave, Object.values(LUGARES), [...ARBOLES, ...Object.values(PERDIDOS).map(p => [...p.en, 110]), [0, 325, 160]]); en.forEach(([x, z], i) => { if (ya.includes(i)) return; const g = hacerCosa(E, i); g.position.set(x, 1, z); mundo.add(g); cosas[i] = { g, x, z }; }); ya.forEach((x, i) => Ob.pon(E.cual ? x : i, true)); } // casi todo se arma en orden, sin importar cuál se encontró primero
const Fu = fuegos(mundo, E.col, () => voz("golpe"));
const perdidos = {}; for (const k in PERDIDOS) if (!Mu.banda.has(k)) { const m = nota(MUS[k].c), g = new T.Group(); g.add(m); g.position.set(PERDIDOS[k].en[0], 44, PERDIDOS[k].en[1]); mundo.add(g); perdidos[k] = g; }
const luces = Array.from({ length: 26 }, (_, i) => { const m = new T.Mesh(bola(5, 4), new T.MeshBasicMaterial({ color: i % 3 ? "#FFE9A8" : "#FFFFFF" })); m.scale.setScalar(1.8 + i % 3 * .7); mundo.add(m); return m; });
const marca = new T.Mesh(new T.TorusGeometry(15, 1.6, 6, 32), new T.MeshBasicMaterial({ color: "#FFFDF9", transparent: true })); marca.rotation.x = Math.PI / 2; marca.position.y = 3; marca.visible = false; mundo.add(marca);

// ---- Quién camina ----
const mio = decodificar(lee("amigovo.diseno", "") || ""), yo = { x: 0, z: 325, a: 0, v: 0, n: new T.Group(), p: null, nombre: "" }; mundo.add(yo.n);
if (mio) mio.gen = caracter(mio.gen); // como lo has ido cambiando con tu trato
let soy = lee("amigovo.soy", null); if (!PERSONAJES[soy]) soy = mio ? "mio" : "Yema"; if (soy === "mio" && !mio) soy = "Yema";
const disenoDe = k => k === "mio" ? mio : nuevo(k), nombreDe = k => k === "mio" ? quienEs(mio) : k;
const huevo = hacerHuevo("#FFF1D8", "#FFC247", .8, 64, 14); yo.n.add(huevo.n); // mientras llegan las piezas, camina un huevo
const VECINOS = { // dónde viven y qué cuentan
  Yema: { en: [-150, 262], t: "Camina contigo. Si te pierdes, abre el mapa." }, Brote: { en: [-395, -350], t: "Prefiere el claro: hay menos ruido." }, Chispa: { en: [345, -325], t: "Dice que subió la montaña. Nadie la vio." }, Tuerca: { en: [410, 660], t: "Cuenta los tornillos dos veces, por si acaso." }, Pingu: { en: [-395, 585], t: "Esperaba que el lago estuviera congelado." },
};
let G = null; const vecinos = {};
function vestirme(k) { if (!G) return; soy = k; guarda("amigovo.soy", k); yo.p?.quitar(); huevo.n.removeFromParent(); yo.p = hacerPersonaje(G, disenoDe(k)); yo.n.add(yo.p.n); yo.nombre = nombreDe(k); poblar(); edadV = talla(); }
const talla = () => soy === "mio" ? Ca.tamano() : 1;
function poblar() { for (const k in VECINOS) { if (k === soy) { vecinos[k]?.p.quitar(); delete vecinos[k]; continue; } if (vecinos[k]) continue; const p = hacerPersonaje(G, nuevo(k)); p.n.position.set(VECINOS[k].en[0], 1, VECINOS[k].en[1]); mundo.add(p.n); vecinos[k] = { p, k, x: VECINOS[k].en[0], z: VECINOS[k].en[1], a: 0, casa: VECINOS[k].en }; } }
cargarLiviano().then(g => { G = g; vestirme(soy); }).then(() => { if (esperada && modo !== "titulo") recibir(); }).catch(e => console.error(e));

// ---- Estado ----
let modo = "titulo", zona = null, tarjeta = null, destino = null, alLlegar = null, teclas = new Set(), edad = 1, edadV = 1, concierto = false, lejos = 0, ant = performance.now(), vivo = true, corre = 0, t0 = ant, desvio = 0, desvioV = 0;
const C = { x: 0, z: 120, d: 1650, h: 900 };
let tope = fina; const calidad = vigilante({ sombras(n) { R.shadowMap.autoUpdate = false; if (n === 2) sol.castShadow = false; }, nitidez(n) { tope = n; medir(); } });
function medir() { const w = innerWidth, h = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio, tope)); R.setSize(w, h, false); cam.aspect = w / h; encuadrar(); }
function encuadrar() { const w = innerWidth, h = innerHeight; if (desvio > 1) cam.setViewOffset(w, h, 0, desvio, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); }
addEventListener("resize", medir); medir();

// ---- Letreros ----
const capa = $("#letreros"); capa.innerHTML = CLAVES.map(k => `<button data-l="${k}">${LUGARES[k].n}</button>`).join(""); const letreros = Object.fromEntries([...capa.children].map(b => [b.dataset.l, b])), V = new T.Vector3();
capa.onclick = e => { const k = e.target.closest("[data-l]")?.dataset.l; if (k) viajar(k, e.detail === 0); };
const TC = new T.Color(), TD = new T.Color(); function cielo(c) { ["--c1", "--c2", "--c3"].forEach((v, i) => document.body.style.setProperty(v, E.cielo && !concierto && !Ca?.duerme && !fiestaE ? "#" + TC.set(c[i]).lerp(TD.set(E.cielo[i]), E.k).getHexString() : c[i])); }

// ---- Moverse ----
function andar(x, z, al) { const r = Math.hypot(x, z), m = RADIO - 80; if (r > m) { x *= m / r; z *= m / r; } destino = { x, z }; alLlegar = al || null; marca.position.x = x; marca.position.z = z; marca.visible = true; if (modo === "mapa") mapa(false); corre = Math.hypot(x - yo.x, z - yo.z) > 420 ? 1 : 0; }
let foco = false; function viajar(k, conTeclado) { if (modo === "titulo") entrar(false); foco = conTeclado; if (zona === k && !destino) { abrir(k); return; } cerrar(); const [x, z] = LUGARES[k].p; voz("tic"); andar(x, z, () => { if (tarjeta === k) return; zona = null; revisar(); }); }
function bloques() { return [...CLAVES.filter(k => LUGARES[k].r).map(k => [LUGARES[k].x, LUGARES[k].z, LUGARES[k].r]), ...Object.values(vecinos).map(v => [v.x, v.z, 34])]; }
function caminar(dt) { if (Es.contando) return;
  let dx = 0, dz = 0; const k = n => teclas.has(n); if (k("ArrowLeft") || k("a")) dx--; if (k("ArrowRight") || k("d")) dx++; if (k("ArrowUp") || k("w")) dz--; if (k("ArrowDown") || k("s")) dz++;
  if (dx || dz) { destino = null; marca.visible = false; corre = 0; } else if (destino) { dx = destino.x - yo.x; dz = destino.z - yo.z; if (Math.hypot(dx, dz) < 7) { destino = null; marca.visible = false; const f = alLlegar; alLlegar = null; f?.(); dx = dz = 0; } }
  const l = Math.hypot(dx, dz), vel = l ? (Vi.jugando ? 320 : corre ? 430 : 245) : 0; yo.v += (vel - yo.v) * (1 - Math.exp(-dt * 9)); if (!l) return; dx /= l; dz /= l; const paso = Math.min(yo.v * dt, destino ? l : 1e9); let x = yo.x + dx * paso, z = yo.z + dz * paso;
  for (const [bx, bz, br] of bloques()) { const r = br + 22, ex = x - bx, ez = z - bz, e = Math.hypot(ex, ez) || 1; if (e < r) { const s = Math.sign(dx * ez - dz * ex) || 1; x = bx + ex / e * r; z = bz + ez / e * r; if (destino) { if (Math.hypot(destino.x - bx, destino.z - bz) < r) { destino.x = bx + (destino.x - bx || .1) / (Math.hypot(destino.x - bx, destino.z - bz) || 1) * (r + 4); destino.z = bz + (destino.z - bz) / (Math.hypot(destino.x - bx, destino.z - bz) || 1) * (r + 4); } x += -ez / e * paso * -s * .9; z += ex / e * paso * -s * .9; } } }
  const r = Math.hypot(x, z), m = RADIO - 64; if (r > m) { x *= m / r; z *= m / r; } const mov = Math.hypot(x - yo.x, z - yo.z); if (destino && mov < paso * .15) { trabado += dt; if (trabado > .7) { destino = null; marca.visible = false; trabado = 0; alLlegar = null; } } else trabado = 0;
  if (mov > .01) { const a = Math.atan2(x - yo.x, z - yo.z); yo.a += giroA(yo.a, a) * (1 - Math.exp(-dt * 11)); } yo.x = x; yo.z = z; ayuda(false);
}
let trabado = 0; const giroA = (a, b) => { let d = b - a; d -= Math.round(d / (Math.PI * 2)) * Math.PI * 2; return d; };
function revisar() { // ¿en qué lugar está?
  if (Vi.viaja || Vi.jugando || Es.activo) return;
  let k = null; for (const n of CLAVES) { const [x, z] = LUGARES[n].p; if (Math.hypot(yo.x - x, yo.z - z) < (zona === n ? 190 : 130)) k = n; } if (k !== zona) { zona = k; if (!k) cerrar(); else if (!destino || Math.hypot(destino.x - yo.x, destino.z - yo.z) < 150) abrir(k); }
  let c = "kiosco", m = 1e9; for (const n of CLAVES) { const d = Math.hypot(yo.x - LUGARES[n].p[0], yo.z - LUGARES[n].p[1]); if (d < 300 && d < m) { m = d; c = n; } } if (c !== ambiente && !concierto && !fiestaE) { ambiente = c; cielo(LUGARES[c].cielo); Mu.poner(LUGARES[c].can); }
}
function rozar() { if (modo !== "anda" || Vi.viaja || Vi.jugando || Es.activo) return; for (const k in perdidos) { const [x, z] = PERDIDOS[k].en; if (Math.hypot(yo.x - x, yo.z - z) < 52) encontrar(k); } for (const i in cosas) if (Math.hypot(yo.x - cosas[i].x, yo.z - cosas[i].z) < 54) recoger(i); } // en cada paso corto: en un equipo lento un cuadro avanza mucho
let ambiente = "kiosco";
function recoger(i) {
  const { g, x, z } = cosas[i]; delete cosas[i]; g.removeFromParent(); const n = halla(+i); Ob.pon(E.cual ? +i : n - 1); yo.p?.sentir("feliz", 2200); voz(n < E.N ? "feliz" : "orden"); corazones(...enPantalla(), 6); if (E.tipo === "nuevo") Fu.lanza(x, z - 60, 300);
  if (n < E.N) aviso(E.cada ? E.cada[n - 1] : `Encontraste ${E.una}.`, `Van ${n} de ${E.N}. ${E.cada ? "Mira cómo va quedando." : n === 1 ? `Mira qué se está armando entre el kiosco y el claro.` : ""}`); else { confeti(document.body, E.col); jugo(E.hizo); aviso(E.listo, "Vayan a verlo. Queda entre el kiosco y el claro."); }
}
function celebrar() { // todos bailan alrededor
  if (fiestaE) return; const { x, z } = LUGARES.epoca; fiestaE = { fin: performance.now() + 14000, prox: 0 }; if (E.noche) cielo(["#12143A", "#3B2F78", "#B0567F"]); document.body.classList.toggle("concierto", !!E.noche); Object.values(vecinos).forEach((v, i) => { v.va = [[x - 122, z + 46], [x + 148, z + 40], [x - 96, z - 74], [x + 158, z - 84], [x - 168, z + 96], [x + 176, z + 90]][i % 6]; }); yo.p?.sentir("feliz", 9000); voz("orden"); confeti(document.body, E.col); if (E.tipo === "cumple") setTimeout(() => { voz("nombre", yo.nombre); Ob.apagar(); corazones(...enPantalla(150), 8); aviso("Sopló las velas.", "Pidió un deseo. No dice cuál."); }, 9000); rehacer();
}
function finFiesta() { fiestaE = null; document.body.classList.remove("concierto"); ambiente = null; Object.values(vecinos).forEach(v => { if (v.k !== "visita") v.va = v.casa; }); if (tarjeta === "epoca") rehacer(); }
function fotoEpoca() {
  const W = 1080, H = 1160, { x, z } = LUGARES.epoca, t = performance.now() / 1000, alto = LUGARES.epoca.a + (E.tipo === "patrias" ? 190 : 0); const vol = E.tipo === "patrias" ? -1 : 1; yo.n.position.set(x + 92 * vol, 1.5, z + 70); yo.n.rotation.y = -.2 * vol; yo.p.sentir("feliz", 3000, false); yo.p.mover(t, 0, 0, null, true); marca.visible = false; const fuera = [...luces, ...Object.values(vecinos).filter(v => v.z > z + 10).map(v => v.p.n), ...Object.values(cosas).map(c => c.g)], eran = fuera.map(o => o.visible); fuera.forEach(o => o.visible = false);
  R.setPixelRatio(1); R.setSize(W, H, false); cam.clearViewOffset(); cam.aspect = W / H; cam.updateProjectionMatrix(); cam.position.set(x + 24 * vol * (vol < 0 ? 3 : 1), alto * .62 + 40, z + 190 + alto * 1.35); cam.lookAt(x + (vol < 0 ? -10 : 24), alto * .47, z); R.shadowMap.needsUpdate = true; R.render(mundo, cam); const s = getComputedStyle(document.body), n = `${yo.nombre} y ${E.con}`, img = enmarcar(lienzo, n, ["--c1", "--c2", "--c3"].map(k => s.getPropertyValue(k).trim())); fuera.forEach((o, i) => o.visible = eran[i]); medir();
  voz("crac"); verFoto(img, n, { nota: "Queda guardada en el álbum, en su casa." }); guardarFoto(img, n).then(si => { if (!si) $("#foto-v p").textContent = "No cupo en el álbum. Guárdala aquí."; });
}
function pistaEpoca() { const c = Object.values(cosas).sort((a, b) => Math.hypot(a.x - yo.x, a.z - yo.z) - Math.hypot(b.x - yo.x, b.z - yo.z))[0]; if (!c) return; const k = CLAVES.filter(k => k !== "epoca").sort((a, b) => Math.hypot(LUGARES[a].x - c.x, LUGARES[a].z - c.z) - Math.hypot(LUGARES[b].x - c.x, LUGARES[b].z - c.z))[0], l = LUGARES[k], dx = c.x - l.x, dz = c.z - l.z; voz("tic"); aviso(`Hay ${E.una} cerca de ${l.n.replace(/^(El|La|Su) /, (_, q) => ({ El: "l ", La: "la ", Su: "su " })[q])}.`.replace("de l ", "del "), `Busca ${Math.abs(dx) > Math.abs(dz) ? dx > 0 ? "hacia la derecha" : "hacia la izquierda" : dz > 0 ? "un poco más abajo" : "por detrás"}.`); }
function encontrar(k) {
  const g = perdidos[k]; delete perdidos[k]; g.removeFromParent(); Mu.encontrar(k); voz("orden"); yo.p?.sentir("feliz", 2600); contar(); V.set(yo.x, 90, yo.z).project(cam); corazones((V.x + 1) / 2 * innerWidth, (1 - V.y) / 2 * innerHeight, 8);
  const n = Mu.banda.size; aviso(`Encontraste ${MUS[k].n.replace(/^(La|El|Las)/, a => a.toLowerCase())}.`, n < TODOS ? `Escucha: ahora ${/^Las/.test(MUS[k].n) ? "les" : "le"} toca. Después se turna con la banda. ${n} de ${TODOS}.` : "Está la banda completa. Te esperan en el kiosco.");
}
let apaga; function aviso(a, b) { const n = $("#aviso"); n.innerHTML = `<b>${a}</b><span>${b}</span>`; n.classList.add("ya"); clearTimeout(apaga); apaga = setTimeout(() => n.classList.remove("ya"), 5200); }
const contar = () => { $("#cuenta").innerHTML = `${Mu.banda.size} de ${TODOS}<span> músicos</span>`; }; contar();
function ayuda(v) { const n = $("#ayuda"); if (!v && n.classList.contains("ya")) { n.classList.remove("ya"); guarda("amigovo.anduvo", 1); } if (v && !lee("amigovo.anduvo", 0)) n.classList.add("ya"); }

// ---- Las tarjetas de cada lugar ----
const EDADES = [["huevo", "Huevo", "Al llegar", "Se rompe con tres gestos de cariño.", .5], ["bebe", "Bebé", "Primer día", "Duerme, pide comida y pide mimos.", .55], ["nino", "Niño", "2 semanas", "Juega, se esconde y te hace preguntas.", .7], ["joven", "Joven", "2 meses", "Quiere salir y cuenta tus pasos.", .85], ["adulto", "Adulto", "6 meses", "Inventa canciones y baila.", 1], ["sabio", "Sabio", "2 años", "Va más lento. A los tres años puede dejarte un huevo heredero.", 1]];
const DIA = [["simon", "Siete juegos", "Simón, escondidas, equilibrio, baile. Aparecen a medida que crece."], ["aventura", "Cuatro aventuras", "Historias que cambian con tus respuestas, y que también lo cambian a él."], ["alarma_sonando", "Alarmas", "Te despierta o te recuerda un remedio. Se apaga con una caricia."], ["respira_conmigo", "Respirar juntos", "Guía tu respiración con los ojos y una vibración suave."]];
const GESTOS = { caricia: ["Acariciarlo", "Ronronea y te mira con ojos de corazón.", "amor", "amor"], chocala: ["Chocarle la mano", "Salta, suena dos notas y te devuelve la palmada.", "feliz", "feliz"], sacudida: ["Sacudirlo", "Se marea y confía menos en ti.", "mareo", "mareo"], triste: ["Dejarlo solo", "A veces se le cae una lágrima.", "triste", "puchero"], sueno: ["Trasnocharlo", "Bosteza y se duerme donde esté.", "sueno", "bostezo"] };
const FAQ = [["¿Necesita internet o una aplicación?", "No. Vive solo. Si quieres, abre su propia página en tu WiFi para programar alarmas, ponerle nombre o respaldar su memoria."], ["¿Qué necesito para armar el kit?", "Un destornillador chico de cruz. No hay que soldar nada: los cables se enchufan y diez tornillos iguales sujetan todo."], ["¿Cómo come?", "Tú le haces la comida con cerámica en frío y le escondes un imán adentro. Al acercársela a la panza la reconoce y se la come. Vienen cuatro imanes en la caja."], ["¿Se le puede cambiar la batería?", "Sí, se enchufa. Puedes elegir de 1000 o 2000 mAh y pedir otra de recambio."], ["¿Se pierde todo si se apaga?", "No. Su memoria queda guardada, y al encender se pone al día."], ["¿Los colores quedan iguales a la pantalla?", "Muy parecidos. Son plásticos impresos en 3D, así que el tono puede variar un poco y se notan las capas."], ["¿Cuándo llega?", "Se fabrica después de tu orden. Te confirmamos el plazo al recibirla."]];
const ir = (h, t, f = 1) => `<a class="boton ${f ? "f" : "b"}" href="${h}">${t}</a>`, bot = (a, t, f = 1) => `<button class="boton ${f ? "f" : "b"}" data-t="${a}">${t}</button>`;
let etapa = 0, cosa = 0;
const TARJETAS = {
  epoca: () => { const n = tiene().length, ya = n >= E.N; return `<h2>${E.obra}</h2><p role="status">${ya ? E.listo : `${E.cuenta}${n ? ` Van ${n} de ${E.N}.` : ""}`}</p><div class="ta-b">${ya ? `${bot(fiestaE ? "" : "celebra", fiestaE ? "Celebrando" : E.celebra)}${bot("foto-e", "Sacar una foto", 0)}` : bot("pista-e", "¿Dónde busco?")}</div><p class="ta-n">${E.n}. ${viene}</p>`; },
  globo: () => Vi.tarjeta(), cancion: () => Co.tarjeta(), escondidas: () => Es.tarjeta(), casa: () => Ca.tarjeta(),
  kiosco: () => { const n = Mu.banda.size; return `<h2>El kiosco</h2><p>${n < TODOS ? `La banda se perdió por la isla. ${n ? `Has encontrado ${n} de ${TODOS}.` : "Son ocho músicos."} Los que encuentras se turnan para tocar en toda la web.` : "La banda está completa y lista para tocar."}</p><div class="ta-b">${n < TODOS ? "" : bot(concierto ? "callar" : "concierto", concierto ? "Terminar el concierto" : "Dar el concierto")}${bot("rocola", "Abrir la rocola", n < TODOS)}${bot("componer", "Componer su canción", 0)}${bot("escondidas", "Jugar a las escondidas", 0)}</div>`; },
  nidal: () => `<h2>El nidal</h2><p>${Object.keys(HUEVOS).length} huevos, y cada uno se porta distinto. De aquí sale el tuyo.</p><div class="ta-b">${ir("crear.html?nuevo", "Buscar mi huevo")}${mio ? ir("crear.html", mio.nombre ? `Volver con ${esc(mio.nombre)}` : "Seguir con el que dejé", 0) : ""}</div>`,
  tiempo: () => { const [g, n, t, q] = EDADES[etapa]; return `<h2>Tres años juntos</h2><div class="ta-f"><img class="px" src="img/pantalla/${g}.gif" width="252" height="252" alt=""><div><h3>${n} <small>${t}</small></h3><p>${q}</p></div></div><div class="ta-b">${etapa ? bot("menos", "Bajar", 0) : ""}${etapa < 5 ? bot("mas", "Subir") : ""}${ir("carrera.html", "Correr hasta la cumbre", 0)}</div><p class="ta-n">Para crecer necesita cariño, unas 20 interacciones al día.</p>`; },
  veterinario: () => `<h2>El veterinario</h2><p>Una vez al mes le toca control. Él no te avisa: si se te olvida, se resfría. Hoy atiendes tú.</p><div class="ta-b">${ir("veterinario.html?turno", "Tomar un turno")}${ir("veterinario.html", "Atender con calma", 0)}</div>`,
  piezas: () => `<h2>La Desarmaduría</h2><p>Un Amigovo desarmado sobre el mesón. Te llevas la pieza que necesites, hasta los tornillos, o inventas una tú.</p><div class="ta-b">${ir("piezas.html", "Entrar")}</div>`,
  feria: () => `<h2>La feria</h2><div class="ta-p">${Object.entries(FORMATOS).map(([k, f]) => `<article><h3>${f.nombre}</h3><b>${pesos(f.precio)}</b><p>${f.resumen}</p>${ir(`crear.html?nuevo&formato=${k}`, "Elegir", k === "listo")}</article>`).join("")}</div><p class="ta-n"><a href="pagina.html#precios">Ver qué trae cada uno</a></p>`,
  lago: () => simon ? `<h2>${simon.t}</h2><p>${simon.q}</p><div class="ta-s">${BOTONES.map((b, i) => `<button data-s="${i}" style="background:${b.c}">${b.n}</button>`).join("")}</div>` : `<h2>Tres botones: sí, tal vez y no</h2><div class="ta-f"><img class="px" src="img/pantalla/${DIA[cosa][0]}.gif" width="252" height="252" alt=""><div><h3>${DIA[cosa][1]}</h3><p>${DIA[cosa][2]}</p></div></div><div class="ta-b">${bot("simon", "Jugar Simón con él")}${bot("otra", "¿Qué más hace?", 0)}</div>`,
  biblioteca: () => `<h2>La biblioteca</h2><div class="ta-q">${FAQ.map(([a, b]) => `<details name="faq"><summary>${a}</summary><p>${b}</p></details>`).join("")}</div><div class="ta-b">${ir("armar.html", "Manual de armado")}${ir("pagina.html", "Todo en una página", 0)}</div>`,
  claro: () => `<h2>No habla. Te contesta con los ojos.</h2><p role="status">${gesto ? GESTOS[gesto][1] : "Prueba qué le haces y mira cómo responde."}</p><div class="ta-g">${Object.entries(GESTOS).map(([k, g]) => `<button data-g="${k}" aria-pressed="${gesto === k}">${g[0]}</button>`).join("")}</div>`,
};
let gesto = null, simon = null;
const caja = $("#tarjeta");
function mostrar(html, k) { tarjeta = k; caja.dataset.k = k; caja.innerHTML = `<button class="ta-x" data-t="cerrar" aria-label="Cerrar">×</button>${html}`; caja.hidden = false; requestAnimationFrame(() => { desvioV = Math.min(innerHeight * .3, caja.offsetHeight * .42); }); const h = caja.querySelector("h2"); h.tabIndex = -1; if (foco) { h.focus({ preventScroll: true }); foco = false; } }
function abrir(k) { etapa = 0; gesto = null; simon = null; if (k === "tiempo") edadV = EDADES[0][4]; if (k === "casa") Ca.abrir(); mostrar(TARJETAS[k](), k); voz("tic"); }
const rehacer = () => { const f = document.activeElement?.closest?.("#tarjeta") && Object.entries(document.activeElement.dataset)[0]; mostrar(TARJETAS[tarjeta](), tarjeta); if (f) (caja.querySelector(`[data-${f[0]}="${f[1]}"]`) || caja.querySelector(".ta-b button"))?.focus({ preventScroll: true }); };
function cerrar() { if (caja.hidden) return; if (tarjeta === "globo" && !Vi.aqui) Vi.dejar(); if (tarjeta === "cancion") Co.dejar(); Vi.dejarClase(); clearTimeout(simon?.reloj); simon = null; caja.hidden = true; tarjeta = null; desvioV = 0; edadV = talla(); if (concierto) terminar(); }
caja.onclick = e => {
  const b = e.target.closest("button"); if (!b) return; const t = b.dataset.t;
  if (t === "cerrar") { cerrar(); lienzo.focus({ preventScroll: true }); } if (t === "rocola") abrirRocola(); if (t === "componer") { if (concierto) terminar(); mostrar(Co.tarjeta(), "cancion"); voz("tic"); } if (t === "escondidas" || b.dataset.e === "otra") { if (concierto) terminar(); Es.empezar(); } if (t === "celebra") celebrar(); if (t === "foto-e" && yo.p) fotoEpoca(); if (t === "pista-e") pistaEpoca(); if (t === "concierto") tocar(); if (t === "callar") { terminar(); rehacer(); }
  if (t === "mas" || t === "menos") { etapa = entre(etapa + (t === "mas" ? 1 : -1), 0, 5); edadV = EDADES[etapa][4]; yo.p?.sentir(etapa === 5 ? "calma" : "feliz", 1500); voz(t === "mas" ? "nace" : "tic"); rehacer(); } if (t === "otra") { cosa = (cosa + 1) % DIA.length; rehacer(); voz("tic"); } if (t === "simon") empezarSimon();
  Vi.clic(b.dataset); Co.clic(b.dataset); Ca.clic(b.dataset); if (b.dataset.s) pulsar(+b.dataset.s); if (b.dataset.g) hacer(b.dataset.g); if (b.dataset.ser) { vestirme(b.dataset.ser); yo.p.sentir("feliz"); voz("nombre", b.dataset.ser === "mio" ? nombreDe("mio") : b.dataset.ser); cerrar(); }
};
const enPantalla = (y = 70) => { V.set(yo.x, y, yo.z).project(cam); return [(V.x + 1) / 2 * innerWidth, (1 - V.y) / 2 * innerHeight]; };
function hacer(g) { gesto = g; const [, , e, s] = GESTOS[g]; yo.p?.sentir(e, 3200, g === "chocala" || g === "caricia"); Mu.bajar(1.2); voz(s); if (g === "caricia") corazones(...enPantalla(), 7); if (g === "chocala") voz("golpe"); rehacer(); }
// Simón, con los mismos tres botones que tiene en el costado
function encenderBoton(i) { BOTONES[i].luz = 1; Mu.tono?.(BOTONES[i].f); caja.querySelector(`[data-s="${i}"]`)?.classList.add("ya"); setTimeout(() => caja.querySelector(`[data-s="${i}"]`)?.classList.remove("ya"), 260); }
function empezarSimon() { simon = { l: [], n: 0, juega: false, t: "Mira y escucha", q: "Después lo repites." }; Mu.bajar(60); rehacer(); ronda(); }
function ronda() { const s = simon; s.l.push(Math.floor(Math.random() * 3)); s.juega = false; s.n = 0; s.t = "Mira y escucha"; s.q = s.l.length > 1 ? `Van ${s.l.length - 1}.` : "Después lo repites."; rehacer(); let i = 0; const sigue = () => { if (simon !== s) return; if (i < s.l.length) { encenderBoton(s.l[i++]); s.reloj = setTimeout(sigue, 470); } else { s.juega = true; s.t = "Te toca"; rehacer(); } }; s.reloj = setTimeout(sigue, 800); }
function pulsar(i) { const s = simon; if (!s?.juega) return; encenderBoton(i); if (i !== s.l[s.n]) { const n = s.l.length - 1, r = Math.max(n, lee("amigovo.simon", 0)); guarda("amigovo.simon", r); if (n > 1) jugo(`Llegó a ${n} en Simón.`); s.juega = false; voz("no"); yo.p?.sentir(n > 3 ? "sorpresa" : "travieso", 2600); simon = null; Mu.bajar(.3); rehacer(); aviso(n ? `Llegaste a ${n}.` : "Era otro.", r > n ? `Tu mejor marca es ${r}.` : n ? "Es tu mejor marca." : "Prueba de nuevo."); return; } if (++s.n === s.l.length) { s.juega = false; yo.p?.sentir("feliz", 1100); s.reloj = setTimeout(() => simon === s && ronda(), 650); } }
// El concierto: llegan todos
function tocar() { concierto = true; Mu.encender(true); Mu.fijar("fiesta"); cielo(["#1B1B4B", "#4B3A8C", "#D9688F"]); document.body.classList.add("concierto"); Object.values(vecinos).forEach((v, i, l) => { if (v.k !== "visita" || i < 5) v.va = [[-118, 200], [118, 200], [-212, 140], [212, 140], [0, 260]][i]; }); rehacer(); confeti(document.body, Object.values(MUS).map(m => m.c)); fiesta = setInterval(() => confeti(document.body, Object.values(MUS).map(m => m.c)), 6000); }
let fiesta; function terminar() { concierto = false; clearInterval(fiesta); document.body.classList.remove("concierto"); ambiente = null; Mu.fijar(null); Object.values(vecinos).forEach(v => v.va = v.casa); }
function conversar(k) { if (Es.activo) return; if (k === "visita") { zona = null; yo.mira = [vecinos.visita.x, vecinos.visita.z]; Vi.abrir(); return; } const v = vecinos[k]; if (!v) return; const falta = Object.keys(perdidos).sort((a, b) => Math.hypot(PERDIDOS[a].en[0] - v.x, PERDIDOS[a].en[1] - v.z) - Math.hypot(PERDIDOS[b].en[0] - v.x, PERDIDOS[b].en[1] - v.z))[0]; v.p.sentir("feliz", 2200); voz("nombre", k); v.mira = 1; zona = null; mostrar(`<h2>${k}</h2><p>${E.dice?.[k] || VECINOS[k].t}${falta ? " " + PERDIDOS[falta].pista : ""}</p><div class="ta-b"><button class="boton f" data-ser="${k}">Caminar con ${k}</button>${mio && soy !== "mio" ? `<button class="boton b" data-ser="mio">Caminar con ${esc(mio.nombre || "el mío")}</button>` : ""}${bot("escondidas", "Jugar a las escondidas", 0)}${ir(`crear.html?de=${k}`, "Crear uno así", 0)}</div>`, "vecino"); }

// ---- Entrar y mapa ----
function entrar(ayudar = true) { modo = "anda"; document.body.classList.remove("titulo"); $("#titulo").inert = true; capa.inert = false; lienzo.focus({ preventScroll: true }); voz("nace"); if (ayudar) setTimeout(() => ayuda(true), 1500); if (!esperada) setTimeout(() => { if (yo.p) Ca.saluda(); else setTimeout(() => Ca.saluda(), 4000); }, 2600); if (!esperada && tiene().length < E.N) setTimeout(() => { if (!Vi.viaja && !Es.activo && tarjeta !== "epoca") aviso(`${E.n}.`.replace(/^Está/, () => `${esc(mio ? quienEs(mio) : "Alguien")} está`).replace(/^Cumple/, () => `${esc(mio ? quienEs(mio) : "Alguien")} cumple`), tiene().length ? `Van ${tiene().length} de ${E.N} ${E.cosa}.` : E.llega); }, 9000); }
function mapa(v) { modo = v ? "mapa" : "anda"; document.body.classList.toggle("enmapa", v); $("#mapa").textContent = v ? "Volver" : "Mapa"; $("#mapa").setAttribute("aria-pressed", v); if (v) cerrar(); }
$("#entrar").onclick = () => { entrar(!esperada); if (esperada && G) recibir(); }; $("#mapa").onclick = () => { voz("tic"); mapa(modo !== "mapa"); }; $("#cuenta").onclick = abrirRocola;
const Vi = crearVisitas({ mundo, yo, vecinos, mio, aviso, mostrar, cerrar, andar, rehacer, quieto, piezas: () => G, nombre: () => yo.nombre, diseno: () => disenoDe(soy), concierto: () => concierto, abierta: () => !caja.hidden, frenar() { destino = alLlegar = null; marca.visible = false; }, irAlGlobo() { cerrar(); zona = null; viajar("globo"); },
  ocupado: (x, z) => CLAVES.some(k => LUGARES[k].r && Math.hypot(x - LUGARES[k].x, z - LUGARES[k].z) < LUGARES[k].r + 50),
  retratar(q) { // dibuja la foto aparte, en formato vertical, y deja todo como estaba
    const W = 1080, H = 1350, c = document.createElement("canvas"), x = c.getContext("2d"), t = performance.now() / 1000; c.width = W; c.height = H; yo.n.position.set(yo.x, 1.5, yo.z); yo.n.rotation.y = .12; q.p.n.position.set(q.x, 1.5, q.z); q.p.n.rotation.y = -.12; yo.p.mover(t, 0, 0, null, true); q.p.mover(t, 0, 0, null, true); marca.visible = false;
    R.setPixelRatio(1); R.setSize(W, H - 190, false); cam.clearViewOffset(); cam.aspect = W / (H - 190); cam.updateProjectionMatrix(); const mx = (yo.x + q.x) / 2; cam.position.set(mx, 118, yo.z + 345); cam.lookAt(mx, 62, yo.z); R.shadowMap.needsUpdate = true; const colados = Object.entries(vecinos).filter(([k, o]) => k !== "visita" && o.z > yo.z - 130 && Math.abs(o.x - mx) < 420).map(([, o]) => o.p.n).concat(luces); colados.forEach(o => o.visible = false); R.render(mundo, cam); colados.forEach(o => o.visible = true);
    const g = x.createLinearGradient(0, 0, 0, H * .6); getComputedStyle(document.body).getPropertyValue("--c1") && ["--c1", "--c2", "--c3"].forEach((n, i) => g.addColorStop(i / 2, getComputedStyle(document.body).getPropertyValue(n).trim())); x.fillStyle = g; x.fillRect(0, 0, W, H); x.drawImage(lienzo, 0, 0); x.fillStyle = "#FFFDF9"; x.fillRect(0, H - 190, W, 190); x.fillRect(0, 0, W, 34); x.fillRect(0, 0, 34, H); x.fillRect(W - 34, 0, 34, H);
    x.fillStyle = "#2B2640"; x.textAlign = "center"; let s = 62; const n = `${yo.nombre} y ${q.p.d.nombre || quienEs(q.p.d)}`; do { x.font = `700 ${s}px Pop, sans-serif`; s -= 3; } while (x.measureText(n).width > W - 110 && s > 24); x.fillText(n, W / 2, H - 100); x.fillStyle = "#625C75"; x.font = "500 32px Pop, sans-serif"; x.fillText(new Date().toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" }), W / 2, H - 46);
    medir(); return c.toDataURL("image/jpeg", .9);
  } });
const Co = crearComponer({ mio, yo, rehacer, caja }); cargarSuya(mio);
const Ca = crearCasa({ mio, yo, rehacer, aviso, enPantalla: () => enPantalla(), jugarEscondidas: () => Es.empezar(), asegurar() { if (soy !== "mio") vestirme("mio"); }, cielo(l) { if (l) { cielo(l); document.body.classList.add("duerme"); } else { document.body.classList.remove("duerme"); cielo(LUGARES[ambiente]?.cielo || LUGARES.casa.cielo); } } });
{ const c = hacerCasa(mio); c.position.set(LUGARES.casa.x, 0, LUGARES.casa.z); mundo.add(c); }
const Es = crearEscondidas({ yo, vecinos, aviso, mostrar, cerrar, mapa: v => modo === "mapa" && mapa(v), frenar() { destino = alLlegar = null; marca.visible = false; }, fijarZona() { zona = null; for (const n of CLAVES) { const [x, z] = LUGARES[n].p; if (Math.hypot(yo.x - x, yo.z - z) < 130) zona = n; } } });
const esperada = leerVisita(location.hash), tuya = esperada && mio && quien(esperada.codigo) === quien(lee("amigovo.diseno", "")); let recibida = false;
function recibir() { if (recibida) return; recibida = true; yo.x = -300; yo.z = 395; C.x = -380; C.z = 300; Vi.llegar(esperada); }
if (esperada) { const [h, p] = $("#titulo").children; h.textContent = tuya ? `Así llega ${esperada.n}` : `${esperada.n} ${esperada.vuelta ? "viene a devolverte la visita" : "viene a visitarte"}.`; p.textContent = tuya ? "Este enlace es el tuyo. Mándaselo a otra persona para que llegue a su isla." : "Es el Amigovo de alguien que te conoce. Viene en globo y te trae un regalo."; $("#entrar").textContent = tuya ? "Ver cómo llega" : "Abrirle la puerta"; document.title = `${esperada.n} viene a visitarte`; }
addEventListener("hashchange", () => { if (/^#visita=/.test(location.hash)) location.reload(); });
const llega = location.hash.slice(1); if (LUGARES[llega]) { [yo.x, yo.z] = LUGARES[llega].p; C.x = yo.x; C.z = yo.z; C.d = 760; C.h = 470; entrar(false); } else { capa.inert = true; cielo(LUGARES.kiosco.cielo); }
prepararLugar(LUGARES[llega]?.can || "mundo", $("#sonido"));

// ---- Manos y teclas ----
const ray = new T.Raycaster(), P2 = new T.Vector2(); let dedo = null;
function suelo(e) { P2.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(P2, cam); const o = ray.ray.origin, d = ray.ray.direction, t = -o.y / d.y; return t > 0 ? [o.x + d.x * t, o.z + d.z * t] : null; }
lienzo.addEventListener("pointerdown", e => { if (modo === "titulo") return; lienzo.setPointerCapture?.(e.pointerId); dedo = { t: performance.now(), x: e.clientX, y: e.clientY, va: false }; });
lienzo.addEventListener("pointermove", e => { if (!dedo) return; dedo.ex = e; if (Math.hypot(e.clientX - dedo.x, e.clientY - dedo.y) > 12 && modo === "anda") { dedo.va = true; } if (dedo.va) { const p = suelo(e); if (p) { andar(...p); corre = Math.hypot(p[0] - yo.x, p[1] - yo.z) > 240 ? 1 : 0; } } });
lienzo.addEventListener("pointerup", e => {
  const d = dedo; dedo = null; if (!d || d.va || modo === "titulo") return; P2.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(P2, cam);
  const en = (x, y, z, r) => { V.set(x, y, z); return ray.ray.distanceToPoint ? ray.ray.distanceToPoint(V) < r : false; };
  if (modo === "anda" && en(yo.x, 52, yo.z, 48)) { yo.p?.sentir("amor", 2200); voz("amor"); corazones(e.clientX, e.clientY); return; }
  { const r = modo === "anda" && Vi.regaloEn(en); if (r) return Vi.decir(r); }
  if (modo === "anda" && yo.p && !Es.activo && !Vi.jugando && en(yo.x, 50, yo.z, 34)) { if (soy === "mio") { Ca.mimo(); if (tarjeta === "casa") rehacer(); } else { yo.p.sentir("amor", 1800); voz("amor"); corazones(...enPantalla(), 6); } return; }
  if (modo === "anda") for (const k in vecinos) { const v = vecinos[k]; if (en(v.x, 52, v.z, 48)) { if (k === "visita" && Vi.jugando || Es.activo) return andar(v.x, v.z); const a = Math.atan2(yo.x - v.x, yo.z - v.z); cerrar(); andar(v.x + Math.sin(a) * 78, v.z + Math.cos(a) * 78, () => { yo.mira = [v.x, v.z]; conversar(k); }); return; } }
  for (const k of CLAVES) { const l = LUGARES[k]; if (l.r && en(l.x, l.a * .4, l.z, modo === "mapa" ? l.r : l.r * .78)) return viajar(k); } const p = suelo(e); if (p) { voz("tic"); andar(...p); }
});
lienzo.addEventListener("pointercancel", () => dedo = null);
addEventListener("keydown", e => { if (document.querySelector("dialog[open]") || /INPUT|TEXTAREA/.test(e.target.tagName)) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (modo !== "titulo" && /^(Arrow|[wasd]$)/.test(k) && !e.ctrlKey && !e.metaKey && !e.altKey) { if (modo === "mapa") mapa(false); teclas.add(k); e.preventDefault(); } if (k === "m" && modo !== "titulo") mapa(modo !== "mapa"); if (k === "Escape") { if (modo === "mapa") mapa(false); else cerrar(); } });
addEventListener("keyup", e => teclas.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key)); addEventListener("blur", () => teclas.clear());

// ---- Cuadro a cuadro ----
function cuadro(ms) {
  if (!vivo) return; requestAnimationFrame(cuadro); if (document.hidden) { ant = ms; return; } const real = Math.min(.5, (ms - ant) / 1000), dt = Math.min(.1, real), t = ms / 1000, pul = Mu.pulso(), beat = pul ? pul.f : null; calidad.cuadro(ms - ant); if (calidad.toca()) R.shadowMap.needsUpdate = true; ant = ms;
  if (modo !== "titulo") { for (let q = real; q > .001; q -= .05) { caminar(Math.min(.05, q)); rozar(); } if (modo === "anda") revisar(); } const anda = destino || teclas.size ? entre(yo.v / 245, 0, 1.5) : 0;
  if (!anda) { let a = tarjeta || modo === "titulo" ? 0 : yo.a; if (yo.mira) a = Math.atan2(yo.mira[0] - yo.x, yo.mira[1] - yo.z) * .55; yo.a += giroA(yo.a, a) * (1 - Math.exp(-dt * 6)); } else yo.mira = null;
  const altura = zona === "lago" && Math.abs(yo.x - LUGARES.lago.x - 50) < 34 && yo.z < LUGARES.lago.z + 174 ? 11 : 1.5; yo.n.position.set(yo.x, altura, yo.z); yo.n.rotation.y = yo.a; edad += (edadV - edad) * (1 - Math.exp(-dt * 6)); yo.n.scale.setScalar(edad);
  if (yo.p) yo.p.mover(t, dt, anda, beat, quieto, concierto || fiestaE || Vi.baila || Co.suena ? 1 : 0); else { const s = Math.abs(Math.sin(t * 7)) * (anda ? 1 : .12); huevo.n.position.y = quieto ? 0 : s * 14; huevo.n.rotation.y = 0; }
  for (const k in vecinos) { const v = vecinos[k]; let paso = 0; if (v.va) { const dx = v.va[0] - v.x, dz = v.va[1] - v.z, l = Math.hypot(dx, dz); if (l < 6) v.va = null; else { const m = Math.min(l, (v.k !== "visita" ? 480 : Vi.jugando ? 212 : 330) * real); v.x += dx / l * m; v.z += dz / l * m; paso = 1.3; v.a += giroA(v.a, Math.atan2(dx, dz)) * .2; } } else { const cerca = Math.hypot(yo.x - v.x, yo.z - v.z) < 190; v.a += giroA(v.a, concierto ? 0 : cerca ? entre(Math.atan2(yo.x - v.x, yo.z - v.z), -1.2, 1.2) : 0) * (1 - Math.exp(-dt * 4)); } v.p.n.position.set(v.x, 1.5, v.z); v.p.n.rotation.y = v.a; v.p.n.visible = modo !== "anda" || Math.hypot(v.x - C.x, v.z - C.z) < 1000; if (modo === "mapa" && Es.oculto(v)) v.p.n.visible = false; if (v.p.n.visible) v.p.mover(t, dt, paso, beat, quieto, (concierto || fiestaE || k === "visita" && Vi.baila) && !v.va ? 1 : 0); }
  Vi.cuadro(t, real, beat); Co.cuadro(); if (modo !== "titulo") Es.cuadro();
  // cámara
  const tapa = CLAVES.some(k => { const l = LUGARES[k]; return l.a > 200 && Math.abs(yo.x - l.x) < l.r + (k === "nidal" ? 130 : 40) && yo.z < l.z + 10 && yo.z > l.z - 430; }), flaco = cam.aspect < 1, [x, z, d, h] = modo === "titulo" ? [Math.sin(t * .06) * (quieto ? 0 : 130), 40, flaco ? 2500 : 1500, flaco ? 1250 : 700] : modo === "mapa" ? [0, flaco ? 120 : -40, flaco ? 2500 : 1900, flaco ? 3900 : 2050] : concierto ? [0, 70, flaco ? 980 : 690, 330] : Vi.viaja ? [LUGARES.globo.x + 20, LUGARES.globo.z + 20, flaco ? 1080 : 860, flaco ? 560 : 400] : zona && tarjeta === zona && !Vi.aqui ? [yo.x + (LUGARES[zona].x - yo.x) * .3, yo.z + (LUGARES[zona].z - yo.z) * .3, flaco ? 900 : 690, flaco ? 500 : 375] : tapa ? [yo.x, yo.z, flaco ? 410 : 340, flaco ? 860 : 740] : [yo.x, yo.z, flaco ? 720 : 590, flaco ? 440 : 345], q = 1 - Math.exp(-real * (modo === "anda" ? 3.6 : 2.6));
  for (const [n, v] of [["x", x], ["z", z], ["d", d], ["h", h]]) C[n] += (v - C[n]) * (quieto ? 1 : q); const dv = modo === "titulo" && !flaco ? 0 : desvioV; if (Math.abs(dv - desvio) > .5) { desvio += (dv - desvio) * (quieto ? 1 : q); encuadrar(); }
  cam.position.set(C.x, C.h, C.z + C.d); cam.lookAt(C.x, 46, C.z - 26); const sx = Math.round(C.x / 6) * 6, sz = Math.round(C.z / 6) * 6, amplio = C.d > 1000; if (amplio !== sol.ancho) { sol.ancho = amplio; const w = amplio ? 1150 : 520; Object.assign(sol.shadow.camera, { left: -w, right: w, top: w, bottom: -w, far: amplio ? 3400 : 1900 }); sol.shadow.camera.updateProjectionMatrix(); } const e = amplio ? 1.7 : 1; sol.position.set(sx - 420 * e, 720 * e, sz + 380 * e); sol.target.position.set(sx, 0, sz);
  if (fiestaE) { if (ms > fiestaE.fin || zona !== "epoca") finFiesta(); else if ((E.tipo === "nuevo" || E.tipo === "cumple") && ms > fiestaE.prox) { fiestaE.prox = ms + 620; if (!quieto) Fu.lanza(LUGARES.epoca.x + (Math.random() - .5) * 420, LUGARES.epoca.z - 120 - Math.random() * 160, 250 + Math.random() * 90); } }
  caen(t, C.x, C.z); Fu.cuadro(real); Ob.cuadro(t, real, quieto); for (const i in cosas) { const { g, x, z } = cosas[i], ve = modo !== "anda" || Math.hypot(x - C.x, z - C.z) < 1000; g.visible = ve; if (!ve) continue; const { m, aro } = g.userData; if (!quieto) { m.rotation.y = Math.sin(t * 1.2 + x) * .6; m.position.y = 3 + Math.abs(Math.sin(t * 2.4 + x)) * 9; aro.scale.setScalar(1 + Math.sin(t * 3 + x) * .1); } if (modo === "mapa") g.scale.setScalar(2.2); else g.scale.setScalar(1.25); }
  const osc = (E.oscuro || 1), nch = concierto || Ca.duerme || fiestaE && E.noche ? .42 : osc; hemi.intensity += (2 * nch - hemi.intensity) * .05; sol.intensity += (2.5 * (concierto || fiestaE && E.noche ? .5 : Ca.duerme ? .22 : osc) - sol.intensity) * .05;
  // lo que se mueve solo, al compás
  rueda.rotation.z = quieto ? 0 : t * .35; nubes.forEach((n, i) => { if (!quieto) n.position.x = ((n.position.x + dt * (7 + i * 2) + 2100) % 4200) - 2100; }); ondas.forEach((o, i) => { const f = (t * .28 + i / 3) % 1; o.scale.setScalar(6 + f * 52); o.material.opacity = (1 - f) * .7; });
  BOTONES.forEach(b => { b.luz *= Math.exp(-dt * 4); b.m.material.emissiveIntensity = b.luz; b.m.position.y = 2 - b.luz * 5; });
  for (const k in perdidos) { const g = perdidos[k]; g.position.y = 46 + (quieto ? 0 : Math.sin(t * 2 + g.position.x) * 7); g.rotation.y = quieto ? 0 : t * 1.1; g.scale.setScalar(1 + (beat === null ? 0 : Math.max(0, 1 - beat * 3) * .18)); }
  luces.forEach((m, i) => { const a = i * 2.4 + t * .03 * (1 + i % 3), r = 90 + i * 53 % 420; m.position.set(C.x + Math.sin(a) * r, 40 + i * 31 % 150 + Math.sin(t * .8 + i) * 12, C.z - 80 + Math.cos(a) * r); m.visible = concierto || (t * .4 + i * .37) % 1 > .4; });
  if (marca.visible) { const s = 1 + Math.sin(t * 7) * .12; marca.scale.set(s, s, 1); }
  R.render(mundo, cam);
  const w = innerWidth, hh = innerHeight, puestos = [], lista = CLAVES.map(k => { const l = LUGARES[k], b = letreros[k]; V.set(l.x, l.a, l.z).project(cam); const X = (V.x + 1) / 2 * w, Y = (1 - V.y) / 2 * hh, m = b.offsetWidth / 2 + 6, ver = V.z < 1 && X > -40 && X < w + 40 && Y > 20 && Y < hh + 20 && !(modo === "anda" && (tarjeta && zona === k || Math.hypot(l.x - C.x, l.z - C.z) > 1100)); b.classList.toggle("no", !ver); return { b, m, ver, x: entre(X, m, w - m), y: Math.max(Y, 116) }; }).filter(q => q.ver).sort((p, q) => p.y - q.y);
  for (const q of lista) { for (const p of puestos) if (Math.abs(p.x - q.x) < p.m + q.m - 8 && q.y - p.y < 46 && q.y - p.y > -46) q.y = p.y + 46; puestos.push(q); q.b.style.transform = `translate(${Math.round(q.x - q.m + 6)}px,${Math.round(q.y) - q.b.offsetHeight}px)`; } // que ningún letrero tape a otro
}
requestAnimationFrame(cuadro);
addEventListener("pageshow", e => { if (e.persisted) { ambiente = null; } });
window.__isla = { cosas, E, Ob, recoger, Vi, Es, Co, yo, ir: andar, enPantalla(x, y, z) { V.set(x, y, z).project(cam); return [(V.x + 1) / 2 * innerWidth, (1 - V.y) / 2 * innerHeight]; }, LUGARES, perdidos, vecinos, info: () => ({ ms: Math.round(calidad.ms), nivel: calidad.nivel, nitidez: R.getPixelRatio(), tri: R.info.render.triangles, dibujos: R.info.render.calls, modo, zona, tarjeta, x: Math.round(yo.x), z: Math.round(yo.z), destino, soy, canto: Mu.cual() }) };
