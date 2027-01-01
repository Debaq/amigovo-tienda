import { FORMATOS, EXTRAS, ENTREGAS, DESTINO, MAX_UNIDADES, BATERIAS, PLACAS, precioExtra, leerStock, alcanza, pesos, cuenta } from "./precios.js";
import { esc, lee, guarda, corazones, confeti, quienEs } from "./comun.js";
import { voz, suena, alternarSonido } from "./sonido.js";
import { COLORES, OJOS, ENCAJES, CARAS, CASCARONES, CATALOGO, PERSONAJES, nuevo, copia, tipo, nombrePieza, nombreColor, colorDe, emparejar, despejar, choque, azar, HUEVOS, nacerDe, codificar, decodificar } from "./diseno.js";

const $ = s => document.querySelector(s);
const PASOS = [["quien", "Quién es"], ["cascaron", "Cascarón"], ["piezas", "Piezas"], ["color", "Color"], ["formato", "Formato"], ["orden", "Orden"]];

const q = new URLSearchParams(location.search);
const deEnlace = decodificar(location.hash.slice(1)), deAntes = lee("amigovo.diseno", ""), alAzar = Object.keys(PERSONAJES)[Math.floor(Math.random() * Object.keys(PERSONAJES).length)];
let naciendo = !deEnlace && !PERSONAJES[q.get("de")] && (q.has("nuevo") || !decodificar(deAntes)); // va al nidal a buscar su huevo
let origen = !deEnlace || location.hash.slice(1) === deAntes ? lee("amigovo.origen", null) : null; if (!HUEVOS[origen?.k]) origen = null;
let d = deEnlace || (PERSONAJES[q.get("de")] && nuevo(q.get("de"))) || decodificar(deAntes) || nuevo(alAzar);
const previo = lee("amigovo.compra", {});
const compra = { formato: "listo", cantidad: 1, entrega: "retiro", repuesto: "brote", bateria: "1000", placa: "morada", ...previo, extras: { ...Object.fromEntries(Object.keys(EXTRAS).map(k => [k, !!previo.extras?.[k]])), oido: d.elec.mod.includes("microfono") } };
if (!BATERIAS[compra.bateria]) compra.bateria = "1000"; if (!PLACAS[compra.placa]) compra.placa = "morada";
if (FORMATOS[q.get("formato")]) compra.formato = q.get("formato");
if (!FORMATOS[compra.formato]) compra.formato = "listo"; if (!ENTREGAS[compra.entrega]) compra.entrega = "retiro"; if (!CASCARONES[compra.repuesto]) compra.repuesto = "brote";
compra.cantidad = Math.min(MAX_UNIDADES, Math.max(1, compra.cantidad | 0));
let stock = null;
const quedan = (g, k) => { const n = g === "extras" && k === "recambio" ? stock?.bateria?.[compra.bateria] - 1 : stock?.[g]?.[k]; return Number.isFinite(n) ? Math.max(0, n) : Infinity; };
const aviso = n => n <= 0 ? "<small>Agotado</small>" : n <= 4 ? `<small>${n === 1 ? "Queda 1" : "Quedan " + n}</small>` : "";
function alDia() { // si algo se agotó mientras elegía, se cambia y se le cuenta
  const m = []; for (const [g, o, que] of [["placa", PLACAS, "la placa"], ["bateria", BATERIAS, "la batería de"]]) if (quedan(g, compra[g]) < 1) { const v = Object.keys(o).find(k => quedan(g, k) > 0); if (v) { m.push(`Se agotó ${que} ${o[compra[g]].nombre.toLowerCase().replace("mah", "mAh")}: te dejé ${o[v].nombre.toLowerCase().replace("mah", "mAh")}.`); compra[g] = v; } }
  for (const k in EXTRAS) if (compra.extras[k] && quedan("extras", k) < 1) { compra.extras[k] = false; m.push(`Se agotó: ${EXTRAS[k].nombre.toLowerCase()}. Lo saqué de tu orden.`); if (k === "oido") { d.elec.mod = d.elec.mod.filter(x => x !== "microfono"); esc3d?.poner(d, false); } }
  const n = alcanza(compra); if (n && compra.cantidad > n) { m.push(`Con lo que elegiste alcanza para ${n}.`); compra.cantidad = n; }
  return m.join(" ");
}
let sinStock = "";
const contacto = { nombre: "", contacto: "", comuna: "", nota: "" };
let afina = false, saque = "", paso = 0, encaje = "arriba_centro", parte = "cuerpo", errores = {}, esc3d = null, abierto = false;

