// Tienda de piezas sueltas: catálogo en 3D, pedido y orden. Precios en precios.js, productos en catalogo.js.
import { FORMATOS, ENTREGAS, DESTINO, PLACAS, leerStock, pesos } from "./precios.js";
import { esc, lee, guarda, quienEs } from "./comun.js";
import { COLORES, nuevo, decodificar, nombreColor } from "./diseno.js";
import { SECCIONES, PRODUCTOS, producto, completo, taller } from "./catalogo.js";
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], TOPE = 20, clave = l => [l.id, l.color, l.lado].join("|");
const d = decodificar(lee("amigovo.diseno", "")) || nuevo("Yema"), placaSuya = lee("amigovo.compra", {}).placa;

let stock = null, op = { color: d.col.cuerpo, placa: PLACAS[placaSuya] ? placaSuya : "morada", lado: d.mano === "d" ? "derecha" : "izquierda" }, errores = {}, nota = "";
let bolsa = lee("amigovo.piezas", []).filter(l => l && producto(l.id) && l.n > 0);
const contacto = { nombre: "", contacto: "", comuna: "", nota: "" }; let entrega = "retiro";

const linea = (p, n = 1) => ({ id: p.id, color: p.color ? op.color : p.placa ? op.placa : "", lado: p.lado ? op.lado : "", n });
const detalle = l => [l.color && (PLACAS[l.color] ? PLACAS[l.color].nombre : nombreColor(l.color)), l.lado && `botones a la ${l.lado}`].filter(Boolean).join(", ");
const total = () => bolsa.reduce((s, l) => s + producto(l.id).precio * l.n, 0), cuantas = () => bolsa.reduce((s, l) => s + l.n, 0);
const deCompleto = completo(d, op.placa), precioCompleto = deCompleto.reduce((s, [id, , , n]) => s + producto(id).precio * n, 0), piezasCompleto = deCompleto.reduce((s, l) => s + l[3], 0);
// Cuántas más caben: los plásticos se imprimen al pedirlos, lo demás depende del stock, sumando todos sus colores.
function cupo(l) {
  const p = producto(l.id), suma = f => bolsa.filter(f).reduce((s, x) => s + x.n, 0); let c = (p.cat === "fijar" ? 200 : TOPE) - suma(x => clave(x) === clave(l));
  if (stock?.piezas?.[l.id] != null) c = Math.min(c, stock.piezas[l.id] - suma(x => x.id === l.id));
  if (p.placa && stock?.placa?.[l.color] != null) c = Math.min(c, stock.placa[l.color] - suma(x => x.id === l.id && x.color === l.color)); return Math.max(0, c);
}
function sumar(l, n) { const x = bolsa.find(y => clave(y) === clave(l)); n = n > 0 ? Math.min(n, cupo(l)) : n; if (x) x.n += n; else if (n > 0) bolsa.push({ ...l, n }); bolsa = bolsa.filter(y => y.n > 0); return n; }
const cambio = () => { guarda("amigovo.piezas", bolsa); pintarBolsa(); pintarBotones(); };

// ---- Catálogo ----
const boton = (p, l = linea(p)) => { const x = bolsa.find(y => clave(y) === clave(l)), c = cupo(l), nom = esc(p.n);
  return x ? `<div class="pone"><button data-suma="-1" aria-label="Quitar ${nom}">−</button><output>${x.n}</output><button data-suma="1" aria-label="Agregar otra: ${nom}" ${c ? "" : "disabled"}>+</button></div>` : `<button class="mete" data-suma="1" aria-label="Agregar ${nom}" ${c ? "" : "disabled"}>${c ? "Agregar" : "Agotado"}</button>`; };
