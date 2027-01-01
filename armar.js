// Manual de armado: muestra el diseño de cada persona y arma sus piezas una por una.
import { esc, lee, guarda, confeti, quienEs, PIEZAS } from "./comun.js";
import { lugar } from "./lugar.js";
import { PLACAS } from "./precios.js";
import { ENCAJES, CASCARONES, nuevo, tipo, nombrePieza, nombreColor, colorDe, decodificar, codificar } from "./diseno.js";
const $ = s => document.querySelector(s), q = new URLSearchParams(location.search);

// De quién es el manual: el del enlace, el último que diseñó en este navegador, o Yema.
const ordenes = lee("amigovo.ordenes", []), compra = lee("amigovo.compra", {}), delEnlace = decodificar(location.hash.slice(1));
let d = delEnlace || decodificar(lee("amigovo.diseno", "")) || nuevo("Yema");
let equipo = { placa: q.get("placa") || (!delEnlace && compra.placa), sentido: q.has("sentido") || !delEnlace && !!compra.extras?.sentido };
if (!PLACAS[equipo.placa]) equipo.placa = "morada";
let paso = 0, m3 = null;

const lista = l => new Intl.ListFormat("es").format(l), mayus = t => t[0].toUpperCase() + t.slice(1);
const plural = { Mano: "las manos", Hoja: "las hojas", Ala: "las alas", Pinza: "las pinzas", Pata: "las patas", "Raíz": "las raíces", Garra: "las garras", Bota: "las botas", Hojas: "las hojas", Cuerno: "los cuernos", Antena: "las antenas", Copete: "los copetes", Plumas: "las plumas", Aleta: "las aletas", Palmeada: "las patas palmeadas" };
const uno = { Ala: "el ala", Copete: "el copete", Hojas: "las hojas", Cuerno: "el cuerno", Antena: "la antena", Rabo: "el rabo", Brote: "el brote", Cola: "la cola", Llave: "la llave", Plumas: "las plumas", "Cola corta": "la cola corta", Soporte: "el soporte", Nido: "el nido" };
function grupos() { // las piezas que eligió, por lugar y con su nombre
  const r = {}; for (const l in ENCAJES) if (d.piezas[l]) (r[tipo(l)] ||= []).push([l, nombrePieza(l, d.piezas[l])]);
  const n = {}; for (const t in r) { const x = [...new Set(r[t].map(v => v[1]))]; n[t] = lista(x.map(v => r[t].filter(w => w[1] === v).length > 1 ? plural[v] : uno[v] || "la " + v.toLowerCase())); } return n;
}