const quien = () => quienEs(d);
const el = () => esc(d.nombre) || "tu Amigovo";
const op = (grupo, k, img, txt, on, cls = "") => `<button class="op ${cls}" data-${grupo}="${k}" aria-pressed="${on}">${img ? `<img src="img/${img}.webp" alt="" ${grupo === "cara" ? 'class="pan"' : ""}>` : '<span class="nada"></span>'}<span>${txt}</span></button>`;
const barra = (k, n, a, b) => `<label class="des"><b>${n}</b><input type="range" min="0" max="100" value="${d.gen[k]}" data-gen="${k}"><span><i>${a}</i><i>${b}</i></span></label>`;
const campo = (k, n, extra, tag = "input") => `<label class="campo"><b>${n}</b><${tag} data-con="${k}" ${extra} ${errores[k] ? `aria-invalid="true" aria-describedby="e-${k}"` : ""} ${tag === "input" ? `value="${esc(contacto[k])}">` : `>${esc(contacto[k])}</textarea>`}</label>${errores[k] ? `<p class="mal" id="e-${k}">${errores[k]}</p>` : ""}`;
const PAR = l => l.replace("izquierda", "derecha");
const enPar = l => /izquierda|derecha/.test(l) && d.piezas[PAR(l)] && d.piezas[PAR(l)] === d.piezas[l.replace("derecha", "izquierda")];
const parteDe = l => ENCAJES[l] && enPar(l) ? PAR(l) : l;
const partes = () => { const r = { cuerpo: "Cuerpo", cascaron: "Cascarón", marco: "Marco", botones: "Botones", panel: "Panel de botones", cara: "Ojos" }; if (d.cascaron === "pinguino") r.pico = "Pico"; for (const l in ENCAJES) if (d.piezas[l] && parteDe(l) === l) r[l] = nombrePieza(l, d.piezas[l]) + (enPar(l) ? " × 2" : "") + (/arriba|lado/.test(l) && !enPar(l) ? ", " + ENCAJES[l].toLowerCase() : ""); return r; };
const tablaCuenta = o => { const c = cuenta(o); return `<table class="cuenta">${c.lineas.map(l => `<tr><td>${l.nombre}</td><td>${pesos(l.precio)}</td></tr>`).join("")}${o.cantidad > 1 ? `<tr><td>${o.cantidad} unidades a ${pesos(c.unidad)}</td><td>${pesos(c.unidad * o.cantidad)}</td></tr>` : ""}<tr><td>${ENTREGAS[o.entrega].nombre}</td><td>${ENTREGAS[o.entrega].nota}</td></tr><tr><td>Total</td><td>${pesos(c.total)}</td></tr></table>`; };
const NOTA = { cabeza: "Todas entran en cualquiera de los tres encajes de arriba.", mano: "Cada lado puede llevar una distinta.", pie: "Las patas van de a dos.", base: "El soporte y el nido reemplazan a las patas.", espalda: "Entra a presión en la tapa trasera." };

