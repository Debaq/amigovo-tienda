// Las escondidas: tú cuentas, los vecinos se esconden, y cada uno hace trampa a su manera.
import { voz } from "./sonido.js";
import { lee, guarda, confeti } from "./comun.js";
import { jugo } from "./vida.js";
const SITIOS = [[0, -172, "detrás del kiosco"], [40, -742, "detrás del árbol del nidal"], [560, -838, "detrás de la montaña"], [770, -212, "detrás del veterinario"], [610, 292, "detrás de la Desarmaduría"], [10, 466, "detrás de la feria"], [-660, 228, "detrás del embarcadero"], [-780, -222, "detrás de la biblioteca"], [-590, -772, "al fondo del claro"], [-250, 130, "cerca del globo"], [345, 92, "detrás de tu casa"], [330, 850, "en la orilla, más abajo de la feria"], [320, -560, "entre el nidal y la montaña"]];
const TRAMPA = { Yema: "No se aguantó la risa.", Brote: "Juró que era una planta.", Chispa: "Dice que no se movió.", Tuerca: "Lo delataron los pitidos.", Pingu: "Estaba durmiendo." };
const PISTA = { Yema: "Yema se está riendo", Brote: "Brote se hace la planta", Chispa: "Chispa anda", Tuerca: "Tuerca pita", Pingu: "Pingu ronca" };
const reloj = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
export function crearEscondidas({ yo, vecinos, aviso, mostrar, cerrar, frenar, fijarZona, mapa }) {
  let activo = false, cuenta = false, l = [], t0 = 0, castigo = 0, fin = "", visto = ""; const barra = document.createElement("div"); barra.id = "esc"; barra.hidden = true; barra.innerHTML = '<b role="status"></b><button data-e="pista">Pista</button><button data-e="fin">Terminar</button>'; document.body.append(barra);
  const faltan = () => l.filter(q => !q.ya), libres = () => SITIOS.filter(s => !l.some(q => q.s === s) && Math.hypot(s[0] - yo.x, s[1] - yo.z) > 260);
  const tiempo = () => (performance.now() - t0) / 1000 + castigo;
  async function empezar() {
    const quienes = Object.values(vecinos).filter(v => v.k !== "visita"); if (activo || !quienes.length) return; cerrar(); frenar(); mapa(false); activo = cuenta = true; l = []; castigo = 0;
    const o = document.createElement("div"); o.id = "cierra"; o.setAttribute("role", "status"); o.innerHTML = "<p>Cierra los ojos y cuenta</p><b></b>"; document.body.append(o);
    for (let i = 1; i <= 5; i++) { o.lastChild.textContent = i; voz("tic"); if (i === 2) for (const v of quienes) { const s = libres(), a = s[Math.floor(Math.random() * s.length)]; l.push({ v, s: a, ya: false, prox: 0, movio: false }); v.x = a[0]; v.z = a[1]; v.va = null; } await new Promise(r => setTimeout(r, 720)); }
    o.classList.add("fuera"); setTimeout(() => o.remove(), 500); cuenta = false; t0 = performance.now(); barra.hidden = false; voz("nace"); aviso("Salieron todos.", "Búscalos detrás de las cosas y acércate. Escucha: algunos se delatan solos.");
  }
  function terminar(gano) {
    const s = Math.round(tiempo()); activo = false; barra.hidden = true; for (const q of l) q.v.va = q.v.casa; frenar(); fijarZona(); if (!gano) { aviso("Salieron de sus escondites.", faltan().length ? `Te faltaba${faltan().length > 1 ? "n" : ""} ${faltan().map(q => q.v.k).join(", ")}.` : ""); return; }
    const r = lee("amigovo.escondidas", 0), mejor = !r || s < r; if (mejor) guarda("amigovo.escondidas", s); jugo("Jugó a las escondidas y los encontró a todos."); fin = `<h2>Los encontraste a todos</h2><p>Te demoraste ${reloj(s)}.${mejor ? " Es tu mejor tiempo." : ` Tu mejor tiempo es ${reloj(r)}.`}</p><ul class="es-l">${l.map(q => `<li><b>${q.v.k}</b> ${TRAMPA[q.v.k] || ""}</li>`).join("")}</ul><div class="ta-b"><button class="boton f" data-e="otra">Jugar de nuevo</button></div>`; voz("orden"); confeti(document.body, ["#FFC247", "#FF7A5C", "#8FD6A6", "#7DB3E8"]); yo.p?.sentir("feliz", 3000); setTimeout(() => !activo && mostrar(fin, "escondidas"), 1500);
  }
  function hallar(q) { q.ya = true; q.v.va = null; q.v.p.sentir("sorpresa", 1500); voz("feliz"); setTimeout(() => voz("nombre", q.v.k), 260); const n = faltan().length; if (n) aviso(`Encontraste a ${q.v.k}.`, TRAMPA[q.v.k] || ""); setTimeout(() => { if (activo || !n) q.v.va = q.v.casa; }, 1600); if (!n) terminar(true); }
  barra.onclick = e => { const k = e.target.dataset.e; if (k === "fin") terminar(false); if (k === "pista") { const q = faltan().sort((a, b) => Math.hypot(a.v.x - yo.x, a.v.z - yo.z) - Math.hypot(b.v.x - yo.x, b.v.z - yo.z))[0]; castigo += 10; voz("tic"); if (q) aviso(`${PISTA[q.v.k] || q.v.k} ${q.s[2]}.`, "La pista te costó 10 segundos."); } };
  return {
    empezar, get activo() { return activo; }, get contando() { return cuenta; }, tarjeta: () => fin, oculto: v => activo && l.some(q => q.v === v && !q.ya), lista: () => l,
    cuadro() {
      if (!activo || cuenta) return; const ms = performance.now(), txt = `${l.length - faltan().length} de ${l.length} · ${reloj(tiempo())}`; if (txt !== visto) barra.firstChild.textContent = visto = txt;
      for (const q of faltan()) {
        const v = q.v, d = Math.hypot(v.x - yo.x, v.z - yo.z); if (v.k === "Chispa" && !q.movio && d < 165) { const s = libres(); q.movio = true; if (s.length) { q.s = s[Math.floor(Math.random() * s.length)]; v.va = [q.s[0], q.s[1]]; v.p.sentir("travieso", 2000); voz("hipo"); aviso("Chispa se cambió de escondite.", "Eso es trampa."); continue; } }
        if (d < 84) { hallar(q); if (!activo) return; continue; }
        if (ms < q.prox || d > 380) continue; if (v.k === "Yema") { voz("feliz"); v.p.sentir("feliz", 900); q.prox = ms + 2600; } else if (v.k === "Pingu") { voz("bostezo"); v.p.sentir("sueno", 2400, false); q.prox = ms + 2600; } else if (v.k === "Tuerca") { voz("tic"); q.prox = ms + 220 + d * 3; } else q.prox = ms + 1e4;
      }
    },
  };
}
