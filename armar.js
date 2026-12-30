// Manual de armado: muestra el diseño de cada persona y arma sus piezas una por una.
import { esc, lee, guarda, confeti, quienEs, PIEZAS } from "./comun.js";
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
const plural = { Manito: "las manitos", Hoja: "las hojas", Ala: "las alas", Pinza: "las pinzas", Patita: "las patitas", "Raíz": "las raíces", Garra: "las garras", Bota: "las botas", Hojas: "las hojas", Cuerno: "los cuernos", Antena: "las antenas", Copete: "los copetes" };
const uno = { Copete: "el copete", Hojas: "las hojas", Cuerno: "el cuerno", Antena: "la antena", Colita: "la colita", Brote: "el brote", Cola: "la cola", Llave: "la llave", Soporte: "el soporte", Nido: "el nido" };
function grupos() { // las piezas que eligió, por lugar y con su nombre
  const r = {}; for (const l in ENCAJES) if (d.piezas[l]) (r[tipo(l)] ||= []).push([l, nombrePieza(l, d.piezas[l])]);
  const n = {}; for (const t in r) { const x = [...new Set(r[t].map(v => v[1]))]; n[t] = lista(x.map(v => r[t].filter(w => w[1] === v).length > 1 ? plural[v] : uno[v] || "la " + v.toLowerCase())); } return n;
}