const VISTA = {
  quien: () => `<label class="campo" style="margin:0"><b>¿Cómo se llama?</b><input id="nom" maxlength="24" autocomplete="off" placeholder="Puedes dejarlo para después" data-nombre value="${esc(d.nombre)}"></label>
<p class="origen">${origen ? `Nació de ${HUEVOS[origen.k].de} el ${new Date(origen.fecha).toLocaleDateString("es-CL", { day: "numeric", month: "long" })}. Todavía puede cambiar.` : "Todavía puede cambiar."}</p>
<h2>Su cara de siempre</h2><div class="rej">${Object.entries(CARAS).map(([k, n]) => op("cara", k, "op/cara-" + k, n, d.cara === k)).join("")}</div>
<details class="afina" ${afina ? "open" : ""}><summary>Afinar su carácter</summary><p>Lo trae del huevo. Después lo cambia tu trato.</p>${barra("energia", "Energía", "Tranquilo", "Inquieto")}${barra("timidez", "Timidez", "Te mira", "Se esconde")}${barra("travesura", "Travesura", "Se porta bien", "Guiña y molesta")}</details>
<h2>¿Buscabas otro?</h2><p>Vuelve por otro huevo, o parte desde uno conocido.</p><button class="igual" data-nidal="1">Volver al nidal</button><div class="rej d">${Object.keys(PERSONAJES).map(n => op("per", n, "per-" + n.toLowerCase(), n, quien() === n, "per")).join("")}</div>`,
  cascaron: () => `<h2>El cascarón de ${el()}</h2><p>Todavía lleva puesto un pedazo del huevo.</p><div class="rej d">${Object.entries(CASCARONES).map(([k, n]) => op("casc", k, "op/cascaron-" + k, n, d.cascaron === k)).join("")}</div>`,
  piezas() {
    const t = tipo(encaje), x = d.piezas[encaje], ch = choque(d.piezas);
    return `<h2>¿Qué lo hace único?</h2><p>También puedes tocar el lugar en el muñeco.</p><div class="mapa">${Object.entries(ENCAJES).map(([l, n]) => `<button data-enc="${l}" class="${d.piezas[l] ? "lleno" : ""}" aria-pressed="${l === encaje}">${n}</button>`).join("")}</div>${ch || saque ? `<p class="ojo ${ch ? "" : "suave"}" role="alert">${ch || saque}</p>` : ""}
<h2>${ENCAJES[encaje]}</h2><p>${NOTA[t]}</p><div class="rej">${op("pieza", "", "", { mano: "Sin manos", pie: "Sin patas" }[t] || "Nada", !x)}${Object.entries(CATALOGO[t]).map(([k, n]) => op("pieza", k, `op/${t}-${k}`, n, x === k)).join("")}</div>${t === "mano" && x && !enPar(encaje) ? `<button class="igual" data-igual="1">Poner ${CATALOGO.mano[x].toLowerCase()} en los dos lados</button>` : ""}`;
  },
  color() {
    const ps = partes(); if (!ps[parte]) parte = "cuerpo"; const c = colorDe(d, parte).toUpperCase(), lista = parte === "cara" ? OJOS : COLORES;
    return `<h2>¿De qué color es ${el()}?</h2><p>También puedes tocar la parte en el muñeco.</p><div class="lug">${Object.entries(ps).map(([k, n]) => `<button data-parte="${k}" aria-pressed="${k === parte}"><i style="background:${colorDe(d, k)}"></i>${n}</button>`).join("")}</div>
<h2>${ps[parte]}</h2><div class="tonos">${lista.map(([n, h]) => `<button data-col="${h}" aria-pressed="${h.toUpperCase() === c}"><i style="--c:${h}"></i>${n}</button>`).join("")}</div>${parte === "cara" ? '<label class="libre">Otro color <input type="color" id="libre" value="' + c.toLowerCase() + '"></label>' : ""}`;
  },
  formato: () => `<h2>¿Cómo quieres recibir a ${el()}?</h2><div class="fila2">${Object.entries(FORMATOS).map(([k, f]) => `<button data-formato="${k}" aria-pressed="${compra.formato === k}"><b>${f.nombre}</b><b>${pesos(f.precio)}</b><span>${f.resumen}</span></button>`).join("")}</div>
<h2>¿Cuánta energía?</h2><div class="fila2">${Object.entries(BATERIAS).map(([k, f]) => `<button data-bat="${k}" aria-pressed="${compra.bateria === k}" ${quedan("bateria", k) < 1 ? "disabled" : ""}><b>${f.nombre}</b><b>${f.precio ? "+" + pesos(f.precio) : "Incluida"}</b><span>${f.detalle} ${aviso(quedan("bateria", k))}</span></button>`).join("")}</div>
<h2>¿De qué color es por dentro?</h2><p>Es su placa. Se ve al abrirlo.</p><div class="tonos">${Object.entries(PLACAS).map(([k, f]) => `<button data-pla="${k}" aria-pressed="${compra.placa === k}" ${quedan("placa", k) < 1 ? "disabled" : ""}><i style="--c:var(--p-${k})"></i>${f.nombre}${f.precio ? ` +${pesos(f.precio)}` : ""}${aviso(quedan("placa", k))}</button>`).join("")}</div>
<h2>¿Le agregas algo?</h2><div class="fila2">${Object.entries(EXTRAS).map(([k, f]) => `<button data-extra="${k}" aria-pressed="${!!compra.extras[k]}" ${quedan("extras", k) < 1 ? "disabled" : ""}><b>${f.nombre}</b><b>+${pesos(precioExtra(k, compra))}</b><span>${f.detalle} ${aviso(quedan("extras", k))}</span></button>`).join("")}</div>
${compra.extras.repuesto ? `<div class="lug" role="group" aria-label="Modelo del segundo cascarón">${Object.entries(CASCARONES).map(([k, n]) => `<button data-rep="${k}" aria-pressed="${compra.repuesto === k}">${n}</button>`).join("")}</div>` : ""}
<h2>¿Con qué mano lo tomas?</h2><p>Los botones quedan bajo tu pulgar.</p><div class="lug">${[["d", "Derecha"], ["i", "Izquierda"]].map(([k, n]) => `<button data-mano="${k}" aria-pressed="${d.mano === k}">${n}</button>`).join("")}</div>
<h2>¿Cuántos?</h2><div class="cant"><button data-cant="-1" aria-label="Uno menos" ${compra.cantidad <= 1 ? "disabled" : ""}>−</button><output>${compra.cantidad}</output><button data-cant="1" aria-label="Uno más" ${compra.cantidad >= alcanza(compra) ? "disabled" : ""}>+</button></div>${alcanza(compra) < MAX_UNIDADES ? `<p>${alcanza(compra) ? `Con lo que elegiste alcanza para ${alcanza(compra)}.` : "Por ahora no quedan."}</p>` : ""}`,
  orden() {
    const ch = choque(d.piezas), ant = lee("amigovo.ordenes", []);
    return `<h2>${d.nombre ? el() + " casi está en casa" : "Tu orden"}</h2>${sinStock ? `<p class="ojo suave" role="alert">${sinStock}</p>` : ""}${tablaCuenta(compra)}${ch ? `<p class="ojo" role="alert">${ch} <button class="enlace" data-ir="3">Ir a Piezas</button></p>` : ""}
<h2>¿Para quién es?</h2>${campo("nombre", "Nombre", 'autocomplete="name" maxlength="80"')}${campo("contacto", "Correo o teléfono", 'autocomplete="email" maxlength="80"')}
<h2>¿Cómo te lo entregamos?</h2><div class="fila2">${Object.entries(ENTREGAS).map(([k, f]) => `<button data-entrega="${k}" aria-pressed="${compra.entrega === k}"><b>${f.nombre}</b><b>${f.nota}</b><span>${f.detalle}</span></button>`).join("")}</div>${compra.entrega === "envio" ? campo("comuna", "Dirección y comuna", 'autocomplete="street-address" maxlength="140"') : ""}
${campo("nota", "¿Algo más que debamos saber? (opcional)", 'maxlength="400"', "textarea")}<p style="margin-top:16px">Es una orden de prueba: no se cobra nada.</p>
${ant.length ? `<h2>Órdenes anteriores</h2><ul class="prev">${ant.map((o, i) => `<li><button data-ver="${i}"><span>${o.numero}, ${esc(o.quien)}</span><span>${pesos(o.total)}</span></button></li>`).join("")}</ul>` : ""}`;
  },
};

