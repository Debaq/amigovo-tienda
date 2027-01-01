// El consultorio. Se juega solo; si hay un amigovo de verdad por USB, la vacuna es su actualización.
import { voz } from "./sonido.js";
import { lugar } from "./lugar.js";
import { vida, sano } from "./vida.js";
import { nuevo, azar, decodificar, colorDe, PERSONAJES } from "./diseno.js";
import { esc, lee, guarda, corazones, confeti, quienEs } from "./comun.js";
import { sePuede, conectar, reencontrar } from "./aparato.js";

const $ = s => document.querySelector(s), espera = ms => new Promise(r => setTimeout(r, ms)), uno = a => a[Math.floor(Math.random() * a.length)];
const mezcla = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const DIA = 864e5, fecha = t => new Date(t).toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" });

const T = 'stroke="#2B2640" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"', svg = d => `<svg viewBox="0 0 64 64" fill="none" ${T}>${d}</svg>`;
const UTILES = {
  corazon: { n: "Estetoscopio", rotulo: "Corazón", svg: svg('<path d="M14 6v14a11 11 0 0 0 22 0V6M25 31v9a11 11 0 0 0 22 0v-5"/><circle cx="47" cy="28" r="8" fill="#F2645A"/><path d="M10 6h8M32 6h8"/>') },
  fiebre: { n: "Termómetro", rotulo: "Temperatura", svg: svg('<path d="M39 8a7 7 0 0 1 14 0v26a13 13 0 1 1-14 0Z" transform="rotate(38 32 32) translate(-14 2)" fill="#fff"/><path d="M46 14v26" transform="rotate(38 32 32) translate(-14 2)" stroke="#E4572E" stroke-width="5"/><circle cx="46" cy="44" r="5" transform="rotate(38 32 32) translate(-14 2)" fill="#E4572E" stroke="none"/>') },
  ojos: { n: "Linterna", rotulo: "Ojos", svg: svg('<path d="m8 24 16-16 8 14 20 20a7 7 0 0 1-10 10L22 32Z" fill="#7DB3E8"/><path d="m8 24 16-16" stroke="#FFC247" stroke-width="7"/><path d="m36 34 4 4"/>') },
  guatita: { n: "Tu mano", rotulo: "Panza", svg: svg('<path d="M20 34V15a4 4 0 0 1 8 0v13-18a4 4 0 0 1 8 0v18-15a4 4 0 0 1 8 0v17-10a4 4 0 0 1 8 0v18c0 12-7 18-17 18-9 0-13-4-17-11l-7-11c-3-5 3-9 7-5Z" fill="#F7C9A8"/>') },
};
const NORMAL = { corazon: "72, tranquilo", fiebre: "36,5 °C, normal", ojos: "Brillantes, siguen la luz", guatita: "Blanda" };
const MALES = {
  resfrio: { n: "Resfrío", llega: x => `${x} no para de estornudar`, cara: "enfermo", tic: "achis", pistas: { fiebre: "38,9 °C, tiene fiebre", ojos: "Llorosos" }, remedio: "jarabe", ppm: 88 },
  empacho: { n: "Empacho", llega: x => `${x} tiene hipo`, cara: "sorpresa", tic: "hipo", pistas: { guatita: "Dura, y suena mucho", corazon: "80, normal" }, remedio: "agua", ppm: 80 },
  desvelo: { n: "Desvelo", llega: x => `${x} se queda dormido parado`, cara: "sueno", tic: "bostezo", pistas: { ojos: "Se le cierran solos", corazon: "54, lento" }, remedio: "siesta", ppm: 54 },
  pena: { n: "Pena", llega: x => `${x} no quiere jugar`, cara: "triste", tic: "puchero", pistas: { ojos: "Con una lágrima", corazon: "60, suspira" }, remedio: "mimos", ppm: 60 },
  susto: { n: "Susto", llega: x => `${x} está tiritando`, cara: "sorpresa", tic: "susto", pistas: { corazon: "140, galopa", ojos: "Muy abiertos" }, remedio: "manito", ppm: 140 },
  tornillo: { n: "Un tornillo tragado", llega: x => `${x} suena a maraca`, cara: "mareo", tic: "golpe", pistas: { guatita: "Algo duro, con punta", corazon: "84, suena a metal" }, remedio: "iman", ppm: 84 },
  estatica: { n: "Estática", llega: x => `A ${x} se le pega todo`, cara: "sorpresa", tic: "crac", pistas: { guatita: "Da la corriente", ojos: "Les saltan chispas" }, remedio: "esponja", ppm: 92 },
  teatro: { n: "Puro teatro", llega: x => `${x} dice que se muere`, cara: "triste", tic: "puchero", pistas: { ojos: "Te miran de reojo" }, remedio: "cosquillas", ppm: 72 },
};
const REMEDIOS = {
  jarabe: { n: "Jarabe", hace: "Se lo tomó todo y puso cara de asco.", svg: svg('<path d="M24 8h16v10H24z" fill="#F7F8FA"/><path d="M22 18h20l6 10v26a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4V28Z" fill="#F2645A"/><path d="M16 36h32v12H16z" fill="#fff"/>') },
  agua: { n: "Agua de hierbas", hace: "Se la tomó caliente y se le soltó la panza.", svg: svg('<path d="M10 26h36v16a14 14 0 0 1-14 14h-8a14 14 0 0 1-14-14Z" fill="#8FD6A6"/><path d="M46 30h4a7 7 0 0 1 0 14h-4M20 8c-4 5 4 6 0 11M32 8c-4 5 4 6 0 11"/>') },
  siesta: { n: "Una siesta", hace: "Durmió como un tronco y despertó otro.", svg: svg('<path d="M46 38A21 21 0 1 1 28 10a17 17 0 0 0 18 28Z" fill="#FFC247"/><path d="M42 10h12L42 22h12"/>') },
  mimos: { n: "Muchos mimos", hace: "Ronroneó tanto que tembló la camilla.", svg: svg('<path d="M32 54C16 42 8 34 8 23a12 12 0 0 1 24-4 12 12 0 0 1 24 4c0 11-8 19-24 31Z" fill="#FF6F91"/>') },
  manito: { n: "Darle la mano", hace: "Te apretó fuerte y dejó de tiritar.", svg: svg('<path d="m6 26 12-12 14 6 14-6 12 12-10 12-16 14L14 38Z" fill="#F7C9A8"/><path d="M32 20 22 30c3 5 8 3 11-1l13 12"/>') },
  iman: { n: "El imán", hace: "El tornillo salió solo. Le faltaba a la camilla.", svg: svg('<path d="M12 10h12v22a8 8 0 0 0 16 0V10h12v22a20 20 0 0 1-40 0Z" fill="#F2645A"/><path d="M12 10h12v10H12zM40 10h12v10H40z" fill="#F7F8FA"/>') },
  esponja: { n: "Esponja húmeda", hace: "Se descargó entero y quedó brillando.", svg: svg('<path d="M8 24a8 8 0 0 1 8-8h32a8 8 0 0 1 8 8v16a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8Z" fill="#FFC247"/><path d="M19 27h.1M31 24h.1M43 29h.1M25 38h.1M38 39h.1" stroke-width="6"/><path d="M20 54v4M32 54v5M44 54v4" stroke="#7DB3E8"/>') },
  cosquillas: { n: "Cosquillas", hace: "Se rio tanto que se le olvidó lo que le dolía.", svg: svg('<path d="M50 8C28 8 14 22 14 42l-6 14" /><path d="M50 8c4 18-8 34-36 34C14 22 28 8 50 8Z" fill="#8FD6A6"/><path d="M44 15 20 39M34 25v9M28 31h9"/>') },
};
const JERINGA = svg('<path d="m12 40 24-24 12 12-24 24H12Z" fill="#8BE9FF"/><path d="M6 58l8-8M32 12l20 20M42 22l10-10M46 6l12 12"/>');
const NOMBRES = ["Pancho", "Mota", "Canela", "Rulo", "Pepa", "Tito", "Lenteja", "Merengue", "Chispa", "Bruno", "Aceituna", "Pelusa", "Cuesco", "Lola", "Poroto"];

