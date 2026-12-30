// Todo lo que se cobra y a dónde llegan las órdenes. Es el único archivo que hay que tocar
// para cambiar precios. Valores en pesos chilenos.
export const FORMATOS = {
  listo: {
    nombre: "Armado y listo", precio: 89990,
    resumen: "Lo recibes armado, probado y todavía en su huevo.",
    trae: ["Tu diseño impreso y armado", "Electrónica armada y probada", "Batería recargable adentro", "Cuatro imanes para hacer su comida"],
  },
  kit: {
    nombre: "Kit para armar", precio: 59990,
    resumen: "Recibes todas las piezas y lo armas tú. Sin soldar nada.",
    trae: ["Tu diseño impreso, sin armar", "Placa lista, con el programa puesto", "Batería y cables que se enchufan", "Cuatro imanes para hacer su comida", "Guía de armado paso a paso"],
  },
};

// La batería que trae y lo que cuesta llevar otra de recambio.
export const BATERIAS = {
  1000: { nombre: "1000 mAh", precio: 0, recambio: 8990, detalle: "La de siempre." },
  2000: { nombre: "2000 mAh", precio: 5990, recambio: 13990, detalle: "El doble de energía entre siestas." },
};

// El color de la placa, su parte de adentro.
export const PLACAS = {
  morada: { nombre: "Morada", precio: 0 }, verde: { nombre: "Verde", precio: 2990 }, azul: { nombre: "Azul", precio: 2990 },
  roja: { nombre: "Roja", precio: 2990 }, negra: { nombre: "Negra", precio: 2990 }, blanca: { nombre: "Blanca", precio: 2990 },
};

export const EXTRAS = {
  oido: { nombre: "Oído", precio: 6990, detalle: "Un micrófono: oye tu voz, se asusta con los ruidos y puede aprender su nombre." },
  sentido: { nombre: "Sexto sentido", precio: 9990, detalle: "Un radar que funciona mientras está enchufado: nota cuando llegas y te acompaña mientras duermes." },
  repuesto: { nombre: "Segundo cascarón", precio: 5990, detalle: "Otro modelo para cambiarle la ropa. Entra a presión, sin herramientas." },
  recambio: { nombre: "Batería de recambio", detalle: "Una igual a la suya, para cambiarla y seguir. Se enchufa." }, // su precio está en BATERIAS
  comida: { nombre: "Kit de comida", precio: 6990, detalle: "Cerámica en frío de colores y cuatro imanes más, para inventarle platos." },
};

// Piezas sueltas (piezas.html). Un amigovo completo por separado tiene que costar más que el kit y que el armado.
export const SUELTAS = {
  frente: 5990, atras: 4490, marco: 1990, soporte: 2490, panel_botones: 1490, botones: 990, panel_pulso: 1490, eje: 790, palanca: 590, topes: 490,
  tapon_cabeza: 290, tapon_espalda_arriba: 290, tapon_espalda_abajo: 290, tapon_abajo: 390,
  cascaron: 6990, pico: 990, cabeza: 1490, mano: 2490, pie: 2490, espalda: 1490, base_soporte: 2490, base_nido: 3490,
  principal: 27990, siesta: 5990, manos: 3990, cabeza_placa: 3990, cabeza_oido: 11990, siesta_sentido: 17990, pantalla: 5990, pulso: 4990, bateria1000: 9990, bateria2000: 14990,
  tornillo: 100, iman: 390,
  cerebro: 7990, equilibrio: 1990, vibrador: 1490, microfono: 2990, radar: 6990, aire: 1490, boca: 990, reloj: 1290, cargador: 1290, guardian: 790, regulador: 790, luz: 590, buzzer: 990, ojo: 590, usb: 990, usb_prot: 790,
  transistores: 990, diodos: 690, cristal: 590, resistencias: 1490, condensadores: 1990, boton: 490, conectores: 1990, zocalo: 690, cables: 3990, peladas: 12990,
};

export const ENTREGAS = {
  retiro: { nombre: "Retiro en persona", detalle: "Coordinamos lugar y hora contigo.", precio: 0, nota: "Gratis" },
  envio: { nombre: "Envío por pagar", detalle: "Pagas el despacho al recibirlo.", precio: 0, nota: "Por pagar" },
};

// OJO: número inventado, cambiar por el real. Vacío = la persona elige a quién enviarla. WhatsApp: solo números, con 56 adelante.
export const DESTINO = { whatsapp: "565555555", correo: "" };

export const MAX_UNIDADES = 10;

export const pesos = n => "$" + Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, ".");
export const desde = Math.min(...Object.values(FORMATOS).map(f => f.precio));

export const precioExtra = (k, c) => k === "recambio" ? BATERIAS[c.bateria || 1000].recambio : EXTRAS[k].precio;

export function cuenta(c) {
  const f = FORMATOS[c.formato], b = BATERIAS[c.bateria || 1000], p = PLACAS[c.placa || "morada"];
  const lineas = [{ nombre: f.nombre, precio: f.precio }];
  if (b.precio) lineas.push({ nombre: "Batería de " + b.nombre, precio: b.precio });
  if (p.precio) lineas.push({ nombre: "Placa " + p.nombre.toLowerCase(), precio: p.precio });
  for (const k in EXTRAS) if (c.extras[k]) lineas.push({ nombre: EXTRAS[k].nombre, precio: precioExtra(k, c) });
  const unidad = lineas.reduce((s, l) => s + l.precio, 0);
  return { lineas, unidad, total: unidad * c.cantidad + ENTREGAS[c.entrega].precio };
}

// ---- Stock: datos/stock.json ----
let S = null;
export async function leerStock() { // si no se puede leer queda como estaba, y se confirma al recibir la orden
  try { const r = await fetch(new URL("./datos/stock.json", import.meta.url), { cache: "no-store" }); if (r.ok) S = await r.json(); } catch { } return S;
}
// Cuántos amigovos iguales a éste alcanzan a salir.
export function alcanza(c) {
  if (!S) return MAX_UNIDADES; const n = v => v ?? Infinity, l = [MAX_UNIDADES, n(S.amigovo), n(S.placa?.[c.placa]), Math.floor(n(S.bateria?.[c.bateria]) / (c.extras.recambio ? 2 : 1))];
  for (const k in EXTRAS) if (c.extras[k]) l.push(n(S.extras?.[k])); return Math.max(0, Math.min(...l));
}