function pintar(foco) {
  const p = $("#panel"), y = p.scrollTop; p.innerHTML = VISTA[PASOS[paso][0]](); p.scrollTop = y;
  document.querySelectorAll("#pasos button").forEach((b, i) => b.setAttribute("aria-current", i === paso ? "step" : "false"));
  const c = cuenta(compra); $("#total").textContent = pesos(c.total);
  $("#detalle").textContent = FORMATOS[compra.formato].nombre + (compra.cantidad > 1 ? ` × ${compra.cantidad}` : "");
  $("#sig").textContent = paso === PASOS.length - 1 ? (d.nombre ? `Quiero a ${d.nombre}` : "Quiero el mío") : "Seguir: " + PASOS[paso + 1][1];
  $("#nombre").textContent = quien(); document.documentElement.style.setProperty("--tono", colorDe(d, "cuerpo"));
  if (foco) p.querySelector(foco)?.focus({ preventScroll: true });
  salvar();
}
function salvar() { if (naciendo) return; const c = codificar(d); guarda("amigovo.diseno", c); guarda("amigovo.compra", compra); history.replaceState(null, "", location.pathname + "#" + c); }
const cambio = (foco, siente = true) => { esc3d?.poner(d); if (siente) { esc3d?.sentir(Math.random() < .3 ? "sorpresa" : "feliz", 1100); voz("feliz"); } pintar(foco); };
function mimo(x, y) { esc3d?.sentir("amor", 1700); voz("amor"); corazones(x, y); }
function ir(i) {
  saque = ""; if (i < PASOS.length - 1) sinStock = "";
  paso = Math.max(0, Math.min(PASOS.length - 1, i)); const k = PASOS[paso][0]; if (abierto) alternar();
  $("#panel").scrollTop = 0; pintar(); if (!naciendo) voz("tic"); esc3d?.marcar(k === "piezas" ? encaje : null); esc3d?.mirar("frente");
  document.querySelectorAll("#pasos button")[paso].scrollIntoView({ inline: "center", block: "nearest" });
}
function alternar() { abierto = !abierto; $("#abrir").setAttribute("aria-pressed", abierto); $("#abrir").textContent = abierto ? "Cerrar" : "Abrir"; esc3d?.abrir(abierto); if (!abierto) esc3d?.mirar("frente"); }

