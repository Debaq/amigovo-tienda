import { voz, suena, alternarSonido } from "./sonido.js";
import { nuevo, decodificar, colorDe, PERSONAJES } from "./diseno.js";
import { esc, lee, guarda, corazones, confeti, quienEs } from "./comun.js";
import { sePuede, conectar, reencontrar, practica } from "./aparato.js";

const $ = s => document.querySelector(s), espera = ms => new Promise(r => setTimeout(r, ms));
const DIA = 864e5, fecha = t => new Date(t).toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" });
const d = decodificar(location.hash.slice(1)) || decodificar(lee("amigovo.diseno", "")) || nuevo(Object.keys(PERSONAJES)[Math.floor(Math.random() * 4)]);
document.documentElement.style.setProperty("--tono", colorDe(d, "cuerpo"));
let nombre = quienEs(d), v3 = null, bicho = null, ficha = null, parche = null, ocupado = false;

const di = (h, p = "", acciones = "") => { const n = $("#nacer"); n.innerHTML = `<h2 tabindex="-1">${h}</h2><p role="status">${p}</p>${acciones ? `<div class="acciones">${acciones}</div>` : ""}`; n.querySelector("h2").focus({ preventScroll: true }); };
const estado = t => { $("#nacer p").textContent = t; };
const centro = () => { const r = $("#vista").getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * .45]; };
const cara = (c, ms = Infinity, salta = false) => v3?.sentir(c, ms, salta);
const malito = () => ficha.estado > 0;

// ---- Recepción ----
function recepcion(aviso = "") {
  cara("calma", 1);
  const c = lee("amigovo.carnet", []), u = c[0];
  di(`¿Cómo está ${esc(nombre)}?`, aviso || (u ? `Su último control fue el ${fecha(u.cuando)}.` : "Tráelo una vez al mes, o antes si lo notas raro."),
    (sePuede() ? '<button class="boton f" data-a="traer">Subirlo a la camilla</button>' : "") + `<button class="${sePuede() ? "enlace" : "boton f"}" data-a="practica">Practicar sin enchufarlo</button>`);
  if (!sePuede() && !aviso) estado("Para atender al tuyo, abre esta página en un computador con Chrome o Edge y conéctalo por USB.");
}
async function traer(deVerdad) {
  if (ocupado) return; ocupado = true;
  try {
    if (deVerdad) { estado("Conéctalo por USB y elígelo en la lista."); bicho = await conectar(); estado("Abriendo los ojos…"); } else bicho = practica(nombre);
    ficha = await bicho.ficha(); if (ficha.nombre) nombre = ficha.nombre;
    if (ficha.etapa === "huevo") { await bicho.cerrar(); return recepcion("Todavía es un huevo. Tráelo cuando nazca."); }
    parche = await fetch("vet/parche.json", { cache: "no-store" }).then(r => r.ok ? r.json() : null).catch(() => null);
    if (parche && !(parche.archivo && masNueva(parche.version, ficha.version))) parche = null;
    corazon();
  } catch (e) {
    await bicho?.cerrar?.(); bicho = null;
    recepcion(e.name === "NotFoundError" ? "No elegiste ninguno. Revisa que el cable sea de datos y que esté encendido." : e.antiguo ? "Su versión es anterior al veterinario. La primera actualización se la pone quien lo armó." : "No contesta. Despiértalo con una caricia, cierra otros programas que lo usen y prueba de nuevo.");
  } finally { ocupado = false; }
}
const masNueva = (a, b) => { const x = a.split("."), y = b.split("."); for (let i = 0; i < 3; i++) if (+x[i] !== +y[i]) return +x[i] > +y[i]; return false; };

// ---- Mantener apretado: sirve con dedo, mouse y teclado ----
let sigue = null, hacer = null;
function mantener(f) { hacer = f; }
function empieza(x, y) { if (!hacer || sigue) return; const f = hacer; f(x, y); sigue = setInterval(() => hacer === f ? f(x, y) : suelta(), 800); }
function suelta() { clearInterval(sigue); sigue = null; $("#pulso").classList.remove("late"); }
$("#vista").addEventListener("pointerdown", e => empieza(e.clientX, e.clientY));
$("#nacer").addEventListener("pointerdown", e => { if (e.target.dataset.a === "manten") empieza(...centro()); });
$("#nacer").addEventListener("keydown", e => { if (e.target.dataset.a === "manten" && (e.key === " " || e.key === "Enter")) { e.preventDefault(); if (!e.repeat) empieza(...centro()); } });
for (const t of ["pointerup", "pointercancel", "keyup", "blur"]) addEventListener(t, suelta);

