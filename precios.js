// Todo lo que se cobra y a dónde llegan las órdenes. Es el único archivo que hay que tocar
// para cambiar precios. Valores en pesos chilenos.
export const FORMATOS = {
  listo: {
    nombre: "Armado y listo", precio: 89990,
    resumen: "Lo recibes armado, probado y todavía en su huevo.",
    trae: ["Tu diseño impreso y armado", "Electrónica soldada y probada", "Programa instalado", "Batería recargable adentro"],
  },
  kit: {
    nombre: "Kit para armar", precio: 59990,
    resumen: "Recibes todas las piezas y lo armas tú. Hay que soldar.",
    trae: ["Tu diseño impreso, sin armar", "Todos los componentes y cables", "Guía de conexiones y armado", "Programa para instalar por USB"],
  },
};

export const EXTRAS = {
  oido: { nombre: "Oído", precio: 6990, detalle: "Un micrófono: oye tu voz, se asusta con los ruidos y puede aprender su nombre." },
  repuesto: { nombre: "Segundo cascarón", precio: 5990, detalle: "Otro modelo para cambiarle la ropa. Entra a presión, sin herramientas." },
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

export function cuenta(c) {
  const f = FORMATOS[c.formato];
  const lineas = [{ nombre: f.nombre, precio: f.precio }];
  for (const k in EXTRAS) if (c.extras[k]) lineas.push({ nombre: EXTRAS[k].nombre, precio: EXTRAS[k].precio });
  const unidad = lineas.reduce((s, l) => s + l.precio, 0);
  return { lineas, unidad, total: unidad * c.cantidad + ENTREGAS[c.entrega].precio };
}
