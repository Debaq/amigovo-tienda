// Todo lo que se vende suelto: qué es, cómo se dibuja y qué lleva un amigovo completo. Los precios están en precios.js.
import * as T from "./lib/three.js";
import { SUELTAS } from "./precios.js";
import { CATALOGO, CASCARONES, ENCAJES, tipo, colorDe } from "./diseno.js";
import { cargar, malla, DENTRO } from "./motor.js";
import { cargarPlacas, hacerPlaca, pieza, disco } from "./placas.js";

export const SECCIONES = [
  ["cuerpo", "El cuerpo", "Impreso en el color que elijas. Se imprime al recibir tu orden."],
  ["ropa", "Su ropa", "Entra a presión, sin herramientas. Las manos vienen de a una, para que las mezcles."],
  ["adentro", "Lo de adentro", "Probado y listo para enchufar. No hay que soldar nada."],
  ["fijar", "Tornillos e imanes", "En packs, con lo justo para un Amigovo completo."],
  ["soldar", "Para soldar", "Los componentes de las placas, para reparar o armar la tuya desde cero. Aquí sí se usa cautín."],
];
const P = [], pon = (cat, id, n, q, dibujo, o = {}) => P.push({ cat, id, n, q, dibujo, ...o, precio: SUELTAS[o.precio || id] });
const PL = { color: 1 }, ESPALDA = [-230, 390, 150]; // desde dónde se mira: x, fondo, alto

pon("cuerpo", "frente", "Frente", "La mitad de adelante, con la ventana de la pantalla.", ["frente"], PL);
pon("cuerpo", "atras", "Tapa trasera", "Cierra la espalda. Usa dos tornillos.", ["atras"], { ...PL, v: ESPALDA });
pon("cuerpo", "marco", "Marco de la pantalla", "El borde que rodea su cara.", ["marco"], PL);
pon("cuerpo", "soporte", "Soporte de la energía", "Va por dentro: sostiene la batería y el USB-C. Usa cuatro tornillos.", ["soporte"], { v: ESPALDA, tono: "#8E97A8" });
pon("cuerpo", "panel_botones", "Panel de los botones", "El costado con los tres agujeros.", l => ["panel_botones_" + l], { ...PL, lado: 1 });
pon("cuerpo", "botones", "Los tres botones", "Sí, tal vez y no. Solo el plástico.", l => [0, 1, 2].map(i => `boton_${l}_${i}`), { ...PL, lado: 1 });
pon("cuerpo", "panel_pulso", "Panel del pulso", "El costado donde apoyas el dedo.", l => ["panel_pulso_" + (l === "derecha" ? "izquierda" : "derecha")], { ...PL, lado: 1, contra: 1 });
pon("cuerpo", "eje", "Eje de las manos", "Une las dos manos por dentro.", ["eje"], PL);
pon("cuerpo", "palanca", "Palanca del eje", "Avisa cuando le chocas la mano.", ["palanca"], PL);
pon("cuerpo", "topes", "Topes de los costados", "Tapan los agujeros si no lleva manos. Vienen dos.", ["tope_derecha", "tope_izquierda"], PL);
pon("cuerpo", "tapon_cabeza", "Tapón de la cabeza", "Cierra un lugar sin adorno. Lleva hasta tres.", ["tapon_cabeza"], PL);
pon("cuerpo", "tapon_espalda_arriba", "Tapón alto de la espalda", "Cuando no lleva nada arriba en la espalda.", ["tapon_espalda_arriba"], { ...PL, v: ESPALDA });
pon("cuerpo", "tapon_espalda_abajo", "Tapón bajo de la espalda", "Cuando no lleva rabo ni cola.", ["tapon_espalda_abajo"], { ...PL, v: ESPALDA });
pon("cuerpo", "tapon_abajo", "Tapón de la base", "Cuando se para en sus patas.", ["tapon_abajo"], { ...PL, v: [-190, -300, -200] });