$("#pasos").innerHTML = PASOS.map(([, n], i) => `<li><button data-i="${i}">${n}</button></li>`).join("");
$("#pasos").onclick = e => { const b = e.target.closest("button"); if (b) ir(+b.dataset.i); };
$("#sig").onclick = () => paso === PASOS.length - 1 ? generar() : (ir(paso + 1), $("#panel").focus({ preventScroll: true }));
$("#azar").onclick = () => { d = azar(d); cambio(); esc3d?.mirar("frente"); };
$("#abrir").onclick = alternar;
const verSonido = () => { $("#sonido").textContent = suena() ? "Con sonido" : "Sin sonido"; $("#sonido").setAttribute("aria-pressed", suena()); }; verSonido();
$("#sonido").onclick = () => { alternarSonido(); verSonido(); };
document.querySelectorAll("[data-v]").forEach(b => b.onclick = () => esc3d?.mirar(b.dataset.v));

$("#panel").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const [k, v] = Object.entries(b.dataset)[0] || []; const f = `[data-${k}="${v}"]`;
  const hacer = {
    per() { d = { ...d, ...copia(PERSONAJES[v]) }; cambio(f); }, casc() { d.cascaron = v; cambio(f); }, cara() { d.cara = v; cambio(f, false); voz("feliz"); },
    nidal() { location.href = "crear.html?nuevo"; },
    igual() { for (const l of ["lado_derecha", "lado_izquierda"]) { d.piezas[l] = d.piezas[encaje]; d.col[l] = d.col[encaje]; } voz("feliz"); cambio(`[data-enc="${encaje}"]`); },
    enc() { encaje = v; saque = ""; voz("tic"); esc3d?.marcar(v); esc3d?.mirar(v); pintar(f); },
    pieza() { const p = d.piezas; if (v) p[encaje] = v; else delete p[encaje]; emparejar(p, encaje); const f0 = d.piezas[encaje] ? despejar(p, encaje) : []; saque = f0.length ? `Saqué ${[...new Set(f0)].join(" y ")}${f0.length > 1 ? " × " + f0.length : ""}: se tocaba con ${nombrePieza(encaje, v)}.` : ""; const c = d.col.lado_derecha || d.col.abajo_derecha || "#EE9A2B"; for (const l in p) d.col[l] ||= c; cambio(f); },
    parte() { parte = v; voz("tic"); pintar(f); }, col() { d.col[parte] = v; if (ENCAJES[parte] && enPar(parte)) d.col[parte.replace("derecha", "izquierda")] = v; cambio(f); },
    formato() { compra.formato = v; voz("tic"); pintar(f); }, extra() { compra.extras[v] = !compra.extras[v]; voz(compra.extras[v] ? "feliz" : "tic"); if (v === "oido") { d.elec.mod = d.elec.mod.filter(m => m !== "microfono"); if (compra.extras.oido) d.elec.mod.push("microfono"); esc3d?.poner(d, false); } if (v === "sentido") esc3d?.equipar({ sentido: compra.extras.sentido }); ajustar(); pintar(f); },
    bat() { compra.bateria = v; voz("tic"); ajustar(); pintar(f); }, pla() { compra.placa = v; voz("tic"); esc3d?.equipar({ placa: v }); if (!abierto) alternar(); ajustar(); pintar(f); },
    rep() { compra.repuesto = v; pintar(f); }, mano() { d.mano = v; cambio(f); esc3d?.mirar(v === "d" ? "der" : "izq"); },
    cant() { compra.cantidad = Math.min(MAX_UNIDADES, alcanza(compra) || 1, Math.max(1, compra.cantidad + +v)); pintar(f); }, entrega() { compra.entrega = v; pintar(f); },
    ir() { ir(+v); }, ver() { mostrar(lee("amigovo.ordenes", [])[+v], false); },
  }; hacer[k]?.();
});
$("#panel").addEventListener("toggle", e => { if (e.target.matches?.(".afina")) afina = e.target.open; }, true);
$("#panel").addEventListener("change", e => { if (e.target.id === "nom" && d.nombre.trim()) { voz("nombre", d.nombre); esc3d?.sentir("amor", 1500); pintar(); } });
$("#panel").addEventListener("input", e => {
  const t = e.target;
  if (t.id === "nom") { d.nombre = t.value; $("#nombre").textContent = quien(); salvar(); }
  else if (t.dataset.gen) { d.gen[t.dataset.gen] = +t.value; salvar(); }
  else if (t.dataset.con) contacto[t.dataset.con] = t.value;
  else if (t.id === "libre") { d.col[parte] = t.value; salvar(); }
});

