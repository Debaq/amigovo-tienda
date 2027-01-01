// Dibuja un amigovo en 3D a partir de su diseño. Lo usan la portada y el creador.
import * as T from "./lib/three.js";
import { ENCAJES, tipo, colorDe } from "./diseno.js";
import { fina } from "./calidad.js";
import { cargarPlacas, hacerPlaca, disco } from "./placas.js";

let datos; const mallas = new Map();
export const cargar = () => datos ||= fetch(new URL("./datos/piezas.json", import.meta.url)).then(r => { if (!r.ok) throw Error(r.status); return r.json(); });

const bytes = (b, C) => { const s = atob(b), n = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) n[i] = s.charCodeAt(i); return new C(n.buffer); };
export function malla(G, k) {
  if (mallas.has(k)) return mallas.get(k);
  const m = G.m[k], v = bytes(m.v, Int16Array), p = new Float32Array(v.length);
  for (let i = 0; i < v.length; i++) p[i] = v[i] * m.k + m.c[i % 3];
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(p, 3)); g.setIndex(new T.BufferAttribute(bytes(m.f, Uint16Array), 1));
  g = T.toCreasedNormals(g, .56); mallas.set(k, g); return g;
}
const matriz = a => new T.Matrix4().set(...a, 0, 0, 0, 1);
const caja = c => { const m = new T.Mesh(new T.BoxGeometry(c[3], c[4], c[5]), material(c[6])); m.position.set(c[0], c[1], c[2]); return sombra(m); };
const material = c => new T.MeshStandardMaterial({ color: c, roughness: .55 });
const sombra = m => { m.castShadow = m.receiveShadow = true; return m; };

const picoDe = d => d.cascaron === "pinguino" ? colorDe(d, "pico") : "";
function dibujarPico(r, c, cara) { // el pico hace de boca: se abre según lo que siente
  const a = { feliz: 30, amor: 16, sorpresa: 40, travieso: 10, sueno: 20, enfermo: 8 }[cara] || 0, baja = cara === "triste" ? 8 : 0;
  r.fillStyle = "#14112A"; r.fillRect(-104, 35, 208, 125); r.translate(0, 62); r.scale(1.35, 1.35); r.translate(0, -58);
  if (a) { r.fillStyle = "#8E2F3A"; r.beginPath(); r.moveTo(-40, 60); r.quadraticCurveTo(0, 74 + a * 1.7, 40, 60); r.fill(); }
  r.fillStyle = c; r.beginPath(); r.moveTo(-32, 66 + a * .55); r.quadraticCurveTo(0, 84 + a * .5, 32, 66 + a * .55); r.quadraticCurveTo(16, 104 + a, 0, 106 + a); r.quadraticCurveTo(-16, 104 + a, -32, 66 + a * .55); r.fill();
  r.beginPath(); r.moveTo(-54, 58 + baja); r.quadraticCurveTo(-26, 22, 0, 22); r.quadraticCurveTo(26, 22, 54, 58 + baja); r.quadraticCurveTo(24, 70, 0, 88); r.quadraticCurveTo(-24, 70, -54, 58 + baja); r.fill();
  r.strokeStyle = "#14112A"; r.lineWidth = 7; r.beginPath(); r.moveTo(-54, 58 + baja); r.quadraticCurveTo(-24, 70, 0, 88); r.quadraticCurveTo(24, 70, 54, 58 + baja); r.stroke();
}
export function dibujarCara(r, cara, tinte, abre = 1, mx = 0, my = 0, guino = 0, pico = "") {
  r.setTransform(1, 0, 0, 1, 0, 0); r.fillStyle = "#14112A"; r.fillRect(0, 0, 512, 512); r.translate(256 + mx * 18, 250 + my * 13);
  r.fillStyle = r.strokeStyle = tinte; r.lineCap = r.lineJoin = "round";
  const ov = (x, y, a, b) => { r.beginPath(); r.ellipse(x, y, a, Math.max(3, b), 0, 0, 7); r.fill(); };
  const arco = (x, y, a, d, h, w) => { r.lineWidth = w; r.beginPath(); r.arc(x, y, a, d, h); r.stroke(); };
  const rubor = () => { r.fillStyle = "#FF8FA6"; ov(-168, 62, 30, 17); ov(168, 62, 30, 17); r.fillStyle = tinte; };
  const P = Math.PI;
  for (const s of [-1, 1]) {
    const x = s * 104, u = s > 0 ? abre * (1 - guino) : abre;
    if (cara === "tierno") { ov(x, -38, 50, 66 * u); if (u > .5) { r.fillStyle = "#fff"; ov(x + 15, -64, 17, 17 * u); r.fillStyle = tinte; } }
    if (cara === "feliz") arco(x, -14, 46, P * 1.1, P * 1.9, 24);
    if (cara === "calma") arco(x, -46, 44, P * .14, P * .86, 20);
    if (cara === "sorpresa") { ov(x, -34, 56, 56 * u); if (u > .5) { r.fillStyle = "#14112A"; ov(x + mx * 10, -34 + my * 8, 24, 24 * u); r.fillStyle = tinte; } }
    if (cara === "robot") { const f = 96 * u; r.beginPath(); r.roundRect(x - 42, -34 - f / 2, 84, Math.max(8, f), 14); r.fill(); if (u > .5) { r.fillStyle = "#fff"; r.fillRect(x + 8, -66, 22, 22); r.fillStyle = tinte; } }
    if (cara === "travieso") {
      r.save(); r.beginPath(); r.moveTo(x - 70, s > 0 ? -36 : -78); r.lineTo(x + 70, s > 0 ? -78 : -36); r.lineTo(x + 70, 60); r.lineTo(x - 70, 60); r.clip();
      ov(x, -28, 52, 62 * u); if (u > .5) { r.fillStyle = "#14112A"; ov(x + mx * 8, -20, 13, 38 * u); } r.restore(); r.fillStyle = tinte;
    }
  }
  if (cara === "amor") {
    r.fillStyle = "#FF6F91";
    for (const s of [-1, 1]) { const x = s * 104; r.beginPath(); r.moveTo(x, 34); r.bezierCurveTo(x - 92, -28, x - 58, -104, x, -62); r.bezierCurveTo(x + 58, -104, x + 92, -28, x, 34); r.fill(); }
    r.strokeStyle = tinte; arco(0, 62, 30, .3, P - .3, 15);
  }
  if (cara === "enfermo") {
    r.lineWidth = 17;
    for (const s of [-1, 1]) { const x = s * 104, k = 36; r.beginPath(); r.moveTo(x - k, -30 - k); r.lineTo(x + k, -30 + k); r.moveTo(x + k, -30 - k); r.lineTo(x - k, -30 + k); r.stroke(); }
    r.lineWidth = 12; r.beginPath(); for (let i = -3; i <= 3; i++) r.lineTo(i * 14, 82 + (i % 2 ? -8 : 8)); r.stroke();
  }
  if (cara === "triste" || cara === "sueno") {
    for (const s of [-1, 1]) {
      const x = s * 104; ov(x, -34, 50, 58 * (cara === "sueno" ? 1 : abre)); r.fillStyle = "#14112A";
      if (cara === "sueno") r.fillRect(x - 60, -100, 120, 66 + (1 - abre) * 40);
      else { r.beginPath(); r.moveTo(x - 64, -104); r.lineTo(x + 64, -104); r.lineTo(x + 64, s > 0 ? -28 : -84); r.lineTo(x - 64, s > 0 ? -84 : -28); r.fill(); }
      r.fillStyle = tinte;
    }
    if (cara === "sueno") ov(0, 74, 15, 13);
    else { arco(0, 104, 32, P * 1.18, P * 1.82, 14); r.fillStyle = "#8BE9FF"; const c = performance.now() / 1600 % 1; r.globalAlpha = 1 - c; ov(138, 34 + c * 90, 11, 16); r.globalAlpha = 1; r.fillStyle = tinte; }
  }
  if (cara === "mareo") {
    r.lineWidth = 12;
    for (const s of [-1, 1]) { r.beginPath(); for (let a = 0; a < 15; a += .2) { const q = a * 3.9, g = a * s + performance.now() / 160; r.lineTo(s * 104 + Math.cos(g) * q, -30 + Math.sin(g) * q); } r.stroke(); }
    r.beginPath(); for (let i = -3; i <= 3; i++) r.lineTo(i * 14, 82 + (i % 2 ? -9 : 9)); r.stroke();
  }
  if (cara === "tierno") { arco(0, 40, 34, .35, P - .35, 15); rubor(); }
  if (cara === "feliz") { r.beginPath(); r.arc(0, 48, 50, 0, P); r.fill(); rubor(); }
  if (cara === "calma") arco(0, 48, 26, .4, P - .4, 13);
  if (cara === "sorpresa") ov(0, 84, 24, 32);
  if (cara === "robot") { r.fillRect(-60, 76, 120, 16); for (const x of [-52, 0, 52]) r.fillRect(x - 8, 62, 16, 44); }
  if (cara === "travieso") { arco(8, 18, 66, .35, 2.2, 15); r.fillStyle = "#fff"; r.beginPath(); r.moveTo(24, 82); r.lineTo(54, 74); r.lineTo(46, 116); r.fill(); }
  if (pico) dibujarPico(r, pico, cara);
}