const PRINCIPAL = ["p_principal", "c_equilibrio", "s_ronroneo"], BLOQUE = [...PRINCIPAL, "c_pantalla"], FRENTE = ["frente", "c_iman"], junto = (l, v) => Object.fromEntries(l.map(k => [k, v]));
function hacerPasos() {
  const n = grupos(), oido = d.elec.mod.includes("microfono"), manos = !!d.piezas.lado_derecha, bot = d.mano === "d" ? "derecha" : "izquierda", otro = d.mano === "d" ? "izquierda" : "derecha", s = d.mano === "d" ? 1 : -1;
  const pies = n.base || n.pie, adornos = [n.cabeza, n.espalda, n.mano].filter(Boolean);
  const CAB = ["p_cabeza", oido && "c_oido", "s_cabeza"].filter(Boolean), MAN = ["p_manos", "s_manos"], COR = ["c_corazon", "s_corazon"], RAD = equipo.sentido ? ["c_sentido"] : [], pb = "panel_" + bot, po = "panel_" + otro, lado = s > 0 ? "derecho" : "izquierdo", contra = s > 0 ? "izquierdo" : "derecho";
  return [
    { c: "La caja", t: `Todo esto es ${esc(quienEs(d))}`, caja: 1, x: ["Despeja una mesa y pon las piezas a la vista.", "Ten a mano un destornillador chico de cruz.", "No tienes que soldar nada: todo se enchufa, hace clic, se pega o se atornilla. Los diez tornillos son iguales."], bien: "Cada enchufe tiene su nombre escrito y una cantidad distinta de contactos. Si no entra suave, no es ahí." },
    { c: "Cara", t: "Ponle su cara", base: PRINCIPAL, n: ["c_pantalla"], desde: { c_pantalla: [0,-34,0] }, v: "tres", foco: BLOQUE,
      x: ["Toma la placa principal, la que tiene forma de huevo. El vibrador ya viene soldado a ella: déjalo colgando.", "Mete los ocho pines de la pantalla en el zócalo que dice <b>mi cara va aquí</b>.", "Empuja parejo hasta el fondo."], bien: "La pantalla queda derecha y pareja con la placa." },
    { c: "Cabeza", t: oido ? "Su cabeza, con oído" : "Su cabeza", base: FRENTE, n: CAB, desde: junto(CAB, [[0,60,-24],[0,0,-24]]), v: "techo", foco: ["p_cabeza"], aire: 24,
      x: [`Toma el frente del cuerpo, el de la ventana grande, y míralo por dentro. El imán ya viene pegado.`, oido && "Busca la placa de la cabeza. El micrófono, <b>mi oído</b>, ya viene soldado encima: no hay que conectarlo.", "Métela por atrás y súbela. Apoya primero su lado izquierdo y empuja el derecho hasta el clic.", "Deja su cable colgando hacia atrás."], bien: "No se cae si das vuelta el cuerpo." },
    { c: "Botones", t: "Los botones, sobre la mesa", base: [pb], n: MAN, desde: junto(MAN, [-s*30,0,-4]), v: s > 0 ? "dentro_der" : "dentro_izq", foco: [pb, "p_manos"], aire: 10,
      x: [`Toma el panel ${lado}, el de los tres botones, y míralo por dentro. Todavía no va en el cuerpo.`, "Apoya la placa de los botones entre sus dos lengüetas, con el cable hacia ti.", "Empuja hasta que las lengüetas la muerdan."], bien: "Los tres botones suben, bajan y hacen clic." },
    { c: "Pulso", t: "El sensor de pulso, sobre la mesa", base: [po], n: COR, desde: junto(COR, [s*30,0,-4]), v: s > 0 ? "dentro_izq" : "dentro_der", foco: [po, "c_corazon"], aire: 10,
      x: [`Toma el panel ${contra}, el de un solo agujero.`, "Pon el sensor entre sus lengüetas, con el ojo negro hacia el agujero.", "Empuja hasta el clic."], bien: "Por fuera se ve el sensor justo en el agujero." },
    { c: "Costados", t: "Los costados, al cuerpo", base: [...FRENTE, ...CAB], n: [pb, po, ...MAN, ...COR], desde: { ...junto([pb, ...MAN], [s*52,0,7]), ...junto([po, ...COR], [-s*52,0,7]) }, v: "dentro",
      x: ["Pasa primero el cable por el agujero del costado.", "Mete el panel desde afuera, con su placa ya puesta, y aprieta hasta que quede parejo.", "Haz lo mismo al otro lado.", "Deja los dos cables colgando hacia atrás."], bien: "Los paneles quedan a ras del cuerpo y no se mueven." },
    { c: "Placa", t: "Atornilla su cara y su cerebro", n: BLOQUE, tarde: ["t_placa"], desde: { ...junto(BLOQUE, [[0,60,-3],[0,20,-3.6]]), t_placa: [0,46,-3] }, v: "dentro",
      x: ["Aparta los cables hacia los lados y deja el vibrador hacia atrás.", "Entra el bloque desde atrás, con la pantalla mirando hacia la ventana. Bájalo un poco al pasar el techo.", "Pon cuatro tornillos: dos abajo, por los agujeros, y dos arriba, en las muescas del borde.", "Aprieta hasta que topen, sin forzar."], bien: "Desde afuera la pantalla se ve centrada y la placa no se mueve." },
    { c: "Ronroneo", t: "Pega su ronroneo", n: ["c_vibrador", "h_ronroneo"], saca: ["s_ronroneo"], desde: { c_vibrador: [[-7,30,0],[-7,0,0]] }, foco: ["c_vibrador"], aire: 22, v: "dentro_nido",
      x: ["Quita el papel del adhesivo del vibrador.", "Llévalo al nido redondo de la pared, el que queda bajo la mano, con los hilos hacia arriba.", "Aprieta contra la pared unos diez segundos."], bien: "Queda plano contra la pared y sus hilos no tiran." },
    { c: "Enchufar", t: "Enchufa sus tres cables", n: ["h_cabeza", "h_manos", "h_corazon"], saca: ["s_cabeza", "s_manos", "s_corazon"], foco: ["p_principal"], aire: 10, v: "dentro",
      x: ["Todos los enchufes te miran de frente: entran derecho.", "Arriba, siete contactos en <b>mi cabeza</b> y cuatro en <b>mi corazón</b>.", "Al medio, seis en <b>mis manos</b>."], bien: "Quedan libres dos: <b>mi siesta</b> y <b>mi panza</b>." },
    manos && { c: "Eje", t: "El eje de los brazos", n: ["eje", "palanca"], desde: { eje: [70,0,0], palanca: [0,44,0] }, v: "costado", x: ["Pon la palanca por dentro del cuerpo.", "Pasa el eje de lado a lado, a través de ella."], bien: "El eje gira y la palanca se mueve con él." },
    { c: "Soporte", t: "El soporte de la energía", n: ["soporte", ...RAD], tarde: ["t_soporte"], desde: { soporte: [0,56,0], t_soporte: [0,40,0], c_sentido: [-6,50,0] }, v: "dentro", foco: ["soporte"], aire: 14,
      x: [equipo.sentido && "Antes, pega el radar en el costado de abajo y deja colgando hacia atrás la placa del USB-C, que viene unida a él.", "Mete el soporte derecho desde atrás, con los rieles hacia arriba.", "Fíjalo con cuatro tornillos, dos por lado."], bien: "Queda firme y todavía se ven los dos enchufes libres." },
    { c: "Siesta", t: "El USB-C, a sus rieles", n: ["p_siesta", "h_siesta", equipo.sentido && "h_sentido"], desde: { p_siesta: [0,46,0] }, v: "dentro", foco: ["p_siesta", "p_principal"], aire: 4,
      x: ["Enchufa su cable de nueve contactos en <b>mi siesta</b>.", "Desliza la placa por los dos rieles de arriba, con la boca del USB-C hacia ti.", "Empuja hasta que tope."], bien: "Al empujar el USB-C, la placa no se hunde." },
    { c: "Batería", t: "Dale su energía", n: ["c_bateria", "h_bateria"], desde: { c_bateria: [0,46,0] }, v: "dentro", vidrio: ["c_bateria"], foco: ["soporte"], aire: 14,
      x: ["Enchufa sus dos contactos en <b>mi panza</b>: despierta apenas entra.", "Acomoda los cables en el espacio que queda delante.", "Mete la batería en el soporte hasta que los dedos la muerdan."], bien: "Se prende la pantalla y aparece su huevo. Prueba los tres botones antes de cerrarlo." },
    { c: "Cerrar", t: "Cierra la espalda", n: ["atras"], tarde: ["t_tapa"], desde: { atras: [0,46,0], t_tapa: [0,40,0] }, v: "dentro", x: ["Pon la tapa: ya no lleva nada adentro.", "Fíjala con los dos últimos tornillos, abajo. El cascarón los va a esconder."], bien: "No queda ningún cable mordido y el USB-C se asoma justo en su ventana." },
    { c: "Cascarón", t: "Ponle su cascarón", n: ["cascaron", "abajo_derecha", "abajo_izquierda", "abajo_centro"], desde: { cascaron: [0,0,-42], abajo_derecha: [0,0,-66], abajo_izquierda: [0,0,-66], abajo_centro: [0,0,-66] }, v: "debajo",
      x: ["Sube el cascarón desde abajo.", pies ? `Pon ${pies}: con eso queda firme.` : "Pon la tapa de abajo: con eso queda firme."], bien: "Se para solo, sin tambalearse." },
    { c: "Vestirlo", t: "Los últimos detalles", n: ["marco", "tope_derecha", "tope_izquierda", "lado_derecha", "lado_izquierda", "arriba_izquierda", "arriba_centro", "arriba_derecha", "espalda"], desde: { marco: [0,-44,0], espalda: [0,50,0] }, v: "tres",
      x: ["Pon el marco de la pantalla.", adornos.length && `Pon ${lista(adornos)}.`, "Tapa los encajes que queden libres."], bien: "Ninguna de estas piezas lleva cable: cámbialas cuando quieras." },
    { c: "¡Listo!", t: `${esc(d.nombre) || "Tu Amigovo"} está completo`, fin: 1, x: ["Enchúfalo por USB-C para su primera siesta.", "Cuando despierte, acarícialo tres veces: así nace."], bien: "Hazle su primera comida con cerámica en frío y esconde un imán adentro." },
  ].filter(Boolean).map(p => ({ ...p, x: p.x.filter(Boolean), n: (p.n || []).concat(p.tarde || []).filter(Boolean) }));
}
let P = hacerPasos();