const ADENTRO = ["p_principal", "c_pantalla", "c_equilibrio"];
function hacerPasos() {
  const n = grupos(), oido = d.elec.mod.includes("microfono"), manos = !!d.piezas.lado_derecha, bot = d.mano === "d" ? "derecha" : "izquierda", otro = d.mano === "d" ? "izquierda" : "derecha", s = d.mano === "d" ? 1 : -1;
  const pies = n.base || n.pie, adornos = [n.cabeza, n.espalda, n.mano].filter(Boolean);
  return [
    { c: "La caja", t: `Todo esto es ${esc(quienEs(d))}`, caja: 1, x: ["Despeja una mesa y pon las piezas a la vista.", "No necesitas herramientas ni soldar nada: todo se enchufa o entra a presión."], bien: "Cada enchufe tiene su nombre escrito y una cantidad distinta de contactos. Si no entra suave, no es ahí." },
    { c: "Carita", t: "Ponle su carita", base: ["p_principal"], n: ["c_pantalla", "c_equilibrio"], desde: { c_pantalla: [0,-34,0], c_equilibrio: [0,30,0] }, v: "tres", foco: ADENTRO,
      x: ["Toma la placa principal, la que tiene forma de huevo.", "Enchufa la pantalla donde dice <b>mi carita va aquí</b>.", "Dala vuelta y enchufa la plaquita azul donde dice <b>mi equilibrio va aquí</b>."], bien: "La pantalla queda derecha y pareja con la placa." },
    { c: "Boca", t: "Su boca y su imán", base: ["frente"], n: ["c_boca", "c_iman"], desde: { c_boca: [0,42,0], c_iman: [0,42,-4] }, v: "dentro", aire: 26,
      x: [`Toma el frente del cuerpo, el ${nombreColor(colorDe(d, "cuerpo")).toLowerCase()} de la ventana grande, y míralo por dentro.`, "Pon el sensor de la boca justo debajo de la ventana.", "Pon el imán más abajo, en la guatita."], bien: "Acerca uno de los imanes de la comida por fuera: se queda pegado en la guatita." },
    { c: "Placa", t: "Mete la placa en el cuerpo", n: ADENTRO, mas: ["h_boca"], desde: Object.fromEntries(ADENTRO.map(k => [k, [0,64,0]])), v: "dentro",
      x: ["Enchufa el cable de la boca en <b>mi boquita</b>, en la cara de adelante de la placa.", "Entra la placa desde atrás, con la pantalla mirando hacia la ventana.", "Empújala hasta que se afirme."], bien: "Desde afuera la pantalla se ve centrada en la ventana." },
    { c: "Cabecita", t: oido ? "Su cabecita, con oído" : "Su cabecita", n: ["p_cabecita", oido && "c_oido", "h_cabecita"], desde: { p_cabecita: [0,40,26], c_oido: [0,40,44] }, v: "techo",
      x: [oido && "Enchufa el micrófono donde dice <b>mi orejita</b>.", "Pon la placa de la cabecita arriba, acostada.", "Lleva su cable a <b>mi cabecita</b>."], bien: "La placa queda pegada al techo, para sentir las caricias." },
    { c: "Costados", t: "Sus dos costados", n: ["p_manitos", "h_manitos", "panel_" + bot, "c_corazon", "h_corazon", "panel_" + otro], desde: { p_manitos: [s*34,0,0], ["panel_" + bot]: [s*50,0,0], c_corazon: [-s*34,0,0], ["panel_" + otro]: [-s*50,0,0] }, v: "costado",
      x: [`Pon la placa de los botones al lado ${bot === "derecha" ? "derecho" : "izquierdo"} y lleva su cable a <b>mis manitos</b>.`, `Pon el sensor de pulso al lado ${otro === "derecha" ? "derecho" : "izquierdo"} y lleva su cable a <b>mi corazón</b>.`, "Tapa cada uno con su panel, desde afuera y a presión."], bien: "Los tres botones suben y bajan sin trabarse." },
    { c: "Siesta", t: equipo.sentido ? "Siesta, ronroneo y sexto sentido" : "Siesta y ronroneo", n: ["p_siesta", "h_siesta", "c_vibrador", "h_vibrador", equipo.sentido && "c_sentido", equipo.sentido && "h_sentido"], desde: { p_siesta: [0,56,0], c_vibrador: [0,46,0], c_sentido: [0,64,0] }, v: "dentro",
      x: ["Pon la placa del USB-C abajo, con la boca hacia atrás, y lleva su cable a <b>mi siesta</b>.", equipo.sentido && "Enchufa el radar en esa misma placa, donde dice <b>mi sexto sentido</b>.", "Lleva el cable del vibrador a <b>mi ronroneo</b> y pégalo a la pared del cuerpo."], bien: "El vibrador queda firme. Si baila, su ronroneo suena a zumbido." },
    { c: "Pancita", t: "Dale su energía", n: ["c_bateria", "h_bateria"], desde: { c_bateria: [0,60,0] }, v: "dentro",
      x: ["Pon la batería detrás de la placa.", "Enchúfala en <b>mi pancita</b>: despierta apenas entra."], bien: "Se prende la pantalla y aparece su huevo. Prueba los tres botones antes de cerrarlo." },
    manos && { c: "Eje", t: "El eje de los brazos", n: ["eje", "palanca"], desde: { eje: [70,0,0], palanca: [0,44,0] }, v: "costado", x: ["Pon la palanca por dentro del cuerpo.", "Pasa el eje de lado a lado, a través de ella."], bien: "El eje gira y la palanca se mueve con él." },
    { c: "Tapa", t: "Cierra la espalda", n: ["atras"], desde: { atras: [0,70,0] }, v: "dentro", x: ["Guarda los cables hacia adentro.", "Pon la tapa trasera y aprieta parejo por todo el borde."], bien: "No queda ningún cable mordido y el USB-C se asoma por atrás." },
    { c: "Cascarón", t: "Ponle su cascarón", n: ["cascaron", "abajo_derecha", "abajo_izquierda", "abajo_centro"], desde: { cascaron: [0,0,-42], abajo_derecha: [0,0,-66], abajo_izquierda: [0,0,-66], abajo_centro: [0,0,-66] }, v: "debajo",
      x: ["Sube el cascarón desde abajo.", pies ? `Pon ${pies}: con eso queda firme.` : "Pon la tapita de abajo: con eso queda firme."], bien: "Se para solo, sin tambalearse." },
    { c: "Vestirlo", t: "Los últimos detalles", n: ["marco", "tope_derecha", "tope_izquierda", "lado_derecha", "lado_izquierda", "arriba_izquierda", "arriba_centro", "arriba_derecha", "espalda"], desde: { marco: [0,-44,0], espalda: [0,50,0] }, v: "tres",
      x: ["Pon el marco de la pantalla.", adornos.length && `Pon ${lista(adornos)}.`, "Tapa los encajes que queden libres."], bien: "Ninguna de estas piezas lleva cable: cámbialas cuando quieras." },
    { c: "¡Listo!", t: `${esc(d.nombre) || "Tu Amigovo"} está completo`, fin: 1, x: ["Enchúfalo por USB-C para su primera siesta.", "Cuando despierte, acarícialo tres veces: así nace."], bien: "Hazle su primera comida con cerámica en frío y esconde un imán adentro." },
  ].filter(Boolean).map(p => ({ ...p, x: p.x.filter(Boolean), n: (p.n || []).filter(Boolean) }));
}
let P = hacerPasos();