const NOMBRES = { mano: { yema: "Mano", brote: "Hoja", chispa: "Ala", tuerca: "Pinza", pinguino: "Aleta" }, pie: { yema: "Patas", brote: "Raíces", chispa: "Garras", tuerca: "Botas", pinguino: "Patas palmeadas" } };
for (const k in CASCARONES) pon("ropa", "cascaron_" + k, "Cascarón de " + { yema: "borde roto", brote: "ondas", chispa: "escamas", tuerca: "metal", pinguino: "pingüino" }[k], k === "pinguino" ? "La panza blanca. El pico aparece en su pantalla." : "Medio huevo que lleva puesto.", ["cascaron_" + k], { ...PL, precio: "cascaron" });
for (const k in CATALOGO.cabeza) pon("ropa", "cabeza_" + k, CATALOGO.cabeza[k], "Adorno para la cabeza. Viene uno.", ["cabeza_" + k], { ...PL, precio: "cabeza" });
for (const k in NOMBRES.mano) for (const l of ["derecha", "izquierda"]) pon("ropa", `mano_${k}_${l}`, NOMBRES.mano[k] + " " + l, "Viene una. Puedes mezclarla con otra distinta.", [`mano_${k}_${l}`], { ...PL, precio: "mano" });
for (const k in NOMBRES.pie) pon("ropa", "pie_" + k, NOMBRES.pie[k], "El par.", [`pie_${k}_derecha`, `pie_${k}_izquierda`], { ...PL, precio: "pie" });
for (const k in CATALOGO.espalda) pon("ropa", "espalda_" + k, CATALOGO.espalda[k], "Para la espalda.", ["espalda_" + k], { ...PL, precio: "espalda", v: ESPALDA });
pon("ropa", "base_soporte", "Pedestal", "Reemplaza a las patas.", ["base_soporte"], PL);
pon("ropa", "base_nido", "Nido", "Reemplaza a las patas.", ["base_nido"], PL);

const placa = (k, extra) => (x, t) => { const g = hacerPlaca(t.PL, k, x.placa, "", !!x.hd); if (extra) g.add(...extra(t)); return g; }, B = { placa: 1, v: "frente" };
const cajas = k => (DENTRO[k].c || []).map(([x, y, z, w, h, a, c]) => { const m = new T.Mesh(new T.BoxGeometry(w, h, a), mat(c)); m.position.set(x, y, z); return m; });
const mat = (c, r = .5, m = 0) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m }), junta = l => { const g = new T.Group(); g.add(...l); return g; };
const hilo = (pts, c) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v => new T.Vector3(...v))), 40, .5, 8), mat(c)), HILO = ["#D63A3A", "#22222A", "#F2C230", "#3A8FD6", "#4FA86B", "#F2872E", "#F4F1EA", "#9A6BD0", "#8B5A33"];
const cable = (n, x = 0) => { const e = new T.Mesh(new T.BoxGeometry(2 * n + .4, 3.2, 6), mat("#FBF8F0")); e.position.set(x, 0, 0); return [e, ...Array.from({ length: n }, (_, i) => { const t = x + (i - (n - 1) / 2) * 2; return hilo([[t, 0, -3], [t, 0, -8], [t + 3, 0, -20], [t - 2, 0, -32], [t, 0, -40]], HILO[i]); })]; };
const chip = (k, v) => (x, t) => { const p = t.PL[k].piezas.find(q => q.v === v); return pieza({ ...p, x: 0, y: 0 }); };
const varios = (k, vs, dx) => (x, t) => junta(vs.map((v, i) => { const m = pieza(t.PL[k].piezas.find(q => q.v === v)); m.position.x = (i - (vs.length - 1) / 2) * dx; return m; }));
const redondo = (r, h, c) => { const m = new T.Mesh(disco(r, h), mat(c, .3, .5)); return m; };
const micro = () => { const m = redondo(7, 1.6, "#2F8F5B"), c = new T.Mesh(new T.BoxGeometry(4.7, 3.8, 1), mat("#C7B27A")); c.position.z = 1.3; return junta([m, c]); };
const radar = () => { const a = new T.Mesh(new T.BoxGeometry(15, 20, 1.2), mat("#1F5A3A")), b = new T.Mesh(new T.BoxGeometry(8, 8, .8), mat("#15161C")); b.position.set(0, 1.2, 1); return junta([a, b]); };