// ---- Separar, ocultar y ver una sola pieza ----
const FIJO = { frente: "Frente del cuerpo", atras: "Tapa trasera", marco: "Marco de la pantalla", cascaron: "Cascarón", eje: "Eje de los brazos", palanca: "Palanca del eje", soporte: "Soporte de la energía",
  p_principal: "Placa principal", p_siesta: "Placa del USB-C", p_cabeza: "Placa de la cabeza", p_manos: "Placa de los botones", c_pantalla: "Pantalla", c_bateria: "Batería", c_equilibrio: "Sensor de equilibrio", c_vibrador: "Vibrador", c_corazon: "Sensor de pulso", c_iman: "Imán de la panza", c_oido: "Micrófono", c_sentido: "Radar",
  t_placa: "Tornillos de la placa", t_soporte: "Tornillos del soporte", t_tapa: "Tornillos de la tapa", tope_derecha: "Tope derecho", tope_izquierda: "Tope izquierdo",
  siesta: "del USB-C", cabeza: "de la cabeza", manos: "de los botones", corazon: "del pulso", ronroneo: "del vibrador", bateria: "de la batería", sentido: "del radar" };
const nombreDe = k => /^[hs]_/.test(k) ? (k === "s_ronroneo" ? "Vibrador con su cable" : "Cable " + FIJO[k.slice(2)]) : k.startsWith("panel_") ? (k.endsWith(d.mano === "d" ? "derecha" : "izquierda") ? "Panel de los botones" : "Panel del pulso")
  : FIJO[k] || (ENCAJES[k] ? (d.piezas[k] ? nombrePieza(k, d.piezas[k]) : "Tapa del encaje") + ", " + ENCAJES[k].toLowerCase() : k);
