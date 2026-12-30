// Dibuja un amigovo en 3D a partir de su diseño. Lo usan la portada y el creador.
import * as T from "./lib/three.js";
import { ENCAJES, tipo, colorDe } from "./diseno.js";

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

const SALIDA = { pantalla:[0,-26,0], bateria:[0,28,0], mpu:[-14,-4,0], vibrador:[16,-2,0], buzzer:[0,-6,14], ldr:[0,16,12], microfono:[-16,-8,10], s3:[0,6,-20] };
const CABLE = { pantalla:"#F59BB6", bateria:"#D63A3A", mpu:"#74B4EC", vibrador:"#FFBF3F", buzzer:"#8ED8AE", ldr:"#B494E8", microfono:"#F2872E" };
const VISTAS = { frente:[-190,80,430], tres:[-300,150,320], der:[400,90,170], izq:[-400,90,170], atras:[230,150,-390], arriba:[-120,190,380], abajo:[-170,-14,430], lado_derecha:[380,70,230], lado_izquierda:[-380,70,230], espalda:[-190,120,-400] };

function dibujarTermometro(r, fiebre) { // 0..1: cuánto sube la raya
  r.save(); r.setTransform(1, 0, 0, 1, 268, 338); r.rotate(.42); r.fillStyle = "#F7F8FA"; r.beginPath(); r.roundRect(0, -17, 200, 34, 17); r.fill();
  r.fillStyle = "#E9DDD0"; r.beginPath(); r.roundRect(34, -6, 146, 12, 6); r.fill(); r.fillStyle = "#E4572E"; r.beginPath(); r.roundRect(14, -6, 24 + 138 * fiebre, 12, 6); r.fill(); r.restore();
}