// El huevo: una cáscara que envuelve al cuerpo, partida en zigzag en dos mitades.
const AX = 37, AY = 29, ZC = 45, ALTO = 56, BAJO = 45, P = 2.5;
function puntoHuevo(a, z, k) {
  const h = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(z - ZC) / (z > ZC ? ALTO : BAJO), P)), 1 / P), c = Math.cos(a), s = Math.sin(a), f = v => Math.sign(v) * Math.pow(Math.abs(v), 2 / P);
  return [AX * k * h * f(c), -1 + AY * k * h * f(s), ZC + (z - ZC) * k];
}
const grieta = a => { const t = a / Math.PI / 2 * 11; return 49 + 9 * (Math.abs(t % 1 - .5) * 2 - .5) + 2.5 * Math.sin(a * 3); };
function cascara(arriba, k, tono, pintas, U = 264, V = 80) {
  const pos = [], col = [], idx = [], base = new T.Color(tono), otro = new T.Color(pintas);
  const manchas = Array.from({ length: 26 }, (_, i) => ({ a: i * 2.4, z: 8 + (i * 37 % 86), r: 3 + i * 7 % 5 })), puntos = manchas.map(m => [...puntoHuevo(m.a, m.z, k), m.r]);
  for (let v = 0; v <= V; v++) for (let u = 0; u < U; u++) {
    const a = u / U * Math.PI * 2, g = grieta(a), fin = arriba ? ZC + ALTO : ZC - BAJO, z = g + (fin - g) * Math.sin(v / V * Math.PI / 2);
    const p = puntoHuevo(a, z, k); pos.push(...p);
const cerca = Math.min(...puntos.map(m => Math.hypot(p[0] - m[0], p[1] - m[1], p[2] - m[2]) - m[3]));
    const c = base.clone().lerp(otro, Math.max(0, Math.min(1, .5 - cerca / 1.4))); col.push(c.r, c.g, c.b);
  }
  for (let v = 0; v < V; v++) for (let u = 0; u < U; u++) { const n = (u + 1) % U, a = v * U + u, b = v * U + n, c = a + U, e = b + U; arriba ? idx.push(a, b, c, b, e, c) : idx.push(a, c, b, b, c, e); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("color", new T.BufferAttribute(new Float32Array(col), 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .6, side: T.DoubleSide })); m.castShadow = m.receiveShadow = true; return m;
}

// Un huevo entero con su grieta. rajar(0 a 1) la hace avanzar.
export function hacerHuevo(tono, pintas, k = 1, U, V) {
  const n = new T.Group(), arriba = cascara(true, k, tono, pintas, U, V), abajo = cascara(false, k, tono, pintas, U, V); n.rotation.x = -Math.PI / 2; n.add(arriba, abajo);
  const pts = []; for (let i = 0; i <= 330; i++) { const a = -2.4 + i / 330 * Math.PI * 2, b = (a + Math.PI * 2) % (Math.PI * 2); pts.push(new T.Vector3(...puntoHuevo(b, grieta(b), k * 1.004))); }
  const raya = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), U ? 330 : 660, .55, U ? 4 : 5), new T.MeshBasicMaterial({ color: "#4A3B45" })), c = raya.geometry.index.count; raya.geometry.setDrawRange(0, 0); n.add(raya);
  return { n, arriba, abajo, raya, rajar(v) { raya.geometry.setDrawRange(0, Math.floor(c * v / 3) * 3); } };
}