let elegida = null, sola = null; const ocultas = new Set();
function herramientas() { // deja los botones como está el dibujo
  const hay = m3 ? m3.partes() : [], bot = k => `<button data-solo="${k}" aria-pressed="${sola === k}">Ver solo</button><button data-oculta="${k}" aria-pressed="${ocultas.has(k)}">${ocultas.has(k) ? "Mostrar" : "Ocultar"}</button>`;
  if (!hay.includes(elegida)) elegida = null;
  $("#toca").hidden = !elegida; $("#toca").innerHTML = elegida ? `<b>${esc(nombreDe(elegida))}</b>${bot(elegida)}` : "";
  const foco = document.activeElement?.closest?.("#lista") && document.activeElement.dataset, y = $("#lista ul").scrollTop;
  $("#lista ul").innerHTML = hay.map(k => `<li class="${ocultas.has(k) || sola && sola !== k ? "no" : ""}"><span>${esc(nombreDe(k))}</span>${bot(k)}</li>`).join(""); $("#lista ul").scrollTop = y;
  if (foco) (foco.solo ? $(`#lista [data-solo="${foco.solo}"]`) : $(`#lista [data-oculta="${foco.oculta}"]`))?.focus();
  $("#todas").hidden = !sola && !hay.some(k => ocultas.has(k));
}
function verSolo(k) { sola = k; if (k) ocultas.delete(k); m3?.ocultar(ocultas); m3?.solo(k); herramientas(); }
function alternarPieza(k) { if (ocultas.has(k)) ocultas.delete(k); else ocultas.add(k); const volver = sola && true; sola = null; m3?.ocultar(ocultas); if (volver) m3?.solo(null); if (elegida === k && ocultas.has(k)) { elegida = null; $("#dice").textContent = ""; } herramientas(); }
function mostrarTodas() { ocultas.clear(); m3?.ocultar(ocultas); if (sola) verSolo(null); else herramientas(); }
$(".herr").addEventListener("click", e => { const b = e.target.closest("[data-solo],[data-oculta]"); if (!b) return; if (b.dataset.solo) verSolo(sola === b.dataset.solo ? null : b.dataset.solo); else alternarPieza(b.dataset.oculta); });
let deLado = false; // al empezar a separar se mira de costado, para que se vean todas
$("#separar").oninput = e => { if (sola) verSolo(null); const v = e.target.value / 100, p = P[paso]; m3?.separar(v, v && !deLado && !p.caja ? "separado" : !v && !p.caja ? p.fin ? "frente" : p.v : undefined); deLado = v > 0; };
$("#todas").onclick = mostrarTodas;
$("#verlista").onclick = () => { const v = $("#lista").hidden; $("#lista").hidden = !v; $("#verlista").setAttribute("aria-expanded", v); };