// ---- El turno: cinco pacientes seguidos, con la sala esperando ----
const RANGOS = [["Practicante", 0, 36], ["Ayudante", 12, 32], ["Titular", 30, 28], ["Especialista", 55, 25], ["A cargo de la clínica", 90, 22]], carrera = () => lee("amigovo.turnos", { p: 0, n: 0 }), rangoDe = p => RANGOS.findLastIndex(r => p >= r[1]), estrellas = n => "★".repeat(n) + "☆".repeat(3 - n);
const retratoDe = d => `img/per-${d.cascaron === "pinguino" ? "pingu" : d.cascaron}.webp`, callado = () => turno?.l[turno.i]?.callado && ["examen", "diagnostico"].includes(fase);
let turno = null, paciencia = 0, relojT = 0;
function empezarTurno() {
  if (usando) return; const nombres = mezcla(NOMBRES).slice(0, 5), males = mezcla(Object.keys(MALES)).slice(0, 5); turno = { i: 0, l: nombres.map((n, i) => ({ n, d: azar(nuevo()), m: MALES[males[i]], e: 0, callado: i % 2 === 1 })), seg: RANGOS[rangoDe(carrera().p)][2] };
  document.body.classList.add("turno"); relojT = performance.now(); pasar();
}
function pasar() { const p = turno.l[turno.i]; paciencia = turno.seg; turno.tarde = false; fila(); recibir(p.d, p.n, p.m, false); }
function fila() { $("#fila").innerHTML = turno.l.map((p, i) => `<span class="${i === turno.i ? "este" : i < turno.i ? "listo" : ""}"><img src="${retratoDe(p.d)}" alt="${esc(p.n)}">${p.e ? `<small aria-label="${p.e} de 3 estrellas">${"★".repeat(p.e)}</small>` : ""}</span>`).join("") + '<button class="enlace" data-a="salir">Salir</button>'; }
setInterval(() => {
  const a = performance.now(), dt = Math.min(.5, (a - relojT) / 1000); relojT = a; if (!turno || document.hidden || !["examen", "diagnostico", "remedio"].includes(fase) || dando) return;
  paciencia = Math.max(0, paciencia - dt); const b = $("#paciencia i"); b.style.width = paciencia / turno.seg * 100 + "%"; b.className = paciencia < turno.seg * .3 ? "poca" : ""; if (!paciencia && !turno.tarde) { turno.tarde = true; voz("puchero"); $("#dice p").textContent = `${nombre} se aburrió de esperar. Pierdes una estrella, pero todavía te necesita.`; }
}, 120);
async function cerrarPaciente() {
  const p = turno.l[turno.i], esta = vez; fase = "listo"; p.e = Math.max(1, 3 - fallo - (turno.tarde ? 1 : 0)); guarda("amigovo.atendidos", lee("amigovo.atendidos", 0) + 1); contar(); fila(); voz("nace"); di(estrellas(p.e), `${nombre} se va contento.`); $("#dice h2").setAttribute("aria-label", `${p.e} de 3 estrellas`); await espera(1300); $("#dice h2").removeAttribute("aria-label");
  if (vez !== esta || !turno) return; if (++turno.i < turno.l.length) pasar(); else finTurno();
}
function salirTurno() { turno = null; document.body.classList.remove("turno"); recibir(mio(), nombreMio(), otroMal(), true); }
function finTurno() {
  const l = turno.l, suma = l.reduce((s, p) => s + p.e, 0), c = carrera(), antes = rangoDe(c.p), p = c.p + suma, r = rangoDe(p), sig = RANGOS[r + 1], mejor = Math.max(suma, c.mejor || 0); guarda("amigovo.turnos", { p, n: c.n + 1, mejor }); fase = "alta"; turno = null; document.body.classList.remove("turno");
  const s = $("#alta"); s.style.background = "#8FD0C6"; s.innerHTML = `<div class="caja"><article class="boleta"><div class="top"><div><p>Turno ${c.n + 1}</p><p class="num">${suma} de 15 estrellas</p><p>${fecha(Date.now())}</p></div></div><dl>${l.map(q => `<div><dt>${esc(q.n)}, ${q.m.n.toLowerCase()}</dt><dd aria-label="${q.e} de 3 estrellas">${estrellas(q.e)}</dd></div>`).join("")}<div><dt>Tu cargo</dt><dd>${RANGOS[r][0]}</dd></div></dl></article>
<div class="acc"><h1 tabindex="-1">${r > antes ? `Te ascendieron: ${RANGOS[r][0].toLowerCase()}` : suma === 15 ? "Turno perfecto" : "Sala vacía"}</h1><p>${r > antes ? "Desde ahora los pacientes esperan menos." : sig ? `Te faltan ${sig[1] - p} estrellas para el cargo que sigue: ${sig[0].toLowerCase()}.` : "No hay cargo más alto que el tuyo."} Tu mejor turno: ${mejor}.</p><button class="boton f" data-a="turno">Otro turno</button><button class="boton b" data-a="calma">Atender con calma</button></div></div>`;
  s.hidden = false; s.scrollTop = 0; $(".vet main").inert = true; s.querySelector("h1").focus(); voz("orden"); confeti(s, ["#FFC247", "#FF7A5C", "#8FD6A6", "#B394E6"]);
}