// Lo de adentro, con las medidas y posiciones de carcasa/solidos.py (ahí se comprueba que quepa y se pueda armar).
// en: marco donde vive (una placa, o "cuerpo"). c: cajas [x, y, z, ancho, fondo, alto, color]. d: disco [x, y, z, radio, alto, color]. sal: hacia dónde sale al abrirlo.
const Y = 3; // cuánto más atrás queda la tapa que en el primer cuerpo grande
export const DENTRO = {
  bateria: { sal: [0,40,0], en: "bateria", c: [[0,5,24,34,10,48,"#C9CDD8"],[0,5,49,34,10,2,"#E8B93A"]], q: ["Su batería", "De aquí saca energía. Se enchufa y se puede cambiar."] },
  equilibrio: { sal: [0,0,0], en: "principal", c: [[0,29.1,-4.1,20.5,14.5,1.6,"#2A54B8"],[0,29,-5.4,3,3,1,"#15161C"],[0,23.25,-2.05,20.3,2.5,2.5,"#1C1B22"]], q: ["Su equilibrio", "Nota si lo mueves, lo cargas o lo zamarreas. Viene puesto."] },
  vibrador: { sal: [0,0,0], en: "cuerpo", x: 1, d: [24.9,13.2,40,5,3,"#C3C7CF"], q: ["Su ronroneo", "Vibra cuando le haces cariño. Viene soldado a la placa y se pega a la pared, para que se sienta en la mano."] },
  corazon: { sal: [-16,0,0], en: "pulso", c: [[0,0,0,14.2,14.1,1.2,"#7B2FA0"],[0,3.3,1.4,3.4,6,1.5,"#15161C"]], q: ["Su sensor de pulso", "Siente tus latidos cuando apoyas el dedo."] },
  iman: { sal: [0,-18,-16], en: "cuerpo", d: [0,-17.7,20,3,2,"#D9DDE5"], q: ["El imán de la panza", "Le pega la comida al cuerpo mientras come."] },
  oido: { sal: [0,0,22], en: "cabeza", d: [0,-.3,2.7,7,1.6,"#2F8F5B"], c: [[0,-.3,3.95,4.7,3.8,1,"#C7B27A"]], q: ["Su oído", "Un micrófono. Es un extra."] },
  sentido: { sal: [0,22,-22], en: "cuerpo", c: [[23,-.2,25.5,1.2,15,20,"#1F5A3A"],[24,-.2,26.7,.8,8,8,"#15161C"]], q: ["Su sexto sentido", "Un radar que nota cuando llegas. Es un extra."] },
};
const PLACA = {
  principal: { sal: [0,0,0], t: "Su placa principal" },
  siesta: { sal: [0,30,0], t: "La placa donde se enchufa a descansar" },
  cabeza: { sal: [0,0,22], t: "La placa de su cabeza" },
  manos: { sal: [18,0,0], t: "La placa de sus botones" },
};
// Cables: a qué enchufe van. El recorrido viene de datos/piezas.json, el mismo que revisa carcasa/cables.py.
const CABLE = {
  siesta: { a: "Mi siesta", suelto: [-6,-14,60], adelante: 1 }, cabeza: { a: "Mi cabeza", suelto: [10,34,66] }, manos: { a: "Mis manos", suelto: [12,34,54] },
  corazon: { a: "Mi corazón", suelto: [-12,34,50] }, ronroneo: { a: "Mi ronroneo", suelto: [17,38,31], fijo: 1, soldado: 1 }, bateria: { a: "Mi panza", suelto: null },
};
// Los diez tornillos son iguales: 2 x 8 mm. [x, y, z] de la cabeza; los de la placa van en el marco de la placa.
const TORNILLOS = { t_placa: { sal: [0,14,0], en: "principal", p: [[-15.8,-18.75],[15.8,-18.75],[-18.1,13.75],[18.1,13.75]].map(([x, y]) => [x, y, -.8]) }, t_soporte: { sal: [0,46,0], p: [[21,16.4,21],[21,16.4,51],[-21,16.4,21],[-21,16.4,51]] }, t_tapa: { sal: [0,92,0], p: [[20.9,27.6,28],[-20.9,27.6,28]] } };
// En el manual las piezas se separan más, para que ninguna tape a otra.
const LEJOS = { frente: [0,-135,0], marco: [0,-165,0], c_pantalla: [0,-62,0], c_iman: [0,-100,-10], c_equilibrio: [0,20,0], c_vibrador: [20,0,0], t_placa: [0,34,0], eje: [0,48,0], palanca: [0,48,0], soporte: [0,80,0], t_soporte: [0,104,0], c_sentido: [34,48,0], p_siesta: [0,112,34], c_bateria: [0,122,0], atras: [0,170,0], t_tapa: [0,194,0], espalda: [0,215,0], cascaron: [0,0,-70], p_cabeza: [0,0,34], c_oido: [0,0,46] };
const HILO = ["#D63A3A", "#22222A", "#F2C230", "#3A8FD6", "#4FA86B", "#F2872E", "#F4F1EA", "#9A6BD0", "#8B5A33"];
const VISTAS = { separado:[-400,150,-215], dentro_nido:[-150,110,-390], dentro_der:[-330,130,-190], dentro_izq:[330,130,-190], techo:[150,-150,-330], dentro:[210,190,-370], costado:[330,120,-290], debajo:[-230,40,400], frente:[-190,80,430], tres:[-400,150,235], der:[400,90,170], izq:[-400,90,170], atras:[230,150,-390], arriba:[-120,190,380], abajo:[-170,-14,430], lado_derecha:[380,70,230], lado_izquierda:[-380,70,230], espalda:[-190,120,-400] };

function dibujarTermometro(r, fiebre) { // 0..1: cuánto sube la raya
  r.save(); r.setTransform(1, 0, 0, 1, 268, 338); r.rotate(.42); r.fillStyle = "#F7F8FA"; r.beginPath(); r.roundRect(0, -17, 200, 34, 17); r.fill();
  r.fillStyle = "#E9DDD0"; r.beginPath(); r.roundRect(34, -6, 146, 12, 6); r.fill(); r.fillStyle = "#E4572E"; r.beginPath(); r.roundRect(14, -6, 24 + 138 * fiebre, 12, 6); r.fill(); r.restore();
}

