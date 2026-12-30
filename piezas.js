// La Desarmaduría: la tienda de piezas hecha juego. El amigovo del mesón es de vidrio y se llena con lo que hay en tu caja.
// Precios en precios.js, productos en catalogo.js.
import { FORMATOS, ENTREGAS, DESTINO, PLACAS, leerStock, pesos } from "./precios.js";
import { esc, lee, guarda, quienEs, confeti } from "./comun.js";
import { COLORES, PERSONAJES, ENCAJES, nuevo, copia, decodificar, codificar, nombreColor, colorDe } from "./diseno.js";
import { SECCIONES, PRODUCTOS, producto, completo, taller } from "./catalogo.js";
import { montar } from "./motor.js";
import { voz, suena, alternarSonido } from "./sonido.js";
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], TOPE = 20, clave = l => [l.id, l.color, l.lado].join("|"), lista = l => new Intl.ListFormat("es").format(l);
const suyo = decodificar(lee("amigovo.diseno", "")), placaSuya = lee("amigovo.compra", {}).placa;
let d = suyo || nuevo("Yema"), equipo = { sentido: false, bateria: 1000 };

let stock = null, op = { color: d.col.cuerpo, placa: PLACAS[placaSuya] ? placaSuya : "morada", lado: d.mano === "d" ? "derecha" : "izquierda" }, errores = {}, nota = "";
let bolsa = lee("amigovo.caja", []).filter(l => l && producto(l.id) && l.n > 0);
const contacto = { nombre: "", contacto: "", comuna: "", nota: "" }; let entrega = "retiro";
let pestana = "encargos", abiertos = new Set(), encargo = null, reto = null, m3 = null, casillas = [], ultima = [], festejado = false;
const hechos = new Set(lee("amigovo.encargos", []));

const linea = (p, n = 1) => ({ id: p.id, color: p.color ? op.color : p.placa ? op.placa : "", lado: p.lado ? op.lado : "", n });
const detalle = l => [l.color && (PLACAS[l.color] ? PLACAS[l.color].nombre : nombreColor(l.color)), l.lado && `botones a la ${l.lado}`].filter(Boolean).join(", ");
const total = () => bolsa.reduce((s, l) => s + producto(l.id).precio * l.n, 0), cuantas = () => bolsa.reduce((s, l) => s + l.n, 0), piezasDe = n => `${n} ${n === 1 ? "pieza" : "piezas"}`;
// Cuántas más caben: los plásticos se imprimen al pedirlos, lo demás depende del stock, sumando todos sus colores.
function cupo(l) {
  const p = producto(l.id), suma = f => bolsa.filter(f).reduce((s, x) => s + x.n, 0); let c = TOPE - suma(x => clave(x) === clave(l));
  if (stock?.piezas?.[l.id] != null) c = Math.min(c, stock.piezas[l.id] - suma(x => x.id === l.id));
  if (p.placa && stock?.placa?.[l.color] != null) c = Math.min(c, stock.placa[l.color] - suma(x => x.id === l.id && x.color === l.color)); return Math.max(0, c);
}
function sumar(l, n) { const x = bolsa.find(y => clave(y) === clave(l)); n = n > 0 ? Math.min(n, cupo(l)) : n; if (x) x.n += n; else if (n > 0) bolsa.push({ ...l, n }); bolsa = bolsa.filter(y => y.n > 0); return n; }

