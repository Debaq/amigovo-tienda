import { FORMATOS, EXTRAS, ENTREGAS, pesos, desde } from "./precios.js";
import { nuevo, decodificar } from "./diseno.js";
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

$$("[data-desde]").forEach(n => n.textContent = pesos(desde));
$("#lista").innerHTML = Object.entries(FORMATOS).map(([k, f], i) => `<article class="precio ${i ? "" : "uno"}"><h3>${f.nombre}</h3><p class="val">${pesos(f.precio)}</p><p>${f.resumen}</p><ul>${f.trae.map(t => `<li>${t}</li>`).join("")}</ul><a class="boton ${i ? "b" : "f"}" data-crear data-formato="${k}" href="crear.html?formato=${k}">${i ? "Diseñar mi kit" : "Diseñar el mío"}</a></article>`).join("");
$("#extras").textContent = "Puedes agregarle " + Object.values(EXTRAS).map(e => `${e.nombre.toLowerCase()} (+${pesos(e.precio)})`).join(" o ") + ". " + Object.values(ENTREGAS).map(e => e.nombre).join(" o ").replace(/ o E/, " o e") + ".";

// fondo que hace resaltar a cada uno
const FONDO = { Yema: "#C5B0F4", Brote: "#FFC247", Chispa: "#A3DFB6", Tuerca: "#FFAE97" };
let quien = "Yema", motor = null;
const ALT = { Yema: "amarillo con medio cascarón puesto", Brote: "verde con dos hojas en la cabeza", Chispa: "lila con cuernos, alas y cola", Tuerca: "celeste con antena de robot" };
function elegir(n) {
  quien = n; document.documentElement.style.setProperty("--tono", FONDO[n]);
  $$("[data-per]").forEach(b => b.setAttribute("aria-pressed", b.dataset.per === n));
  const i = $(".muneco img"); i.src = `img/per-${n.toLowerCase()}.webp`; i.alt = `${n}, un Amigovo ${ALT[n]}`;
  $$("[data-crear]").forEach(a => { const f = a.dataset.formato; a.href = `crear.html?de=${n}${f ? "&formato=" + f : ""}`; });
  if (motor) { motor.poner(nuevo(n)); motor.mirar("frente"); motor.sentir("feliz", 1200); }
}
$$("[data-per]").forEach(b => b.onclick = () => elegir(b.dataset.per));
$$("[data-g]").forEach(b => b.onclick = () => { $$("[data-g]").forEach(x => x.setAttribute("aria-pressed", x === b)); const i = $("#reaccion"); i.src = `img/pantalla/${b.dataset.g}.gif`; i.alt = b.dataset.alt; });
elegir(quien);
// si ya creó uno, que pueda volver con él
try { const mio = decodificar(JSON.parse(localStorage.getItem("amigovo.diseno"))); if (mio) { const v = $("#volver"); v.hidden = false; v.textContent = mio.nombre ? `${mio.nombre} te espera` : "Seguir con el que dejaste"; } } catch { }

// El 3D pesa unos 3 MB: llega después de la imagen y se salta si la persona ahorra datos.
if (!navigator.connection?.saveData) (window.requestIdleCallback || setTimeout)(() => import("./motor.js").then(m => m.montar($(".muneco canvas"), nuevo(quien), { zoom: false, margen: .8, alMarcar(p) { if (p) { motor.sentir("amor", 1800); } } })).then(m => { motor = m; m.poner(nuevo(quien), false); $(".muneco").classList.add("vivo"); }).catch(e => console.error(e)));