const laCaja = () => {
  const n = grupos(), f = (c, t) => `<li><i style="background:${c}"></i>${t}</li>`, cu = colorDe(d, "cuerpo"), de = t => colorDe(d, Object.keys(ENCAJES).find(l => tipo(l) === t && d.piezas[l]));
  return `<h3>Su cuerpo</h3><ul class="caja3">${f(cu, "Frente, tapa trasera y dos paneles")}${f(colorDe(d, "cascaron"), `Cascarón ${CASCARONES[d.cascaron].toLowerCase()}`)}${f(colorDe(d, "marco"), "Marco de la pantalla")}${["cabeza", "mano", "pie", "base", "espalda"].filter(t => n[t]).map(t => t === "mano" && d.piezas.lado_derecha !== d.piezas.lado_izquierda ? ["lado_derecha", "lado_izquierda"].map(l => f(colorDe(d, l), `${nombrePieza(l, d.piezas[l])}, ${ENCAJES[l].toLowerCase()}`)).join("") : f(de(t), mayus(n[t].replace(/^(las|los|la|el) /, "")))).join("")}</ul>
<h3>Lo de adentro</h3><ul class="caja3">${f(`var(--p-${equipo.placa})`, "Cuatro placas: principal, siesta, manos y cabeza")}${f("#101018", "Pantalla")}${f("#C9CDD8", "Batería")}${""}${f("#7B2FA0", "Sensor de pulso")}${f("#C3C7CF", "Vibrador, ya soldado a la placa principal")}${f("#D9DDE5", "Imán de la panza, ya pegado en el frente")}${f("#8E97A8", "Soporte de la energía")}${f("#AEB4BF", "Diez tornillos iguales, de 2 × 8 mm")}${d.elec.mod.includes("microfono") ? f("#2F8F5B", "Micrófono, ya soldado en la placa de la cabeza") : ""}${equipo.sentido ? f("#1F5A3A", "Radar") : ""}${f("#D9DDE5", "Cuatro imanes para su comida")}</ul>`;
};
const elegirOrden = () => ordenes.length < 2 && !(ordenes.length && ordenes[0].codigo !== codificar(d)) ? "" : `<h3>¿Cuál vas a armar?</h3><div class="lug">${ordenes.slice(0, 6).map((o, i) => `<button data-orden="${i}" aria-pressed="${o.codigo === codificar(d)}">${esc(o.quien)}</button>`).join("")}</div>`;

