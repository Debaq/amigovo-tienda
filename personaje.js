// Un amigovo liviano que camina: el mismo diseño de la tienda, con pocas caras y pocas piezas que mover.
import * as T from "./lib/three.js";
import { ENCAJES, tipo, colorDe } from "./diseno.js";
import { dibujarCara } from "./motor.js";

let datos; export const cargarLiviano = () => datos ||= fetch(new URL("./datos/mundo.json", import.meta.url)).then(r => { if (!r.ok) throw Error(r.status); return r.json(); });
const bytes = (b, C) => { const s = atob(b), n = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) n[i] = s.charCodeAt(i); return new C(n.buffer); }, listas = new Map();
function pieza(G, k) {
  if (listas.has(k)) return listas.get(k); const m = G.m[k]; if (!m) return null; const v = bytes(m.v, Int16Array), p = new Float32Array(v.length); for (let i = 0; i < v.length; i++) p[i] = v[i] * m.k + m.c[i % 3];
  let g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3)); g.setIndex(new T.BufferAttribute(bytes(m.f, Uint16Array), 1)); g = T.toCreasedNormals(g, .7); listas.set(k, g); return g;
}
const matriz = a => new T.Matrix4().set(...a, 0, 0, 0, 1);
function junta(l) { // [geometría, color, matriz] -> una sola malla
  const n = l.reduce((s, [g]) => s + g.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
  for (let [g, c, m] of l) { if (m) { g = g.clone(); g.applyMatrix4(m); } P.set(g.attributes.position.array, o); N.set(g.attributes.normal.array, o); const x = new T.Color(c); for (let i = o; i < o + g.attributes.position.array.length; i += 3) { C[i] = x.r; C[i + 1] = x.g; C[i + 2] = x.b; } o += g.attributes.position.array.length; }
  const g = new T.BufferGeometry(); for (const [k, a] of [["position", P], ["normal", N], ["color", C]]) g.setAttribute(k, new T.BufferAttribute(a, 3)); const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .55 })); m.castShadow = m.receiveShadow = true; return m;
}
export function hacerPersonaje(G, d) {
  const n = new T.Group(), salta = new T.Group(), eje = new T.Group(); eje.rotation.x = -Math.PI / 2; salta.add(eje); n.add(salta);
  const p = d.piezas, c = k => colorDe(d, k), L = [], lado = d.mano === "d" ? "derecha" : "izquierda", otro = lado === "derecha" ? "izquierda" : "derecha", mete = (k, col, m) => { const g = pieza(G, k); if (g) L.push([g, col, m]); };
  mete("frente", c("cuerpo")); mete("atras", c("cuerpo")); mete("marco", c("marco")); mete("cascaron_" + d.cascaron, c("cascaron")); mete("panel_botones_" + lado, c("panel")); for (const i of [0, 1, 2]) mete(`boton_${lado}_${i}`, c("botones")); mete("panel_pulso_" + otro, c("cuerpo"));
  const sueltas = {};
  for (const l in ENCAJES) { const x = p[l], t = tipo(l);
    if (t === "cabeza") mete(x ? "cabeza_" + x : "tapon_cabeza", x ? c(l) : c("cuerpo"), matriz(G.e[l]));
    else if (t === "espalda") { if (x) mete("espalda_" + x, c(l)); if (!/yema|chispa|pinguino/.test(x)) mete("tapon_espalda_abajo", c("cuerpo")); if (!/brote|chispa|tuerca/.test(x)) mete("tapon_espalda_arriba", c("cuerpo")); }
    else if (t === "base") { mete(x ? "base_" + x : "tapon_abajo", x ? c(l) : c("cascaron")); }
    else if (x) { const g = pieza(G, `${t}_${x}_${l.split("_")[1]}`); if (!g) continue; const e = matriz(G.e[l]), o = new T.Vector3().setFromMatrixPosition(e), m = junta([[g, c(l), new T.Matrix4().makeTranslation(-o.x, -o.y, -o.z)]]), q = new T.Group(); q.position.copy(o); q.add(m); eje.add(q); sueltas[l] = { q, o }; } }
  eje.add(junta(L));
  const cv = document.createElement("canvas"); cv.width = cv.height = 512; const cx = cv.getContext("2d"), tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = 1006;
  const cara = new T.Group(); cara.applyMatrix4(matriz(G.e.pantalla)); eje.add(cara); for (const [w, y, mt] of [[38, .4, new T.MeshBasicMaterial({ color: "#14112A" })], [30.4, -.06, new T.MeshBasicMaterial({ map: tex })]]) { const v = new T.Mesh(new T.PlaneGeometry(w, w), mt); v.rotation.x = Math.PI / 2; v.position.set(0, y, 1.2); cara.add(v); }
  n.updateMatrixWorld(true); const b = new T.Box3().setFromObject(eje), base = -b.min.y; eje.position.y = base;
  let emo = null, hasta = 0, pest = 0, ult = "", brinco = 0, sig = Math.random() * 2000; const pico = d.cascaron === "pinguino" ? colorDe(d, "pico") : "";
  const yo = {
    n, d, alto: b.max.y - b.min.y, fase: Math.random() * 6, anda: 0,
    sentir(e, ms = 1800, salto = true) { emo = e; hasta = performance.now() + ms; if (salto) brinco = 1; }, brincar() { brinco = 1; }, siente: () => performance.now() < hasta ? emo : null,
    // t: segundos. paso: 0 quieto, 1 caminando. beat: fase del pulso de la música, o null
    mover(t, dt, paso, beat, quieto, baila = 0) {
      yo.anda += (paso - yo.anda) * (1 - Math.exp(-dt * 12)); yo.fase += dt * 11 * Math.max(paso, yo.anda); const s = Math.sin(yo.fase), a = yo.anda; brinco = Math.max(0, brinco - dt * 2.2);
      const golpe = beat === null || quieto ? 0 : Math.max(0, 1 - beat * 3) * (baila ? 1 : .35), b = quieto ? 0 : Math.sin(brinco * Math.PI) * 26, mareo = yo.siente() === "mareo" && !quieto ? Math.sin(t * 9) * .16 : 0;
      salta.position.y = Math.abs(s) * 5.5 * a + b + (baila && !quieto ? Math.sin(Math.min(1, (beat ?? 0) * 1.6) * Math.PI) * 9 * baila : 0); salta.rotation.z = s * .07 * a + mareo + (baila && !quieto ? Math.sin(t * 3.1) * .1 * baila : 0); salta.rotation.x = .06 * a; salta.scale.set(1 + golpe * .025, 1 - golpe * .035 + (quieto ? 0 : Math.sin(t * 1.9 + yo.fase) * .006), 1 + golpe * .025);
      for (const l in sueltas) { const { q, o } = sueltas[l], x = /derecha/.test(l) ? 1 : -1; if (/abajo/.test(l)) { const u = Math.max(0, s * x) * a; q.position.set(o.x, o.y - u * 7, o.z + u * 7); } else { const alza = b > 1 || baila ? Math.abs(Math.sin(t * 8)) * .7 * (baila || 1) : 0; q.rotation.x = -s * x * .55 * a - alza; q.position.copy(o); } }
      const ms = performance.now(); if (yo.pinta) { yo.pinta(cx); tex.needsUpdate = true; ult = ""; return; } if (ms > sig) { pest = ms + 150; sig = ms + 1500 + Math.random() * 3600; } const e = ms < hasta ? emo : d.cara, ojo = ms < pest && ms >= hasta ? .08 : 1, movida = /triste|mareo/.test(e), clave = e + ojo + (movida ? Math.floor(ms / 90) : ""); if (clave !== ult) { ult = clave; dibujarCara(cx, e, colorDe(d, "cara"), ojo, 0, 0, 0, pico); tex.needsUpdate = true; }
    },
    quitar() { n.removeFromParent(); n.traverse(m => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } }); tex.dispose(); },
  }; return yo;
}