let dando = false, v3 = null, d, nombre, mal, visto, util = null, usando = false, fase = "", vez = 0, bicho = null, real = null, parche = null, propio = true, fallo = 0;
const di = (h, p = "") => { $("#dice h2").textContent = h; $("#dice p").textContent = p; };
const dibuja = (id, lista, ya = () => "") => { $("#bandeja").innerHTML = lista.map(([k, o]) => `<button class="util ${ya(k)}" data-${id}="${k}" ${id === "util" ? 'aria-pressed="false"' : ""}>${o.svg}<span>${o.n}</span></button>`).join(""); };
const centro = () => { const r = $("#consulta").getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * .52]; };
const caraBase = () => v3?.sentir(callado() ? "calma" : mal ? mal.cara : "feliz", Infinity, false);
const lectura = k => mal?.pistas[k] || NORMAL[k];

// ---- Llega un paciente ----
function recibir(dis, nom, m, suyo) {
  vez++; d = dis; nombre = nom; mal = m; visto = new Set(); fallo = 0; propio = suyo; soltar(); $("#alta").hidden = true; $(".vet main").inert = false;
  $("#foto").src = retratoDe(d); $("#foto").alt = nombre; v3?.poner(d); v3?.termometro(null); fase = "examen"; caraBase();
  examen(); anotar(); $("#dice h2").focus({ preventScroll: true });
}
function anotar(k) {
  $("#fichita").innerHTML = `<h3>${esc(nombre)}</h3>` + Object.entries(UTILES).map(([u, o]) => `<div class="${visto.has(u) ? "" : "falta"} ${u === k ? "nuevo" : ""}"><small>${o.rotulo}</small><b>${visto.has(u) ? lectura(u) : "Sin revisar"}</b></div>`).join("");
}
function examen() {
  fase = "examen"; di(callado() ? `${nombre} no quiere decir qué tiene` : mal ? mal.llega(nombre) : `${nombre} viene a su control`, turno ? "Revisa lo que necesites. Cuando sepas, dilo." : "Toma un instrumento y pásaselo.");
  dibuja("util", Object.entries(UTILES), k => visto.has(k) ? "ya" : "");
  if (!turno && !real) $("#bandeja").insertAdjacentHTML("beforeend", `<div id="usb"><button class="enlace" data-a="turno">Tomar un turno de cinco pacientes</button><button class="enlace" data-a="usb">Atender a mi Amigovo de verdad</button></div>`);
}

