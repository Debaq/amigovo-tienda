// Costos para el equipo. Los datos llegan cifrados y se abren con la clave; los precios salen de precios.js.
import { FORMATOS, BATERIAS, PLACAS, EXTRAS, pesos } from "./precios.js";
const $ = s => document.querySelector(s), CAMBIOS = "amigovo-costos", CLAVE = "amigovo-clave";
const bytes = t => Uint8Array.from(atob(t), c => c.charCodeAt(0)), plata = n => (n < 0 ? "−" : "") + pesos(Math.abs(n));
const guarda = { lee: (a, k) => { try { return a.getItem(k); } catch { return null; } }, pon: (a, k, v) => { try { v === null ? a.removeItem(k) : a.setItem(k, v); } catch { } } };
let base, d;

async function abrir(clave) {
  const r = await fetch("datos/costos.json", { cache: "no-store" }); if (!r.ok) throw Error("red");
  const c = await r.json(), u = await crypto.subtle.importKey("raw", new TextEncoder().encode(clave), "PBKDF2", false, ["deriveKey"]);
  const k = await crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: bytes(c.sal), iterations: c.vueltas }, u, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(c.iv) }, k, bytes(c.datos))));
}
const precioTienda = { b2000: BATERIAS[2000].precio, r2000: BATERIAS[2000].recambio, r1000: BATERIAS[1000].recambio, placa: PLACAS.azul.precio };
function preparar(x) {
  const n = structuredClone(x); n.precios = { kit: FORMATOS.kit.precio, listo: FORMATOS.listo.precio };
  n.extras.forEach(e => e[5] = precioTienda[e[1]] ?? EXTRAS[e[1]].precio); return n;
}
const neto = p => p / (1 + d.supuestos.iva / 100), comision = p => p * d.supuestos.comision / 100, materiales = () => d.materiales.reduce((s, m) => s + m[1], 0);
function saca(f) {
  const s = d.supuestos, p = d.precios[f], m = materiales(), t = s.hora * (f === "kit" ? s.minKit : s.minListo) / 60, x = m * s.fallas / 100;
  return { iva: p - neto(p), com: comision(p), m, x, t, queda: neto(p) - comision(p) - m - x - t };
}
const entra = (ruta, v, nombre) => `<input type="number" min="0" step="any" inputmode="decimal" data-r="${ruta}" value="${v}" aria-label="${nombre.replace(/"/g, "&quot;")}">`;
const est = si => `<span class="est${si ? " si" : ""}">${si ? "Cotizado" : "Estimado"}</span>`;
const SUP = { tanda: "Amigovos en la tanda", hora: "Valor de la hora ($)", minKit: "Minutos por kit", minListo: "Minutos por armado", fallas: "Fallas (% de materiales)", comision: "Comisión de pago (%)", iva: "IVA (%)" };