// opciones: mesa (lo pone sobre una camilla), zoom (rueda), alMarcar(parte, encaje) al tocar el muñeco, margen (aire alrededor), libre (el manual: la cámara vuela a cada paso, acerca mucho y dibuja en alta definición)
export async function montar(lienzo, diseno, { zoom = true, girar = true, mesa = false, libre = false, conEquipo = {}, alMarcar, alMarearse, margen = 1, lugar = "" } = {}) {
  const [G, PL] = await Promise.all([cargar(), cargarPlacas()]);
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const R = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, preserveDrawingBuffer: true });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
  const mundo = new T.Scene(), cam = new T.PerspectiveCamera(27, 1, libre ? 3 : 10, 4200);
  cam.position.set(-190, 130, 430);
  mundo.add(new T.HemisphereLight("#ffffff", "#b9bfd4", 2.05));
  const sol = new T.DirectionalLight("#fff6e8", 2.1); sol.position.set(-160, 260, 220); sol.castShadow = true;
  sol.shadow.mapSize.set(libre ? 4096 : 2048, libre ? 4096 : 2048); Object.assign(sol.shadow.camera, { left: -150, right: 150, top: 170, bottom: -150, near: 50, far: 800 });
  sol.shadow.bias = -.0022; sol.shadow.normalBias = 1.2; mundo.add(sol);
  const relleno = new T.DirectionalLight("#dfe6ff", .7); relleno.position.set(220, 90, -160); mundo.add(relleno);
  const piso = new T.Mesh(new T.PlaneGeometry(900, 900), new T.ShadowMaterial({ depthWrite: false,  color: "#2B2640", opacity: .16 }));
  piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; if (!mesa) mundo.add(piso);
  const muebles = new T.Group(); mundo.add(muebles);
  if (mesa) {
    const pon = (w, h, p, x, y, z, c) => { const m = sombra(new T.Mesh(new T.BoxGeometry(w, h, p), material(c))); m.position.set(x, y, z); muebles.add(m); };
    pon(178, 5, 112, 0, -2.6, 0, "#FFFFFF"); pon(184, 9, 118, 0, -9.8, 0, "#8FC9C4"); pon(120, 70, 60, 0, -49, 0, "#DCE6E8");
  }
  if (lugar) import("./escenarios.js").then(m => muebles.add(m.escenario(lugar))).catch(e => console.error(e));
  const giro = new T.Group(), cuerpo = new T.Group(); cuerpo.rotation.x = -Math.PI / 2; giro.add(cuerpo); mundo.add(giro);
  const ctl = new T.OrbitControls(cam, lienzo);
  Object.assign(ctl, { enableDamping: true, enablePan: false, enableZoom: zoom, enableRotate: girar, minDistance: 190, maxDistance: 900, maxPolarAngle: 1.62 }); ctl.target.set(0, 50, 0);
  if (libre) Object.assign(ctl, { enablePan: true, maxPolarAngle: 2.7, minDistance: 28, maxDistance: 1100, zoomSpeed: 1.3 });
  lienzo.style.touchAction = libre ? "none" : "pan-y"; // el dedo vertical sigue moviendo la página

  const cv = document.createElement("canvas"); cv.width = cv.height = 512; const cx = cv.getContext("2d");
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const aro = new T.Mesh(new T.TorusGeometry(7.6, .7, 12, 48), new T.MeshBasicMaterial({ color: "#E4572E" }));

  let d = diseno, g = {}, base = 0, enc = { y: 50, d: 300 }, abierto = 0, rayos = false, encaje = null, salto = 0, viaje = 0, meta = new T.Vector3(), raton = [0, 0], primera = true, emo = null, hasta = 0, huevo = null, fiebre = null;

  const grupo = (k, sal, op = {}) => { const n = new T.Group(); (op.en || cuerpo).add(n); g[k] = { n, sal: new T.Vector3(...sal), e: g[k]?.e || 0, ...op }; return n; };
  const pone = (en, k, parte, c) => { const m = sombra(new T.Mesh(malla(G, k), material(c || colorDe(d, parte)))); m.userData = { parte, malla: k }; en.add(m); return m; };

  let sep = 0, sola = null; const ocultas = new Set(); // manual: separar las piezas, ver una sola, ocultar
  let guia = null, desdeT = 0; // paso del manual: { puestas, nuevas, desde, z }
  let equipo = { placa: "morada", sentido: false, ...conEquipo };
  function adentro(s) { // s: 1 si los botones van a la derecha
    const M4 = T.Matrix4, gra = Math.PI / 180, M = (...l) => l.reduce((a, b) => a.multiply(b), new M4()), rx = a => new M4().makeRotationX(a * gra), ry = a => new M4().makeRotationY(a * gra), rz = a => new M4().makeRotationZ(a * gra), tr = (x, y, z) => new M4().makeTranslation(x, y, z);
    const alLado = (m, ladoIz) => ladoIz ? M(new M4().makeScale(-1, 1, 1), m, new M4().makeScale(-1, 1, 1)) : m; // la placa se gira, no se espeja
    const EN = { cuerpo: new M4(), principal: M(tr(0, -4.5, 46.25), rx(90 - 4.03)), siesta: tr(0, 15.3 + Y, 70.2), cabeza: tr(0, -4.2, 81.3), bateria: M(tr(0, 10.4 + Y, 15.2), rx(2)),
      manos: alLado(M(tr(21.2, -2, 57.7), ry(-7.5), rz(90), rx(90)), s < 0), pulso: alLado(M(tr(-26.63, -2, 54.7), ry(7.5), rz(-90), rx(90)), s < 0) };
    const nodo = (n, en) => { const m = new T.Group(); m.applyMatrix4(EN[en]); n.add(m); return m; }, lado = k => k === "manos" || k === "corazon" ? s : 1;
    for (const k in PLACA) { const P = PLACA[k], n = grupo("p_" + k, [P.sal[0] * lado(k), P.sal[1], P.sal[2]], { comp: 1 }), D = k === "siesta" ? { siesta: { ...PL.siesta, piezas: PL.siesta.piezas.filter(q => q.n !== "Mi ojo de luz") } } : PL;
      nodo(n, k).add(hacerPlaca(D, k, equipo.placa, P.t, libre));
      if (k === "siesta") { const q = { pieza: ["Su ojo de luz", "Mira por el agujero de la espalda y sabe si es de noche."], k: 1 }; // las patas se doblan hacia el agujero
        const o = new T.Mesh(disco(2.5, 2.1), material("#D9A14A")); o.rotation.x = Math.PI / 2; o.position.set(0, 17.9 + Y, 79); o.userData = q; n.add(sombra(o));
        for (const e of [-1, 1]) { const t = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[4.6 + e * 1.5, 18.7 + Y, 71], [4.4 + e * 1.4, 18.7 + Y, 75], [e * 1.3, 18.6 + Y, 77.5], [e * 1.3, 18 + Y, 79]].map(v => new T.Vector3(...v))), 16, .25, 5), material("#C9CDD6")); t.userData = q; n.add(t); } } }
    { const n = grupo("c_pantalla", [0,-36,0], { comp: 1 }), m = new T.Group(); m.applyMatrix4(matriz(G.e.pantalla)); n.add(m);
      const qp = ["Su pantalla", "Es su cara. Sus ocho pines entran directo en la placa."], mete = (x, y, z, w, f, h, c) => { const b = sombra(new T.Mesh(new T.BoxGeometry(w, f, h), material(c))); b.position.set(x, y, z); b.userData = { pieza: qp, k: 1 }; m.add(b); };
      G.comp.pantalla.slice(0, 2).forEach(c => { const b = caja(c); b.userData = { pieza: qp }; m.add(b); });
      mete(0, 5.25, 20.15, 20.32, 2.5, 2.5, "#1C1B22"); for (let i = 0; i < 8; i++) mete((i - 3.5) * 2.54, 9.4, 20.15, .64, 6.2, .64, "#D9B44A"); // peineta con sus ocho pines
      const v = new T.Mesh(new T.PlaneGeometry(30.4, 30.4), new T.MeshBasicMaterial({ map: tex })); v.rotation.x = Math.PI / 2; v.position.set(0, -.06, 1.2); v.userData = { parte: "cara", pieza: qp }; m.add(v); }
    for (const k in DENTRO) {
      if (k === "oido" && !d.elec.mod.includes("microfono") || k === "sentido" && !equipo.sentido) continue;
      const D = DENTRO[k], n = grupo("c_" + k, [D.sal[0] * lado(k), D.sal[1], D.sal[2]], { comp: 1 }), m = nodo(n, D.en);
      for (const [x, y, z, w, h, a, c] of D.c || []) { const b = sombra(new T.Mesh(new T.BoxGeometry(w, h, a), material(c))); b.position.set(x, y, z); b.userData = { pieza: D.q, k: 1 }; m.add(b); }
      if (D.d) { const [x, y, z, r, h, c] = D.d, b = new T.Mesh(disco(r, h), material(c)); if (D.x) b.rotation.y = Math.PI / 2; else if (D.en === "cuerpo") b.rotation.x = Math.PI / 2; b.position.set(x, y, z); b.userData = { pieza: D.q, k: 1 }; m.add(sombra(b)); }
    }
    // cables: cada hilo por separado, con su enchufe de verdad en la punta
    const V = v => new T.Vector3(...v), tubo = (n, pts, c, q) => { const t = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 36, .48, 6), material(c)); t.userData = { k: 1, pieza: q }; n.add(sombra(t)); };
    const fila = (p, z, paso = 2) => Array.from({ length: p.p }, (_, i) => { const t = (i - (p.p - 1) / 2) * paso; return p.w > p.h ? [p.x + t, p.y, z] : [p.x, p.y + t, z]; });
    const busca = (k, t) => PL[k].piezas.find(q => q.n === t), JP = Object.fromEntries(PL.principal.piezas.filter(q => q.f === "conector" || q.n === "Mi ronroneo").map(q => [q.n, q]));
    const origen = (k, c) => k === "bateria" ? [-1, 1].map(e => V([14 + e, 11.4, 68.2])) : k === "ronroneo" ? [-.8, .8].map(e => V([24.9, 13.2 + e, 45])) : k === "corazon" ? [-1, 0, 1, 2].map(i => V([(i - .5) * 2.54, -5.6, -.7]).applyMatrix4(EN.pulso)) : fila(busca(k, k === "manos" && s < 0 ? "Cable para zurdos" : "Cable a la placa principal"), -1).map(v => V(v).applyMatrix4(EN[k]));
    for (const k in CABLE) for (const suelto of [0, 1]) {
      const C = CABLE[k], j = JP[C.a]; if (suelto && !C.suelto) continue;
      const n = grupo((suelto ? "s_" : "h_") + k, [0,0,0], suelto ? { comp: 1, suelto: 1 } : { comp: 1, cable: 1 }), q = ["El cable de " + C.a.toLowerCase(), C.soldado ? "Viene soldado a la placa: no se enchufa." : "Entra derecho, desde atrás, y en una sola posición."];
      if (C.soldado) { // dos hilos desde la placa; suelto, con el vibrador colgando
        const p = [-2, 2].map(x => [-2.1, -5].map(z => V([j.x + x, j.y, z]).applyMatrix4(EN.principal))).sort((a, b) => a[0].x - b[0].x), c = V(C.suelto), via = suelto ? [[16,16,32], [17,27,36]] : G.via[k].d, cen = p[0][0].clone().add(p[1][0]).multiplyScalar(.5), fin = suelto ? [-.8, .8].map(e => c.clone().add(V([e, -1, 5]))) : origen(k);
        const lejos = fin[0].distanceTo(p[0][0]) + fin[1].distanceTo(p[1][0]) > fin[1].distanceTo(p[0][0]) + fin[0].distanceTo(p[1][0]); if (lejos) fin.reverse();
        p.forEach(([a, b], i) => tubo(n, [a, b, ...via.map(v => V(v).add(a.clone().sub(cen).multiplyScalar(.45))), fin[i]], ["#D63A3A", "#3A8FD6"][i], q));
        if (suelto) { const [,,, r, h, co] = DENTRO.vibrador.d, o = new T.Mesh(disco(r, h), material(co)); o.rotation.x = Math.PI / 2; o.position.copy(c); o.userData = { k: 1, pieza: DENTRO.vibrador.q }; n.add(sombra(o)); }
        continue;
      }
      const m = new T.Group(); m.applyMatrix4(suelto ? M(tr(C.suelto[0] * (C.fijo ? 1 : lado(k)), C.suelto[1], C.suelto[2]), rx(C.adelante ? 90 : -90)) : M(EN.principal, tr(j.x, j.y, 0))); n.add(m); m.updateMatrix();
      const e = sombra(new T.Mesh(new T.BoxGeometry(2 * (j.p - 1) + 2.4, 3.2, 6), material("#FBF8F0"))); e.position.z = -5.8; e.userData = { k: 1, pieza: q }; m.add(e); // de 2,8 a 8,8 mm desde el centro de la placa
      let de = fila({ ...j, x: 0, y: 0 }, -8.8).map(v => [V(v).applyMatrix4(m.matrix), V([v[0], v[1], -11]).applyMatrix4(m.matrix)]), a = origen(k);
      const largo = l => l.reduce((t, v, i) => t + v[0].distanceTo(a[i]), 0); if (largo(de) > largo([...de].reverse())) a = a.reverse();
      const via = suelto ? [[C.suelto[0] * (C.fijo ? 1 : lado(k)) * .9, C.suelto[1] + (C.adelante ? 19 : -19), C.suelto[2] + 3]] : G.via[k][s > 0 ? "d" : "i"], cen = de.reduce((t, v) => t.add(v[0]), new T.Vector3()).multiplyScalar(1 / de.length);
      de.forEach(([p0, p1], i) => { const abre = p0.clone().sub(cen).multiplyScalar(k === "cabeza" && !suelto ? .18 : .45); tubo(n, [p0, p1, ...via.map(v => V(v).add(abre)), a[i]], de.length === 2 ? ["#D63A3A", k === "bateria" ? "#22222A" : "#3A8FD6"][i] : HILO[i % HILO.length], q); });
    }
    if (equipo.sentido) { const n = grupo("h_sentido", [0,0,0], { comp: 1, cable: 1 }); fila(busca("siesta", "Mi sexto sentido"), -1).slice(0, 4).forEach((v, i) => tubo(n, [V(v).applyMatrix4(EN.siesta), ...G.via.sentido.d.map(c => V([c[0], c[1], c[2] + (i - 1.5) * .3])), V([22.4, 6.4 - i * 1.3, 35.6])], HILO[i], ["El cable de su sexto sentido", "Une el radar con la placa del USB-C."])); }
    for (const k in TORNILLOS) { const t = TORNILLOS[k], n = grupo(k, t.sal, { comp: 1 }), m = nodo(n, t.en || "cuerpo"), q = { k: 1, pieza: ["Tornillo de 2 x 8 mm", "Muerde directo en el plástico. Los diez son iguales."] };
      for (const v of t.p) { const o = new T.Group(); o.position.set(...v); if (!t.en) o.rotation.x = Math.PI / 2; m.add(o); // la cabeza mira a -z del grupo
        for (const [r, h, z, c] of [[1.9, 1.3, -.65, "#AEB4BF"], [1.25, .06, -1.31, "#4B505A"], [.95, 8, 4, "#C9CDD6"]]) { const b = new T.Mesh(disco(r, h), new T.MeshStandardMaterial({ color: c, roughness: .3, metalness: .55 })); b.position.z = z; b.userData = q; o.add(sombra(b)); } } }
    { const n = grupo("soporte", [0,26,0], { comp: 1 }), m = pone(n, "soporte", null, "#8E97A8"); m.userData = { pieza: ["El soporte de la energía", "Se atornilla al cuerpo y sostiene la batería y el USB-C."] }; }
  }

  function construir() {
    const antes = g; g = {}; aro.removeFromParent();
    cuerpo.traverse(o => { if (o.isMesh && o !== aro) { o.material.dispose(); if (o.userData.k || o.geometry.type === "BoxGeometry") o.geometry.dispose(); } });
    cuerpo.clear();
    const p = d.piezas, manos = !!p.lado_derecha, lado = d.mano === "d" ? "derecha" : "izquierda";
    pone(grupo("frente", [0,-78,0], { casco: 1 }), "frente", "cuerpo");
    pone(grupo("atras", [0,74,0], { casco: 1 }), "atras", "cuerpo");
    pone(grupo("marco", [0,-98,0], { casco: 1 }), "marco", "marco");
    pone(grupo("cascaron", [0,0,-34], { casco: 1 }), "cascaron_" + d.cascaron, "cascaron"); 
    for (const l of ["derecha", "izquierda"]) {
      const t = l === lado ? "botones" : "liso", s = l === "derecha" ? 1 : -1;
      const n = grupo("panel_" + l, [s * (manos ? 22 : 34), 0, 0], { casco: t === "liso" ? 1 : .55 });
      pone(n, `panel_${t === "liso" ? "pulso" : t}_${l}`, t === "liso" ? "cuerpo" : "panel");
      if (t === "botones") for (const i of [0, 1, 2]) pone(n, `boton_${l}_${i}`, "botones");
      if (!manos) pone(grupo("tope_" + l, [s * 16, 0, 0], { casco: 1 }), "tope_" + l, "cuerpo");
    }
    if (manos) { pone(grupo("eje", [0,0,0], { casco: .5 }), "eje", "lado_derecha"); pone(grupo("palanca", [0,0,0], { comp: 1 }), "palanca", "lado_derecha"); }
    adentro(lado === "derecha" ? 1 : -1);
    for (const l in ENCAJES) {
      const x = p[l], t = tipo(l);
      if (t === "cabeza") {
        const m = new T.Group(); m.matrixAutoUpdate = false; m.matrix.copy(matriz(G.e[l])); cuerpo.add(m);
        pone(grupo(l, [0,0,24], { en: m, casco: 1 }), x ? "cabeza_" + x : "tapon_cabeza", x ? l : "cuerpo");
      } else if (t === "espalda") {
        const n = grupo(l, [0,98,0], { casco: 1 });
        if (x) pone(n, "espalda_" + x, l);
        if (!/yema|chispa|pinguino/.test(x)) pone(n, "tapon_espalda_abajo", "cuerpo");
        if (!/brote|chispa|tuerca/.test(x)) pone(n, "tapon_espalda_arriba", "cuerpo");
      } else {
        const sal = t === "mano" ? [l === "lado_derecha" ? 26 : -26, 0, 0] : [0,0,-62];
        if (x) pone(grupo(l, sal, { casco: 1 }), t === "base" ? "base_" + x : `${t}_${x}_${l.split("_")[1]}`, l);
        else if (t === "base") pone(grupo(l, sal, { casco: 1 }), "tapon_abajo", "cascaron");
      }
    }
    for (const k in g) g[k].lej = !libre ? g[k].sal : LEJOS[k] ? new T.Vector3(...LEJOS[k]) : g[k].sal.clone().multiplyScalar(/^abajo_/.test(k) ? 1.7 : 1.4);
    // encuadre con todo en su lugar
    giro.position.set(0, 0, 0); giro.scale.setScalar(1); giro.updateMatrixWorld(true);
    const c = new T.Box3().setFromObject(cuerpo), alto = c.max.y - c.min.y, ancho = c.max.x - c.min.x, angosto = cam.aspect < 1.05;
    base = -c.min.y; enc = { y: alto / 2 - 1, d: Math.max(300, alto * 3, ancho * 2.8) * (angosto ? 1.12 : 1) * margen };
    for (const k in g) if (antes[k]) { g[k].e = antes[k].e; g[k].o = antes[k].o; g[k].n.position.copy(antes[k].n.position); }
    marcar(encaje); llenar();
  }

  // Mesón de La Desarmaduría: cada pieza se ve de vidrio hasta que la persona la tiene. estado(grupo, malla) -> { lleno, brilla }
  let estado = null;
  function llenar() {
    for (const k in g) g[k].n.traverse(m => { if (!m.isMesh || m === aro) return; const e = estado?.(k, m.userData.malla) || { lleno: 1 }; if (m.userData.brilla && !e.brilla) m.material.emissive?.set(0); m.userData.vacia = !e.lleno; m.userData.brilla = e.brilla; });
  }
  function tocada(x, y) { // qué pieza hay bajo el dedo; si no cae justo, busca alrededor
    const r = lienzo.getBoundingClientRect();
    for (const d of [0, 9, 18]) for (let i = 0; i < (d ? 6 : 1); i++) {
      rayo.setFromCamera(new T.Vector2((x + d * Math.cos(i * Math.PI / 3) - r.left) / r.width * 2 - 1, 1 - (y + d * Math.sin(i * Math.PI / 3) - r.top) / r.height * 2), cam);
      const o = rayo.intersectObject(cuerpo, true).find(aLaVista)?.object; for (let q = o; q; q = q.parent) { const k = Object.keys(g).find(c => g[c].n === q); if (k) return { k, malla: o.userData.malla }; }
    }
    return null;
  }

  function ponerHuevo(tono = colorDe(d, "cascaron"), pintas = colorDe(d, "cuerpo"), golpes = 0) {
    let k = 1; const v = new T.Vector3(); // que envuelva todo el cuerpo
    for (const n of ["frente", "atras", "marco", "cascaron_" + d.cascaron]) { const p = malla(G, n).attributes.position; for (let i = 0; i < p.count; i += 7) { v.fromBufferAttribute(p, i); const z = v.z - ZC, h = Math.pow(Math.pow(Math.abs(v.x) / AX, P) + Math.pow(Math.abs(v.y + 1) / AY, P) + Math.pow(Math.abs(z) / (z > 0 ? ALTO : BAJO), P), 1 / P); k = Math.max(k, h * 1.015); } }
    huevo = { ...hacerHuevo(tono, pintas, k), golpes, nace: 0, temblor: 0 }; huevo.n.position.y = -(ZC - BAJO * k) - base; giro.add(huevo.n); huevo.rajar([0, .22, .6, 1][golpes]); cuerpo.visible = false;
  }
  function moverHuevo(t) {
    const h = huevo; h.temblor *= .94; const suelto = quieto ? 0 : Math.max(0, Math.sin(t / 1700) - .93) * 1.1;
    giro.rotation.z = quieto ? 0 : Math.sin(t / 38) * (h.temblor * .11 + suelto * .35);
    if (!h.nace) return;
    const x = quieto ? 1 : Math.min(1, (t - h.nace) / 1100), sale = 1 - (1 - x) ** 3; cuerpo.visible = true; h.raya.visible = false;
    const r = 1 + 1.7 * (x - 1) ** 3 + .7 * (x - 1) ** 2; cuerpo.scale.setScalar(x >= 1 ? 1 : .72 + .28 * r);
    h.arriba.position.set(46 * sale, 40 * sale, 105 * sale); h.arriba.rotation.set(-.7 * sale, 1.5 * sale, 0); h.arriba.scale.setScalar(Math.max(.001, 1 - x ** 3));
    h.abajo.position.z = -8 * sale; h.abajo.scale.set(1 + .25 * sale, 1 + .25 * sale, Math.max(.001, 1 - sale));
    if (x >= 1) { h.n.removeFromParent(); for (const m of [h.arriba, h.abajo, h.raya]) { m.geometry.dispose(); m.material.dispose(); } giro.rotation.z = 0; cuerpo.scale.setScalar(1); huevo = null; }
  }
  function marcar(l) {
    encaje = l; aro.removeFromParent(); if (!l) return;
    const m = new T.Group(); m.matrixAutoUpdate = false; m.matrix.copy(matriz(G.e[l])); aro.position.z = .8; m.add(aro); cuerpo.add(m);
  }
  function mirar(v) {
    const k = VISTAS[v] ? v : /arriba/.test(v) ? "arriba" : "abajo";
    meta.set(...VISTAS[k]).normalize().multiplyScalar(enc.d).add(new T.Vector3(0, enc.y, 0)); viaje = 1;
  }

  // La cámara del manual: gira alrededor de lo que mira, nunca lo atraviesa.
  let vuelo = null;
  const esf = v => { const r = v.length(); return [r, Math.atan2(v.x, v.z), Math.acos(Math.max(-1, Math.min(1, v.y / r)))]; };
  function volar(c, d, vista) {
    const [, a, b] = esf(vista ? new T.Vector3(...VISTAS[vista]) : cam.position.clone().sub(ctl.target)); vuelo = { c: c.clone(), d: Math.max(ctl.minDistance, Math.min(ctl.maxDistance, d)), a, b, n: 0 };
  }
  function cabe(ks, aire = 16, v = 0) { // esfera que envuelve esas partes ya puestas, o separadas en v
    const caja = new T.Box3(), y = giro.position.y; giro.position.y = base + .4;
    for (const k of ks) if (g[k]) { const p = g[k].n.position.clone(); g[k].n.position.copy(g[k].lej).multiplyScalar(v); g[k].n.updateWorldMatrix(true, true); caja.expandByObject(g[k].n); g[k].n.position.copy(p); }
    giro.position.y = y; const c = caja.getCenter(new T.Vector3()), radio = caja.getSize(new T.Vector3()).length() / 2, f = Math.sin(cam.fov * Math.PI / 360) * Math.min(1, cam.aspect); return [c, (radio + aire) / f];
  }
  const partes = () => Object.keys(g).filter(k => guia ? guia.puestas.includes(k) || guia.nuevas.includes(k) : !g[k].suelto && !g[k].cable);
  function reencuadrar(vista) { // sin vista, no cambia el lado desde el que se mira
    const v = guia ? sep : abierto; let q;
    if (sola) q = cabe([sola], 6); else if (guia && !v) q = cabe(guia.foco || guia.nuevas, guia.aire); else q = cabe(partes().filter(k => !ocultas.has(k)), 8, v);
    if (isFinite(q[1]) && q[1] > 0) volar(...q, vista);
  }
  function avanzar() {
    const v = vuelo, k = quieto || primera ? 1 : .1; const o = esf(cam.position.clone().sub(ctl.target)); let da = v.a - o[1]; da -= Math.round(da / (Math.PI * 2)) * Math.PI * 2;
    ctl.target.lerp(v.c, k); const r = o[0] + (v.d - o[0]) * k, a = o[1] + da * k, b = o[2] + (v.b - o[2]) * k;
    cam.position.set(Math.sin(b) * Math.sin(a), Math.cos(b), Math.sin(b) * Math.cos(a)).multiplyScalar(r).add(ctl.target); if (k === 1 || ++v.n > 90) vuelo = null;
  }

  function sentir(c, ms = 1400, brinca = true) { emo = c; hasta = performance.now() + ms; if (brinca && !quieto) salto = 1; }
  // zamarrearlo lo marea
  let baja = null;
  let vaiven = [], dirX = 0, antX = 0;
  lienzo.addEventListener("pointermove", e => {
    if (e.buttons && baja && Math.hypot(e.clientX - baja[0], e.clientY - baja[1]) > 6) baja = null; // arrastrar no es tocar
    if (!e.buttons || huevo) return; const dx = e.clientX - antX; antX = e.clientX; if (Math.abs(dx) < 9) return;
    if (Math.sign(dx) !== dirX) { dirX = Math.sign(dx); const t = performance.now(); vaiven = [...vaiven.filter(v => t - v < 1300), t]; if (vaiven.length > 5) { vaiven = []; sentir("mareo", 2200, false); alMarearse?.(); } }
  });

  // tocar una parte
  const aLaVista = o => { for (let q = o.object; q; q = q.parent) if (!q.visible) return false; return true; };
  const rayo = new T.Raycaster();
  lienzo.addEventListener("pointerdown", e => { baja = [e.clientX, e.clientY]; viaje = 0; vuelo = null; });
  lienzo.addEventListener("wheel", () => { if (zoom) enc.d = 0; vuelo = null; }, { passive: true });
  if (libre) lienzo.addEventListener("dblclick", e => { // acercarse justo a lo que tocó
    const r = lienzo.getBoundingClientRect(); rayo.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
    const o = rayo.intersectObject(cuerpo, true).find(aLaVista); if (o) volar(o.point, cam.position.distanceTo(o.point) * .45);
  });
  addEventListener("pointermove", e => { const r = lienzo.getBoundingClientRect(), f = (v, a, b) => Math.max(-1, Math.min(1, (v - a) / b * 2 - 1)); raton = [f(e.clientX, r.left, r.width), f(e.clientY, r.top, r.height)]; }, { passive: true });
  lienzo.addEventListener("pointerup", e => {
    if (!alMarcar || !baja || Math.hypot(e.clientX - baja[0], e.clientY - baja[1]) > 6) return;
    const r = lienzo.getBoundingClientRect();
    rayo.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
    const toca = rayo.intersectObject(cuerpo, true).filter(o => !libre || aLaVista(o)), parte = toca.find(o => o.object.userData.parte)?.object.userData.parte;
    if (huevo) return alMarcar("huevo", null, e);
    let cerca = null, dist = 40;
    for (const l in ENCAJES) {
      const m = new T.Matrix4().multiplyMatrices(cuerpo.matrixWorld, matriz(G.e[l])), q = new T.Vector3().setFromMatrixPosition(m);
      if (new T.Vector3(0, 0, 1).transformDirection(m).dot(cam.position.clone().sub(q)) < -20) continue;
      q.project(cam); const h = Math.hypot((q.x + 1) / 2 * r.width + r.left - e.clientX, (1 - q.y) / 2 * r.height + r.top - e.clientY);
      if (h < dist) { dist = h; cerca = l; }
    }
    let clave = null; for (let o = toca[0]?.object; o && !clave; o = o.parent) clave = Object.keys(g).find(k => g[k].n === o);
    alMarcar(parte, ENCAJES[parte] ? parte : cerca, e, clave, toca.find(aLaVista)?.object.userData.pieza);
  });

  function medir() {
    const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return;
    R.setPixelRatio(libre ? Math.min(3, Math.max(2, devicePixelRatio)) : fina); R.setSize(w, h, false);
    cam.aspect = w / h; cam.fov = 27 * Math.min(1.7, Math.max(1, .84 / cam.aspect)); cam.updateProjectionMatrix();
  }
  const ojoTam = new ResizeObserver(medir); ojoTam.observe(lienzo);

  let parpadeo = performance.now() + 2000, guinada = parpadeo + 2000, visible = true, vivo = true;
  const ojoVista = new IntersectionObserver(e => { visible = e[0].isIntersecting; }); ojoVista.observe(lienzo);
  function cuadro(t) {
    if (!vivo) return; requestAnimationFrame(cuadro); if (!visible || document.hidden) return;
    const p = quieto || primera ? 1 : .12; let e = 0;
    for (const k in g) {
      const q = g[k], nueva = guia?.nuevas.includes(k);
      if (guia && (sep || sola)) { // quietas: separadas a mano, o una sola en su lugar
        q.e += ((sola ? 0 : sep) - q.e) * p; e = Math.max(e, q.e); q.n.position.copy(q.lej).multiplyScalar(q.e);
        q.o = (q.cable || q.suelto) ? 0 : guia.puestas.includes(k) || nueva ? 1 : 0;
      } else if (guia) { // las nuevas llegan una y otra vez; el cable aparece cuando ya están en su lugar
        // primero llega lo principal; lo de `tarde` (los tornillos) espera a que eso esté puesto
        const s = guia.desde[k] || [q.sal.x, q.sal.y, q.sal.z], ruta = s[0]?.length ? s : [s], c = (t - desdeT) % (4200 + (guia.tarde ? 1900 : 0)), tarde = guia.tarde?.includes(k), ini = tarde ? 2200 : 500, x = quieto ? tarde ? 1 : .45 : Math.min(1, Math.max(0, (c - ini) / 1300)), falta = nueva ? (1 - x) ** 2 * (1 + x) : 0;
        const tr = falta * ruta.length, n = Math.min(ruta.length - 1, Math.floor(ruta.length - tr)), f = tr - (ruta.length - 1 - n), a = ruta[n], b = ruta[n + 1] || [0, 0, 0]; // en qué tramo va
        q.e = 0; e = guia.z; q.n.position.set(...a.map((v, i) => b[i] + (v - b[i]) * f)); q.o = guia.puestas.includes(k) || nueva && (tarde ? quieto || c > ini - 250 : !q.cable || x === 1) ? guia.vidrio?.includes(k) ? .22 : 1 : 0;
        if (nueva && k.startsWith("c_")) q.n.traverse(m => { if (m.material?.emissive) { m.material.emissive.set("#FF9F1C"); m.material.emissiveIntensity = quieto ? .2 : .12 + .12 * Math.sin(t / 180); } });
      } else { q.e += ((sola ? 0 : abierto) - q.e) * p; e = Math.max(e, q.e); q.n.position.copy(q.lej).multiplyScalar(q.e); }
      const ver = sola ? +(k === sola) : ocultas.has(k) ? 0 : guia ? q.o : q.suelto || q.cable && abierto ? 0 : q.comp && k !== "c_pantalla" && !rayos && !abierto ? 0 : rayos && q.casco ? 1 - q.casco * .84 : 1;
      q.o = guia || q.o === undefined ? ver : q.o + (ver - q.o) * (quieto ? 1 : .16); q.n.visible = q.o > .03;
      q.n.traverse(m => { if (!m.isMesh || m === aro || m.userData.parte === "cara") return; const op = q.o * (m.userData.vacia ? .42 : 1), trans = op < .97;
        if (m.userData.brilla && m.material.emissive) { m.material.emissive.set("#FF9F1C"); m.material.emissiveIntensity = quieto ? .6 : .45 + .4 * Math.sin(t / 190); }
        if (m.material.transparent !== trans) { m.material.transparent = trans; m.material.depthWrite = !trans; m.material.needsUpdate = true; } m.material.opacity = trans ? op : 1; m.castShadow = !trans; m.renderOrder = trans ? 5 : 0; });
    }
    if (huevo) moverHuevo(t);
    if (salto > .01) { salto *= .87; const s = Math.sin(salto * 9) * .035 * salto; giro.scale.set(1 - s, 1 + s, 1 - s); } else giro.scale.setScalar(1);
    const respira = quieto ? 0 : Math.sin(t / 900) * .4 + .4, alza = base + e * 14 + respira;
    giro.position.y += (alza - giro.position.y) * (primera ? 1 : .3);
    if (libre) { if (vuelo) avanzar(); } else {
    const ty = (enc.y + e * 14 - ctl.target.y) * p; ctl.target.y += ty; cam.position.y += ty;
    if (enc.d) { const q = cam.position.clone().sub(ctl.target), l = q.length(), u = l + (enc.d * (1 + e * 1.35) - l) * p; cam.position.copy(ctl.target).add(q.multiplyScalar(u / l)); }
    if (viaje) { cam.position.lerp(meta, quieto ? 1 : .09); if (++viaje > 80 || cam.position.distanceTo(meta) < 3) viaje = 0; }
    }
    let abre = 1, gui = 0;
    if (!quieto) {
      const calma = 1.5 - d.gen.energia / 100;
      if (t > parpadeo + 190) parpadeo = t + 900 + calma * 2600 * (.5 + Math.random()); else if (t > parpadeo) abre = Math.abs((t - parpadeo) / 95 - 1);
      if (d.gen.travesura > 45) { if (t > guinada + 520) guinada = t + 2200 + Math.random() * (9000 - d.gen.travesura * 60); else if (t > guinada) gui = Math.sin((t - guinada) / 520 * Math.PI); }
    }
    const a = 1 - d.gen.timidez / 50;
    dibujarCara(cx, t < hasta ? emo : d.cara, colorDe(d, "cara"), t < hasta ? 1 : abre, quieto ? 0 : raton[0] * a, quieto ? 0 : a < 0 ? .5 : raton[1] * a, t < hasta ? 0 : gui, picoDe(d)); if (fiebre !== null) dibujarTermometro(cx, fiebre); tex.needsUpdate = true;
    ctl.update(); if (lugar) muebles.visible = mesa || cam.position.y > 4; R.render(mundo, cam); primera = false;
  }
  medir(); construir(); cam.position.set(...VISTAS.frente).normalize().multiplyScalar(enc.d).add(new T.Vector3(0, enc.y, 0)); ctl.target.y = enc.y;
  requestAnimationFrame(cuadro);

  return {
    poner(n, conSalto = true) { d = n; construir(); if (conSalto && !quieto) salto = 1; },
    mirar, marcar, sentir,
    equipar(e) { equipo = { ...equipo, ...e }; construir(); }, // color de la placa y extras que no son parte del diseño
    termometro(v) { fiebre = v; }, // null lo saca
    empollar(tono, pintas, golpes) { ponerHuevo(tono, pintas, golpes); }, // golpes: caricias que ya trae
    nacerYa() { if (huevo) huevo.nace = -1e9; },
    // devuelve cuántas caricias lleva; con la tercera nace
    tocarHuevo() {
      if (!huevo || huevo.nace) return 3; const n = ++huevo.golpes; huevo.temblor = 1;
      huevo.rajar([0, .22, .6, 1][n]);
      if (n >= 3) setTimeout(() => { if (huevo) { huevo.nace = performance.now(); sentir("sorpresa", 1300, false); setTimeout(() => sentir("feliz", 2600), 1300); } }, quieto ? 0 : 650);
      return n;
    },
    abrir(v) { abierto = +v; if (v === true) mirar("tres"); }, // true/false, o de 0 a 1 para dejarlo a medias,
    rayos(v) { rayos = v; },
    // Un paso del manual, o null para salir. `foco` son las partes a las que se acerca.
    guiar(v) {
      if (guia) construir(); guia = v && { desde: {}, z: 0, ...v }; desdeT = performance.now(); sep = 0; sola = null;
      if (v) { const [c, r] = cabe(v.foco || v.nuevas, v.aire); volar(c, r, v.vista); }
    },
    todo(vista, abre) { const s = abre ? new T.Vector3(0, enc.y + 14, 0) : new T.Vector3(0, enc.y, 0); volar(s, enc.d * (abre ? 2.35 : 1), vista); },
    partes, reencuadrar, tocada,
    llenar(f) { estado = f; llenar(); },
    casillas() { const l = []; for (const k in g) if (!g[k].suelto) g[k].n.traverse(m => { if (m.isMesh && m !== aro) l.push([k, m.userData.malla]); }); return l; },
    separar(v, vista) { if (guia) { if (!v && sep) desdeT = performance.now(); sep = v; } else abierto = v; reencuadrar(vista); }, // de 0 a 1
    solo(k) { sola = k && g[k] ? k : null; if (!sola) desdeT = performance.now(); reencuadrar(); },
    ocultar(l) { ocultas.clear(); for (const k of l) ocultas.add(k); },
    acercar(f) { const d = vuelo?.d || cam.position.distanceTo(ctl.target); volar(vuelo?.c || ctl.target, d / f); },
    // retrato de frente, siempre cerrado, sin importar cómo esté la vista
    retrato(w = 640, h = 720) {
      const guarda = { p: cam.position.clone(), a: cam.aspect, f: cam.fov, y: ctl.target.y }, ant = lienzo.style.cssText, marca = encaje, est = [];
      muebles.visible = false; marcar(null);
      for (const k in g) { est.push([g[k], g[k].e, g[k].o]); g[k].n.position.set(0, 0, 0); g[k].n.visible = !g[k].comp || k === "c_pantalla"; g[k].n.traverse(m => { if (m.isMesh && m.userData.parte !== "cara") { m.material.transparent = false; m.material.opacity = 1; m.material.depthWrite = true; m.material.needsUpdate = true; m.castShadow = true; } }); }
      giro.scale.setScalar(1); giro.position.y = base; giro.updateMatrixWorld(true);
      dibujarCara(cx, d.cara, colorDe(d, "cara"), 1, 0, 0, 0, picoDe(d)); tex.needsUpdate = true;
      const alto = new T.Box3().setFromObject(cuerpo), y = (alto.max.y + alto.min.y) / 2;
      R.setPixelRatio(1); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = 27; cam.updateProjectionMatrix();
      cam.position.set(...VISTAS.frente).normalize().multiplyScalar(Math.max(300, (alto.max.y - alto.min.y) * 2.75, (alto.max.x - alto.min.x) * 2.7 * h / w)).add(new T.Vector3(0, y, 0)); cam.lookAt(0, y, 0);
      R.render(mundo, cam); const url = lienzo.toDataURL("image/png"); muebles.visible = true;
      cam.position.copy(guarda.p); cam.aspect = guarda.a; cam.fov = guarda.f; cam.updateProjectionMatrix(); medir(); marcar(marca); primera = false;
      return url;
    },
    soltar() { vivo = false; ojoTam.disconnect(); ojoVista.disconnect(); ctl.dispose(); R.dispose(); },
  };
}