// ---- El mesón: cada pieza a la vista es una casilla que se llena con lo que hay en la caja ----
const SIN_MALLA = { p_principal: "principal", c_equilibrio: "principal", c_vibrador: "principal", h_ronroneo: "principal", p_manos: "manos", h_manos: "manos", c_pantalla: "pantalla", c_corazon: "pulso", h_corazon: "pulso", c_iman: "iman", soporte: "soporte" };
function queEs(k, m) { // de una parte del modelo al producto
  if (/^t_/.test(k)) return "tornillo"; if (/siesta|sentido/.test(k)) return equipo.sentido ? "siesta_sentido" : "siesta"; if (/^[phc]_(cabeza|oido)$/.test(k)) return d.elec.mod.includes("microfono") ? "cabeza_oido" : "cabeza_placa"; if (/bateria$/.test(k)) return "bateria" + equipo.bateria;
  if (SIN_MALLA[k]) return SIN_MALLA[k]; if (!m) return null; if (/^boton_/.test(m)) return "botones"; if (/^tope_/.test(m)) return "topes"; return m.replace(/^(panel_\w+?|pie_\w+?)_(derecha|izquierda)$/, "$1");
}
const lugar = (k, m) => { const id = queEs(k, m); return id && (/^(tapon_cabeza|cabeza_(yema|brote|chispa|tuerca|pinguino))$/.test(id) ? id + "@" + k : id); };
function hacerCasillas() {
  const r = new Map(), c = completo(d, op.placa, equipo);
  for (const [k, m] of m3.casillas()) { const s = lugar(k, m); if (!s || r.has(s)) continue; const id = s.split("@")[0], enc = ENCAJES[k] && d.piezas[k], x = c.find(l => l[0] === id && (!enc || l[1] === colorDe(d, k))); if (x) r.set(s, { s, id, color: x[1], lado: x[2], n: 1 }); }
  casillas = [...r.values()];
}
function llenas() { // qué casillas quedan cubiertas con la caja; primero la que tocó recién
  if (reto) return reto.bien; const hay = new Map(bolsa.map(l => [clave(l), l.n])), r = new Set();
  for (const c of [...casillas].sort((a, b) => ultima.indexOf(b.s) - ultima.indexOf(a.s))) if ((hay.get(clave(c)) || 0) >= c.n) { hay.set(clave(c), hay.get(clave(c)) - c.n); r.add(c.s); } return r;
}
const meta = () => casillas.reduce((s, c) => s + c.n, 0), precioMeson = () => casillas.reduce((s, c) => s + producto(c.id).precio * c.n, 0);
const pendientes = si => encargo ? casillas.filter(c => encargo.va(c) && !si.has(c.s)) : [];
function meson() { // un color opuesto al del cuerpo, para que las piezas de vidrio se distingan
  const [r, g, b] = [1, 3, 5].map(i => parseInt(colorDe(d, "cuerpo").slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), c = M - m; if (c < .15) return "#8FC1E8";
  return `hsl(${((M === r ? (g - b) / c : M === g ? 2 + (b - r) / c : 4 + (r - g) / c) * 60 + 540) % 360} 50% 74%)`;
}
let pista = null;
function pintarMeson() {
  const si = llenas(), va = casillas.reduce((s, c) => s + (si.has(c.s) ? c.n : 0), 0);
  if (m3) m3.llenar((k, m) => { const s = lugar(k, m); return { lleno: si.has(s), brilla: !!pista && pista === s }; });
  $("#quien").textContent = quienEs(d); $("#van").textContent = reto ? `${reto.puntos} bien puestas` : `${va} de ${meta()} piezas`; $("#raya").style.width = (reto ? reto.turno / reto.total : va / (meta() || 1)) * 100 + "%";
  if (reto) return; const entero = casillas.length && si.size === casillas.length;
  if (entero && !festejado) { festejado = true; fiesta(); } else if (!entero) { if (festejado && m3) { abrirlo(100); } festejado = false; }
  if (encargo && !pendientes(si).length) cumplir();
}
function fiesta() {
  encargo?.todo && cumplir(); abrirlo(0); setTimeout(() => { voz("nace"); m3.sentir("feliz", 5000); confeti($("#escena"), [colorDe(d, "cascaron"), colorDe(d, "cuerpo"), "#FFC247", "#FF7A5C"]); }, 700); $("#cartel").innerHTML = ""; ir("caja");
}
function volar(p, x, y) { // la pieza salta del mesón a la caja
  const a = $("#p-caja"), r = a.getBoundingClientRect(), fin = () => { a.classList.remove("salta"); void a.offsetWidth; a.classList.add("salta"); };
  if (!escena || matchMedia("(prefers-reduced-motion: reduce)").matches) return fin();
  const c = document.createElement("canvas"); c.width = 260; c.height = 220; c.className = "vuela"; escena.poner(p, op); escena.pinta(); c.getContext("2d").drawImage(escena.R.domElement, 0, 0, 260, 220); c.style.cssText = `left:${x}px;top:${y}px`; document.body.append(c);
  const dx = r.left + r.width / 2 - x, dy = r.top + r.height / 2 - y; c.animate([{ transform: "scale(.5)" }, { transform: `translate(${dx * .4}px,${Math.min(0, dy) * .5 - 90}px) scale(1.15) rotate(14deg)`, offset: .45 }, { transform: `translate(${dx}px,${dy}px) scale(.2) rotate(50deg)` }], { duration: 620, easing: "cubic-bezier(.4,0,.5,1)" }).onfinish = () => { c.remove(); fin(); };
}
function tocar(e) {
  const t = m3.tocada(e.clientX, e.clientY), c = t && casillas.find(x => x.s === lugar(t.k, t.malla)); if (!c) return; if (reto) return responder(c, e); if (performance.now() < quieta) return;
  const p = producto(c.id), si = llenas(); ultima = [...ultima.filter(s => s !== c.s), c.s]; pista = null;
  if (si.has(c.s)) { sumar(c, -c.n); voz("no"); cartel(p, "Vuelve al mesón.", c); cambio(); return; }
  const falta = c.n, n = sumar(c, falta); if (!n) { voz("no"); cartel(p, "No quedan más por ahora."); return; }
  const antes = { color: op.color, placa: op.placa, lado: op.lado }; op = { ...op, ...(p.color && { color: c.color }), ...(p.lado && { lado: c.lado }) }; volar(p, e.clientX, e.clientY); op = { ...op, ...antes };
  voz(p.cat === "fijar" ? "tic" : "crac"); m3.sentir(c.id === "pantalla" ? "sorpresa" : c.id === "iman" ? "amor" : "feliz", 1100); cartel(p, `${c.n > 1 ? `${c.n} por ` : ""}${pesos(p.precio * c.n)}. ${p.q}`, c, true); cambio();
}
function abrirlo(v, vista) { $("#separar").value = v; m3.separar(v / 100 * .62, vista); m3.acercar(1 + v * (innerWidth < 861 ? .0075 : .005)); }
let borra = 0, enCartel = null;
function cartel(p, t, c, devolver) { enCartel = c; $("#cartel").innerHTML = `<div><b>${p.n}</b><span>${t}</span></div>${devolver ? '<button data-a="devolver">Devolver</button>' : ""}`; clearTimeout(borra); borra = setTimeout(() => { $("#cartel").innerHTML = ""; }, 6000); }
function sentar(x, eq = {}) { // quién está en el mesón
  d = x; equipo = { sentido: false, bateria: 1000, ...eq }; festejado = false; pista = null; $("#escena").style.background = meson();
  if (m3) { m3.equipar({ placa: op.placa, sentido: equipo.sentido }); m3.poner(d); hacerCasillas(); abrirlo(100); if (casillas.length && llenas().size === casillas.length) festejado = true; } pintarTurno(); pintarMeson();
}
const pintarTurno = () => { $("#turno").innerHTML = [...(suyo ? [["", suyo.nombre || "El tuyo"]] : []), ...Object.keys(PERSONAJES).map(n => [n, n])].map(([k, n]) => `<button data-turno="${k}" aria-pressed="${k ? d !== suyo && codificar(d) === codificar(nuevo(k)) : d === suyo}">${esc(n)}</button>`).join(""); };

// ---- Encargos ----
const de = (...ids) => c => ids.includes(c.id);
const ENCARGOS = [
  { id: "escalera", n: "Se cayó por la escalera", q: "Se le trizó la cara. Hay que cambiarle el frente, el marco y la pantalla.", va: de("frente", "marco", "pantalla") },
  { id: "tornillos", n: "El gato se llevó los tornillos", q: "Eran diez y no quedó ninguno. Búscalos: con un pack alcanza y sobran dos.", va: de("tornillo") },
  { id: "pinguino", n: "Fiesta de disfraces", q: "Tiene que llegar de pingüino, de la cabeza a las patas.", va: c => /pinguino/.test(c.id), prepara: () => sentar(nuevo("Pingu")) },
  { id: "oido", n: "No me escucha", q: "Le falta el oído. Va en la placa de la cabeza.", va: de("cabeza_oido"), prepara: () => { const x = copia(d); if (!x.elec.mod.includes("microfono")) x.elec.mod.push("microfono"); sentar(x); } },
  { id: "energia", n: "Se queda dormido temprano", q: "Necesita la batería del doble de energía.", va: de("bateria2000"), prepara: () => sentar(d, { bateria: 2000 }) },
  { id: "entero", n: "Uno entero, desde cero", q: "Todas las piezas, una por una, hasta que despierte.", va: () => true, todo: 1 },
];
function aceptar(id) { encargo = ENCARGOS.find(e => e.id === id); encargo.prepara?.(); pista = null; voz("feliz"); const si = llenas(); if (!pendientes(si).length) return cumplir(); encargo.ini = casillas.filter(c => encargo.va(c)).map(c => c.s); pintarPanel(); pintarMeson(); }
function cumplir() { const e = encargo; encargo = null; pista = null; hechos.add(e.id); guarda("amigovo.encargos", [...hechos]); if (!e.todo) { setTimeout(() => { voz("orden"); m3?.sentir("amor", 2600); }, 350); clearTimeout(borra); $("#cartel").innerHTML = `<div><b>Encargo cumplido</b><span>${e.n}. Las piezas están en tu caja.</span></div>`; borra = setTimeout(() => { $("#cartel").innerHTML = ""; }, 6000); } if (pestana === "encargos") pintarPanel(); pintarMeson(); }
function verEncargos() {
  const mejor = lee("amigovo.dondeva", 0), si = llenas();
  return `<h2>Toca una pieza y es tuya</h2><p>Las de vidrio todavía no las tienes. Toca de nuevo para devolverla.</p>
<h2>Encargos</h2><ul class="encargos">${ENCARGOS.map(e => { const en = encargo?.id === e.id, l = en ? casillas.filter(c => e.va(c)) : []; return `<li class="${en ? "en" : ""}"><h3>${e.n}</h3><p>${e.q}</p>${en ? (e.todo ? "" : `<ul>${l.map(c => `<li class="${si.has(c.s) ? "ya" : ""}">${producto(c.id).n}${c.n > 1 ? ` × ${c.n}` : ""}</li>`).join("")}</ul>`) + `<div><button data-a="pista">Dame una pista</button><button data-a="soltar">Dejarlo</button></div>` : `<div><button data-encargo="${e.id}">${hechos.has(e.id) ? "Repetir" : "Aceptar"}</button>${hechos.has(e.id) ? '<span class="ya">Cumplido</span>' : ""}</div>`}</li>`; }).join("")}</ul>
<h2></h2><div class="juega"><h2>¿Dónde va?</h2><p>Te muestro una pieza y tú me dices de dónde salió. Tres errores y se acaba.${mejor ? ` Tu mejor marca: ${mejor} de 10.` : ""}</p><button class="boton" data-a="jugar">Jugar</button></div>`;
}

// ---- Juego: ¿dónde va? ----
let quieta = 0; // al terminar, un toque de más no se lleva nada
function jugar() {
  const ids = [...new Set(casillas.map(c => c.id))].filter(i => !/^tapon/.test(i)).sort(() => Math.random() - .5).slice(0, 10); encargo = null; pista = null; $("#cartel").innerHTML = "";
  reto = { ids, turno: 0, total: ids.length, puntos: 0, malas: 0, bien: new Set() }; abrirlo(100); document.body.classList.add("jugando"); pintarPanel(); preguntar();
}
function preguntar() {
  pintarMeson(); const r = $("#reto"); if (reto.turno >= reto.total || reto.malas >= 3) return terminar();
  const p = producto(reto.ids[reto.turno]), c = casillas.find(x => x.id === p.id); r.hidden = false; r.innerHTML = `<canvas width="260" height="220"></canvas><div><b>${p.n}</b><span>${reto.turno + 1} de ${reto.total}. ${reto.malas ? `Errores: ${reto.malas} de 3` : "¿Dónde va?"}</span></div><button data-a="salir">Salir</button>`;
  let v = 0; (function foto() { if (!escena) return void (v++ < 40 && setTimeout(foto, 200)); const cv = r.querySelector("canvas"); if (!cv || reto?.ids[reto.turno] !== p.id) return; escena.poner(p, { ...op, color: c.color || op.color, lado: c.lado || op.lado }); const l = texturasListas(escena.mundo); escena.pinta(); const x = cv.getContext("2d"); x.clearRect(0, 0, 260, 220); x.drawImage(escena.R.domElement, 0, 0, 260, 220); if (!l && v++ < 40) setTimeout(foto, 300); })();
}
function responder(c) {
  if (reto.espera) return;
  const id = reto.ids[reto.turno]; if (c.id === id) { reto.puntos++; casillas.filter(x => x.id === id).forEach(x => reto.bien.add(x.s)); reto.turno++; voz("feliz"); m3.sentir("feliz", 900); return preguntar(); }
  reto.malas++; voz("no"); m3.sentir("mareo", 900, false); const r = $("#reto"); r.classList.remove("mal-t"); void r.offsetWidth; r.classList.add("mal-t"); clearTimeout(borra); $("#cartel").innerHTML = `<div><b>Ahí va otra cosa</b><span>Eso es: ${producto(c.id).n.toLowerCase()}.</span></div>`; borra = setTimeout(() => { $("#cartel").innerHTML = ""; }, 2600);
  // se ilumina dónde iba, y sigue la próxima
  pista = casillas.find(x => x.id === id).s; pintarMeson(); const este = reto; reto.espera = true; r.querySelector("span").textContent = `Iba donde brilla. Errores: ${reto.malas} de 3`;
  setTimeout(() => { if (reto !== este) return; pista = null; reto.espera = false; reto.turno++; preguntar(); }, 1900);
}
function terminar(sale) {
  const x = reto; reto = null; pista = null; quieta = performance.now() + 1200; $("#reto").hidden = true; document.body.classList.remove("jugando"); clearTimeout(borra); if (!sale) {
    const antes = lee("amigovo.dondeva", 0); if (x.puntos > antes) guarda("amigovo.dondeva", x.puntos); const gana = x.puntos === x.total; voz(gana ? "nace" : "bostezo"); if (gana) { confeti($("#escena"), ["#FFC247", "#FF7A5C", "#8FD6A6"]); m3.sentir("amor", 3000); }
    $("#cartel").innerHTML = `<div><b>${gana ? "Te lo sabes de memoria" : x.puntos > antes ? "Nueva marca" : "Se acabó"}</b><span>${x.puntos} de ${x.total} bien puestas.</span></div><button data-a="jugar">Otra vez</button>`; } else $("#cartel").innerHTML = "";
  pintarPanel(); pintarMeson();
}

// ---- Panel ----
const cambio = () => { guarda("amigovo.caja", bolsa); pintarMeson(); if (pestana === "cajones") pintarBotones(); else if (pestana !== "inventa") pintarPanel(); pintarPie(); };
const boton = (p, l = linea(p)) => { const x = bolsa.find(y => clave(y) === clave(l)), c = cupo(l), nom = esc(p.n);
  return x ? `<div class="pone"><button data-suma="-1" aria-label="Quitar ${nom}">−</button><output>${x.n}</output><button data-suma="1" aria-label="Agregar otra: ${nom}" ${c ? "" : "disabled"}>+</button></div>` : `<button class="mete" data-suma="1" aria-label="Agregar ${nom}" ${c ? "" : "disabled"}>${c ? "Agregar" : "Agotado"}</button>`; };
const puntos = (l, cual, tipo) => `<div class="puntos" role="group" aria-label="${tipo === "color" ? "Color del plástico" : "Color de la placa"}">${l.map(([k, n, c, no]) => `<button data-${tipo}="${k}" aria-pressed="${k === cual}" aria-label="${n}${no ? ", agotada" : ""}" title="${n}${no ? ", agotada" : ""}" ${no ? "disabled" : ""}><i style="--c:${c}"></i></button>`).join("")}</div>`;
const ladoHTML = () => `<div class="dosl" role="group" aria-label="Lado de los botones">${["derecha", "izquierda"].map(l => `<button data-lado="${l}" aria-pressed="${op.lado === l}">Botones a la ${l}</button>`).join("")}</div>`;
const elige = c => c === "cuerpo" || c === "ropa" ? `<b>Color: <span>${nombreColor(op.color)}</span></b>${puntos(COLORES.map(([n, h]) => [h, n, h]), op.color, "color")}${c === "cuerpo" ? ladoHTML() : ""}` : c === "adentro" ? `<b>Color de las placas: <span>${PLACAS[op.placa].nombre}</span></b>${puntos(Object.entries(PLACAS).map(([k, x]) => [k, x.nombre, `var(--p-${k})`, stock?.placa?.[k] === 0]), op.placa, "placa")}` : "";
const pintarElige = () => $$(".elige-p").forEach(n => { const f = n.contains(document.activeElement) && document.activeElement, a = f && ["color", "placa", "lado"].find(k => f.dataset[k]), v = f && f.dataset[a]; n.innerHTML = elige(n.dataset.c); if (a) n.querySelector(`[data-${a}="${v}"]`)?.focus(); });
const conFoco = (n, h) => { const f = n.contains(document.activeElement) && document.activeElement.dataset.suma; n.innerHTML = h; if (f) (n.querySelector(`[data-suma="${f}"]:not(:disabled)`) || n.querySelector("button"))?.focus(); };
const pintarBotones = () => { $$("[data-boton]").forEach(n => conFoco(n, boton(producto(n.dataset.boton)))); };
const verCajones = () => SECCIONES.map(([k, n, q]) => `<details class="cajon" data-k="${k}" ${abiertos.has(k) ? "open" : ""}><summary>${n}</summary><div><p class="q">${q}</p>${elige(k) ? `<div class="elige-p" data-c="${k}">${elige(k)}</div>` : ""}<ul class="rejas">${PRODUCTOS.filter(p => p.cat === k).map(p => `<li><button class="foto" data-ver="${p.id}" aria-label="Ver ${esc(p.n)} en 3D"><canvas width="480" height="407"></canvas></button><h3>${p.n}</h3><p>${p.q}</p><div class="compra-p"><b>${pesos(p.precio)}</b><div data-boton="${p.id}">${boton(p)}</div></div></li>`).join("")}</ul></div></details>`).join("");
const PLANOS = [
  ["cabeza", "Para la cabeza", "Dos pestañas que entran a presión. Dibuja encima de la lámina: antena, sombrero, lo que se te ocurra. También sirve en la sien."],
  ["espalda", "Para la espalda", "El mismo encaje, con la lámina inclinada como la espalda. Alas, mochila, aletas."],
  ["mano", "Para las manos", "Entra en el eje. El lado plano del hueco mira hacia abajo y el surco es lo que la afirma. Para la otra mano, imprímela en espejo."],
  ["pata", "Para las patas", "Dos pasadores a 12 mm entre centros. Cambia todo lo de afuera, pero deja la suela plana. Para la otra, en espejo."],
  ["base", "Para pararlo", "El encaje de abajo. Sirve para una repisa, un auto o el manubrio de la bici."],
  ["cascaron", "Para vestirlo", "Un cascarón liso que ya calza en la panza, con pared de 2 mm. Píntalo, recórtalo o dale relieve por fuera."],
];
const verInventa = () => `<h2>Inventa tus piezas</h2><p>Cada encaje con sus medidas en milímetros, y una base en STL para partir. Impreso en PLA, con capas de 0,2.</p><ul class="planos">${PLANOS.map(([k, n, q]) => `<li><h3>${n}</h3><img src="planos/${k}.svg" alt="Plano con medidas: ${n.toLowerCase()}" loading="lazy"><p>${q}</p><div><a class="boton f" href="planos/${k}.stl" download="amigovo-${k}.stl">Bajar STL</a><a href="planos/${k}.svg" download="amigovo-${k}.svg">Bajar plano</a></div></li>`).join("")}</ul>
<h2>Medidas generales</h2><dl class="medidas"><div><dt>Holgura para que entre</dt><dd>0,2 mm por lado</dd></div><div><dt>Tornillos</dt><dd>2 × 8 mm, rosca para plástico</dd></div><div><dt>Hoyo para el tornillo</dt><dd>1,6 mm</dd></div><div><dt>Imán</dt><dd>6 × 2 mm</dd></div></dl>`;
const PESTANAS = { encargos: "Encargos", cajones: "Cajones", inventa: "Inventa", caja: "Tu caja" };
function pintarPestanas() { $("#pestanas").innerHTML = Object.entries(PESTANAS).map(([k, n]) => `<button role="tab" id="p-${k}" data-pestana="${k}" aria-selected="${k === pestana}" aria-controls="panel">${n}</button>`).join(""); }
function pintarPie() { const n = cuantas(); $("#suma").textContent = pesos(total()); $("#cuantas").textContent = n ? piezasDe(n) + " en tu caja" : "Tu caja está vacía"; const s = $("#sigue"); s.textContent = pestana === "caja" ? "Hacer la orden" : "Ver mi caja"; s.disabled = pestana === "caja" && !n; }
function ir(k, foco) { const otra = pestana !== k; pestana = k; $$("[data-pestana]").forEach(b => b.setAttribute("aria-selected", b.dataset.pestana === k)); pintarPanel(foco); pintarPie(); if (otra) $("#panel").scrollTop = 0; }
function pintarPanel(foco) {
  const p = $("#panel"); if (pestana === "caja") return pintarBolsa(foco); p.classList.remove("bolsa"); const f = document.activeElement?.dataset?.encargo; vistas.clear();
  p.innerHTML = pestana === "encargos" ? verEncargos() : pestana === "inventa" ? verInventa() : verCajones(); if (pestana === "cajones" && escena) $$(".foto").forEach(n => mira.observe(n)); if (f) (p.querySelector(`[data-encargo="${f}"]`) || p.querySelector('[data-a="pista"]'))?.focus();
}
// ---- Fotos: una sola escena dibuja todas las piezas, solo las que están a la vista ----
let escena = null; const cola = new Set(), vistas = new Set(); let andando = false;
function revelar() { if (andando || !escena) return; andando = true; requestAnimationFrame(function sigue() {
  const id = cola.values().next().value; if (!id) { andando = false; return; } cola.delete(id);
  const p = producto(id), lz = $(`[data-ver="${id}"] canvas`); if (!lz) return void requestAnimationFrame(sigue); const cx = lz.getContext("2d"); escena.poner(p, op); const listas = texturasListas(escena.mundo); escena.pinta(); cx.clearRect(0, 0, lz.width, lz.height); cx.drawImage(escena.R.domElement, 0, 0, lz.width, lz.height);
  if (!listas) setTimeout(() => { cola.add(id); revelar(); }, 350); requestAnimationFrame(sigue); }); }
const texturasListas = m => { let si = true; m.traverse(o => { const i = o.material?.map?.image; if (i && "complete" in i && !(i.complete && i.naturalWidth)) si = false; }); return si; };
const mira = new IntersectionObserver(l => { for (const e of l) { const id = e.target.dataset.ver; if (e.isIntersecting) { vistas.add(id); if (e.target.dataset.con !== sello(id)) { e.target.dataset.con = sello(id); cola.add(id); } } else vistas.delete(id); } revelar(); }, { rootMargin: "250px" });
const sello = id => { const p = producto(id); return [p.color && op.color, p.placa && op.placa, p.lado && op.lado].join(); };
const recolorear = () => { for (const id of vistas) { const n = $(`[data-ver="${id}"]`); if (n.dataset.con !== sello(id)) { n.dataset.con = sello(id); cola.add(id); } } revelar(); };

// ---- Ver una pieza de cerca ----
let lupa = null, girando = null;
async function acercar(id) {
  const p = producto(id), v = $("#ver"), lz = v.querySelector("canvas"); v.dataset.id = id; $("#ver-t").innerHTML = `<h2 id="ver-n">${p.n}</h2><p>${p.q} Arrástrala para girarla.</p><div class="compra-p"><b>${pesos(p.precio)}</b><div data-boton="${id}">${boton(p)}</div></div>`; v.showModal();
  try {
    if (!lupa) { lupa = await taller(lz); const T = await import("./lib/three.js"); lupa.ctl = new T.OrbitControls(lupa.cam, lz); Object.assign(lupa.ctl, { enableDamping: true, enablePan: false }); }
    if (!v.open || v.dataset.id !== id) return; lupa.tam(lz.clientWidth, lz.clientHeight, Math.min(devicePixelRatio, 2)); lupa.poner(p, { ...op, hd: true });
    const r = lupa.cam.position.length(); Object.assign(lupa.ctl, { minDistance: r * .3, maxDistance: r * 1.6 }); lupa.ctl.target.set(0, 0, 0); cancelAnimationFrame(girando); (function gira() { girando = requestAnimationFrame(gira); lupa.ctl.update(); lupa.pinta(); })();
  } catch (e) { console.error(e); }
}
$("#ver").addEventListener("close", () => cancelAnimationFrame(girando)); $("#ver-x").onclick = () => $("#ver").close(); $("#ver").addEventListener("click", e => { if (e.target === $("#ver")) $("#ver").close(); });

const campo = (k, n, extra, tag = "input") => `<label class="campo"><b>${n}</b><${tag} data-con="${k}" ${extra} ${errores[k] ? `aria-invalid="true" aria-describedby="e-${k}"` : ""} ${tag === "input" ? `value="${esc(contacto[k])}">` : `>${esc(contacto[k])}</textarea>`}</label>${errores[k] ? `<p class="mal" id="e-${k}">${errores[k]}</p>` : ""}`;
function pintarBolsa(foco) {
  const b = $("#panel"), t = total(), n = cuantas(), act = document.activeElement, li = b.contains(act) && act.closest("[data-l]")?.dataset.l, su = li && act.dataset.suma, y = b.scrollTop;
  b.classList.add("bolsa"); const si = llenas(), entero = casillas.length && si.size === casillas.length, ahorro = precioMeson() - FORMATOS.kit.precio;
  b.innerHTML = !n ? `<h2>Tu caja está vacía</h2><p>${nota || "Toca una pieza en el mesón y cae aquí."}</p>` : `${entero ? `<div class="entero"><h2>${esc(quienEs(d))} está entero</h2><p>Lo juntaste pieza por pieza y despertó. El kit trae lo mismo por ${pesos(ahorro)} menos.</p><a class="boton f" href="crear.html?formato=kit#${codificar(d)}">Cambiar por el kit</a></div>` : ""}<h2>Tu caja</h2>${nota ? `<p role="status">${nota}</p>` : ""}<ul>${bolsa.map(l => { const p = producto(l.id); return `<li data-l="${esc(clave(l))}"><span>${p.n}<small>${detalle(l)}</small></span><span class="val">${pesos(p.precio * l.n)}</span>${boton(p, l)}</li>`; }).join("")}</ul>
<div class="total-p"><span>Total</span><b>${pesos(t)}</b></div>${!entero && t > FORMATOS.kit.precio ? `<p class="conviene">Por ${pesos(t - FORMATOS.kit.precio)} menos te llevas un <a href="crear.html?formato=kit">kit completo</a>.</p>` : ""}<button class="enlace" id="vaciar">Vaciar la caja</button>
<h2>¿Para quién es?</h2>${campo("nombre", "Nombre", 'autocomplete="name" maxlength="80"')}${campo("contacto", "Correo o teléfono", 'autocomplete="email" maxlength="80"')}
<div class="dosl" role="group" aria-label="Entrega">${Object.entries(ENTREGAS).map(([k, x]) => `<button data-entrega="${k}" aria-pressed="${k === entrega}">${x.nombre}</button>`).join("")}</div>
${entrega === "envio" ? campo("comuna", "Dirección y comuna", 'autocomplete="street-address" maxlength="160"') : ""}${campo("nota", "Nota (opcional)", 'maxlength="300" rows="2"', "textarea")}`;
  b.scrollTop = y; if (foco) b.querySelector(foco)?.focus(); else if (su) (b.querySelector(`[data-l="${CSS.escape(li)}"] [data-suma="${su}"]:not(:disabled)`) || b.querySelector("[data-suma]:not(:disabled)"))?.focus();
}
function revisar() { // deja el pedido dentro de lo que hay
  const antes = bolsa, fuera = []; bolsa = []; for (const l of antes) { const n = sumar(l, l.n); if (n < l.n) fuera.push(producto(l.id).n); } guarda("amigovo.caja", bolsa); return fuera;
}
const faltan = f => `No quedan suficientes: ${esc(new Intl.ListFormat("es").format([...new Set(f)]))}. Ajustamos tu caja.`;

async function pedir() {
  errores = {}; nota = ""; stock = await leerStock(); const f = revisar(); if (f.length) { nota = faltan(f); cambio(); $("#panel").scrollTop = 0; return; }
  if (!contacto.nombre.trim()) errores.nombre = "Escribe un nombre para la orden.";
  const c = contacto.contacto.trim(); if (!/^\S+@\S+\.\S+$/.test(c) && c.replace(/\D/g, "").length < 8) errores.contacto = "Escribe un correo o un teléfono de al menos 8 dígitos.";
  if (entrega === "envio" && contacto.comuna.trim().length < 5) errores.comuna = "Escribe la dirección y la comuna del envío.";
  const mal = Object.keys(errores)[0]; if (mal) return pintarBolsa(`[data-con="${mal}"]`); pintarBolsa();
  const h = new Date(), dos = n => String(n).padStart(2, "0"), L = "23456789ABCDEFGHJKMNPQRSTUVWXYZ", azar = [...crypto.getRandomValues(new Uint8Array(4))].map(n => L[n % L.length]).join("");
  mostrar({ numero: `PZA-${String(h.getFullYear()).slice(2)}${dos(h.getMonth() + 1)}${dos(h.getDate())}-${azar}`, fecha: h, total: total(), lineas: bolsa.map(l => ({ n: l.n, que: producto(l.id).n, det: detalle(l), precio: producto(l.id).precio * l.n })),
    datos: [["Nombre", contacto.nombre.trim()], ["Contacto", c], ["Entrega", ENTREGAS[entrega].nombre + (entrega === "envio" ? ": " + contacto.comuna.trim() : "")], ...(contacto.nota.trim() ? [["Nota", contacto.nota.trim()]] : [])] });
}
function mostrar(o) {
  const s = $("#orden"), t = [`ORDEN ${o.numero}`, "La Desarmaduría de Amigovo", "", ...o.lineas.map(l => `${l.n} x ${l.que}${l.det ? ` (${l.det})` : ""}: ${pesos(l.precio)}`), `TOTAL: ${pesos(o.total)}`, "", ...o.datos.map(([a, b]) => `${a}: ${b}`), "(Orden de prueba, sin cobro)"].join("\n");
  const wa = `https://wa.me/${DESTINO.whatsapp}?text=${encodeURIComponent(t)}`, ma = `mailto:${DESTINO.correo}?subject=${encodeURIComponent("Orden " + o.numero)}&body=${encodeURIComponent(t)}`;
  s.innerHTML = `<div class="caja"><article class="boleta"><p class="num">La Desarmaduría</p><p>${o.fecha.toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" })}</p><p class="cod">Orden de prueba <b>${o.numero}</b></p>
<ul class="lin">${o.lineas.map(l => `<li><span>${l.n} ×</span><span>${l.que}<small>${l.det}</small></span><b>${pesos(l.precio)}</b></li>`).join("")}</ul><div class="total-p"><span>Total</span><b>${pesos(o.total)}</b></div><h2>Entrega</h2><dl>${o.datos.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl></article>
<div class="acc"><h1 tabindex="-1">Tu orden está lista</h1><p>Envíanosla para prepararla: todavía no sale de este navegador. No se cobra nada.</p><a class="boton f" href="${esc(wa)}" target="_blank" rel="noopener">Enviar por WhatsApp</a><a class="boton b" href="${esc(ma)}">Enviar por correo</a><button class="boton b" data-a="copiar">Copiar la orden</button><button class="boton b" data-a="imprimir">Imprimir o guardar PDF</button><p role="status"></p><button class="enlace" data-a="cerrar">Volver al mesón</button></div></div>`;
  s.hidden = false; s.scrollTop = 0; fondo(true); s.querySelector("h1").focus();
  s.onclick = async e => { const a = e.target.closest("[data-a]")?.dataset.a, av = m => s.querySelector("[role=status]").textContent = m; if (a === "cerrar") cerrar(); if (a === "imprimir") print(); if (a === "copiar") try { await navigator.clipboard.writeText(t); av("Orden copiada"); } catch { av("El navegador no dejó copiar. Usa Imprimir."); } };
}
const fondo = si => { $$(".crear>header,#escena,.lado").forEach(n => n.inert = si); };
function cerrar() { $("#orden").hidden = true; fondo(false); $("#sigue").focus(); }
addEventListener("keydown", e => { if (e.key === "Escape" && !$("#orden").hidden) cerrar(); });

document.addEventListener("input", e => { if (e.target.dataset.con) contacto[e.target.dataset.con] = e.target.value; });
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const x = b.dataset;
  if (x.suma) { const l = b.closest("[data-l]")?.dataset.l, p = producto(b.closest("[data-boton]")?.dataset.boton), quien = l ? bolsa.find(y => clave(y) === l) : linea(p), pr = producto(quien.id); nota = ""; const f = !l && x.suma > 0 && !$("#ver").open && b.closest("li")?.querySelector(".foto").getBoundingClientRect(); if (sumar(quien, +x.suma) > 0) { voz("tic"); if (f) volar(pr, f.left + f.width / 2, f.top + f.height / 2); } cambio(); $("#aviso").textContent = `Tu caja: ${piezasDe(cuantas())}, ${pesos(total())}`; }
  else if (x.ver) acercar(x.ver);
  else if (x.turno !== undefined) { encargo = null; sentar(x.turno ? nuevo(x.turno) : suyo); voz("nombre", quienEs(d)); m3?.sentir("feliz", 1200); pintarPanel(); }
  else if (x.color || x.placa || x.lado) { for (const k of ["color", "placa", "lado"]) if (x[k]) op[k] = x[k]; pintarElige(); pintarBotones(); recolorear(); if (x.placa && m3) { m3.equipar({ placa: op.placa }); hacerCasillas(); pintarMeson(); } }
  else if (x.pestana) ir(x.pestana);
  else if (x.encargo) aceptar(x.encargo);
  else if (x.entrega) { entrega = x.entrega; pintarBolsa(`[data-entrega="${entrega}"]`); }
  else if (x.a === "pista") { const l = pendientes(llenas()); if (l.length) { pista = l[Math.floor(Math.random() * l.length)].s; if (m3 && $("#separar").value < 50) { abrirlo(100); } pintarMeson(); } }
  else if (x.a === "soltar") { encargo = null; pista = null; pintarPanel(); pintarMeson(); }
  else if (x.a === "devolver" && enCartel) { sumar(enCartel, -enCartel.n); $("#cartel").innerHTML = ""; voz("no"); cambio(); }
  else if (x.a === "jugar") jugar();
  else if (x.a === "salir") terminar(true);
  else if (b.id === "sigue") pestana === "caja" ? pedir() : ir("caja");
  else if (b.id === "vaciar") { bolsa = []; nota = ""; cambio(); }
});