// ---- Instrumentos: se toman y se usan sobre él ----
function tomar(k) {
  if (usando || fase !== "examen") return;
  if (util === k) return usar(...centro()); // segunda vez, o Enter: lo usa directamente
  util = k; document.querySelectorAll("[data-util]").forEach(b => b.setAttribute("aria-pressed", b.dataset.util === k)); voz("tic");
  const m = $("#enmano"); m.innerHTML = UTILES[k].svg; m.className = k === "ojos" ? "luz" : ""; m.hidden = false; $("#consulta").classList.add("teniendo");
  $("#dice p").textContent = { corazon: "Pónselo en el pecho.", fiebre: "Pónselo en la boca.", ojos: "Alúmbrale los ojos.", guatita: "Tócale la panza." }[k];
}
function soltar() { util = null; $("#enmano").hidden = true; $("#consulta").classList.remove("teniendo"); document.querySelectorAll("[data-util]").forEach(b => b.setAttribute("aria-pressed", false)); }
const lleva = (x, y) => { $("#enmano").style.left = x + "px"; $("#enmano").style.top = y + "px"; };
addEventListener("pointermove", e => { if (util && !(usando && e.pointerType !== "touch" && util !== "ojos")) lleva(e.clientX, e.clientY); }, { passive: true });
async function usar(x, y) {
  if (!util || usando) return; usando = true; const k = util, esta = vez, m = $("#enmano"); lleva(x, y); m.classList.add("usa");
  if (k === "corazon") { const ppm = mal?.ppm || 72, n = Math.max(4, Math.round(ppm / 22)); for (let i = 0; i < n && vez === esta; i++) { voz("latido"); bicho?.di("latido"); $("#dice p").textContent = i % 2 ? "Pum…" : "Pum, pum…"; await espera(60000 / ppm); } }
  if (k === "fiebre") { m.hidden = true; const alta = mal?.pistas.fiebre ? .95 : .4; for (let i = 0; i <= 20 && vez === esta; i++) { v3?.termometro(alta * i / 20); if (i % 5 === 0) voz("tic"); await espera(90); } }
  if (k === "ojos") { if (!mal) v3?.sentir("sorpresa", 1500, false); await espera(1500); }
  if (k === "guatita") { voz(mal === MALES.empacho ? "guatita" : "feliz"); v3?.sentir(mal === MALES.empacho ? "mareo" : "amor", 1300); await espera(1400); }
  usando = false; if (vez !== esta || fase !== "examen") return; m.classList.remove("usa"); visto.add(k); soltar(); voz("feliz"); caraBase(); anotar(k);
  $("#dice p").textContent = `${UTILES[k].rotulo}: ${lectura(k)[0].toLowerCase() + lectura(k).slice(1)}.`;
  dibuja("util", Object.entries(UTILES), u => visto.has(u) ? "ya" : ""); if (turno) $("#bandeja").insertAdjacentHTML("beforeend", '<div class="ya-se"><button class="boton f" data-a="ya">Ya sé qué tiene</button></div>'); if (k === "fiebre") setTimeout(() => vez === esta && v3?.termometro(null), 1300);
  if (visto.size === 4) setTimeout(() => vez === esta && fase === "examen" && diagnostico(), 1700);
}
$("#consulta").addEventListener("pointerdown", e => {
  if (util) { usar(e.clientX, e.clientY); return; }
  if (fase === "examen" && !usando) { voz("amor"); v3?.sentir("amor", 1200); corazones(e.clientX, e.clientY, 4); bicho?.di("mimo"); setTimeout(caraBase, 1250); }
});