pon("adentro", "principal", "Placa principal", "Su cerebro, con el programa puesto. Trae el vibrador, el equilibrio y el sensor de aire.", placa("principal", () => cajas("equilibrio")), B);
pon("adentro", "siesta", "Placa de la siesta", "El USB-C y su ojo de luz. Trae su cable.", placa("siesta"), B);
pon("adentro", "manos", "Placa de los botones", "Los tres botones y el contacto de las caricias. Trae su cable.", placa("manos"), B);
pon("adentro", "cabeza_placa", "Placa de la cabeza", "Siente las caricias. Trae su cable.", placa("cabeza"), B);
pon("adentro", "cabeza_oido", "Placa de la cabeza con oído", "Siente las caricias y oye tu voz, con el micrófono ya puesto. Trae su cable.", placa("cabeza", () => { const m = micro(); m.position.set(0, -.3, 2.7); return [m]; }), B);
pon("adentro", "siesta_sentido", "Placa de la siesta con sexto sentido", "El USB-C, su ojo de luz y el radar ya unido. Trae su cable.", placa("siesta", () => { const m = radar(); m.position.set(0, -20, 0); return [m]; }), B);
pon("adentro", "pantalla", "Pantalla", "Su cara, de 1,54 pulgadas y a color. Entra directo en la placa.", (x, t) => {
  const m = junta(t.G.comp.pantalla.slice(0, 2).map(([x, y, z, w, f, h, c]) => { const b = new T.Mesh(new T.BoxGeometry(w, f, h), mat(c)); b.position.set(x, y, z); return b; }));
  for (let i = 0; i < 8; i++) { const b = new T.Mesh(new T.BoxGeometry(.64, 6.2, .64), mat("#D9B44A", .35, .6)); b.position.set((i - 3.5) * 2.54, 7.4, 20.15); m.add(b); } return m; });
pon("adentro", "pulso", "Sensor de pulso", "Siente tus latidos con el dedo apoyado. Trae su cable.", () => junta(cajas("corazon")), { v: "frente" });
const bateria = h => () => junta([[34, 10, 48, 0, "#C9CDD8"], [34, 10, 2, 25, "#E8B93A"]].map(([w, f, a, z, c]) => { const m = new T.Mesh(new T.BoxGeometry(w, f * h, a), mat(c)); m.position.z = z; return m; }).concat([-1, 1].map(e => hilo([[12 + e, 0, 26], [12 + e, 0, 31], [6 + e, -2, 36], [-4 + e, -2, 34]], e < 0 ? "#D63A3A" : "#22222A"))));
pon("adentro", "bateria1000", "Batería de 1000 mAh", "Se enchufa. La de siempre.", bateria(.6));
pon("adentro", "bateria2000", "Batería de 2000 mAh", "Se enchufa. El doble de energía entre siestas.", bateria(1));

pon("fijar", "tornillo", "Pack de 10 tornillos", "De 2 × 8 mm. Vienen 12: los diez que usa y dos de repuesto.", () => { const m = junta([[1.9, 1.3, -.65, "#AEB4BF"], [1.25, .06, -1.31, "#4B505A"], [.95, 8, 4, "#C9CDD6"], ...Array.from({ length: 9 }, (_, i) => [1.05, .22, .9 + i * .8, "#AEB4BF"])].map(([r, h, z, c]) => { const b = redondo(r, h, c); b.position.z = z; return b; })); m.rotation.x = Math.PI; return m; }, { v: [-300, -330, 190] });
pon("fijar", "iman", "Pack de 5 imanes", "De 6 × 2 mm. Uno para la panza y cuatro para su comida.", () => redondo(3, 2, "#D9DDE5"));

