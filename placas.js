// Las placas de verdad en 3D: el contorno y los dibujos salen de los archivos con que se fabrican (herramientas/placas_a_web.py).
import * as T from "./lib/three.js";

let datos; const texturas = new Map(), G = 1.6; // grosor de la placa
export const cargarPlacas = () => datos ||= fetch(new URL("./datos/placas.json", import.meta.url)).then(r => { if (!r.ok) throw Error(r.status); return r.json(); });
export const TONO = { morada: "#3A1B5C", verde: "#1F5A3A", azul: "#2B4FB0", roja: "#C22F2F", negra: "#1B1A1E", blanca: "#EDEAE2" };

function textura(n, c, lado, hd) {
  const k = `${n}-${c}-${lado}`; if (hd) return texturaHD(k, textura(n, c, lado)); if (texturas.has(k)) return texturas.get(k);
  const i = new Image(), t = new T.CanvasTexture(i); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.version = 0; // se sube cuando llega la imagen
 
  i.onload = () => { if (t.image === i) t.needsUpdate = true; }; i.src = new URL(`./img/placas/${k}.webp`, import.meta.url); texturas.set(k, t); return t;
}
const finas = new Set();
function texturaHD(k, t) { // primero se ve la liviana y la fina la reemplaza al llegar
  if (finas.has(k)) return t; finas.add(k); const i = new Image();
  i.onload = () => { t.dispose(); t.image = i; t.needsUpdate = true; }; i.onerror = () => finas.delete(k); i.src = new URL(`./img/placas/${k}-hd.webp`, import.meta.url); return t;
}
const mat = (c, r = .5, m = 0) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
// Prisma de base convexa entre z0 y z1. Con `solo` hace una sola tapa, con su dibujo.
function prisma(p, z0, z1, solo) {
  const v = [], uv = [], x = p.map(q => q[0]), y = p.map(q => q[1]), a = Math.min(...x), b = Math.max(...x), c = Math.min(...y), d = Math.max(...y), n = p.length;
  const pon = (q, z, espejo) => { v.push(q[0], q[1], z); const u = (q[0] - a) / (b - a); uv.push(espejo ? 1 - u : u, (q[1] - c) / (d - c)); };
  let area = 0; for (let i = 0; i < n; i++) { const q = p[i], r = p[(i + 1) % n]; area += q[0] * r[1] - r[0] * q[1]; } const o = area < 0 ? [...p].reverse() : p;
  if (solo !== "lados") for (let i = 1; i < n - 1; i++) {
    if (solo !== "atras") for (const q of [o[0], o[i], o[i + 1]]) pon(q, z1);
    if (solo !== "frente") for (const q of [o[0], o[i + 1], o[i]]) pon(q, z0, true);
  }
  if (!solo || solo === "lados") for (let i = 0; i < n; i++) { const q = o[i], r = o[(i + 1) % n]; pon(q, z0); pon(r, z0); pon(r, z1); pon(q, z0); pon(r, z1); pon(q, z1); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(v), 3)); g.setAttribute("uv", new T.BufferAttribute(new Float32Array(uv), 2)); g.computeVertexNormals(); return g;
}
const circulo = (r, n = 28) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * Math.PI * 2) * r, Math.sin(i / n * Math.PI * 2) * r]);
const caja = (w, h, z, c, r, m) => new T.Mesh(new T.BoxGeometry(w, h, z), mat(c, r, m));
const cilindro = (r, z0, z1, c, a, m) => new T.Mesh(prisma(circulo(r), z0, z1), mat(c, a, m));
export const disco = (r, h) => prisma(circulo(r), -h / 2, h / 2);
const en = (m, x, y, z) => { m.position.set(x, y, z); return m; };

