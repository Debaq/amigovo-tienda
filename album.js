// El álbum: las fotos con quienes vinieron y las de la cumbre. Se guardan chicas, en este navegador.
import { lee, guarda, esc } from "./comun.js";
const K = "amigovo.album", TOPE = 24;
export const fotos = () => lee(K, []);
export async function guardarFoto(img, n) {
  const i = new Image(); i.src = img; await i.decode(); const c = document.createElement("canvas"); c.width = 432; c.height = Math.round(432 * i.height / i.width); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height);
  let l = [{ f: Date.now(), n, img: c.toDataURL("image/jpeg", .74) }, ...fotos()].slice(0, TOPE); const id = l[0].f; while (l.length) { guarda(K, l); if (fotos()[0]?.f === id) return true; l = l.slice(0, -4); } return false; // si no cabe, salen las más viejas
}
export const quitarFoto = f => guarda(K, fotos().filter(x => x.f !== f));
export function enmarcar(lienzo, titulo, colores) { // foto vertical con marco, nombre y fecha
  const W = 1080, H = 1350, c = document.createElement("canvas"), x = c.getContext("2d"); c.width = W; c.height = H; const g = x.createLinearGradient(0, 0, 0, H); colores.forEach((q, i) => g.addColorStop(i / (colores.length - 1), q)); x.fillStyle = g; x.fillRect(0, 0, W, H); x.drawImage(lienzo, 0, 0, W, H - 190);
  x.fillStyle = "#FFFDF9"; x.fillRect(0, H - 190, W, 190); x.fillRect(0, 0, W, 34); x.fillRect(0, 0, 34, H); x.fillRect(W - 34, 0, 34, H); x.fillStyle = "#2B2640"; x.textAlign = "center"; let s = 62; do { x.font = `700 ${s}px Pop, sans-serif`; s -= 3; } while (x.measureText(titulo).width > W - 110 && s > 24); x.fillText(titulo, W / 2, H - 100);
  x.fillStyle = "#625C75"; x.font = "500 32px Pop, sans-serif"; x.fillText(new Date().toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" }), W / 2, H - 46); return c.toDataURL("image/jpeg", .9);
}
export function verFoto(img, n, { f, alBorrar, nota = "" } = {}) {
  let D = document.querySelector("#foto-v"); if (!D) { D = document.createElement("dialog"); D.id = "foto-v"; document.body.append(D); } const comparte = !!navigator.canShare;
  D.innerHTML = `<img alt="${esc(n)}"><p role="status">${nota}</p><div class="ta-b">${comparte ? '<button class="boton f" data-f="compartir">Compartir</button>' : ""}<a class="boton ${comparte ? "b" : "f"}" download="amigovo.jpg">Guardar</a>${f ? '<button class="boton b" data-f="borrar">Sacar del álbum</button>' : ""}<button class="boton b" data-f="cerrar">Cerrar</button></div>`; D.querySelector("img").src = D.querySelector("a").href = img; D.showModal();
  D.onclick = async e => { const a = e.target.dataset.f; if (a === "cerrar" || e.target === D) D.close(); if (a === "borrar") { quitarFoto(f); D.close(); alBorrar?.(); } if (a === "compartir") try { const b = await (await fetch(img)).blob(); await navigator.share({ files: [new File([b], "amigovo.jpg", { type: "image/jpeg" })] }); } catch (x) { if (x.name !== "AbortError") D.querySelector("p").textContent = "No se pudo compartir. Usa Guardar."; } };
}
export const tarjetaAlbum = () => { const l = fotos(); return `<h2>El álbum</h2>${l.length ? `<div class="al">${l.map(x => `<button data-foto="${x.f}"><img src="${x.img}" alt=""><span>${esc(x.n)}</span></button>`).join("")}</div>` : "<p>Todavía no hay fotos. Sácate una con quien venga de visita, o en la cumbre de la montaña.</p>"}`; };