const laCaja = () => {
  const n = grupos(), f = (c, t) => `<li><i style="background:${c}"></i>${t}</li>`, cu = colorDe(d, "cuerpo"), de = t => colorDe(d, Object.keys(ENCAJES).find(l => tipo(l) === t && d.piezas[l]));
  return `<h3>Su cuerpo</h3><ul class="caja3">${f(cu, "Frente, tapa trasera y dos paneles")}${f(colorDe(d, "cascaron"), `Cascarón ${CASCARONES[d.cascaron].toLowerCase()}`)}${f(colorDe(d, "marco"), "Marco de la pantalla")}${["cabeza", "mano", "pie", "base", "espalda"].filter(t => n[t]).map(t => f(de(t), mayus(n[t].replace(/^(las|los|la|el) /, "")))).join("")}</ul>
<h3>Lo de adentro</h3><ul class="caja3">${f(`var(--p-${equipo.placa})`, "Cuatro placas: principal, siesta, manitos y cabecita")}${f("#101018", "Pantalla")}${f("#C9CDD8", "Batería")}${f("#2A54B8", "Sensor de equilibrio")}${f("#7B2FA0", "Sensor de pulso")}${f("#C3C7CF", "Vibrador, sensor de la boca e imán de la guatita")}${d.elec.mod.includes("microfono") ? f("#2F8F5B", "Micrófono") : ""}${equipo.sentido ? f("#1F5A3A", "Radar") : ""}${f("#D9DDE5", "Cuatro imanes para su comida")}</ul>`;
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
  if (p.caja || p.fin) { m3.guiar(null); m3.abrir(p.caja ? 1 : 0); encuadrar(); if (p.fin) { m3.sentir("feliz", 5000); if (foco) confeti($("#escena"), [colorDe(d, "cascaron"), colorDe(d, "cuerpo"), "#FFC247", "#FF7A5C"]); } return; }
  // lo de los pasos anteriores ya está puesto; el 1 y el 2 se arman por separado y se juntan en el 3
  const antes = P.slice(1, paso).flatMap(s => [...(s.base || []), ...s.n, ...(s.mas || [])]).filter(k => !p.n.includes(k));
  const puestas = p.base || antes; m3.abrir(0); m3.guiar({ puestas, nuevas: [...p.n, ...(p.mas || [])], desde: p.desde, foco: p.foco, aire: p.aire, vista: p.v });
}
const encuadrar = () => { const p = P[paso]; m3?.todo(p.caja ? "tres" : p.fin ? "frente" : p.v, !!p.caja); };
$("#mas").onclick = () => m3?.acercar(1.5); $("#menos").onclick = () => m3?.acercar(1 / 1.5); $("#todo").onclick = encuadrar;
const clave = () => "amigovo.armado." + codificar(d);
function ir(i) { paso = Math.max(0, Math.min(P.length - 1, i)); guarda(clave(), paso); pintar(true); }
$("#ant").onclick = () => ir(paso - 1); $("#sig").onclick = () => ir(P[paso].fin ? 0 : paso + 1);
$("#pasos").onclick = e => { const b = e.target.closest("button"); if (b) ir(+b.dataset.i); };
addEventListener("keydown", e => { if (e.key === "ArrowRight" && paso < P.length - 1) ir(paso + 1); if (e.key === "ArrowLeft" && paso) ir(paso - 1); if (e.key === "+") m3?.acercar(1.5); if (e.key === "-") m3?.acercar(1 / 1.5); });
$("#panel").addEventListener("click", e => {
  const b = e.target.closest("[data-orden]"); if (!b) return; const o = ordenes[+b.dataset.orden], n = decodificar(o.codigo); if (!n) return;
  d = n; equipo = { placa: PLACAS[o.compra.placa] ? o.compra.placa : "morada", sentido: !!o.compra.extras?.sentido }; P = hacerPasos(); history.replaceState(null, "", `?placa=${equipo.placa}${equipo.sentido ? "&sentido=1" : ""}#${o.codigo}`); m3?.poner(d, false); m3?.equipar(equipo); ir(0);
});
addEventListener("hashchange", () => location.reload());

paso = Math.min(P.length - 1, lee(clave(), 0) | 0); pintar(); // sigue donde quedó
import("./motor.js").then(m => m.montar($("#vista"), d, { libre: true, conEquipo: equipo, alMarcar(p, l, e, k, dentro) { $("#dice").textContent = dentro ? `${dentro[0]}. ${dentro[1]}` : PIEZAS[k] || ""; } })).then(x => { m3 = x; $("#espera").remove(); pintar(); }).catch(e => { console.error(e); $("#espera").textContent = "No se pudo abrir el 3D. Las instrucciones sirven igual."; });