const S1 = { v: "frente" };
pon("soldar", "cerebro", "Cerebro ESP32-S3 N16R8", "Viene sin programa.", chip("principal", "ESP32-S3-WROOM-1-N16R8"), S1);
pon("soldar", "equilibrio", "Sensor de movimiento", "Módulo MMA8452.", () => { const g = junta(cajas("equilibrio")); g.rotation.y = Math.PI; return g; }, S1);
pon("soldar", "vibrador", "Vibrador", "De 10 × 3 mm, con sus dos hilos.", () => junta([redondo(5, 3, "#C3C7CF"), hilo([[-1, 4, 0], [-2, 9, 0], [-1, 17, 0], [-4, 24, 0]], "#D63A3A"), hilo([[1, 4, 0], [1, 9, 0], [2, 17, 0], [-1, 24, 0]], "#3A8FD6")]), S1);
pon("soldar", "microfono", "Micrófono", "Módulo INMP441. Va en la placa de la cabeza.", micro, S1);
pon("soldar", "radar", "Radar", "Módulo LD2416. Va en la placa de la siesta.", radar, S1);
pon("soldar", "aire", "Sensor de aire", "AHT20: temperatura y humedad.", chip("principal", "AHT20"), S1);
pon("soldar", "boca", "Sensor de su boca", "SS49E: reconoce los imanes de la comida.", chip("principal", "SS49E"));
pon("soldar", "reloj", "Reloj", "PCF8563.", chip("principal", "PCF8563T"), S1);
pon("soldar", "cristal", "Cristal del reloj", "32,768 kHz.", chip("principal", "32.768 kHz"), S1);
pon("soldar", "cargador", "Cargador de batería", "MCP73831.", chip("principal", "MCP73831T-2ACI/OT"), S1);
pon("soldar", "guardian", "Protección de la batería", "DW01A.", chip("principal", "DW01A"), S1);
pon("soldar", "regulador", "Regulador de 3,3 V", "AP2112K.", chip("principal", "AP2112K-3.3"), S1);
pon("soldar", "luz", "Luz de color", "WS2812B de 2 × 2 mm.", chip("principal", "WS2812B-2020"), S1);
pon("soldar", "buzzer", "Buzzer", "Pasivo, de 9 × 4 mm.", chip("principal", "Buzzer pasivo 9 x 4 mm"), S1);
pon("soldar", "ojo", "Sensor de luz", "LDR GL5528.", chip("siesta", "LDR GL5528"), S1);
pon("soldar", "usb", "Conector USB-C", "De 16 contactos.", chip("siesta", "USB-C"), { v: [-190, 400, 260] });
pon("soldar", "usb_prot", "Protección del USB", "USBLC6.", chip("siesta", "USBLC6-2SC6"), S1);
pon("soldar", "boton", "Botón de placa", "De 6 mm. La placa de los botones usa tres.", chip("manos", "SI"), S1);
pon("soldar", "zocalo", "Zócalo de la pantalla", "De ocho contactos.", chip("principal", "MI CARA"), S1);
pon("soldar", "conectores", "Conectores de la placa principal", "JST PH parados: 2, 4, 6, 7 y 9 contactos.", (x, t) => junta(["MI PANZA", "MI CORAZON", "MIS MANOS", "MI CABEZA", "MI SIESTA"].map((v, i) => { const m = pieza({ ...t.PL.principal.piezas.find(q => q.v === v), a: 0 }); m.position.y = (2 - i) * 7; return m; })), S1);
pon("soldar", "cables", "Juego de cables", "JST PH de 4, 6, 7 y 9 contactos, con la otra punta libre.", () => junta([...cable(4, -25), ...cable(6, -12), ...cable(7, 4), ...cable(9, 23)]));
pon("soldar", "transistores", "Transistores", "Cinco AO3400A y dos AO3401A.", varios("principal", ["AO3400A", "AO3400A", "AO3401A"], 4.4), S1);
pon("soldar", "diodos", "Diodos", "Dos 1N4148W y un SS14.", varios("principal", ["1N4148W", "SS14", "1N4148W"], 4.6), S1);
pon("soldar", "resistencias", "Resistencias", "Las 31 de un Amigovo, tamaño 0603.", varios("principal", ["1k", "10k", "330", "4k7", "510"], 2), S1);
pon("soldar", "condensadores", "Condensadores", "Los 21 de un Amigovo.", varios("principal", ["100nF", "10uF", "22uF", "100nF"], 2.4), S1);
pon("soldar", "peladas", "Las cuatro placas sin componentes", "Solo las placas, con sus dibujos.", (x, t) => junta([["principal", -24, 0], ["siesta", 16, 22], ["manos", 8, -12], ["cabeza", 34, -8]].map(([k, a, b]) => { const g = hacerPlaca({ [k]: { ...t.PL[k], piezas: [] } }, k, x.placa, "", !!x.hd); g.position.set(a, b, 0); return g; })), B);

export const PRODUCTOS = P, producto = id => P.find(p => p.id === id);