// ---- ¿Qué tiene? ----
function diagnostico() {
  if (!mal) { fase = "sano"; di(`${nombre} está sano`, "Se merece algo rico por portarse bien."); $("#bandeja").innerHTML = '<button class="boton f" data-a="premio">Darle un premio</button>'; return; }
  fase = "diagnostico"; di("¿Qué crees que tiene?", "Las pistas están en su ficha.");
  const otros = mezcla(Object.keys(MALES).filter(k => MALES[k] !== mal)).slice(0, 2), ops = mezcla([Object.keys(MALES).find(k => MALES[k] === mal), ...otros]);
  $("#bandeja").innerHTML = ops.map(k => `<button class="boton b" data-mal="${k}">${MALES[k].n}</button>`).join("");
}
function opinar(k, b) {
  if (MALES[k] !== mal) { fallo++; voz("no"); b.disabled = true; const [p, t] = Object.entries(mal.pistas)[0]; $("#dice p").textContent = `Mmm, no calza. Fíjate: ${UTILES[p].rotulo.toLowerCase()}, ${t.toLowerCase()}.`; return; }
  voz("feliz"); fase = "remedio"; di(`Es ${mal.n.toLowerCase()}. ¿Qué le das?`, fallo ? "Ahora sí." : "Buen ojo.");
  dibuja("rem", mezcla([mal.remedio, ...mezcla(Object.keys(REMEDIOS).filter(r => r !== mal.remedio)).slice(0, 2)]).map(r => [r, REMEDIOS[r]]));
}
async function dar(k, b) {
  if (usando || !mal) return;
  if (k !== mal.remedio) { fallo++; voz("no"); b.classList.add("no"); $("#dice p").textContent = { jarabe: "No tiene fiebre: guárdalo para un resfrío.", agua: "Su panza está bien.", siesta: "No tiene sueño.", mimos: "Le gustan, pero no lo van a mejorar.", manito: "No está asustado.", iman: "No se ha tragado nada.", esponja: "No da la corriente.", cosquillas: "No está para bromas." }[k]; return; }
  usando = dando = true; const esta = vez; $("#bandeja").innerHTML = ""; di(REMEDIOS[k].n, "");
  if (k === "siesta") { v3?.sentir("calma", 2600, false); voz("bostezo"); await espera(2600); }
  else { v3?.sentir(k === "jarabe" ? "mareo" : "amor", 2200); voz(k === "agua" ? "guatita" : "amor"); if (k !== "jarabe") corazones(...centro(), 8); await espera(2300); }
  usando = dando = false; if (vez !== esta) return; const era = mal; mal = null; caraBase(); voz("feliz"); $("#dice p").textContent = REMEDIOS[k].hace; bicho?.di("mimo");
  await espera(turno ? 1500 : 1900); if (vez === esta) turno ? cerrarPaciente() : vacuna(era);
}

