import { FORMATOS, EXTRAS, ENTREGAS, PLACAS, precioExtra, leerStock, pesos, desde } from "./precios.js";
import { nuevo, decodificar } from "./diseno.js";
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

$$("[data-desde]").forEach(n => n.textContent = pesos(desde));
$("#lista").innerHTML = Object.entries(FORMATOS).map(([k, f], i) => `<article class="precio ${i ? "" : "uno"}"><h3>${f.nombre}</h3><p class="val">${pesos(f.precio)}</p><p>${f.resumen}</p><ul>${f.trae.map(t => `<li>${t}</li>`).join("")}</ul><a class="boton ${i ? "b" : "f"}" data-crear data-formato="${k}" href="crear.html?formato=${k}">${i ? "Diseñar mi kit" : "Diseñar el mío"}</a></article>`).join("");
$("#extras").textContent = "Puedes agregarle " + new Intl.ListFormat("es", { type: "disjunction" }).format(Object.entries(EXTRAS).map(([k, e]) => `${e.nombre.toLowerCase()} (+${pesos(precioExtra(k, {}))})`)) + ". " + Object.values(ENTREGAS).map(e => e.nombre).join(" o ").replace(/ o E/, " o e") + ".";

// fondo que hace resaltar a cada uno
const FONDO = { Yema: "#C5B0F4", Brote: "#FFC247", Chispa: "#A3DFB6", Tuerca: "#FFAE97" };
let colorPlaca = "morada", quien = "Yema", motor = null, desarmado = null;
const ALT = { Yema: "amarillo con medio cascarón puesto", Brote: "verde con dos hojas en la cabeza", Chispa: "lila con cuernos, alas y cola", Tuerca: "celeste con antena de robot" };
function elegir(n) {
  quien = n; document.documentElement.style.setProperty("--tono", FONDO[n]);
  $$("[data-per]").forEach(b => b.setAttribute("aria-pressed", b.dataset.per === n));
  const i = $(".heroe .muneco img"); i.src = `img/per-${n.toLowerCase()}.webp`; i.alt = `${n}, un Amigovo ${ALT[n]}`;
  $$("[data-crear]").forEach(a => { const f = a.dataset.formato; a.href = `crear.html?de=${n}${f ? "&formato=" + f : ""}`; });
  if (desarmado) desarmado.poner(nuevo(n));
  if (motor) { motor.poner(nuevo(n)); motor.mirar("frente"); motor.sentir("feliz", 1200); }
}
$$("[data-per]").forEach(b => b.onclick = () => elegir(b.dataset.per));
$$("[data-g]").forEach(b => b.onclick = () => { $$("[data-g]").forEach(x => x.setAttribute("aria-pressed", x === b)); const i = $("#reaccion"); i.src = `img/pantalla/${b.dataset.g}.gif`; i.alt = b.dataset.alt; });
elegir(quien);
// si ya creó uno, que pueda volver con él
try { const mio = decodificar(JSON.parse(localStorage.getItem("amigovo.diseno"))); if (mio) { const v = $("#volver"); v.hidden = false; v.textContent = mio.nombre ? `${mio.nombre} te espera` : "Seguir con el que dejaste"; } } catch { }

// El 3D pesa unos 3 MB: llega después de la imagen y se salta si la persona ahorra datos.
if (!navigator.connection?.saveData) (window.requestIdleCallback || setTimeout)(() => import("./motor.js").then(m => m.montar($(".heroe canvas"), nuevo(quien), { zoom: false, margen: .8, alMarcar(p) { if (p) { motor.sentir("amor", 1800); } } })).then(m => { motor = m; m.poner(nuevo(quien), false); $(".heroe .muneco").classList.add("vivo"); }).catch(e => console.error(e)));