function dibujar() {
  $("#todo").innerHTML = `<h1 style="margin-top:28px">Costos por amigovo</h1><p>Cambia cualquier número y todo se recalcula. Tus cambios quedan solo en este navegador. Datos del ${d.fecha.split("-").reverse().join("-")}.</p>
<div class="dos">${["kit", "listo"].map(f => `<section class="caja"><h3>${FORMATOS[f].nombre}</h3><div class="queda" data-o="q-${f}"></div><span>queda por unidad, <b data-o="pc-${f}"></b> del precio</span>
<dl><div><dt>Precio con IVA</dt><dd>${entra("precios." + f, d.precios[f], "Precio " + FORMATOS[f].nombre)}</dd></div>${[["iva", "IVA"], ["com", "Comisión de pago"], ["m", "Materiales"], ["x", "Fallas"], ["t", "Trabajo"]].map(([k, n]) => `<div><dt>${n}</dt><dd data-o="${k}-${f}"></dd></div>`).join("")}<div><dt><b>Queda en la tanda</b></dt><dd><b data-o="tot-${f}"></b></dd></div></dl></section>`).join("")}</div>
<h2>Materiales</h2><p data-o="cot"></p><table><thead><tr><th>Pieza</th><th class="ocm">Estado</th><th class="n">Costo</th></tr></thead><tbody>${d.materiales.map((m, i) => `<tr><td>${m[0]}<small>${m[3]}</small></td><td class="ocm">${est(m[2])}</td><td class="n">${entra(`materiales.${i}.1`, m[1], m[0])}</td></tr>`).join("")}</tbody><tfoot><tr><td>Total por amigovo</td><td class="ocm"></td><td class="n" data-o="mat"></td></tr><tr><td>Total de la tanda</td><td class="ocm"></td><td class="n" data-o="mattanda"></td></tr></tfoot></table>
<h2>Supuestos</h2><p>El valor de la hora, las fallas y la comisión son estimaciones: ajústenlos a lo real.</p><div class="sup">${Object.entries(SUP).map(([k, n]) => `<label>${n}${entra("supuestos." + k, d.supuestos[k], n)}</label>`).join("")}</div>
<h2>Extras</h2><p>Lo que queda después de IVA, comisión y material. No incluye trabajo.</p><table><thead><tr><th>Extra</th><th class="ocm">Estado</th><th class="n">Costo</th><th class="n ocm">Precio</th><th class="n">Queda</th></tr></thead><tbody>${d.extras.map((e, i) => `<tr><td>${e[0]}<small>${e[4]}</small></td><td class="ocm">${est(e[3])}</td><td class="n">${entra(`extras.${i}.2`, e[2], "Costo " + e[0])}</td><td class="n ocm">${entra(`extras.${i}.5`, e[5], "Precio " + e[0])}</td><td class="n" data-o="e-${i}"></td></tr>`).join("")}</tbody></table>
<p style="margin-top:28px">No está incluido: envíos desde China, stencil, luz, desgaste de impresoras ni publicidad.</p>
<div class="pieb"><button class="boton f" id="copiar">Copiar resumen</button><button class="boton b" id="volver">Volver a los números originales</button><span role="status" id="dicho"></span></div>`;
  calcular();
}
function calcular() {
  const o = (k, v) => $(`[data-o="${k}"]`).textContent = v, m = materiales(), t = d.supuestos.tanda;
  for (const f of ["kit", "listo"]) {
    const s = saca(f); o("q-" + f, plata(s.queda)); $(`[data-o="q-${f}"]`).classList.toggle("neg", s.queda < 0);
    o("pc-" + f, d.precios[f] ? Math.round(s.queda / d.precios[f] * 100) + " %" : "0 %"); for (const k of ["iva", "com", "m", "x", "t"]) o(k + "-" + f, plata(-s[k])); o("tot-" + f, plata(s.queda * t));
  }
  const c = d.materiales.reduce((s, x) => s + (x[2] ? x[1] : 0), 0); o("cot", `${plata(c)} ya cotizados y ${plata(m - c)} todavía estimados.`);
  o("mat", plata(m)); o("mattanda", plata(m * t)); d.extras.forEach((e, i) => o("e-" + i, plata(neto(e[5]) - comision(e[5]) - e[2])));
}
const resumen = () => ["Costos de Amigovo", `Materiales: ${plata(materiales())} por unidad, ${plata(materiales() * d.supuestos.tanda)} la tanda de ${d.supuestos.tanda}`,
  ...["kit", "listo"].map(f => `${FORMATOS[f].nombre}: precio ${plata(d.precios[f])}, queda ${plata(saca(f).queda)}`), "", ...d.materiales.map(m => `${m[0]}: ${plata(m[1])} (${m[2] ? "cotizado" : "estimado"})`)].join("\n");

async function entrar(clave) {
  base = preparar(await abrir(clave)); d = structuredClone(base);
  // solo se guardan los números cambiados, así lo que se actualice después igual llega
  for (const [r, v] of Object.entries(JSON.parse(guarda.lee(localStorage, CAMBIOS) || "{}"))) pon(r, v);
  guarda.pon(sessionStorage, CLAVE, clave); $("#entrar").hidden = true; $("#todo").hidden = false; dibujar();
}
function pon(r, v) { const p = r.split("."), u = p.pop(); let x = d; for (const k of p) x = x?.[k]; if (x && u in x) x[u] = v; }

$("#entrar").onsubmit = async e => {
  e.preventDefault(); const b = $("#entrar button"); b.disabled = true; $("#aviso").textContent = "";
  try { await entrar($("#clave").value.trim()); } catch (x) { $("#aviso").textContent = x.name === "OperationError" ? "Esa clave no es." : "No se pudo cargar. Intenta de nuevo."; $("#clave").select(); }
  b.disabled = false;
};
$("#todo").addEventListener("input", e => {
  const r = e.target.dataset.r; if (!r) return; const v = Math.max(0, Number(e.target.value) || 0); pon(r, v);
  guarda.pon(localStorage, CAMBIOS, JSON.stringify({ ...JSON.parse(guarda.lee(localStorage, CAMBIOS) || "{}"), [r]: v })); calcular();
});
$("#todo").addEventListener("click", async e => {
  if (e.target.id === "volver") { guarda.pon(localStorage, CAMBIOS, null); d = structuredClone(base); dibujar(); $("#dicho").textContent = "Números originales."; $("#volver").focus(); }
  if (e.target.id === "copiar") { try { await navigator.clipboard.writeText(resumen()); $("#dicho").textContent = "Copiado."; } catch { $("#dicho").textContent = "El navegador no dejó copiar."; } }
});
const previa = guarda.lee(sessionStorage, CLAVE); if (previa) entrar(previa).catch(() => guarda.pon(sessionStorage, CLAVE, null));