// opciones: mesa (lo pone sobre una camilla), zoom (rueda), alMarcar(parte, encaje) al tocar el muñeco, margen (aire alrededor)
export async function montar(lienzo, diseno, { zoom = true, girar = true, mesa = false, alMarcar, alMarearse, margen = 1 } = {}) {
  const G = await cargar();
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const R = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, preserveDrawingBuffer: true });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
  const mundo = new T.Scene(), cam = new T.PerspectiveCamera(27, 1, 10, 3000);
  cam.position.set(-190, 130, 430);
  mundo.add(new T.HemisphereLight("#ffffff", "#b9bfd4", 2.05));
  const sol = new T.DirectionalLight("#fff6e8", 2.1); sol.position.set(-160, 260, 220); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -150, right: 150, top: 170, bottom: -150, near: 50, far: 800 });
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
  lienzo.style.touchAction = "pan-y"; // el dedo vertical sigue moviendo la página

  const cv = document.createElement("canvas"); cv.width = cv.height = 512; const cx = cv.getContext("2d");
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const aro = new T.Mesh(new T.TorusGeometry(7.6, .7, 12, 48), new T.MeshBasicMaterial({ color: "#E4572E" }));

  let d = diseno, g = {}, base = 0, enc = { y: 50, d: 300 }, abierto = 0, rayos = false, encaje = null, salto = 0, viaje = 0, meta = new T.Vector3(), raton = [0, 0], primera = true, emo = null, hasta = 0, huevo = null, fiebre = null;

  const grupo = (k, sal, op = {}) => { const n = new T.Group(); (op.en || cuerpo).add(n); g[k] = { n, sal: new T.Vector3(...sal), e: g[k]?.e || 0, ...op }; return n; };
  const pone = (en, k, parte, c) => { const m = sombra(new T.Mesh(malla(G, k), material(c || colorDe(d, parte)))); m.userData = { parte }; en.add(m); return m; };

  function construir() {
    const antes = g; g = {}; aro.removeFromParent();
    cuerpo.traverse(o => { if (o.isMesh && o !== aro) { o.material.dispose(); if (o.userData.k || o.geometry.type === "BoxGeometry") o.geometry.dispose(); } });
    cuerpo.clear();
    const p = d.piezas, manos = !!p.lado_derecha, lado = d.mano === "d" ? "derecha" : "izquierda";
    pone(grupo("frente", [0,-44,0], { casco: 1 }), "frente", "cuerpo");
    pone(grupo("atras", [0,46,0], { casco: 1 }), "atras", "cuerpo");
    pone(grupo("marco", [0,-76,0], { casco: 1 }), "marco", "marco");
    pone(grupo("cascaron", [0,0,-34], { casco: 1 }), "cascaron_" + d.cascaron, "cascaron");
    for (const l of ["derecha", "izquierda"]) {
      const t = l === lado ? "botones" : "liso", s = l === "derecha" ? 1 : -1;
      const n = grupo("panel_" + l, [s * (manos ? 22 : 34), 0, 0], { casco: t === "liso" ? 1 : .55 });
      pone(n, `panel_${t}_${l}`, t === "liso" ? "cuerpo" : "panel");
      if (t === "botones") for (const i of [0, 1, 2]) pone(n, `boton_${l}_${i}`, "botones");
      if (!manos) pone(grupo("tope_" + l, [s * 16, 0, 0], { casco: 1 }), "tope_" + l, "cuerpo");
    }
    if (manos) { pone(grupo("eje", [0,0,0], { casco: .5 }), "eje", "lado_derecha"); pone(grupo("palanca", [0,0,0], { comp: 1 }), "palanca", "lado_derecha"); }
    pone(grupo("bandeja", [0,14,0], { comp: 1 }), "bandeja", "", "#8FA0B8");
    const comps = ["pantalla", "s3", "bateria", ...["mpu", "vibrador", "buzzer", "ldr", "microfono"].filter(m => d.elec.mod.includes(m))];
    const cables = grupo("cables", [0,0,0], { comp: 1, cable: 1 }), placa = new T.Vector3(-8.6, -4, 71);
    comps.forEach((k, i) => {
      let n = grupo("c_" + k, SALIDA[k], { comp: 1 });
      if (k === "pantalla") { const s = new T.Group(); s.applyMatrix4(matriz(G.e.pantalla)); n.add(s); n = s; }
      G.comp[k].forEach(c => n.add(caja(c)));
      if (k === "pantalla") { const m = new T.Mesh(new T.PlaneGeometry(30.4, 30.4), new T.MeshBasicMaterial({ map: tex })); m.rotation.x = Math.PI / 2; m.position.set(0, -.06, 1.2); m.userData = { parte: "cara" }; n.add(m); }
      if (!CABLE[k]) return;
      const c = G.comp[k][0], a = new T.Vector3(c[0] + (k === "pantalla" ? 6 : c[3] * .25), c[1] + (k === "bateria" ? -3 : k === "pantalla" ? 4.6 : c[4] / 2 + .4), c[2] + (k === "pantalla" ? 20 : k === "bateria" ? 24 : 0));
      if (k === "pantalla") a.applyMatrix4(matriz(G.e.pantalla));
      const b = placa.clone().add(new T.Vector3((i % 7 - 3) * 2.4, k === "bateria" ? 12 : 0, -.6)), medio = a.clone().lerp(b, .5).add(new T.Vector3(a.x >= 0 ? 5 : -5, 3, 2));
      const t = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([a, medio, b]), 24, .42, 6), material(CABLE[k])); t.userData = { k: 1 }; cables.add(t);
    });
    for (const l in ENCAJES) {
      const x = p[l], t = tipo(l);
      if (t === "cabeza") {
        const m = new T.Group(); m.matrixAutoUpdate = false; m.matrix.copy(matriz(G.e[l])); cuerpo.add(m);
        pone(grupo(l, [0,0,24], { en: m, casco: 1 }), x ? "cabeza_" + x : "tapon_cabeza", x ? l : "cuerpo");
      } else if (t === "espalda") {
        const n = grupo(l, [0,74,0], { casco: 1 });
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
  const rayo = new T.Raycaster();
  lienzo.addEventListener("pointerdown", e => { baja = [e.clientX, e.clientY]; viaje = 0; });
  lienzo.addEventListener("wheel", () => { if (zoom) enc.d = 0; }, { passive: true });
  addEventListener("pointermove", e => { const r = lienzo.getBoundingClientRect(), f = (v, a, b) => Math.max(-1, Math.min(1, (v - a) / b * 2 - 1)); raton = [f(e.clientX, r.left, r.width), f(e.clientY, r.top, r.height)]; }, { passive: true });
  lienzo.addEventListener("pointerup", e => {
    if (!alMarcar || !baja || Math.hypot(e.clientX - baja[0], e.clientY - baja[1]) > 6) return;
    const r = lienzo.getBoundingClientRect();
    rayo.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
    const toca = rayo.intersectObject(cuerpo, true), parte = toca.find(o => o.object.userData.parte)?.object.userData.parte;
    if (huevo) return alMarcar("huevo", null, e);
    let cerca = null, dist = 40;
    for (const l in ENCAJES) {
      const m = new T.Matrix4().multiplyMatrices(cuerpo.matrixWorld, matriz(G.e[l])), q = new T.Vector3().setFromMatrixPosition(m);
      if (new T.Vector3(0, 0, 1).transformDirection(m).dot(cam.position.clone().sub(q)) < -20) continue;
      q.project(cam); const h = Math.hypot((q.x + 1) / 2 * r.width + r.left - e.clientX, (1 - q.y) / 2 * r.height + r.top - e.clientY);
      if (h < dist) { dist = h; cerca = l; }
    }
    let clave = null; for (let o = toca[0]?.object; o && !clave; o = o.parent) clave = Object.keys(g).find(k => g[k].n === o);
    alMarcar(parte, ENCAJES[parte] ? parte : cerca, e, clave);
  });

  function medir() {
    const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return;
    R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(w, h, false);
    cam.aspect = w / h; cam.fov = 27 * Math.min(1.7, Math.max(1, .84 / cam.aspect)); cam.updateProjectionMatrix();
  }
  const ojoTam = new ResizeObserver(medir); ojoTam.observe(lienzo);

  let parpadeo = performance.now() + 2000, guinada = parpadeo + 2000, visible = true, vivo = true;
  const ojoVista = new IntersectionObserver(e => { visible = e[0].isIntersecting; }); ojoVista.observe(lienzo);
  function cuadro(t) {
    if (!vivo) return; requestAnimationFrame(cuadro); if (!visible || document.hidden) return;
    const p = quieto || primera ? 1 : .12; let e = 0;
    for (const k in g) {
      const q = g[k]; q.e += (abierto - q.e) * p; e = Math.max(e, q.e); q.n.position.copy(q.sal).multiplyScalar(q.e);
      const ver = q.cable && abierto ? 0 : q.comp && k !== "c_pantalla" && !rayos && !abierto ? 0 : rayos && q.casco ? 1 - q.casco * .84 : 1;
      q.o = q.o === undefined ? ver : q.o + (ver - q.o) * (quieto ? 1 : .16); q.n.visible = q.o > .03;
      const trans = q.o < .97;
      q.n.traverse(m => { if (!m.isMesh || m === aro || m.userData.parte === "cara") return; if (m.material.transparent !== trans) { m.material.transparent = trans; m.material.depthWrite = !trans; m.material.needsUpdate = true; } m.material.opacity = trans ? q.o : 1; m.castShadow = !trans; m.renderOrder = trans ? 5 : 0; });
    }
    if (huevo) moverHuevo(t);
    if (salto > .01) { salto *= .87; const s = Math.sin(salto * 9) * .035 * salto; giro.scale.set(1 - s, 1 + s, 1 - s); } else giro.scale.setScalar(1);
    const respira = quieto ? 0 : Math.sin(t / 900) * .4 + .4, alza = base + e * 14 + respira;
    giro.position.y += (alza - giro.position.y) * (primera ? 1 : .3);
    const ty = (enc.y + e * 14 - ctl.target.y) * p; ctl.target.y += ty; cam.position.y += ty;
    if (enc.d) { const q = cam.position.clone().sub(ctl.target), l = q.length(), u = l + (enc.d * (1 + e * .52) - l) * p; cam.position.copy(ctl.target).add(q.multiplyScalar(u / l)); }
    if (viaje) { cam.position.lerp(meta, quieto ? 1 : .09); if (++viaje > 80 || cam.position.distanceTo(meta) < 3) viaje = 0; }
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