// Desarmado: se gira, se abre a gusto y cada pieza dice qué es. Carga recién al acercarse.
const PIEZAS = { frente: "El frente del cuerpo", atras: "La tapa trasera", marco: "El marco de la pantalla", cascaron: "Su cascarón, se cambia sin herramientas", eje: "El eje que une las manitos", palanca: "La palanca del eje", panel_derecha: "Los tres botones: sí, tal vez y no", panel_izquierda: "El costado liso, para usarlo con la otra mano", espalda: "Lo que lleva en la espalda", lado_derecha: "Una manito", lado_izquierda: "Una manito", abajo_derecha: "Una patita", abajo_izquierda: "Una patita", arriba_centro: "Su adorno de la cabeza", arriba_derecha: "Un encaje de la cabeza", arriba_izquierda: "Un encaje de la cabeza", abajo_centro: "La tapita de abajo" };
const caja = $(".desarma .muneco");
new IntersectionObserver((e, o) => {
  if (!e[0].isIntersecting) return; o.disconnect();
  import("./motor.js").then(m => m.montar(caja.querySelector("canvas"), nuevo(quien), { zoom: false, margen: 1.08, alMarcar(p, l, ev, clave, dentro) { if (dentro) $("#pieza").textContent = `${dentro[0]}. ${dentro[1]}`; else if (clave) $("#pieza").textContent = PIEZAS[clave] || "Una pieza más"; } }))
    .then(x => { desarmado = x; x.poner(nuevo(quien), false); x.equipar({ placa: colorPlaca, sentido: true }); x.abrir(true); x.abrir($("#separar").value / 100); caja.classList.add("vivo"); }).catch(e => console.error(e));
}, { rootMargin: "300px" }).observe(caja);
$("#separar").oninput = e => desarmado?.abrir(e.target.value / 100);

// Las placas de cerca
let visor = null, cual = "principal", turno = -1;
const RESUMEN = { principal: ["La placa principal", "Aquí está su cerebro, y aquí se enchufa todo lo demás."], siesta: ["La placa de la siesta", "Tiene el USB-C con el que recupera energía."], manitos: ["La placa de las manitos", "Sus tres botones y el contacto de las caricias."], cabecita: ["La placa de la cabecita", "Nota la luz y las caricias. Aquí va su oído, si se lo agregas."] };
const chip = p => { const t = p ? [p.n, p.q] : RESUMEN[cual]; $("#chip").innerHTML = `<b>${t[0]}</b><p>${t[1]}</p>`; };
const pintarTonos = s => { $("#tono").innerHTML = Object.entries(PLACAS).map(([k, c]) => `<button data-tono="${k}" aria-pressed="${k === colorPlaca}"><i style="--c:var(--p-${k})"></i>${c.nombre}${s?.placa?.[k] === 0 ? "<small>Agotada</small>" : ""}</button>`).join(""); };
chip(); pintarTonos(); leerStock().then(pintarTonos);
$("#cual").onclick = e => { const b = e.target.closest("[data-placa]"); if (!b) return; cual = b.dataset.placa; turno = -1; $$("[data-placa]").forEach(x => x.setAttribute("aria-pressed", x === b)); chip(); visor?.ver(cual); };
$("#tono").onclick = e => { const b = e.target.closest("[data-tono]"); if (!b) return; colorPlaca = b.dataset.tono; $$("[data-tono]").forEach(x => x.setAttribute("aria-pressed", x === b)); visor?.color(colorPlaca); desarmado?.equipar({ placa: colorPlaca }); };
$("#voltear").onclick = () => visor?.voltear();
$("#otra").onclick = () => { // recorre las que tienen nombre propio y se salta los componentes repetidos
  if (!visor) return; const l = visor.datos[cual].piezas, u = l.map((p, i) => i).filter(i => l.findIndex(q => q.n === l[i].n) === i && !/^(Resistencia|Condensador|Punto)/.test(l[i].n));
  turno = (turno + 1) % u.length; visor.marcar(u[turno]); visor.mostrarCara(!!l[u[turno]].a);
};
new IntersectionObserver((e, o) => {
  if (!e[0].isIntersecting) return; o.disconnect();
  import("./placas.js").then(m => m.montarPlaca($(".visor canvas"), { nombre: cual, color: colorPlaca, alTocar: chip })).then(v => { visor = v; if (cual !== "principal") v.ver(cual); v.color(colorPlaca); }).catch(e => console.error(e));
}, { rootMargin: "300px" }).observe($(".visor"));