// ---- La vacuna: en uno de verdad, instala la actualización ----
const masNueva = (a, b) => { const x = a.split("."), y = b.split("."); for (let i = 0; i < 3; i++) if (+x[i] !== +y[i]) return +x[i] > +y[i]; return false; };
function vacuna(era) {
  const toca = parche?.archivo && (real ? masNueva(parche.version, real.version) : propio && lee("amigovo.vacuna", "") !== parche.version);
  if (real || toca) { fase = "vacuna"; di(toca ? "Le toca vacuna" : "Un último control", toca ? "Aprieta la jeringa. No duele nada." : "Timbramos su carnet y listo."); $("#bandeja").innerHTML = `<button class="util" data-a="vacunar">${JERINGA}<span>${toca ? "Vacunar" : "Timbrar"}</span></button>`; pendiente = { era, toca }; }
  else alta(era, false);
}
let pendiente = null;
async function vacunar() {
  if (usando) return; usando = true; const { era, toca } = pendiente; let visto2 = true;
  di(`Dale la mano a ${nombre}`, real ? "No lo desenchufes hasta que despierte." : "Ya casi."); $("#bandeja").innerHTML = '<progress max="1" value="0" aria-label="Avance"></progress>'; const av = p => { const b = $("#bandeja progress"); if (b) b.value = p; };
  v3?.sentir("sorpresa", Infinity, true); voz("hipo"); setTimeout(() => usando && v3?.sentir("amor", Infinity, false), 1200);
  try {
    if (real) {
      await bicho.control();
      if (toca) {
        const x = new Uint8Array(await fetch("vet/" + parche.archivo).then(r => { if (!r.ok) throw Error("no se pudo bajar la vacuna"); return r.arrayBuffer(); }));
        if (x.length !== parche.bytes) throw Error("la vacuna llegó incompleta");
        await bicho.parche(x, parche.md5, av); $("#dice p").textContent = "Se está despertando…"; await bicho.cerrar();
        const r = await reencontrar(); visto2 = r?.ficha.version === parche.version; await r?.aparato.cerrar();
      } else await bicho.cerrar();
    } else { for (let i = 1; i <= 24; i++) { await espera(110); av(i / 24); } guarda("amigovo.vacuna", parche.version); }
    usando = false; alta(era, toca, visto2);
  } catch (e) {
    console.error(e); usando = false; await bicho?.cerrar(); bicho = real = null; caraBase();
    di("Se movió y no alcanzó", `Quedó igual que antes y no perdió nada (${e.message.replace("se corto", "se cortó").replace("llego malo", "llegó malo")}).`); $("#bandeja").innerHTML = '<button class="boton f" data-a="usb">Intentar otra vez</button><button class="enlace" data-a="otro">Seguir con otro paciente</button>'; fase = "fallo";
  }
}

