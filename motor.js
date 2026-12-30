// Dibuja un amigovo en 3D a partir de su diseño. Lo usan la portada y el creador.
import * as T from "./lib/three.js";
import { ENCAJES, tipo, colorDe } from "./diseno.js";
import { cargarPlacas, hacerPlaca, disco } from "./placas.js";

let datos; const mallas = new Map();
export const cargar = () => datos ||= fetch(new URL("./datos/piezas.json", import.meta.url)).then(r => { if (!r.ok) throw Error(r.status); return r.json(); });

const bytes = (b, C) => { const s = atob(b), n = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) n[i] = s.charCodeAt(i); return new C(n.buffer); };
function malla(G, k) {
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

export function dibujarCara(r, cara, tinte, abre = 1, mx = 0, my = 0, guino = 0) {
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
}

// El huevo: una cáscara que envuelve al cuerpo, partida en zigzag en dos mitades.
const AX = 37, AY = 29, ZC = 45, ALTO = 56, BAJO = 45, P = 2.5;
function puntoHuevo(a, z, k) {
  const h = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(z - ZC) / (z > ZC ? ALTO : BAJO), P)), 1 / P), c = Math.cos(a), s = Math.sin(a), f = v => Math.sign(v) * Math.pow(Math.abs(v), 2 / P);
  return [AX * k * h * f(c), -1 + AY * k * h * f(s), ZC + (z - ZC) * k];
}
const grieta = a => { const t = a / Math.PI / 2 * 11; return 49 + 9 * (Math.abs(t % 1 - .5) * 2 - .5) + 2.5 * Math.sin(a * 3); };
function cascara(arriba, k, tono, pintas) {
  const U = 264, V = 80, pos = [], col = [], idx = [], base = new T.Color(tono), otro = new T.Color(pintas);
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

// Lo de adentro. Cajas y discos: [forma, x, y, z, ancho, fondo, alto, color, qué es, para qué]. sal: hacia dónde sale al abrirlo.
const I = -1; // lado de los botones: se multiplica por la mano
const DENTRO = {
  bateria: { sal: [0,40,0], cable: "#D63A3A", a: "Mi pancita", c: [[0,10,42,34,9.6,48,"#C9CDD8"],[0,10,66.8,34,9.7,1.8,"#E8B93A"]], q: ["Su batería", "De aquí saca energía. Se enchufa y se puede cambiar."] },
  equilibrio: { sal: [0,14,6], c: [[0,7.2,77.5,20.5,1.4,12.5,"#2A54B8"],[0,8.2,78.5,3,.9,3,"#15161C"]], q: ["Su equilibrio", "Nota si lo mueves, lo cargas o lo zamarreas."] },
  vibrador: { sal: [0,10,-14], cable: "#FFBF3F", a: "Mi ronroneo", d: [-20.5,2,24,5,3,"#C3C7CF"], q: ["Su ronroneo", "Vibra cuando le haces cariño."] },
  corazon: { sal: [I*16,0,0], cable: "#E4572E", a: "Mi corazón", c: [[I*20,-2,58,1.4,14,15,"#7B2FA0"],[I*20.9,-2,60,.8,3.4,5.6,"#15161C"]], q: ["Su sensor de pulso", "Siente tus latidos cuando apoyas el dedo."] },
  boca: { sal: [0,-12,-12], cable: "#8ED8AE", a: "Mi boquita", c: [[0,-15.5,25,4.1,1.6,3,"#1C1B22"]], q: ["Su boca", "Reconoce la comida por el imán que lleva adentro."] },
  iman: { sal: [0,-18,-16], d: [0,-18.5,20,3,2,"#D9DDE5"], q: ["Un imán en la guatita", "Le pega la comida al cuerpo mientras come."] },
  oido: { sal: [0,-6,28], c: [[2,-4,85.5,14,10,1.6,"#2F8F5B"],[2,-4,86.8,4.7,3.8,1,"#C7B27A"]], q: ["Su oído", "Un micrófono. Es un extra."] },
  sentido: { sal: [0,22,-22], cable: "#B494E8", a: "Mi siesta", c: [[10,15,18,15,1.2,20,"#1F5A3A"],[10,16,20,8,.8,8,"#15161C"]], q: ["Su sexto sentido", "Un radar chiquito que nota cuando llegas. Es un extra."] },
};
// placa: posición, giro, salida, a qué enchufe de la principal llega su cable
const PLACA = {
  principal: { en: [0,-5.55,46.5], sal: [0,0,0], t: "Su placa principal" },
  siesta: { en: [0,11,11.5], sal: [0,10,-30], a: "Mi siesta", cable: "#74B4EC", t: "La placa donde se enchufa a descansar" },
  cabecita: { en: [0,-4,83], sal: [0,0,22], a: "Mi cabecita", cable: "#F59BB6", t: "La placa de su cabeza" },
  manitos: { en: [23,-2,58], sal: [18,0,0], a: "Mis manitos", cable: "#F2872E", t: "La placa de sus botones" },
};
const VISTAS = { techo:[150,-150,-330], dentro:[210,190,-370], costado:[330,120,-290], debajo:[-230,40,400], frente:[-190,80,430], tres:[-400,150,235], der:[400,90,170], izq:[-400,90,170], atras:[230,150,-390], arriba:[-120,190,380], abajo:[-170,-14,430], lado_derecha:[380,70,230], lado_izquierda:[-380,70,230], espalda:[-190,120,-400] };

function dibujarTermometro(r, fiebre) { // 0..1: cuánto sube la raya
  r.save(); r.setTransform(1, 0, 0, 1, 268, 338); r.rotate(.42); r.fillStyle = "#F7F8FA"; r.beginPath(); r.roundRect(0, -17, 200, 34, 17); r.fill();
  r.fillStyle = "#E9DDD0"; r.beginPath(); r.roundRect(34, -6, 146, 12, 6); r.fill(); r.fillStyle = "#E4572E"; r.beginPath(); r.roundRect(14, -6, 24 + 138 * fiebre, 12, 6); r.fill(); r.restore();
}

// opciones: mesa (lo pone sobre una camilla), zoom (rueda), alMarcar(parte, encaje) al tocar el muñeco, margen (aire alrededor), libre (el manual: la cámara vuela a cada paso, acerca mucho y dibuja en alta definición)
export async function montar(lienzo, diseno, { zoom = true, girar = true, mesa = false, libre = false, conEquipo = {}, alMarcar, alMarearse, margen = 1 } = {}) {
  const [G, P0] = await Promise.all([cargar(), cargarPlacas()]);
  // en el cuerpo de hoy el enchufe del micrófono no cabe de pie: se dibuja bajito
  const PL = { ...P0, cabecita: { ...P0.cabecita, piezas: P0.cabecita.piezas.map(p => p.n === "Mi orejita" ? { ...p, z: .8 } : p) } };
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const R = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, preserveDrawingBuffer: true });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
  const mundo = new T.Scene(), cam = new T.PerspectiveCamera(27, 1, libre ? 3 : 10, 3000);
  cam.position.set(-190, 130, 430);
  mundo.add(new T.HemisphereLight("#ffffff", "#b9bfd4", 2.05));
  const sol = new T.DirectionalLight("#fff6e8", 2.1); sol.position.set(-160, 260, 220); sol.castShadow = true;
  sol.shadow.mapSize.set(libre ? 4096 : 2048, libre ? 4096 : 2048); Object.assign(sol.shadow.camera, { left: -150, right: 150, top: 170, bottom: -150, near: 50, far: 800 });
  sol.shadow.bias = -.0022; sol.shadow.normalBias = 1.2; mundo.add(sol);
  const relleno = new T.DirectionalLight("#dfe6ff", .7); relleno.position.set(220, 90, -160); mundo.add(relleno);
  const piso = new T.Mesh(new T.PlaneGeometry(900, 900), new T.ShadowMaterial({ color: "#2B2640", opacity: .16 }));
  piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; if (!mesa) mundo.add(piso);
  const muebles = new T.Group(); mundo.add(muebles);
  if (mesa) {
    const pon = (w, h, p, x, y, z, c) => { const m = sombra(new T.Mesh(new T.BoxGeometry(w, h, p), material(c))); m.position.set(x, y, z); muebles.add(m); };
    pon(178, 5, 112, 0, -2.6, 0, "#FFFFFF"); pon(184, 9, 118, 0, -9.8, 0, "#8FC9C4"); pon(120, 70, 60, 0, -49, 0, "#DCE6E8");
  }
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
  const pone = (en, k, parte, c) => { const m = sombra(new T.Mesh(malla(G, k), material(c || colorDe(d, parte)))); m.userData = { parte }; en.add(m); return m; };

  let guia = null, desdeT = 0; // paso del manual: { puestas, nuevas, desde, z }
  let equipo = { placa: "morada", sentido: false, ...conEquipo };
  function adentro(s) { // s: 1 si los botones van a la derecha
    const inc = 4.03 * Math.PI / 180, enchufe = {};
    for (const k in PLACA) {
      const P = PLACA[k], esp = k === "manitos" ? s : 1, n = grupo("p_" + k, [P.sal[0] * esp, P.sal[1], P.sal[2]], { comp: 1 }), m = hacerPlaca(PL, k, equipo.placa, P.t, libre); n.add(m); m.position.set(P.en[0] * esp, P.en[1], P.en[2]);
      if (k === "principal") { m.rotation.x = Math.PI / 2 - inc; m.updateMatrix(); for (const q of PL.principal.piezas) enchufe[q.n] = new T.Vector3(q.x, q.y, q.a ? -4 : 4).applyMatrix4(m.matrix); }
      if (k === "manitos") { m.rotation.order = "ZXY"; m.rotation.set(Math.PI / 2, 0, s * Math.PI / 2); }
      if (P.a) hilo(k, enchufe[P.a], m.position, P.cable);
    }
    { const n = grupo("c_pantalla", [0,-36,0], { comp: 1 }), m = new T.Group(); m.applyMatrix4(matriz(G.e.pantalla)); n.add(m);
      G.comp.pantalla.forEach(c => { const b = caja(c); b.userData = { pieza: ["Su pantalla", "Es su cara. Se enchufa directo a la placa."] }; m.add(b); });
      const v = new T.Mesh(new T.PlaneGeometry(30.4, 30.4), new T.MeshBasicMaterial({ map: tex })); v.rotation.x = Math.PI / 2; v.position.set(0, -.06, 1.2); v.userData = { parte: "cara", pieza: ["Su pantalla", "Es su cara. Se enchufa directo a la placa."] }; m.add(v); }
    for (const k in DENTRO) {
      if (k === "oido" && !d.elec.mod.includes("microfono") || k === "sentido" && !equipo.sentido) continue;
      const D = DENTRO[k], e = k === "corazon" ? s : 1, n = grupo("c_" + k, [D.sal[0] * e, D.sal[1], D.sal[2]], { comp: 1 }); let centro;
      for (const c of D.c || []) { const m = caja([c[0] * e, ...c.slice(1)]); m.userData = { pieza: D.q }; n.add(m); centro ||= m.position; }
      if (D.d) { const [x, y, z, r, h, c] = D.d, m = new T.Mesh(disco(r, h), material(c)); m.rotation.x = Math.PI / 2; m.position.set(x, y, z); m.userData = { pieza: D.q, k: 1 }; n.add(sombra(m)); centro = m.position; }
      if (D.a) hilo(k, enchufe[D.a], centro, D.cable);
    }
    function hilo(k, a, b, c) { const medio = a.clone().lerp(b, .5).add(new T.Vector3(a.x >= 0 ? 3 : -3, 3, 0)), t = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([a, medio, b.clone()]), 24, .5, 6), material(c)); t.userData = { k: 1 }; grupo("h_" + k, [0,0,0], { comp: 1, cable: 1 }).add(t); }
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
      pone(n, `panel_${t}_${l}`, t === "liso" ? "cuerpo" : "panel");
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
        if (!/yema|chispa/.test(x)) pone(n, "tapon_espalda_abajo", "cuerpo");
        if (!/brote|chispa|tuerca/.test(x)) pone(n, "tapon_espalda_arriba", "cuerpo");
      } else {
        const sal = t === "mano" ? [l === "lado_derecha" ? 26 : -26, 0, 0] : [0,0,-62];
        if (x) pone(grupo(l, sal, { casco: 1 }), t === "base" ? "base_" + x : `${t}_${x}_${l.split("_")[1]}`, l);
        else if (t === "base") pone(grupo(l, sal, { casco: 1 }), "tapon_abajo", "cascaron");
      }
    }
    // encuadre con todo en su lugar
    giro.position.set(0, 0, 0); giro.scale.setScalar(1); giro.updateMatrixWorld(true);
    const c = new T.Box3().setFromObject(cuerpo), alto = c.max.y - c.min.y, ancho = c.max.x - c.min.x, angosto = cam.aspect < 1.05;
    base = -c.min.y; enc = { y: alto / 2 - 1, d: Math.max(300, alto * 3, ancho * 2.8) * (angosto ? 1.12 : 1) * margen };
    for (const k in g) if (antes[k]) { g[k].e = antes[k].e; g[k].o = antes[k].o; g[k].n.position.copy(antes[k].n.position); }
    marcar(encaje);
  }

  function ponerHuevo() {
    let k = 1; const v = new T.Vector3(); // que envuelva todo el cuerpo
    for (const n of ["frente", "atras", "marco", "cascaron_" + d.cascaron]) { const p = malla(G, n).attributes.position; for (let i = 0; i < p.count; i += 7) { v.fromBufferAttribute(p, i); const z = v.z - ZC, h = Math.pow(Math.pow(Math.abs(v.x) / AX, P) + Math.pow(Math.abs(v.y + 1) / AY, P) + Math.pow(Math.abs(z) / (z > 0 ? ALTO : BAJO), P), 1 / P); k = Math.max(k, h * 1.015); } }
    const n = new T.Group(); n.rotation.x = -Math.PI / 2; n.position.y = -(ZC - BAJO * k) - base; giro.add(n);
    const pintas = colorDe(d, "cuerpo"), arriba = cascara(true, k, colorDe(d, "cascaron"), pintas), abajo = cascara(false, k, colorDe(d, "cascaron"), pintas); n.add(arriba, abajo);
    const pts = []; for (let i = 0; i <= 330; i++) { const a = -2.4 + i / 330 * Math.PI * 2, b = (a + Math.PI * 2) % (Math.PI * 2); pts.push(new T.Vector3(...puntoHuevo(b, grieta(b), k * 1.004))); }
    const raya = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 660, .55, 5), new T.MeshBasicMaterial({ color: "#4A3B45" })); raya.geometry.setDrawRange(0, 0); n.add(raya);
    huevo = { n, arriba, abajo, raya, golpes: 0, nace: 0, temblor: 0 }; cuerpo.visible = false;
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
  function cabe(ks, aire = 16) { // esfera que envuelve esas partes ya puestas
    const caja = new T.Box3(), y = giro.position.y; giro.position.y = base + .4;
    for (const k of ks) if (g[k]) { const p = g[k].n.position.clone(); g[k].n.position.set(0, 0, 0); g[k].n.updateWorldMatrix(true, true); caja.expandByObject(g[k].n); g[k].n.position.copy(p); }
    giro.position.y = y; const c = caja.getCenter(new T.Vector3()), radio = caja.getSize(new T.Vector3()).length() / 2, f = Math.sin(cam.fov * Math.PI / 360) * Math.min(1, cam.aspect); return [c, (radio + aire) / f];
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
    R.setPixelRatio(libre ? Math.min(3, Math.max(2, devicePixelRatio)) : Math.min(devicePixelRatio, 2)); R.setSize(w, h, false);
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
      if (guia) { // las nuevas llegan una y otra vez; el cable aparece cuando ya están en su lugar
        const c = (t - desdeT) % 4200, x = quieto ? .45 : Math.min(1, Math.max(0, (c - 500) / 1300)), falta = nueva ? (1 - x) ** 2 * (1 + x) : 0, s = guia.desde[k] || q.sal;
        q.e = 0; e = guia.z; q.n.position.set(s[0] ?? s.x, s[1] ?? s.y, s[2] ?? s.z).multiplyScalar(falta); q.o = guia.puestas.includes(k) || nueva && (!q.cable || x === 1) ? 1 : 0;
        if (nueva && k.startsWith("c_")) q.n.traverse(m => { if (m.material?.emissive) { m.material.emissive.set("#FF9F1C"); m.material.emissiveIntensity = quieto ? .2 : .12 + .12 * Math.sin(t / 180); } });
      } else { q.e += (abierto - q.e) * p; e = Math.max(e, q.e); q.n.position.copy(q.sal).multiplyScalar(q.e); }
      const ver = guia ? q.o : q.cable && abierto ? 0 : q.comp && k !== "c_pantalla" && !rayos && !abierto ? 0 : rayos && q.casco ? 1 - q.casco * .84 : 1;
      q.o = q.o === undefined ? ver : q.o + (ver - q.o) * (quieto ? 1 : .16); q.n.visible = q.o > .03;
      const trans = q.o < .97;
      q.n.traverse(m => { if (!m.isMesh || m === aro || m.userData.parte === "cara") return; if (m.material.transparent !== trans) { m.material.transparent = trans; m.material.depthWrite = !trans; m.material.needsUpdate = true; } m.material.opacity = trans ? q.o : 1; m.castShadow = !trans; m.renderOrder = trans ? 5 : 0; });
    }
    if (huevo) moverHuevo(t);
    if (salto > .01) { salto *= .87; const s = Math.sin(salto * 9) * .035 * salto; giro.scale.set(1 - s, 1 + s, 1 - s); } else giro.scale.setScalar(1);
    const respira = quieto ? 0 : Math.sin(t / 900) * .4 + .4, alza = base + e * 14 + respira;
    giro.position.y += (alza - giro.position.y) * (primera ? 1 : .3);
    if (libre) { if (vuelo) avanzar(); } else {
    const ty = (enc.y + e * 14 - ctl.target.y) * p; ctl.target.y += ty; cam.position.y += ty;
    if (enc.d) { const q = cam.position.clone().sub(ctl.target), l = q.length(), u = l + (enc.d * (1 + e * .95) - l) * p; cam.position.copy(ctl.target).add(q.multiplyScalar(u / l)); }
    if (viaje) { cam.position.lerp(meta, quieto ? 1 : .09); if (++viaje > 80 || cam.position.distanceTo(meta) < 3) viaje = 0; }
    }
    let abre = 1, gui = 0;
    if (!quieto) {
      const calma = 1.5 - d.gen.energia / 100;
      if (t > parpadeo + 190) parpadeo = t + 900 + calma * 2600 * (.5 + Math.random()); else if (t > parpadeo) abre = Math.abs((t - parpadeo) / 95 - 1);
      if (d.gen.travesura > 45) { if (t > guinada + 520) guinada = t + 2200 + Math.random() * (9000 - d.gen.travesura * 60); else if (t > guinada) gui = Math.sin((t - guinada) / 520 * Math.PI); }
    }
    const a = 1 - d.gen.timidez / 50;
    dibujarCara(cx, t < hasta ? emo : d.cara, colorDe(d, "cara"), t < hasta ? 1 : abre, quieto ? 0 : raton[0] * a, quieto ? 0 : a < 0 ? .5 : raton[1] * a, t < hasta ? 0 : gui); if (fiebre !== null) dibujarTermometro(cx, fiebre); tex.needsUpdate = true;
    ctl.update(); R.render(mundo, cam); primera = false;
  }
  medir(); construir(); cam.position.set(...VISTAS.frente).normalize().multiplyScalar(enc.d).add(new T.Vector3(0, enc.y, 0)); ctl.target.y = enc.y;
  requestAnimationFrame(cuadro);

  return {
    poner(n, conSalto = true) { d = n; construir(); if (conSalto && !quieto) salto = 1; },
    mirar, marcar, sentir,
    equipar(e) { equipo = { ...equipo, ...e }; construir(); }, // color de la placa y extras que no son parte del diseño
    termometro(v) { fiebre = v; }, // null lo saca
    empollar() { ponerHuevo(); },
    nacerYa() { if (huevo) huevo.nace = -1e9; },
    // devuelve cuántas caricias lleva; con la tercera nace
    tocarHuevo() {
      if (!huevo || huevo.nace) return 3; const n = ++huevo.golpes; huevo.temblor = 1;
      const c = huevo.raya.geometry.index.count; huevo.raya.geometry.setDrawRange(0, Math.floor(c * [0, .22, .6, 1][n] / 3) * 3);
      if (n >= 3) setTimeout(() => { if (huevo) { huevo.nace = performance.now(); sentir("sorpresa", 1300, false); setTimeout(() => sentir("feliz", 2600), 1300); } }, quieto ? 0 : 650);
      return n;
    },
    abrir(v) { abierto = +v; if (v === true) mirar("tres"); }, // true/false, o de 0 a 1 para dejarlo a medias,
    rayos(v) { rayos = v; },
    // Un paso del manual, o null para salir. `foco` son las partes a las que se acerca.
    guiar(v) {
      if (guia) construir(); guia = v && { desde: {}, z: 0, ...v }; desdeT = performance.now();
      if (v) { const [c, r] = cabe(v.foco || v.nuevas, v.aire); volar(c, r, v.vista); }
    },
    todo(vista, abre) { const s = abre ? new T.Vector3(0, enc.y + 14, 0) : new T.Vector3(0, enc.y, 0); volar(s, enc.d * (abre ? 1.95 : 1), vista); },
    acercar(f) { const d = vuelo?.d || cam.position.distanceTo(ctl.target); volar(vuelo?.c || ctl.target, d / f); },
    // retrato de frente, siempre cerrado, sin importar cómo esté la vista
    retrato(w = 640, h = 720) {
      const guarda = { p: cam.position.clone(), a: cam.aspect, f: cam.fov, y: ctl.target.y }, ant = lienzo.style.cssText, marca = encaje, est = [];
      muebles.visible = false; marcar(null);
      for (const k in g) { est.push([g[k], g[k].e, g[k].o]); g[k].n.position.set(0, 0, 0); g[k].n.visible = !g[k].comp || k === "c_pantalla"; g[k].n.traverse(m => { if (m.isMesh && m.userData.parte !== "cara") { m.material.transparent = false; m.material.opacity = 1; m.material.depthWrite = true; m.material.needsUpdate = true; m.castShadow = true; } }); }
      giro.scale.setScalar(1); giro.position.y = base; giro.updateMatrixWorld(true);
      dibujarCara(cx, d.cara, colorDe(d, "cara")); tex.needsUpdate = true;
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