stock = await leerStock(); if (stock?.placa?.[op.placa] === 0) op.placa = "morada"; { const f = revisar(); if (f.length) nota = faltan(f); }
const pintarSonido = () => { $("#sonido").textContent = suena() ? "Con sonido" : "Sin sonido"; }; $("#sonido").onclick = () => { alternarSonido(); pintarSonido(); }; pintarSonido();
$("#panel").addEventListener("toggle", e => { const k = e.target.dataset?.k; if (k) { if (e.target.open) { abiertos.add(k); voz("tic"); } else abiertos.delete(k); } }, true);
$("#escena").style.background = meson(); pintarPestanas(); pintarTurno(); pintarPanel(); pintarPie(); $("#quien").textContent = quienEs(d);
taller(document.createElement("canvas")).then(e => { escena = e; e.tam(480, 407); $$(".foto").forEach(n => mira.observe(n)); }).catch(e => console.error(e));
montar($("#vista"), d, { libre: true, conEquipo: { placa: op.placa } }).then(m => {
  m3 = m; hacerCasillas(); if (llenas().size === casillas.length) festejado = true; abrirlo(100, "tres"); pintarMeson(); $("#espera").remove(); let baja = null; const lz = $("#vista");
  lz.addEventListener("pointerdown", e => { baja = [e.clientX, e.clientY]; }); lz.addEventListener("pointerup", e => { if (baja && Math.hypot(e.clientX - baja[0], e.clientY - baja[1]) < 7) tocar(e); baja = null; });
}).catch(e => { console.error(e); $("#espera").textContent = "Este navegador no pudo mostrar el mesón. Todas las piezas están en los cajones."; ir("cajones"); });
$("#separar").oninput = e => abrirlo(+e.target.value);