// Lo que lleva un amigovo completo, con el diseño y los colores de cada persona: [id, color, lado, cantidad]
export function completo(d, tonoPlaca = "morada", { sentido, bateria = 1000 } = {}) {
  const l = [], lado = d.mano === "d" ? "derecha" : "izquierda", c = k => colorDe(d, k), va = (id, col = "", n = 1, la = "") => l.push([id, col, la, n]), x = d.piezas, oido = d.elec.mod.includes("microfono");
  va("frente", c("cuerpo")); va("atras", c("cuerpo")); va("marco", c("marco")); va("soporte"); va("panel_botones", c("panel"), 1, lado); va("botones", c("botones"), 1, lado); va("panel_pulso", c("cuerpo"), 1, lado);
  if (x.lado_derecha) { va("eje", c("lado_derecha")); va("palanca", c("lado_derecha")); } else va("topes", c("cuerpo"));
  va("cascaron_" + d.cascaron, c("cascaron"));
  for (const e in ENCAJES) { const t = tipo(e), p = x[e];
    if (t === "cabeza") va(p ? "cabeza_" + p : "tapon_cabeza", p ? c(e) : c("cuerpo"));
    else if (t === "espalda") { if (p) va("espalda_" + p, c(e)); if (!/yema|chispa|pinguino/.test(p)) va("tapon_espalda_abajo", c("cuerpo")); if (!/brote|chispa|tuerca/.test(p)) va("tapon_espalda_arriba", c("cuerpo")); }
    else if (t === "base") va(p ? "base_" + p : "tapon_abajo", p ? c(e) : c("cascaron"));
    else if (p && t === "mano") va(`mano_${p}_${e.split("_")[1]}`, c(e));
    else if (p && /derecha/.test(e)) va(`${t}_${p}`, c(e)); }
  for (const k of ["principal", sentido ? "siesta_sentido" : "siesta", "manos", oido ? "cabeza_oido" : "cabeza_placa"]) va(k, tonoPlaca);
  va("pantalla"); va("pulso"); va("bateria" + bateria); va("tornillo"); va("iman"); return l;
}

// ---- Dibujo ----
export async function taller(lienzo) { // una escena que muestra un producto a la vez
  const [G, PLs] = await Promise.all([cargar(), cargarPlacas()]), t = { G, PL: PLs };
  const R = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, preserveDrawingBuffer: true }), mundo = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, 1, 4000), eje = new T.Group(); eje.rotation.x = -Math.PI / 2; mundo.add(eje, cam);
  mundo.add(new T.HemisphereLight("#ffffff", "#b9bfd4", 2.1)); const sol = new T.DirectionalLight("#fff6e8", 2.3), relleno = new T.DirectionalLight("#dfe6ff", .8); sol.position.set(-160, 260, 220); relleno.position.set(220, 60, -40); cam.add(sol, relleno);
  let radio = 1, dir = new T.Vector3(), hecho = null;
  const limpia = () => { if (!hecho) return; hecho.traverse(m => { if (m.isMesh) { m.material.dispose(); if (!m.userData.fija) m.geometry.dispose(); } }); hecho.removeFromParent(); hecho = null; };
  const encuadra = () => { const h = Math.tan(cam.fov * Math.PI / 360) * Math.min(1, cam.aspect); cam.position.copy(dir).multiplyScalar(radio / h * 1.02); cam.near = radio / 20; cam.far = radio * 40; cam.updateProjectionMatrix(); cam.lookAt(0, 0, 0); };
  return {
    R, mundo, cam, encuadra,
    poner(p, x) {
      limpia(); const l = typeof p.dibujo === "function" ? p.dibujo(p.lado ? x.lado : x, t) : p.dibujo;
      if (Array.isArray(l)) { hecho = new T.Group(); for (const k of l) { const m = new T.Mesh(malla(G, k), mat(p.tono || x.color, .55)); m.userData.fija = 1; hecho.add(m); }
        if (l.length === 2) { // los pares se acercan para que se vean grandes
          const [a, b] = hecho.children, A = new T.Box3().setFromObject(a), B = new T.Box3().setFromObject(b), aire = 5; b.position.x = A.min.x - aire - B.max.x; } } else hecho = l;
      const n = new T.Group(); n.add(hecho); hecho = n; const c = new T.Box3().setFromObject(n), m = c.getCenter(new T.Vector3()); n.children[0].position.sub(m); eje.add(n);
      const tam = c.getSize(new T.Vector3()); radio = tam.length() / 2;
      const v = p.v === "frente" ? [-.11, -.42, 1] : p.v || (p.lado ? [(x.lado === "derecha") !== !!p.contra ? 400 : -400, -190, 120] : [-190, -400, 170]);
      dir.set(v[0], v[2], -v[1]).normalize(); encuadra();
    },
    tam(w, h, r = 1) { R.setPixelRatio(r); R.setSize(w, h, false); cam.aspect = w / h; encuadra(); },
    pinta() { R.render(mundo, cam); },
  };
}