const puntos = (l, cual, tipo) => `<div class="puntos" role="group" aria-label="${tipo === "color" ? "Color del plástico" : "Color de la placa"}">${l.map(([k, n, c, no]) => `<button data-${tipo}="${k}" aria-pressed="${k === cual}" aria-label="${n}${no ? ", agotada" : ""}" title="${n}${no ? ", agotada" : ""}" ${no ? "disabled" : ""}><i style="--c:${c}"></i></button>`).join("")}</div>`;
const ladoHTML = () => `<div class="dosl" role="group" aria-label="Lado de los botones">${["derecha", "izquierda"].map(l => `<button data-lado="${l}" aria-pressed="${op.lado === l}">Botones a la ${l}</button>`).join("")}</div>`;
const elige = c => c === "cuerpo" || c === "ropa" ? `<b>Color: <span>${nombreColor(op.color)}</span></b>${puntos(COLORES.map(([n, h]) => [h, n, h]), op.color, "color")}${c === "cuerpo" ? ladoHTML() : ""}` : c === "adentro" ? `<b>Color de las placas: <span>${PLACAS[op.placa].nombre}</span></b>${puntos(Object.entries(PLACAS).map(([k, x]) => [k, x.nombre, `var(--p-${k})`, stock?.placa?.[k] === 0]), op.placa, "placa")}` : "";
const pintarElige = () => $$(".elige-p").forEach(n => { const f = n.contains(document.activeElement) && document.activeElement, a = f && ["color", "placa", "lado"].find(k => f.dataset[k]), v = f && f.dataset[a]; n.innerHTML = elige(n.dataset.c); if (a) n.querySelector(`[data-${a}="${v}"]`)?.focus(); });
const conFoco = (n, h) => { const f = n.contains(document.activeElement) && document.activeElement.dataset.suma; n.innerHTML = h; if (f) (n.querySelector(`[data-suma="${f}"]:not(:disabled)`) || n.querySelector("button"))?.focus(); };
const pintarBotones = () => { $$("[data-boton]").forEach(n => conFoco(n, boton(producto(n.dataset.boton)))); };

function pintarTodo() {
  $("#indice").innerHTML = SECCIONES.map(([k, n]) => `<a href="#${k}">${n}</a>`).join("");
  $("#piezas").innerHTML = SECCIONES.map(([k, n, q]) => `<section class="secc" id="${k}"><h2>${n}</h2><p>${q}</p>${elige(k) ? `<div class="elige-p" data-c="${k}">${elige(k)}</div>` : ""}<ul class="rejas">${PRODUCTOS.filter(p => p.cat === k).map(p => `<li><button class="foto" data-ver="${p.id}" aria-label="Ver ${esc(p.n)} en 3D"><canvas width="480" height="407"></canvas></button><h3>${p.n}</h3><p>${p.q}</p><div class="compra-p"><b>${pesos(p.precio)}</b><div data-boton="${p.id}">${boton(p)}</div></div></li>`).join("")}</ul></section>`).join("");
  $("#deque").textContent = `${quienEs(d)} completo`;
  $("#cuentas").innerHTML = [["Pieza por pieza, sin armar", precioCompleto], ["Kit para armar", FORMATOS.kit.precio], ["Armado y listo", FORMATOS.listo.precio]].map(([a, b]) => `<div><dt>${a}</dt><dd>${pesos(b)}</dd></div>`).join("");
  $("#ahorro").textContent = `Con el kit te ahorras ${pesos(precioCompleto - FORMATOS.kit.precio)}. Trae lo mismo.`;
}