// ---- Alta ----
function alta(era, vacunado, despierto = true) {
  fase = "alta"; const ahora = Date.now(), total = lee("amigovo.atendidos", 0) + 1; guarda("amigovo.atendidos", total); contar();
  let c = lee("amigovo.carnet", []); if (propio) { sano(); c = [{ cuando: ahora, nombre, que: era ? era.n : "Control sano", ...(real && { version: vacunado ? parche.version : real.version }) }, ...c].slice(0, 24); guarda("amigovo.carnet", c); }
  const era_real = !!real; bicho = real = null; let foto = $("#foto").src; try { foto = v3?.retrato(450, 504) || foto; } catch { }
  const s = $("#alta"); s.style.background = colorDe(d, "cuerpo");
  s.innerHTML = `<div class="caja"><article class="boleta"><div class="top"><div><p>Paciente valiente</p><p class="num">${esc(nombre)}</p><p>${fecha(ahora)}</p></div><img src="${foto}" alt="${esc(nombre)}"></div>
<dl><div><dt>Tenía</dt><dd>${era ? era.n : "Nada, estaba sano"}</dd></div>${era ? `<div><dt>Le diste</dt><dd>${REMEDIOS[era.remedio].n}</dd></div>` : ""}<div><dt>Tu ojo clínico</dt><dd>${["Acertaste a la primera", "Casi perfecto"][fallo] || "Costó, pero lo sanaste"}</dd></div>${vacunado ? `<div><dt>Vacuna</dt><dd>${esc(parche.version)}</dd></div>` : ""}${propio ? `<div><dt>Próximo control</dt><dd>${fecha(ahora + 30 * DIA)}</dd></div>` : ""}</dl>
${vacunado && parche.notas?.length ? `<h2>Qué trae la vacuna</h2><ul>${parche.notas.map(n => `<li>${esc(n)}</li>`).join("")}</ul>` : ""}${propio && c.length > 1 ? `<h2>Su carnet</h2><dl>${c.map(x => `<div><dt>${esc(x.nombre)}</dt><dd>${fecha(x.cuando)}${x.que ? ", " + esc(x.que.toLowerCase()) : ""}</dd></div>`).join("")}</dl>` : ""}</article>
<div class="acc"><h1 tabindex="-1">Sanaste a ${esc(nombre)}</h1><p>${era_real ? (despierto ? "Ya lo puedes desenchufar. " : "La vacuna quedó puesta, pero no lo vimos despertar: fíjate que abra los ojos. ") : ""}${propio ? "No te va a avisar cuándo le toca volver. Acuérdate tú, o fíjate si estornuda." : "Se va contento. Hay más pacientes esperando."}</p><button class="boton f" data-a="otro">Que pase el siguiente</button><button class="boton b" data-a="imprimir">Imprimir su diploma</button></div></div>`;
  s.hidden = false; s.scrollTop = 0; $(".vet main").inert = true; s.querySelector("h1").focus(); voz("orden"); confeti(s, [colorDe(d, "cascaron"), colorDe(d, "cuerpo"), "#FFC247", "#FF7A5C"]);
}
const contar = () => { const n = lee("amigovo.atendidos", 0); $("#cuantos").textContent = n ? `${n} ${n === 1 ? "paciente sanado" : "pacientes sanados"}` : ""; };