function pintar(foco) {
  const p = P[paso]; document.documentElement.style.setProperty("--tono", colorDe(d, "cuerpo"));
  $("#panel").innerHTML = `<h2 tabindex="-1">${p.t}</h2><ol>${p.x.map(t => `<li>${t}</li>`).join("")}</ol><p class="bien">${p.bien}</p>${p.caja ? elegirOrden() + laCaja() : ""}${p.fin ? '<p style="margin-top:20px"><a href="crear.html">Volver a su diseño</a></p>' : ""}`; $("#panel").scrollTop = 0;
  $("#pasos").innerHTML = P.map((s, i) => `<li><button data-i="${i}" ${i === paso ? 'aria-current="step"' : ""}>${s.c}</button></li>`).join("");
  const a = $("#pasos [aria-current]"), c = $("#pasos"); c.scrollLeft = a.offsetLeft - c.offsetLeft - c.clientWidth / 2 + a.clientWidth / 2;
  $("#nombre").textContent = `${paso + 1} de ${P.length}`; $("#dice").textContent = ""; $("#ant").disabled = !paso; $("#sig").textContent = p.fin ? "Empezar de nuevo" : paso ? "Listo, seguir" : "Empezar";
  if (foco) $("#panel h2").focus({ preventScroll: true });
  if (!m3) return;
  elegida = sola = null; deLado = false; m3.solo(null); for (const k of p.n) ocultas.delete(k); m3.ocultar(ocultas); $("#separar").value = p.caja ? 100 : 0;
  if (p.caja || p.fin) { m3.guiar(null); m3.abrir(p.caja ? 1 : 0); encuadrar(); if (p.fin) { m3.sentir("feliz", 5000); if (foco) confeti($("#escena"), [colorDe(d, "cascaron"), colorDe(d, "cuerpo"), "#FFC247", "#FF7A5C"]); } herramientas(); return; }
  // lo de los pasos anteriores ya está puesto, menos los cables sueltos que ya se enchufaron y lo que tapa la vista
  const antes = P.slice(1, paso).flatMap(s => [...(s.base || []), ...s.n, ...(s.mas || [])]).filter(k => !p.n.includes(k) && !P.slice(1, paso + 1).some(s => s.saca?.includes(k)));
  const puestas = p.base || antes; m3.abrir(0); m3.guiar({ puestas, nuevas: p.n.filter(k => !p.sin?.includes(k)), desde: p.desde || {}, vidrio: p.vidrio, tarde: p.tarde, foco: p.foco, aire: p.aire, vista: p.v }); herramientas();
}
const encuadrar = () => { const p = P[paso]; if (sola) return m3?.reencuadrar(); if (+$("#separar").value) return m3?.reencuadrar(p.caja ? "tres" : "separado"); m3?.todo(p.fin ? "frente" : p.caja ? "tres" : p.v); };
$("#mas").onclick = () => m3?.acercar(1.5); $("#menos").onclick = () => m3?.acercar(1 / 1.5); $("#todo").onclick = encuadrar;
const clave = () => "amigovo.armado." + codificar(d);
function ir(i) { paso = Math.max(0, Math.min(P.length - 1, i)); guarda(clave(), paso); pintar(true); }
$("#ant").onclick = () => ir(paso - 1); $("#sig").onclick = () => ir(P[paso].fin ? 0 : paso + 1);
$("#pasos").onclick = e => { const b = e.target.closest("button"); if (b) ir(+b.dataset.i); };
addEventListener("keydown", e => { if (e.target.type === "range") return; if (e.key === "Escape") { if (!$("#lista").hidden) $("#verlista").click(); else if (sola) verSolo(null); } if (e.key === "ArrowRight" && paso < P.length - 1) ir(paso + 1); if (e.key === "ArrowLeft" && paso) ir(paso - 1); if (e.key === "+") m3?.acercar(1.5); if (e.key === "-") m3?.acercar(1 / 1.5); });
$("#panel").addEventListener("click", e => {
  const b = e.target.closest("[data-orden]"); if (!b) return; const o = ordenes[+b.dataset.orden], n = decodificar(o.codigo); if (!n) return;
  d = n; equipo = { placa: PLACAS[o.compra.placa] ? o.compra.placa : "morada", sentido: !!o.compra.extras?.sentido }; P = hacerPasos(); history.replaceState(null, "", `?placa=${equipo.placa}${equipo.sentido ? "&sentido=1" : ""}#${o.codigo}`); m3?.poner(d, false); m3?.equipar(equipo); ir(0);
});
addEventListener("hashchange", () => location.reload());

paso = Math.min(P.length - 1, lee(clave(), 0) | 0); pintar(); // sigue donde quedó
lugar("manual", $("#sonido"));
import("./motor.js").then(m => m.montar($("#vista"), d, { libre: true, lugar: "biblioteca", conEquipo: equipo, alMarcar(p, l, e, k, dentro) { $("#dice").textContent = dentro ? `${dentro[0]}. ${dentro[1]}` : PIEZAS[k] || ""; elegida = k || null; herramientas(); } })).then(x => { m3 = x; $("#espera").remove(); pintar(); }).catch(e => { console.error(e); $("#espera").textContent = "No se pudo abrir el 3D. Las instrucciones sirven igual."; });