// Una pieza, apoyada en z = 0 y mirando hacia +z.
export function pieza(p) {
  const g = new T.Group(), { w, h, z, c } = p, ORO = "#D9B44A", PLATA = "#C9CDD6";
  if (p.f === "punto") g.add(cilindro(Math.min(w, h) / 2, 0, .15, ORO, .35, .6));
  else if (p.f === "zocalo") {
    g.add(en(caja(w, h, z, c), 0, 0, z / 2)); const largo = w > h, n = p.p;
    for (let i = 0; i < n; i++) { const t = (i - (n - 1) / 2) * 2.54; g.add(en(caja(1.1, 1.1, .1, ORO, .4, .5), largo ? t : 0, largo ? 0 : t, z + .03)); }
  } else if (p.f === "conector") { // JST PH parado: caja abierta hacia arriba con sus pines adentro
    g.add(en(caja(w, h, 1.4, c), 0, 0, .7), en(caja(w, .6, z, c), 0, h / 2 - .3, z / 2), en(caja(w, .6, z, c), 0, .3 - h / 2, z / 2), en(caja(.7, h, z, c), w / 2 - .35, 0, z / 2), en(caja(.7, h, z, c), .35 - w / 2, 0, z / 2));
    for (let i = 0; i < p.p; i++) g.add(en(caja(.5, .5, z - 1.6, ORO, .35, .6), (i - (p.p - 1) / 2) * 2, 0, z / 2));
  } else if (p.f === "hilos") { // donde va soldado un cable
    const L = w > h; for (let i = 0; i < p.p; i++) { const t = (i - (p.p - 1) / 2) * (p.p === 2 ? 4 : Math.max(w, h) > 14 && p.p === 6 ? 2.54 : 2); g.add(en(cilindro(.62, 0, .2, PLATA, .3, .5), L ? t : 0, L ? 0 : t, 0)); }
  } else if (p.f === "boca") { // sensor de tres patas, de pie
    for (const i of [-1, 0, 1]) g.add(en(caja(.45, .4, 6.4, PLATA, .3, .5), i * 1.27, 0, 3.2)); g.add(en(caja(4.1, 1.55, 3.2, c), 0, 0, 7.8));
  } else if (p.f === "cerebro") {
    const tapa = h - 6.4; // la antena queda en la punta de abajo
    g.add(en(caja(w, h, .8, "#23262E"), 0, 0, .4), en(caja(w - 2.2, tapa - 1, 2.3, PLATA, .35, .5), 0, 3, 1.95));
    for (let i = 0; i < 5; i++) g.add(en(caja(w - 5, .5, .1, ORO, .4, .5), 0, -h / 2 + 1.1 + i * 1.05, .85));
    for (let i = 0; i < 2; i++) g.add(en(caja(.5, 1.5, .1, ORO, .4, .5), (i ? 1 : -1) * (w / 2 - 2.6), -h / 2 + 1.6 + i * 2.1, .85));
  } else if (p.f === "redondo") { const r = Math.min(w, h) / 2; g.add(cilindro(r, 0, z, c)); g.add(z > 3 ? cilindro(1.1, z, z + .05, "#000") : en(caja(r, .5, .1, "#7A3B12"), 0, 0, z + .03)); }
  else if (p.f === "boton" || p.f === "botoncito") { g.add(en(caja(w, h, z * .7, PLATA, .4, .4), 0, 0, z * .35)); g.add(cilindro(Math.min(w, h) * .29, z * .7, z, p.f === "boton" ? "#FFC247" : "#F2EFE6")); }
  else if (p.f === "usb") g.add(en(caja(w, h, z, PLATA, .3, .6), 0, 0, z / 2), en(caja(w - 1.6, .1, z - 1.6, "#1C1B22"), 0, h / 2 + .03, z / 2));
  else if (p.f === "luz") { g.add(en(caja(w, h, z, "#FFFFFF"), 0, 0, z / 2)); const l = cilindro(Math.min(w, h) * .33, z, z + .06, "#FFD86B"); l.material.emissive = new T.Color("#FFB52E"); l.material.emissiveIntensity = .8; g.add(l); }
  else if (p.f === "chico") { // cuerpo con sus dos puntas de metal
    const L = w > h, q = .22; g.add(en(caja(L ? w * (1 - 2 * q) : w, L ? h : h * (1 - 2 * q), z, c), 0, 0, z / 2));
    for (const s of [-1, 1]) g.add(en(caja(L ? w * q : w, L ? h : h * q, z + .04, PLATA, .3, .5), L ? s * w * (.5 - q / 2) : 0, L ? 0 : s * h * (.5 - q / 2), z / 2));
  } else { g.add(en(caja(w * .86, h * .86, z, c), 0, 0, z / 2), en(caja(w, h * .8, .3, PLATA, .3, .5), 0, 0, .2)); }
  g.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.userData = { pieza: [p.n, p.q], k: 1 }; } }); return g;
}

// Placa completa: x a la derecha, y hacia arriba, la cara de adelante mira a +z y el centro queda en 0.
export function hacerPlaca(D, nombre, color = "morada", titulo = "", hd = false) {
  const b = D[nombre], g = new T.Group(), que = titulo ? [titulo, "Tócale una pieza para saber qué es."] : null;
  const canto = new T.Mesh(prisma(b.borde, -G / 2, G / 2, "lados"), mat(TONO[color]));
  const f = new T.Mesh(prisma(b.borde, -G / 2, G / 2, "frente"), new T.MeshStandardMaterial({ map: textura(nombre, color, "f", hd), roughness: .45 }));
  const a = new T.Mesh(prisma(b.borde, -G / 2, G / 2, "atras"), new T.MeshStandardMaterial({ map: textura(nombre, color, "a", hd), roughness: .45 }));
  for (const m of [canto, f, a]) { m.castShadow = m.receiveShadow = true; m.userData = { k: 1, pieza: que }; g.add(m); }
  for (const p of b.piezas) {
    const m = pieza(p.a ? { ...p, dx: -p.dx } : p), c = new T.Group(); c.add(m); c.position.set(p.x, p.y, p.a ? -G / 2 : G / 2); if (p.a) c.rotation.y = Math.PI; g.add(c);
  }
  return g;
}