// ---- 1. Corazón ----
function corazon() {
  if (malito()) cara("enfermo"); $("#pulso").hidden = false; let n = 0;
  di("Escúchale el corazón", "Deja el dedo puesto sobre él.", '<button class="boton f" data-a="manten">Mantén apretado</button>');
  mantener(() => {
    n++; voz("latido"); bicho.di("latido"); $("#pulso").classList.add("late");
    if (n === 2) estado(ficha.confianza > .5 ? "Late tranquilo. Confía en ti." : "Late rápido. Está un poco nervioso.");
    if (n >= 4) { hacer = null; suelta(); setTimeout(ojos, 900); }
  });
}
// ---- 2. Ojos ----
function ojos() {
  $("#pulso").hidden = true; $("#luz").hidden = false; cara("sorpresa"); const visto = new Set();
  di("Revísale los ojos", "Pasa la luz de un lado al otro. Tiene que seguirla.", '<button class="enlace" data-a="luz">Pasar la luz</button>');
  const mueve = (x, y) => {
    const r = $("#vista").getBoundingClientRect(), f = (x - r.left) / r.width; $("#luz").style.cssText = `left:${x}px;top:${y}px`;
    const l = f < .3 ? "i" : f > .7 ? "d" : ""; if (!l || visto.has(l)) return; visto.add(l); voz("tic");
    if (visto.size === 1) estado("Muy bien. Ahora el otro lado."); else { removeEventListener("pointermove", alMover); setTimeout(diagnostico, 900); }
  };
  const alMover = e => mueve(e.clientX, e.clientY); addEventListener("pointermove", alMover);
  pasarLuz = async () => { const [, y] = centro(), r = $("#vista").getBoundingClientRect(); for (const f of [.2, .8]) { const x = r.left + r.width * f; dispatchEvent(new PointerEvent("pointermove", { clientX: x, clientY: y })); await espera(900); } };
}
let pasarLuz = null;
// ---- 3. Qué tiene ----
function diagnostico() {
  $("#luz").hidden = true; cara(malito() ? "enfermo" : "feliz");
  const s = ficha.estado === 2 ? "Está bien resfriado. Hace rato que no venía a control." : ficha.estado === 1 ? "Está empezando un resfrío. Llegaste a tiempo." : "Está sano.";
  const x = ficha.cansancio > .8 ? " Y tiene sueño: esta noche, a dormir temprano." : ficha.confianza < .3 ? " Le faltan mimos y menos sacudidas." : "";
  di(malito() ? "Tiene un resfrío" : "Todo en orden", s + x, `<button class="boton f" data-a="cura">${parche ? "Preparar la vacuna" : malito() ? "Darle su jarabe" : "Darle su vitamina"}</button>`);
}
// ---- 4. La vacuna es el parche ----
async function curar() {
  if (ocupado) return; ocupado = true; let puesto = false;
  di(parche ? "Dale la mano" : "Una cucharadita", parche ? `No desenchufes a ${nombre}. Mantén el dedo sobre él para que no se asuste.` : "Mantén el dedo sobre él mientras se la toma.", '<progress max="1" value="0" aria-label="Avance"></progress>');
  cara("sorpresa"); mantener((x, y) => { corazones(x, y, 3); cara("amor", 1500); voz("ronroneo"); });
  const barra = $("#nacer progress"), avance = p => { barra.value = p; };
  try {
    await bicho.control();
    if (parche) {
      if (bicho.practica) await bicho.parche(null, "", avance);
      else {
        const b = new Uint8Array(await fetch("vet/" + parche.archivo).then(r => { if (!r.ok) throw Error("no se pudo bajar la vacuna"); return r.arrayBuffer(); }));
        if (b.length !== parche.bytes) throw Error("la vacuna llegó incompleta");
        await bicho.parche(b, parche.md5, avance); estado("Listo. Se está despertando…"); await bicho.cerrar();
        const r = await reencontrar(); puesto = r?.ficha.version === parche.version; await r?.aparato.cerrar();
      }
    } else { for (let i = 1; i <= 20; i++) { await espera(130); avance(i / 20); } await bicho.cerrar(); }
    hacer = null; suelta(); alta(!!parche, puesto || bicho.practica);
  } catch (e) {
    console.error(e); hacer = null; suelta(); await bicho.cerrar();
    cara("enfermo"); di("Se movió y no alcanzó", `Quedó igual que antes y no perdió nada (${esc(e.message.replace("se corto", "se cortó").replace("llego malo", "llegó malo"))}). Déjalo enchufado y prueba otra vez.`, '<button class="boton f" data-a="recepcion">Volver a intentar</button>');
  } finally { ocupado = false; }
}
// ---- 5. Alta ----
function alta(vacuna, segura) {
  const ahora = Date.now(), prox = ahora + 30 * DIA; let c = lee("amigovo.carnet", []);
  if (!bicho.practica) { c = [{ cuando: ahora, nombre, version: vacuna ? parche.version : ficha.version }, ...c].slice(0, 24); guarda("amigovo.carnet", c); }
  cara("feliz", 1, false); const foto = v3?.retrato(450, 504) || "img/per-yema.webp", s = $("#alta"); s.style.background = colorDe(d, "cuerpo");
  s.innerHTML = `<div class="caja"><article class="boleta"><div class="top"><div><p>Paciente valiente</p><p class="num">${esc(nombre)}</p><p>${fecha(ahora)}</p></div><img src="${foto}" alt="${esc(nombre)}"></div>
<dl><div><dt>Encontramos</dt><dd>${["Todo en orden", "Un resfrío empezando", "Un buen resfrío"][ficha.estado]}</dd></div><div><dt>Le dimos</dt><dd>${vacuna ? "Vacuna " + esc(parche.version) : malito() ? "Jarabe" : "Vitamina"}</dd></div><div><dt>Próximo control</dt><dd>${fecha(prox)}</dd></div></dl>
${vacuna && parche.notas?.length ? `<h2>Qué trae la vacuna</h2><ul>${parche.notas.map(n => `<li>${esc(n)}</li>`).join("")}</ul>` : ""}
${c.length ? `<h2>Su carnet</h2><dl>${c.map(x => `<div><dt>${esc(x.nombre)}</dt><dd>${fecha(x.cuando)}, versión ${esc(x.version)}</dd></div>`).join("")}</dl>` : ""}</article>
<div class="acc"><h1 tabindex="-1">${esc(nombre)} está como nuevo</h1><p>${bicho.practica ? "Era una consulta de práctica: no quedó en su carnet." : vacuna && !segura ? "La vacuna quedó puesta, pero no alcanzamos a verlo despertar. Fíjate que abra los ojos." : "Ya lo puedes desenchufar."} No te va a avisar cuándo le toca volver: acuérdate tú, o fíjate si estornuda.</p><button class="boton f" data-a="imprimir">Imprimir su diploma</button><button class="enlace" data-a="recepcion">Volver a la recepción</button></div></div>`;
  s.hidden = false; s.scrollTop = 0; $("#escena").inert = true; s.querySelector("h1").focus(); voz("orden"); confeti(s, [colorDe(d, "cascaron"), colorDe(d, "cuerpo"), "#FFC247", "#FF7A5C"]);
}

document.addEventListener("click", e => {
  const a = e.target.closest("[data-a]")?.dataset.a;
  if (a === "traer") traer(true); if (a === "practica") traer(false); if (a === "luz") pasarLuz?.(); if (a === "cura") curar(); if (a === "imprimir") print();
  if (a === "recepcion") { $("#alta").hidden = true; $("#escena").inert = false; recepcion(); }
});
const verSonido = () => { $("#sonido").textContent = suena() ? "Con sonido" : "Sin sonido"; $("#sonido").setAttribute("aria-pressed", suena()); }; verSonido();
$("#sonido").onclick = () => { alternarSonido(); verSonido(); };
addEventListener("beforeunload", e => { if (ocupado && bicho && !bicho.practica) e.preventDefault(); });
recepcion();
import("./motor.js").then(m => m.montar($("#vista"), d, { zoom: false, girar: false })).then(x => { v3 = x; if (ficha && malito()) cara("enfermo"); }).catch(e => console.error(e));