// ---- Uno de verdad, por USB ----
async function enchufar() {
  if (usando) return;
  if (!sePuede()) { $("#dice p").textContent = "Para eso abre esta página en un computador, con Chrome o Edge, y conéctalo por USB."; return; }
  let b; usando = true; $("#dice p").textContent = "Conéctalo por USB y elígelo en la lista.";
  try {
    b = await conectar(); $("#dice p").textContent = "Está abriendo los ojos…"; const f = await b.ficha();
    if (f.etapa === "huevo") throw Error("Todavía es un huevo. Tráelo cuando nazca.");
    usando = false; bicho = b; real = f;
    recibir(mio(), f.nombre || nombreMio(), f.estado > 0 ? MALES.resfrio : f.cansancio > .8 ? MALES.desvelo : f.animo < -.35 ? MALES.susto : f.animo < -.1 ? MALES.pena : null, true);
  } catch (e) { usando = false; await b?.cerrar(); $("#dice p").textContent = e.name === "NotFoundError" ? "No elegiste ninguno. Revisa que el cable sea de datos." : e.antiguo ? "Es de antes de que existiera el veterinario. Su primera actualización se carga a mano." : /huevo/.test(e.message) ? e.message : "No contesta. Despiértalo con una caricia y prueba de nuevo."; }
}

const guardado = decodificar(location.hash.slice(1)) || decodificar(lee("amigovo.diseno", ""));
const mio = () => guardado || nuevo(uno(Object.keys(PERSONAJES))), nombreMio = () => quienEs(mio());
let ultimo = null; const otroMal = () => ultimo = MALES[uno(Object.keys(MALES).filter(k => MALES[k] !== ultimo))];
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const x = b.dataset;
  if (x.util) { tomar(x.util); if (e.clientX) lleva(e.clientX, e.clientY); } if (x.mal) opinar(x.mal, b); if (x.rem) dar(x.rem, b);
  if (x.a === "turno") empezarTurno(); if (x.a === "calma" || x.a === "salir") { if (!usando) salirTurno(); } if (x.a === "ya" && !usando && fase === "examen") { soltar(); diagnostico(); } if (x.a === "usb") enchufar(); if (x.a === "vacunar") vacunar(); if (x.a === "imprimir") print();
  if (x.a === "premio") { v3?.sentir("amor", 1800); voz("amor"); corazones(...centro(), 9); $("#bandeja").innerHTML = ""; setTimeout(() => vacuna(null), 1800); }
  if (x.a === "otro") recibir(azar(nuevo()), uno(NOMBRES.filter(n => n !== nombre)), otroMal(), false);
});
addEventListener("keydown", e => { if (e.key === "Escape" && util && !usando) { soltar(); $("#dice p").textContent = "Toma un instrumento y pásaselo."; } });
addEventListener("beforeunload", e => { if (usando && real) e.preventDefault(); });
lugar("veterinario", $("#sonido"));

// Se le nota lo que tiene
setInterval(() => {
  if (!mal || usando || document.hidden || callado() || !["examen", "diagnostico", "remedio"].includes(fase)) return;
  v3?.sentir(mal.cara, Infinity, true); if (mal.tic !== "susto") voz(mal.tic);
  if (mal.tic === "achis" && !matchMedia("(prefers-reduced-motion: reduce)").matches) { const [x, y] = centro(); for (let i = 0; i < 9; i++) { const g = document.createElement("i"); g.className = "gota"; g.style.cssText = `left:${x + 20}px;top:${y}px;--x:${40 + Math.random() * 130}px;--y:${Math.random() * 120 - 30}px`; document.body.append(g); setTimeout(() => g.remove(), 720); } }
}, 4200);

contar(); if (/turno/.test(location.search)) empezarTurno(); else recibir(mio(), nombreMio(), vida()?.enfermo ? MALES.resfrio : otroMal(), true);
fetch("vet/parche.json", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(p => parche = p).catch(() => { });
import("./motor.js").then(m => m.montar($("#vista"), d, { zoom: false, girar: false, mesa: true, lugar: "clinica", margen: innerWidth > 860 ? 1.4 : 1.02 })).then(x => { v3 = x; v3.poner(d, false); caraBase(); document.body.classList.add("lista"); }).catch(e => console.error(e));
