// Lo que tienen en común todos los lugares de la isla: su canción, la rocola y el camino de vuelta.
import * as M from "./musica.js";
import { suena, alternarSonido, voz } from "./sonido.js";
import { cargarSuya } from "./cancion.js"; import { ponerDisco } from "./banda-datos.js"; import { lee } from "./comun.js"; import { decodificar } from "./diseno.js";
const { CANCIONES, MUSICOS } = M, PADS = ["#FF7A5C", "#FFC247", "#8FD6A6", "#7DB3E8", "#B394E6", "#F7A8BC"];
let caja; cargarSuya(decodificar(lee("amigovo.diseno", "") || "")); ponerDisco();
function pintar() {
  if (!caja) return; const c = M.cual(), f = document.activeElement?.dataset, foco = f && Object.entries(f)[0], faltan = Object.keys(MUSICOS).length - M.banda.size;
  caja.innerHTML = `<div class="ro-t"><h2 tabindex="-1" autofocus>La música</h2><button class="ro-x" data-ro="cerrar" aria-label="Cerrar">×</button></div>
<div class="ro-v"><button data-ro="musica" aria-pressed="${c.activa}">Música</button><button data-ro="voces" aria-pressed="${suena()}">Voces y golpes</button><label><span>Volumen</span><input type="range" min="0" max="100" value="${Math.round(c.vol * 100)}"></label></div>
<h3>Toca encima</h3><p>Todo lo que toques calza con la canción.</p><div class="ro-p">${PADS.map((x, i) => `<button data-pad="${i}" style="background:${x}" aria-label="Nota ${i + 1}">${i + 1}</button>`).join("")}</div>
<h3>La banda</h3><p>${faltan ? `${M.banda.size ? "Falta" + (faltan > 1 ? "n" : "") + " " + faltan : "Son ocho músicos y están perdidos"}. Búscalos en <a href="index.html#kiosco">la isla</a>: después se turnan para tocar en todas las canciones.` : "Están los ocho. En el kiosco de la isla pueden dar el concierto."}</p>
<div class="ro-b">${Object.entries(MUSICOS).map(([k, m]) => M.banda.has(k) ? `<button data-mus="${k}" aria-pressed="${!M.callados.has(k)}"><i style="background:${m.c}"></i>${m.n}${M.tocando.includes(k) ? " <small>tocando</small>" : ""}</button>` : `<span><i></i>${m.n}</span>`).join("")}</div>
<h3>Canciones</h3><div class="ro-c"><button data-can="" aria-pressed="${!c.fijada}">La de cada lugar</button>${Object.entries(CANCIONES).filter(([k]) => k !== "fiesta" || !faltan).map(([k, s]) => `<button data-can="${k}" aria-pressed="${c.fijada === k}">${s.n}</button>`).join("")}</div>`;
  if (foco) caja.querySelector(`[data-${foco[0]}="${foco[1]}"]`)?.focus({ preventScroll: true });
}
const pad = i => { M.tocarEncima(i, "vibra"); const b = caja.querySelector(`[data-pad="${i}"]`); b?.classList.add("ya"); setTimeout(() => b?.classList.remove("ya"), 140); };
export function abrirRocola() {
  if (!caja) {
    caja = document.createElement("dialog"); caja.id = "rocola"; caja.setAttribute("aria-label", "La música"); document.body.append(caja); M.alCambiar(pintar);
    caja.addEventListener("pointerdown", e => { const p = e.target.closest("[data-pad]"); if (p) pad(+p.dataset.pad); });
    caja.addEventListener("click", e => { if (e.target === caja) return caja.close(); const b = e.target.closest("button")?.dataset; if (!b) return; if (b.ro === "cerrar") caja.close(); if (b.ro === "musica") M.encender(!M.cual().activa); if (b.ro === "voces") { alternarSonido(); pintar(); } if (b.mus) M.callar(b.mus, !M.callados.has(b.mus)); if (b.can !== undefined) { if (!M.cual().activa) M.encender(true); M.fijar(b.can || null); } if (b.pad && e.detail === 0) pad(+b.pad); });
    caja.addEventListener("input", e => { M.volumen(e.target.value / 100); }); caja.addEventListener("keydown", e => { if (/^[1-6]$/.test(e.key)) pad(+e.key - 1); });
  }
  pintar(); caja.showModal(); voz("tic");
}
// boton: el que abre la rocola. cancion: la del lugar
export function lugar(cancion, boton) { M.poner(cancion); if (boton) ponerBoton(boton); }
export function ponerBoton(b) { b.removeAttribute("aria-pressed"); b.setAttribute("aria-haspopup", "dialog"); const pinta = () => { b.textContent = M.cual().activa ? "Música" : "Música apagada"; }; pinta(); M.alCambiar(pinta); b.addEventListener("click", abrirRocola); }
export { M as musica };