// ---- Fotos: una sola escena dibuja todas las piezas, solo las que están a la vista ----
let escena = null; const cola = new Set(), vistas = new Set(); let andando = false;
function revelar() { if (andando || !escena) return; andando = true; requestAnimationFrame(function sigue() {
  const id = cola.values().next().value; if (!id) { andando = false; return; } cola.delete(id);
  const p = producto(id), lz = $(`[data-ver="${id}"] canvas`), cx = lz.getContext("2d"); escena.poner(p, op); const listas = texturasListas(escena.mundo); escena.pinta(); cx.clearRect(0, 0, lz.width, lz.height); cx.drawImage(escena.R.domElement, 0, 0, lz.width, lz.height);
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

// ---- El pedido ----
const campo = (k, n, extra, tag = "input") => `<label class="campo"><b>${n}</b><${tag} data-con="${k}" ${extra} ${errores[k] ? `aria-invalid="true" aria-describedby="e-${k}"` : ""} ${tag === "input" ? `value="${esc(contacto[k])}">` : `>${esc(contacto[k])}</textarea>`}</label>${errores[k] ? `<p class="mal" id="e-${k}">${errores[k]}</p>` : ""}`;
function pintarBolsa(foco) {
  const b = $("#bolsa"), t = total(), n = cuantas(), act = document.activeElement, li = b.contains(act) && act.closest("[data-l]")?.dataset.l, su = li && act.dataset.suma, y = b.scrollTop;
  $("#barra").hidden = !n; $("#barra").innerHTML = `<span>${n} ${n === 1 ? "pieza" : "piezas"}</span><span>${pesos(t)}</span>`;
  b.innerHTML = !n ? `<h2>Tu pedido</h2><p>${nota || "Todavía no agregas nada."}</p>` : `<h2>Tu pedido</h2>${nota ? `<p role="status">${nota}</p>` : ""}<ul>${bolsa.map(l => { const p = producto(l.id); return `<li data-l="${esc(clave(l))}"><span>${p.n}<small>${detalle(l)}</small></span><span class="val">${pesos(p.precio * l.n)}</span>${boton(p, l)}</li>`; }).join("")}</ul>
<div class="total-p"><span>Total</span><b>${pesos(t)}</b></div>${t > FORMATOS.kit.precio ? `<p class="conviene">Por ${pesos(t - FORMATOS.kit.precio)} menos te llevas un <a href="crear.html?formato=kit">kit completo</a>.</p>` : ""}
${campo("nombre", "Nombre", 'autocomplete="name" maxlength="80"')}${campo("contacto", "Correo o teléfono", 'autocomplete="email" maxlength="80"')}
<div class="dosl" role="group" aria-label="Entrega">${Object.entries(ENTREGAS).map(([k, x]) => `<button data-entrega="${k}" aria-pressed="${k === entrega}">${x.nombre}</button>`).join("")}</div>
${entrega === "envio" ? campo("comuna", "Dirección y comuna", 'autocomplete="street-address" maxlength="160"') : ""}${campo("nota", "Nota (opcional)", 'maxlength="300" rows="2"', "textarea")}
<button class="boton f" id="pedir">Hacer la orden</button><button class="enlace" id="vaciar">Vaciar el pedido</button>`;
  b.scrollTop = y; if (foco) b.querySelector(foco)?.focus(); else if (su) (b.querySelector(`[data-l="${CSS.escape(li)}"] [data-suma="${su}"]:not(:disabled)`) || b.querySelector("[data-suma]:not(:disabled)"))?.focus();
}
function revisar() { // deja el pedido dentro de lo que hay
  const antes = bolsa, fuera = []; bolsa = []; for (const l of antes) { const n = sumar(l, l.n); if (n < l.n) fuera.push(producto(l.id).n); } guarda("amigovo.piezas", bolsa); return fuera;
}
const faltan = f => `No quedan suficientes: ${esc(new Intl.ListFormat("es").format([...new Set(f)]))}. Ajustamos tu pedido.`;

async function pedir() {
  errores = {}; nota = ""; stock = await leerStock(); const f = revisar(); if (f.length) { nota = faltan(f); cambio(); $("#bolsa").scrollTop = 0; $("#bolsa").scrollIntoView({ block: "nearest" }); return; }
  if (!contacto.nombre.trim()) errores.nombre = "Escribe un nombre para la orden.";
  const c = contacto.contacto.trim(); if (!/^\S+@\S+\.\S+$/.test(c) && c.replace(/\D/g, "").length < 8) errores.contacto = "Escribe un correo o un teléfono de al menos 8 dígitos.";
  if (entrega === "envio" && contacto.comuna.trim().length < 5) errores.comuna = "Escribe la dirección y la comuna del envío.";
  const mal = Object.keys(errores)[0]; if (mal) return pintarBolsa(`[data-con="${mal}"]`); pintarBolsa();
  const h = new Date(), dos = n => String(n).padStart(2, "0"), L = "23456789ABCDEFGHJKMNPQRSTUVWXYZ", azar = [...crypto.getRandomValues(new Uint8Array(4))].map(n => L[n % L.length]).join("");
  mostrar({ numero: `PZA-${String(h.getFullYear()).slice(2)}${dos(h.getMonth() + 1)}${dos(h.getDate())}-${azar}`, fecha: h, total: total(), lineas: bolsa.map(l => ({ n: l.n, que: producto(l.id).n, det: detalle(l), precio: producto(l.id).precio * l.n })),
    datos: [["Nombre", contacto.nombre.trim()], ["Contacto", c], ["Entrega", ENTREGAS[entrega].nombre + (entrega === "envio" ? ": " + contacto.comuna.trim() : "")], ...(contacto.nota.trim() ? [["Nota", contacto.nota.trim()]] : [])] });
}
function mostrar(o) {
  const s = $("#orden"), t = [`ORDEN ${o.numero}`, "Piezas sueltas de Amigovo", "", ...o.lineas.map(l => `${l.n} x ${l.que}${l.det ? ` (${l.det})` : ""}: ${pesos(l.precio)}`), `TOTAL: ${pesos(o.total)}`, "", ...o.datos.map(([a, b]) => `${a}: ${b}`), "(Orden de prueba, sin cobro)"].join("\n");
  const wa = `https://wa.me/${DESTINO.whatsapp}?text=${encodeURIComponent(t)}`, ma = `mailto:${DESTINO.correo}?subject=${encodeURIComponent("Orden " + o.numero)}&body=${encodeURIComponent(t)}`;
  s.innerHTML = `<div class="caja"><article class="boleta"><p class="num">Piezas sueltas</p><p>${o.fecha.toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" })}</p><p class="cod">Orden de prueba <b>${o.numero}</b></p>
<ul class="lin">${o.lineas.map(l => `<li><span>${l.n} ×</span><span>${l.que}<small>${l.det}</small></span><b>${pesos(l.precio)}</b></li>`).join("")}</ul><div class="total-p"><span>Total</span><b>${pesos(o.total)}</b></div><h2>Entrega</h2><dl>${o.datos.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl></article>
<div class="acc"><h1 tabindex="-1">Tu orden está lista</h1><p>Envíanosla para prepararla: todavía no sale de este navegador. No se cobra nada.</p><a class="boton f" href="${esc(wa)}" target="_blank" rel="noopener">Enviar por WhatsApp</a><a class="boton b" href="${esc(ma)}">Enviar por correo</a><button class="boton b" data-a="copiar">Copiar la orden</button><button class="boton b" data-a="imprimir">Imprimir o guardar PDF</button><p role="status"></p><button class="enlace" data-a="cerrar">Volver a las piezas</button></div></div>`;
  s.hidden = false; s.scrollTop = 0; fondo(true); s.querySelector("h1").focus();
  s.onclick = async e => { const a = e.target.closest("[data-a]")?.dataset.a, av = m => s.querySelector("[role=status]").textContent = m; if (a === "cerrar") cerrar(); if (a === "imprimir") print(); if (a === "copiar") try { await navigator.clipboard.writeText(t); av("Orden copiada"); } catch { av("El navegador no dejó copiar. Usa Imprimir."); } };
}
const fondo = si => { document.body.style.overflow = si ? "hidden" : ""; $$(".cab,main,footer,.barra-p").forEach(n => n.inert = si); };
function cerrar() { $("#orden").hidden = true; fondo(false); $("#pedir")?.focus(); }
addEventListener("keydown", e => { if (e.key === "Escape" && !$("#orden").hidden) cerrar(); });

document.addEventListener("input", e => { if (e.target.dataset.con) contacto[e.target.dataset.con] = e.target.value; });
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const x = b.dataset;
  if (x.suma) { const l = b.closest("[data-l]")?.dataset.l, p = producto(b.closest("[data-boton]")?.dataset.boton), quien = l ? bolsa.find(y => clave(y) === l) : linea(p); nota = ""; sumar(quien, +x.suma); cambio(); $("#aviso").textContent = `Tu pedido: ${cuantas()} piezas, ${pesos(total())}`; }
  else if (x.ver) acercar(x.ver);
  else if (x.color || x.placa || x.lado) { for (const k of ["color", "placa", "lado"]) if (x[k]) op[k] = x[k]; pintarElige(); pintarBotones(); recolorear(); }
  else if (x.entrega) { entrega = x.entrega; pintarBolsa(`[data-entrega="${entrega}"]`); }
  else if (b.id === "pedir") pedir();
  else if (b.id === "vaciar") { bolsa = []; nota = ""; cambio(); }
  else if (b.id === "todo-junto") { const f = []; for (const [id, color, lado, n] of deCompleto) if (sumar({ id, color, lado }, n) < n) f.push(producto(id).n); nota = f.length ? `No quedan suficientes: ${esc(new Intl.ListFormat("es").format([...new Set(f)]))}.` : `Agregamos las ${piezasCompleto} piezas.`; cambio(); $("#bolsa").scrollIntoView({ block: "start" }); }
});

stock = await leerStock(); if (stock?.placa?.[op.placa] === 0) op.placa = "morada"; { const f = revisar(); if (f.length) nota = faltan(f); }
pintarTodo(); pintarBolsa(); if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
taller(document.createElement("canvas")).then(e => { escena = e; e.tam(480, 407); $$(".foto").forEach(n => mira.observe(n)); }).catch(e => console.error(e));
