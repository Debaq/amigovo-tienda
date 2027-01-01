// Las visitas: el amigovo de otra persona llega en globo con un regalo. Todo viaja en el enlace, después del #: no hay cuentas ni servidor.
import { REGALOS, hacerRegalo, hacerGlobo } from "./regalos.js";
import { LUGARES } from "./isla.js";
import { hacerPersonaje } from "./personaje.js";
import { codificar, decodificar, color } from "./diseno.js";
import { esc, lee, guarda, corazones, confeti, quienEs } from "./comun.js";
import { voz } from "./sonido.js";
import * as Mu from "./musica.js";

export function leerVisita(hash) { const m = /^#visita=(\d+)\.([01])\.(.+)$/.exec(hash); if (!m || !REGALOS[m[1]]) return null; const d = decodificar(m[3]); return d && { d, codigo: m[3], regalo: +m[1], vuelta: m[2] === "1", n: d.nombre || quienEs(d) }; }
export function crearVisitas(w) {
  const { mundo, yo, vecinos, mio, aviso, mostrar, cerrar, andar, rehacer, quieto } = w, B = LUGARES.globo, casa = [B.x, B.z], suelo = () => lee("amigovo.visitas", []), base = location.origin + location.pathname, globo = hacerGlobo(); mundo.add(globo);
  let v = null, g = null, fase = "", t0 = 0, pasajero = null, elegido = 0, enlace = "", pinta = null, baila = 0, foto = null, jugado = false; const regalos = [], miCodigo = mio && codificar(mio);
  const ease = x => x < .5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2, persona = () => vecinos.visita;

  // --- Los regalos que ya trajeron, alrededor del globo ---
  const sitio = i => { const a = Math.PI * (.62 + (i % 9) / 8 * .98) + (i > 8 ? .18 : 0), R = i > 8 ? 190 : 138; return [B.x + Math.sin(a) * R, B.z + Math.cos(a) * R * .86]; };
  function plantar() { for (const r of regalos.splice(0)) r.g.n.removeFromParent(); suelo().slice(0, 18).forEach((x, i) => { const r = hacerRegalo(x.r), [X, Z] = sitio(i); r.n.position.set(X, 1, Z); mundo.add(r.n); regalos.push({ g: r, x: X, z: Z, de: x }); }); } plantar();

  // --- Mandar al mío ---
  const armarEnlace = vuelta => `${base}#visita=${elegido}.${vuelta ? 1 : 0}.${miCodigo}`, debe = () => lee("amigovo.debe", null), texto = () => `${quienEs(mio)} ${debe() ? "va a devolverte la visita" : "va de visita a tu isla"} y te lleva ${REGALOS[elegido][0]}. Ábrele la puerta:`;
  const elegir = () => `<div class="vi-r" role="group" aria-label="Qué lleva de regalo">${REGALOS.map(([, n, c], i) => `<button data-vr="${i}" aria-pressed="${i === elegido}"><i style="background:${c}"></i>${n}</button>`).join("")}</div>`;
  const libro = () => { const l = suelo(); return l.length ? `<h3 class="vi-h">Han venido</h3><p>${l.slice(0, 8).map(x => `${esc(x.n)}, con ${REGALOS[x.r][0]}`).join(". ")}.</p>` : ""; };
  function tarjeta() {
    if (persona() && fase !== "sale") return conVisita(); if (!mio) return `<h2>El globo</h2><p>Desde aquí salen los Amigovos a visitar otras islas. Primero necesitas el tuyo.</p><div class="ta-b"><a class="boton f" href="crear.html?nuevo">Buscar mi huevo</a></div>${libro()}`;
    const yoN = esc(quienEs(mio)), x = debe(); if (enlace) return `<h2>${yoN} va en camino</h2><p>Manda este enlace. ${yoN} llega cuando lo abran.</p><input class="vi-e" readonly value="${esc(enlace)}" aria-label="Enlace de la visita"><div class="ta-b"><button class="boton f" data-v="compartir">${navigator.share ? "Compartir" : "Copiar enlace"}</button><a class="boton b" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(texto() + " " + enlace)}">WhatsApp</a><button class="enlace" data-v="otra">Mandarlo a otra persona</button></div>`;
    return `<h2>${x ? `Le debes una visita a ${esc(x.n)}` : `Manda a ${yoN} de visita`}</h2><p>Aparece en la isla de quien tú quieras. ¿Qué le lleva?</p>${elegir()}<div class="ta-b"><button class="boton f" data-v="mandar">Que parta</button></div>${libro()}`;
  }
  // --- Recibir ---
  function conVisita() {
    const n = esc(v.n); if (v.regalo !== null && !v.abierto) return `<h2>${n} ${v.vuelta ? "vino a devolverte la visita" : "vino a verte"}</h2><p>Trae algo para ti.</p><div class="ta-b"><button class="boton f" data-v="abrir">Recibir el regalo</button></div>`;
    return `<h2>¿Qué hacen con ${n}?</h2><p role="status">${jugado || (v.propia ? "Así lo va a ver la otra persona." : "Va a andar contigo por la isla.")}</p><div class="ta-g"><button data-v="pinta">Jugar a la pinta</button><button data-v="bailar" aria-pressed="${!!baila}">${baila ? "Dejar de bailar" : "Bailar"}</button><button data-v="foto">Sacarse una foto</button></div><div class="ta-b"><button class="boton b" data-v="despedir">Despedirse</button></div>`;
  }
  const final = () => { const n = esc(v.n); return `<h2>${n} se fue contento</h2><p>${v.propia ? "Ahora manda el enlace para que llegue de verdad." : mio ? `Su regalo queda en tu isla. ¿Le devuelves la visita con ${esc(quienEs(mio))}?` : "Su regalo queda en tu isla. Para devolverle la visita necesitas tu propio Amigovo."}</p><div class="ta-b">${v.propia ? "" : mio ? '<button class="boton f" data-v="devolver">Devolver la visita</button>' : '<a class="boton f" href="crear.html?nuevo">Buscar mi huevo</a>'}<button class="boton b" data-v="seguir">Seguir en la isla</button></div>`; };
  function llegar(x) {
    v = { ...x, propia: x.codigo === miCodigo }; g = w.piezas(); fase = "llega"; t0 = performance.now(); jugado = false; pasajero = hacerPersonaje(g, v.d); globo.add(pasajero.n); pasajero.n.position.y = 7; cerrar(); voz("nombre", v.n);
  }
  function bajar() {
    fase = ""; pasajero.n.removeFromParent(); mundo.add(pasajero.n); vecinos.visita = { p: pasajero, k: "visita", x: B.x + 20, z: B.z + 78, a: 0, casa, va: null }; pasajero.sentir("feliz", 2600); voz("nace"); pasajero = null; setTimeout(() => { if (persona() && !pinta && !w.abierta()) mostrar(conVisita(), "globo"); }, 1300);
  }
  function abrirRegalo() {
    v.abierto = true; const l = suelo(), r = v.regalo; yo.p?.sentir("sorpresa", 2400); persona().p.sentir("amor", 2600); voz("orden"); confeti(document.body, [REGALOS[r][2], color("Crema"), color("Yema")]);
    if (!v.propia && !l.some(x => x.c === v.codigo && x.r === r)) { guarda("amigovo.visitas", [...l, { c: v.codigo, n: v.n, r, f: Date.now() }].slice(-18)); plantar(); } aviso(`Te trajo ${REGALOS[r][0]}.`, v.propia ? "En la isla de la otra persona queda puesto junto al globo." : "Queda puesto junto al globo.");
  }
  // la pinta: lo persigues y lo tocas tres veces
  function escapar() { const q = persona(); let m = null; for (let i = 0; i < 24; i++) { const a = Math.random() * 7, R = 190 + Math.random() * 170, x = q.x + Math.sin(a) * R, z = q.z + Math.cos(a) * R; if (Math.hypot(x, z) > 930 || w.ocupado(x, z) || Math.hypot(x - B.x, z - B.z) > 620) continue; const d = Math.hypot(x - yo.x, z - yo.z); if (!m || d > m[2]) m = [x, z, d]; } if (m) q.va = [m[0], m[1]]; }
  function empezarPinta() { baila = 0; Mu.fijar(null); pinta = { n: 0, t: performance.now(), libre: performance.now() + 900 }; cerrar(); voz("feliz"); aviso("Tócalo tres veces.", "Corre detrás. Con las flechas, o tocando donde va."); escapar(); }
  function atrapado() { const q = persona(), s = (performance.now() - pinta.t) / 1000; pinta.n++; voz(pinta.n < 3 ? "golpe" : "orden"); q.p.sentir(pinta.n < 3 ? "sorpresa" : "feliz", 1500); yo.p?.brincar(); pinta.libre = performance.now() + 1100; q.va = null; if (pinta.n < 3) { aviso(`Van ${pinta.n}.`, pinta.n === 2 ? "Falta una." : "Faltan dos."); setTimeout(() => pinta && escapar(), 700); return; } const r = lee("amigovo.pinta", 0), mejor = !r || s < r; if (mejor) guarda("amigovo.pinta", +s.toFixed(1)); pinta = null; jugado = `Lo pillaste en ${s.toFixed(1).replace(".", ",")} segundos.${mejor ? " Es tu mejor tiempo." : ` Tu mejor tiempo es ${String(r).replace(".", ",")}.`}`; w.frenar(); setTimeout(() => persona() && mostrar(conVisita(), "globo"), 900); }
  // la foto: los dos mirando a la cámara
  function sacarFoto() {
    const q = persona(); q.va = null; w.frenar(); yo.x = B.x + 8; q.x = B.x + 92; yo.z = q.z = B.z + 135; q.a = yo.a = 0; for (const p of [yo.p, q.p]) p.sentir("feliz", 5000, false); voz("crac"); const img = w.retratar(q), n = `${esc(w.nombre())} y ${esc(v.n)}`;
    let D = document.querySelector("#foto-v"); if (!D) { D = document.createElement("dialog"); D.id = "foto-v"; document.body.append(D); }
    D.innerHTML = `<img alt="${n} en la isla"><div class="ta-b">${navigator.canShare ? '<button class="boton f" data-f="compartir">Compartir</button>' : ""}<a class="boton ${navigator.canShare ? "b" : "f"}" download="visita-amigovo.jpg">Guardar</a><button class="boton b" data-f="cerrar">Cerrar</button></div>`; D.querySelector("img").src = D.querySelector("a").href = img; D.showModal();
    D.onclick = async e => { const f = e.target.dataset.f; if (f === "cerrar" || e.target === D) D.close(); if (f === "compartir") try { const b = await (await fetch(img)).blob(); await navigator.share({ files: [new File([b], "visita-amigovo.jpg", { type: "image/jpeg" })] }); } catch (x) { if (x.name !== "AbortError") aviso("No se pudo compartir.", "Usa Guardar."); } }; jugado = "Quedaron bien.";
  }
  function despedir() { baila = 0; pinta = null; Mu.fijar(null); const q = persona(); q.p.sentir("amor", 2600); voz("amor"); q.va = [B.x + 20, B.z + 74]; fase = "camina"; t0 = performance.now(); mostrar(final(), "globo"); if (!v.propia && v.regalo !== null) guarda("amigovo.debe", { n: v.n }); }
  async function compartir() { try { if (navigator.share) return await navigator.share({ text: texto(), url: enlace }); await navigator.clipboard.writeText(enlace); aviso("Enlace copiado.", "Pégalo donde quieras."); } catch (x) { if (x.name !== "AbortError") { document.querySelector(".vi-e")?.select(); aviso("No se pudo copiar solo.", "Cópialo del recuadro."); } } }
  return {
    tarjeta, llegar, sacarFoto, get jugando() { return !!pinta; }, get baila() { return baila; }, get aqui() { return !!persona(); }, get viaja() { return fase === "llega"; }, abrir: () => mostrar(tarjeta(), "globo"), dejar() { enlace = ""; },
    clic(d) {
      if (d.vr) { elegido = +d.vr; voz("tic"); rehacer(); } const a = d.v; if (!a) return;
      if (a === "mandar") { enlace = armarEnlace(!!debe()); fase = "sale"; t0 = performance.now(); g = w.piezas(); if (g) { pasajero = hacerPersonaje(g, mio); globo.add(pasajero.n); pasajero.n.position.y = 7; pasajero.sentir("feliz", 5000); } voz("nace"); rehacer(); }
      if (a === "compartir") { compartir(); guarda("amigovo.debe", null); } if (a === "otra") { enlace = ""; guarda("amigovo.debe", null); rehacer(); } if (a === "abrir") { abrirRegalo(); rehacer(); } if (a === "pinta") empezarPinta(); if (a === "foto") sacarFoto();
      if (a === "bailar") { baila = baila ? 0 : 1; Mu.fijar(baila ? "fiesta" : null); if (baila) { persona().p.sentir("feliz", 3000); yo.p?.sentir("feliz", 3000); } rehacer(); } if (a === "despedir") despedir(); if (a === "devolver") { enlace = ""; if (fase === "camina") subir(); w.irAlGlobo(); } if (a === "seguir") cerrar();
    },
    regaloEn: f => regalos.find(r => f(r.x, 36, r.z, 34)), decir(r) { voz("tic"); aviso(`${REGALOS[r.de.r][0].replace(/^./, c => c.toUpperCase())}.`, `Lo trajo ${esc(r.de.n)}.`); },
    cuadro(t, real, beat) {
      const ms = performance.now(), q = persona(); regalos.forEach(r => { if (!quieto) r.g.mover(t); }); let y = quieto ? 0 : 3 + Math.sin(t * 1.1) * 3, x = 0, z = 0;
      if (fase === "llega" || fase === "sale") { const k = Math.min(1, (ms - t0) / (quieto ? 600 : fase === "llega" ? 4600 : 5600)), e = ease(fase === "llega" ? 1 - k : k); y += e * 560; x = (fase === "llega" ? -1 : 1) * e * 430; z = -e * 260; pasajero?.mover(t, Math.min(.1, real), 0, beat, quieto); if (k >= 1) { if (fase === "llega") bajar(); else { fase = ""; pasajero?.quitar(); pasajero = null; } } }
      globo.position.set(B.x + x, y, B.z + z); globo.rotation.z = quieto ? 0 : Math.sin(t * .8) * .018;
      if (!q) return; if (fase === "camina") { if (!q.va || ms - t0 > 6000) subir(); return; }
      if (pinta) { if (ms > pinta.libre && Math.hypot(q.x - yo.x, q.z - yo.z) < 78) atrapado(); else if (!q.va && ms > pinta.libre) { pinta.para ||= ms + 500; if (ms > pinta.para) { pinta.para = 0; escapar(); } } return; }
      const d = Math.hypot(q.x - yo.x, q.z - yo.z); if (!w.concierto() && d > 175 && !baila) { const a = Math.atan2(q.x - yo.x, q.z - yo.z), m = [yo.x + Math.sin(a) * 105, yo.z + Math.cos(a) * 105]; if (!w.ocupado(...m)) q.va = m; } // lo sigue de cerca
    },
  };
  function subir() { const q = persona(); if (!q) return; pasajero = q.p; delete vecinos.visita; pasajero.n.removeFromParent(); globo.add(pasajero.n); pasajero.n.position.set(0, 7, 0); pasajero.n.rotation.y = 0; pasajero.sentir("feliz", 5000); fase = "sale"; t0 = performance.now(); }
}