// Visor de una placa suelta: se gira, se da vuelta y dice qué es cada pieza.
export async function montarPlaca(lienzo, { nombre = "principal", color = "morada", alTocar } = {}) {
  const D = await cargarPlacas(), quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const R = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
  const mundo = new T.Scene(), cam = new T.PerspectiveCamera(27, 1, 5, 2000), eje = new T.Group(); mundo.add(eje);
  mundo.add(new T.HemisphereLight("#ffffff", "#c9cde0", 2.2));
  const sol = new T.DirectionalLight("#fff6e8", 1.9); sol.position.set(-60, 90, 130); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -50, right: 50, top: 50, bottom: -50, near: 10, far: 400 }); sol.shadow.bias = -.002; sol.shadow.normalBias = .25; mundo.add(sol);
  const luz = new T.DirectionalLight("#ffffff", 1.4); luz.position.set(60, 40, -130); mundo.add(luz);
  const ctl = new T.OrbitControls(cam, lienzo); Object.assign(ctl, { enableDamping: true, enablePan: false, enableZoom: false }); lienzo.style.touchAction = "pan-y";
  let placa = null, vuelta = 0, marcadas = [], visible = true, baja = null;
  const lejos = () => { const b = D[nombre], t = Math.tan(cam.fov * Math.PI / 360); return Math.max(b.h / 2 / t, b.w / 2 / t / cam.aspect) * 1.22 + 8; };
  const encuadrar = () => { cam.position.set(-.32, .26, 1).normalize().multiplyScalar(lejos()); };
  function limpiar() { marcadas.forEach(m => m.material.emissive.set(0)); marcadas = []; }
  function poner() {
    if (placa) { placa.traverse(m => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } }); placa.removeFromParent(); } marcadas = [];
    placa = hacerPlaca(D, nombre, color); eje.add(placa);
  }
  function marcar(i) { // la enciende, la da vuelta hacia la persona y la nombra
    limpiar(); const p = D[nombre].piezas[i]; if (!p) return; const n = placa.children[i + 3];
    n.traverse(m => { if (m.isMesh) { m.material.emissive.set("#FF9F1C"); m.material.emissiveIntensity = .75; marcadas.push(m); } }); alTocar?.(p, i);
  }
  const rayo = new T.Raycaster();
  lienzo.addEventListener("pointerdown", e => { baja = [e.clientX, e.clientY]; });
  lienzo.addEventListener("pointerup", e => {
    if (!baja || Math.hypot(e.clientX - baja[0], e.clientY - baja[1]) > 6) return; const r = lienzo.getBoundingClientRect();
    const rx = e.clientX - r.left, ry = e.clientY - r.top; let i = -1;
    // las piezas son chicas: si el dedo no cae justo, busca alrededor
    for (const [a, b] of [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5], [10, 0], [-10, 0], [0, 10], [0, -10]]) {
      rayo.setFromCamera(new T.Vector2((rx + a) / r.width * 2 - 1, 1 - (ry + b) / r.height * 2), cam); let o = rayo.intersectObject(placa, true)[0]?.object;
      while (o && o.parent !== placa) o = o.parent; i = o ? placa.children.indexOf(o) - 3 : -1; if (i >= 0) break;
    }
    if (i >= 0) marcar(i); else { limpiar(); alTocar?.(null); }
  });
  const medir = () => { const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return; R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); cam.position.setLength(lejos()); };
  poner(); cam.position.set(-.32, .26, 1); medir(); encuadrar(); new ResizeObserver(medir).observe(lienzo); new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(lienzo);
  (function cuadro() { requestAnimationFrame(cuadro); if (!visible || document.hidden) return; eje.rotation.y += (vuelta - eje.rotation.y) * (quieto ? 1 : .12); ctl.update(); R.render(mundo, cam); })();
  return {
    datos: D, marcar,
    ver(n) { nombre = n; vuelta = 0; poner(); encuadrar(); },
    color(c) { color = c; poner(); },
    voltear() { vuelta += Math.PI; encuadrar(); return Math.round(vuelta / Math.PI) % 2 === 1; },
    mostrarCara(atras) { if (Math.round(vuelta / Math.PI) % 2 !== +atras) vuelta += Math.PI; encuadrar(); },
  };
}
