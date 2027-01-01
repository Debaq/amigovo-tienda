// Formas hechas a mano para los paisajes: el nidal, la isla y los escenarios.
import * as T from "./lib/three.js";
const PI = Math.PI;
// ---- Modelado: todo lo fijo se junta en una sola malla con color por vértice ----
export function torno(perfil, n = 12, tuerce = 0) { // gira un perfil [radio, altura] alrededor de y
  const p = [], ix = []; perfil.forEach(([r, y], j) => { for (let i = 0; i < n; i++) { const a = (i + (j % 2) * tuerce) / n * PI * 2; p.push(Math.cos(a) * r, y, Math.sin(a) * r); } });
  for (let j = 0; j < perfil.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n, c = a + n, d = b + n; ix.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(p), 3)); g.setIndex(ix); return g;
}
export const bola = (n = 14, m = 9) => torno(Array.from({ length: m + 1 }, (_, i) => { const a = -PI / 2 + i / m * PI; return [Math.max(.001, Math.cos(a)), Math.sin(a)]; }), n);
export const cono = (n = 6) => torno([[1, 0], [.001, 1]], n), tubo = (n = 9) => torno([[.001, 0], [1, 0], [1, 1], [.001, 1]], n);
export const hoja = () => { const p = [], ix = [], M = 9; for (let i = 0; i <= M; i++) { const t = i / M, w = Math.sin(Math.pow(t, .75) * PI) * .24, y = Math.sin(t * 1.9) * .9, z = t * t * .75; p.push(-w, y, z, 0, y - w * .35, z + .03, w, y, z); if (i) { const a = i * 3; for (const k of [0, 1]) ix.push(a + k - 3, a + k - 2, a + k, a + k - 2, a + k + 1, a + k); } } const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(p), 3)); g.setIndex(ix); return g; };
export function engranaje(d = 10) { const s = []; for (let i = 0; i < d * 4; i++) { const r = i % 4 < 2 ? 1 : .78, a = (i + .5) / (d * 4) * PI * 2; s.push([Math.cos(a) * r, Math.sin(a) * r]); } const n = s.length, p = [], ix = []; for (const [k, z] of [[1, .12], [1, -.12], [.3, .12], [.3, -.12]]) s.forEach(([x, y], i) => { const q = k === 1 ? [x, y] : [Math.cos(i / n * PI * 2) * .3, Math.sin(i / n * PI * 2) * .3]; p.push(...q, z); }); for (let i = 0; i < n; i++) { const j = (i + 1) % n, c = (a, b, e, f) => ix.push(a, b, e, b, f, e); c(i + n, j + n, i, j); c(i, j, i + 2 * n, j + 2 * n); c(j + n, i + n, j + 3 * n, i + 3 * n); c(i + 2 * n, j + 2 * n, i + 3 * n, j + 3 * n); } const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(p), 3)); g.setIndex(ix); return g; }
export function monton() {
  const P = [], C = [], Q = [], m4 = new T.Matrix4(), v = new T.Vector3();
  return {
    // pone una forma: lugar, tamaño y giro; dura = caras planas
    pon(g, color, [x, y, z], s, giro = [0, 0, 0], dura = false) {
      const o = new T.Group(); o.position.set(x, y, z); Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); o.rotation.set(...giro); o.updateMatrix(); m4.copy(o.matrix);
      const h = g.clone(); h.applyMatrix4(m4); const u = dura ? h.toNonIndexed() : h; u.computeVertexNormals(); const a = u.attributes.position, b = u.attributes.normal, c = new T.Color(color), ix = u.index ? u.index.array : a.array.length / 3;
      const uno = i => { P.push(a.getX(i), a.getY(i), a.getZ(i)); Q.push(b.getX(i), b.getY(i), b.getZ(i)); C.push(c.r, c.g, c.b); }; if (u.index) for (const i of ix) uno(i); else for (let i = 0; i < ix; i++) uno(i);
    },
    malla(extra) { const g = new T.BufferGeometry(); for (const [k, a] of [["position", P], ["normal", Q], ["color", C]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(a), 3)); const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .85, side: T.DoubleSide, ...extra })); m.castShadow = m.receiveShadow = true; return m; },
  };
}
export const azarDe = s => () => (s = (s * 16807) % 2147483647) / 2147483647; // siempre el mismo paisaje