// ---- La orden ----
const manualDe = o => `armar.html?placa=${o.compra.placa || "morada"}${o.compra.extras.sentido ? "&sentido=1" : ""}#${o.codigo}`;
const enlaceDe = c => location.origin + location.pathname + "#" + c;
const ajustar = () => { compra.cantidad = Math.max(1, Math.min(compra.cantidad, alcanza(compra))); };
async function generar() {
  errores = {}; stock = await leerStock(); sinStock = alDia(); esc3d?.equipar({ placa: compra.placa, sentido: compra.extras.sentido });
  if (!alcanza(compra)) sinStock = "Por ahora no quedan. Tu diseño queda guardado aquí para cuando vuelvan.";
  if (sinStock) { pintar(); $("#panel").scrollTop = 0; return; }
  if (!contacto.nombre.trim()) errores.nombre = "Escribe un nombre para la orden.";
  const c = contacto.contacto.trim(); if (!/^\S+@\S+\.\S+$/.test(c) && c.replace(/\D/g, "").length < 8) errores.contacto = "Escribe un correo o un teléfono de al menos 8 dígitos.";
  if (compra.entrega === "envio" && contacto.comuna.trim().length < 5) errores.comuna = "Escribe la dirección y la comuna del envío.";
  const mal = Object.keys(errores)[0]; if (mal || choque(d.piezas)) { pintar(mal && `[data-con="${mal}"]`); $("#panel [aria-invalid], #panel .ojo")?.scrollIntoView({ block: "center" }); return; }
  const f = new Date(), dos = n => String(n).padStart(2, "0"), L = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  const azar4 = [...crypto.getRandomValues(new Uint8Array(4))].map(n => L[n % L.length]).join("");
  const o = { numero: `AMV-${String(f.getFullYear()).slice(2)}${dos(f.getMonth() + 1)}${dos(f.getDate())}-${azar4}`, fecha: f.toISOString(), quien: d.nombre || quien(), codigo: codificar(d), compra: copia(compra), origen, contacto: Object.fromEntries(Object.entries(contacto).map(([k, v]) => [k, v.trim()])), ...cuenta(compra) };
  if (compra.entrega !== "envio") o.contacto.comuna = "";
  guarda("amigovo.ordenes", [o, ...lee("amigovo.ordenes", [])].slice(0, 20)); pintar(); mostrar(o, true); voz("orden");
}
function ficha(x) {
  const r = [["Cascarón", `${CASCARONES[x.cascaron]}, ${nombreColor(colorDe(x, "cascaron"))}`], ["Cuerpo", nombreColor(colorDe(x, "cuerpo"))], ["Marco y botones", `${nombreColor(colorDe(x, "marco"))} / ${nombreColor(colorDe(x, "botones"))}`], ["Panel", nombreColor(colorDe(x, "panel"))], ...(x.cascaron === "pinguino" ? [["Pico", nombreColor(colorDe(x, "pico"))]] : [])];
  for (const l in ENCAJES) if (x.piezas[l]) r.push([ENCAJES[l], `${nombrePieza(l, x.piezas[l])}, ${nombreColor(colorDe(x, l))}`]);
  r.push(["Ojos", `${CARAS[x.cara]}, ${nombreColor(colorDe(x, "cara"))}`], ["Carácter", `Energía ${x.gen.energia}, timidez ${x.gen.timidez}, travesura ${x.gen.travesura}`], ["Botones", x.mano === "d" ? "Mano derecha" : "Mano izquierda"]); return r;
}
const extrasDe = o => [...(HUEVOS[o.origen?.k] ? [["Nació de", HUEVOS[o.origen.k].de + ", el " + new Date(o.origen.fecha).toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" })]] : []), ...(o.compra.bateria ? [["Batería", BATERIAS[o.compra.bateria].nombre + (o.compra.extras.recambio ? " y otra igual de recambio" : "")]] : []), ...(o.compra.placa ? [["Placa", PLACAS[o.compra.placa].nombre]] : []), ...(o.compra.extras.repuesto ? [["Segundo cascarón", CASCARONES[o.compra.repuesto]]] : [])];
const datosDe = o => [["Nombre", o.contacto.nombre], ["Contacto", o.contacto.contacto], ["Entrega", ENTREGAS[o.compra.entrega].nombre + (o.contacto.comuna ? `: ${o.contacto.comuna}` : "")], ...(o.contacto.nota ? [["Nota", o.contacto.nota]] : [])];
function texto(o) {
  return [`ORDEN ${o.numero}`, `Amigovo: ${o.quien}`, "", ...o.lineas.map(l => `${l.nombre}: ${pesos(l.precio)}`), ...(o.compra.cantidad > 1 ? [`Cantidad: ${o.compra.cantidad}`] : []), `TOTAL: ${pesos(o.total)}`, "", ...datosDe(o).map(([a, b]) => `${a}: ${b}`), "", ...[...ficha(decodificar(o.codigo)), ...extrasDe(o)].map(([a, b]) => `${a}: ${b}`), "", `Verlo en 3D: ${enlaceDe(o.codigo)}`, `Cómo se arma: ${new URL(manualDe(o), location.href)}`, "(Orden de prueba, sin cobro)"].join("\n");
}
function mostrar(o, recien) {
  const x = decodificar(o.codigo), s = $("#orden"), dl = f => `<dl>${f.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>`, t = texto(o);
  let foto = "img/per-yema.webp"; if (esc3d) { esc3d.poner(x, false); foto = esc3d.retrato(450, 504); esc3d.poner(d, false); }
  const tono = colorDe(x, "cuerpo"), [R, G, B] = [1, 3, 5].map(i => parseInt(tono.slice(i, i + 2), 16)); s.style.background = R * .3 + G * .59 + B * .11 < 140 ? `color-mix(in srgb, ${tono} 28%, #FBF6EE)` : tono; // que el texto se lea también con cuerpos oscuros
  const wa = `https://wa.me/${DESTINO.whatsapp}?text=${encodeURIComponent(t)}`, ma = `mailto:${DESTINO.correo}?subject=${encodeURIComponent("Orden " + o.numero)}&body=${encodeURIComponent(t)}`;
  s.innerHTML = `<div class="caja"><article class="boleta"><div class="top"><div><p class="num">${esc(o.quien)}</p><p>${o.contacto.nombre ? `Imaginado por ${esc(o.contacto.nombre)} el ` : ""}${new Date(o.fecha).toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" })}</p><p class="cod">Orden de prueba <b>${o.numero}</b></p></div><img src="${foto}" alt="${esc(o.quien)}"></div>
${tablaCuenta(o.compra)}<h2>Entrega</h2>${dl(datosDe(o))}<h2>${esc(o.quien)}</h2>${dl([...ficha(x), ...extrasDe(o)])}</article>
<div class="acc"><h1 tabindex="-1">${recien ? `${esc(o.quien)} te está esperando` : "Tu orden"}</h1><p>Envíanos la orden para empezar a hacerlo: todavía no sale de este navegador. No se cobra nada.</p>
<a class="boton f" href="${esc(wa)}" target="_blank" rel="noopener">Enviar por WhatsApp</a><a class="boton b" href="${esc(ma)}">Enviar por correo</a><a class="boton b" href="${esc(manualDe(o))}">Ver cómo se arma</a><button class="boton b" data-a="copiar">Copiar la orden</button><button class="boton b" data-a="imprimir">Imprimir o guardar PDF</button><button class="boton b" data-a="ficha">Descargar ficha de taller</button><p role="status"></p><button class="enlace" data-a="cerrar">Volver al creador</button></div></div>`;
  s.hidden = false; s.scrollTop = 0; document.querySelectorAll(".crear>header,#escena,.lado").forEach(n => n.inert = true); s.querySelector("h1").focus();
  if (recien) confeti(s, [colorDe(x, "cascaron"), colorDe(x, "cuerpo"), colorDe(x, "marco"), colorDe(x, "lado_derecha")]);
  s.onclick = async e => {
    const a = e.target.closest("[data-a]")?.dataset.a, av = m => s.querySelector("[role=status]").textContent = m;
    if (a === "cerrar") cerrar();
    if (a === "imprimir") print();
    if (a === "copiar") { try { await navigator.clipboard.writeText(t); av("Orden copiada"); } catch { av("El navegador no dejó copiar. Usa Imprimir."); } }
    if (a === "ficha") { // se abre en la herramienta de taller: Tu proyecto > Guardar > Abrir un proyecto
      const u = URL.createObjectURL(new Blob([JSON.stringify({ ...x, nombre: x.nombre || o.quien, orden: { numero: o.numero, fecha: o.fecha, ...o.compra, total: o.total } }, null, 1)], { type: "application/json" }));
      const l = document.createElement("a"); l.href = u; l.download = o.numero + ".json"; l.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); av("Ficha descargada");
    }
  };
}
function cerrar() { $("#orden").hidden = true; document.querySelectorAll(".crear>header,#escena,.lado").forEach(n => n.inert = false); pintar(); $("#sig").focus(); }
addEventListener("keydown", e => { if (e.key === "Escape" && !$("#orden").hidden) cerrar(); });
addEventListener("hashchange", () => { const n = decodificar(location.hash.slice(1)); if (n && codificar(n) !== codificar(d)) { d = n; compra.extras.oido = d.elec.mod.includes("microfono"); cambio(); } });

if (q.get("formato")) paso = 0;
// ---- El nacimiento ----
function terminarNacer() {
  naciendo = false; document.body.classList.remove("naciendo"); $("#nacer").hidden = true; pintar(); esc3d?.mirar("frente"); $("#panel").focus({ preventScroll: true });
}
async function irAlNidal() {
  const s = $("#nidal"); s.hidden = false; const { abrirNidal } = await import("./nidal.js"), mio = decodificar(deAntes);
  let n = null; const cerrar = () => { n.cerrar(); s.innerHTML = ""; s.hidden = true; };
  n = await abrirNidal(s, {
    volver: mio && (mio.nombre || "el que dejaste"),
    salir(con) { if (con) d = mio; cerrar(); document.body.classList.remove("ennidal"); terminarNacer(); montar3d(); },
    async nacido(k) {
      d = nacerDe(k); const o = { k, fecha: new Date().toISOString() }; guarda("amigovo.origen", o); origen = o; compra.extras.oido = false;
      s.classList.add("luz"); document.documentElement.style.setProperty("--tono", HUEVOS[k].tono); await montar3d(); document.body.classList.remove("ennidal"); await new Promise(r => setTimeout(r, 60)); // recién ahora el lienzo tiene tamaño
      esc3d?.poner(d, false); esc3d?.empollar(HUEVOS[k].tono, HUEVOS[k].pintas, 2); s.style.opacity = 0; setTimeout(() => { cerrar(); s.classList.remove("luz"); s.style.opacity = ""; }, 650); if (!esc3d) return terminarNacer(); setTimeout(romper, 500);
    },
  }); $("#espera")?.remove();
}
function romper() {
  const n = $("#nacer"); n.hidden = false; n.classList.add("callado"); n.onclick = e => { if (e.target.closest("[data-n=luego]")) terminarNacer(); };
  esc3d.tocarHuevo(); voz("crac"); setTimeout(() => voz("nace"), 650);
  setTimeout(() => {
    if (!naciendo) return;
    n.classList.remove("callado"); n.innerHTML = `<form><h2><label for="bautizo">Hola. ¿Cómo se llama?</label></h2><input id="bautizo" maxlength="24" autocomplete="off" placeholder="Su nombre"><div class="acciones"><button class="boton f">Se llama así</button><button type="button" class="enlace" data-n="luego">Todavía no sé</button></div></form>`;
    const i = n.querySelector("input"); i.focus({ preventScroll: true });
    n.querySelector("form").onsubmit = e => {
      e.preventDefault(); const v = i.value.trim(); if (!v) return i.focus();
      d.nombre = v; voz("nombre", v); esc3d.sentir("amor", 2400); const r = $("#vista").getBoundingClientRect(); corazones(r.left + r.width / 2, r.top + r.height * .4, 10);
      n.innerHTML = `<h2 tabindex="-1">Hola, ${esc(v)}.</h2><p>Ya te reconoce. Ahora ayúdalo a encontrar su forma.</p>`; n.querySelector("h2").focus({ preventScroll: true }); setTimeout(terminarNacer, 2300);
    };
  }, 2300);
}

if (naciendo) document.body.classList.add("naciendo", "ennidal");
ir(0);
const montar3d = () => import("./motor.js").then(m => m.montar($("#vista"), d, {
  alMarearse: () => voz("mareo"),
  alMarcar(p, l, e) {
    if (naciendo) { return; }
    const k = PASOS[paso][0]; if (k !== "piezas" && k !== "color") { if (p) mimo(e.clientX, e.clientY); return; } p = parteDe(p);
    if (k === "piezas" && l) { encaje = l; esc3d.marcar(l); pintar(`[data-enc="${l}"]`); }
    if (k === "color" && partes()[p]) { parte = p; pintar(`[data-parte="${p}"]`); }
  },
})).then(e => { esc3d = e; e.equipar({ placa: compra.placa, sentido: compra.extras.sentido }); e.poner(d); $("#espera")?.remove(); if (PASOS[paso][0] === "piezas") e.marcar(encaje); }).catch(e => { console.error(e); if (naciendo) terminarNacer(); const p = $("#espera") || $("#escena").appendChild(Object.assign(document.createElement("p"), { id: "espera" })); p.textContent = "No se pudo cargar la vista 3D. Puedes seguir eligiendo y generar tu orden igual."; });
if (naciendo) irAlNidal().catch(e => { console.error(e); document.body.classList.remove("ennidal"); $("#nidal").hidden = true; terminarNacer(); montar3d(); }); else montar3d();
leerStock().then(s => { stock = s; if (!s) return; sinStock = alDia(); if (!naciendo) pintar(); });
