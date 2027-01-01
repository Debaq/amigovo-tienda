// Las visitas: el amigovo de otra persona llega en globo con un regalo. Todo viaja en el enlace, después del #: no hay cuentas ni servidor.
import { REGALOS, hacerRegalo, hacerGlobo } from "./regalos.js";
import { LUGARES } from "./isla.js";
import { hacerPersonaje } from "./personaje.js";
import { codificar, decodificar, color } from "./diseno.js";
import { esc, lee, guarda, corazones, confeti, quienEs } from "./comun.js";
import { voz } from "./sonido.js";
import * as Mu from "./musica.js";
import { anota, jugo } from "./vida.js";
import { suya, registrar, aprendidas, aprender, notasDe, cantar, empacar, desempacar, TONOS } from "./cancion.js";

export const quien = c => c.split(".").toSpliced(2, 1).join("."); // el diseño sin su carácter, que va cambiando: así se reconoce al mismo Amigovo
export function leerVisita(hash) { const m = /^#visita=(\d+)\.([01])\.(?:c(\d{17})(?:-(\d{1,3})-([^.]*))?\.)?(.+)$/.exec(hash); if (!m || !REGALOS[m[1]]) return null; const d = decodificar(m[6]); return d && { d, codigo: m[6], cancion: desempacar(m[3], m[4], m[5]), regalo: +m[1], vuelta: m[2] === "1", n: d.nombre || quienEs(d) }; }
export function crearVisitas(w) {
  const { mundo, yo, vecinos, mio, aviso, mostrar, cerrar, andar, rehacer, quieto } = w, B = LUGARES.globo, casa = [B.x, B.z], suelo = () => lee("amigovo.visitas", []), base = location.origin + location.pathname, globo = hacerGlobo(); mundo.add(globo);
  let cual = 0, clase = null, v = null, g = null, fase = "", t0 = 0, pasajero = null, elegido = 0, enlace = "", pinta = null, baila = 0, foto = null, jugado = false; const regalos = [], miCodigo = mio && codificar(mio);
  const ease = x => x < .5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2, persona = () => vecinos.visita;

  // --- Los regalos que ya trajeron, alrededor del globo ---
  const sitio = i => { const a = Math.PI * (.62 + (i % 9) / 8 * .98) + (i > 8 ? .18 : 0), R = i > 8 ? 190 : 138; return [B.x + Math.sin(a) * R, B.z + Math.cos(a) * R * .86]; };
  function plantar() { for (const r of regalos.splice(0)) r.g.n.removeFromParent(); suelo().slice(0, 18).forEach((x, i) => { const r = hacerRegalo(x.r), [X, Z] = sitio(i); r.n.position.set(X, 1, Z); mundo.add(r.n); regalos.push({ g: r, x: X, z: Z, de: x }); }); } plantar();

  // --- Mandar al mío ---
  const armarEnlace = vuelta => `${base}#visita=${elegido}.${vuelta ? 1 : 0}.${lleva() ? empacar(lleva()) : ""}${miCodigo}`, debe = () => lee("amigovo.debe", null), texto = () => `${quienEs(mio)} ${debe() ? "va a devolverte la visita" : "va de visita a tu isla"} y te lleva ${REGALOS[elegido][0]}. Ábrele la puerta:`;
  // Lo que se sabe: la suya y las que aprendió de otros. Lleva una.
  const sabe = () => [...(suya() ? [{ t: suya() }] : []), ...aprendidas().filter(x => x.t !== suya())], lleva = () => sabe()[cual] || sabe()[0];
  const repertorio = () => { const l = sabe(); return l.length ? `<h3 class="vi-h">¿Qué canción le enseña?</h3><div class="ta-g">${l.map((x, i) => `<button data-vm="${i}" aria-pressed="${lleva() === x || lleva().t === x.t}">${x.de ? `La de ${esc(x.de)}` : "La suya"}</button>`).join("")}</div>` : `<p class="ta-n">Si le compones una canción en el kiosco, también se la puede enseñar al otro.</p>`; };
  const elegir = () => `<div class="vi-r" role="group" aria-label="Qué lleva de regalo">${REGALOS.map(([, n, c], i) => `<button data-vr="${i}" aria-pressed="${i === elegido}"><i style="background:${c}"></i>${n}</button>`).join("")}</div>`;
  const libro = () => { const l = suelo(); return l.length ? `<h3 class="vi-h">Han venido</h3><p>${l.slice(0, 8).map(x => `${esc(x.n)}, con ${REGALOS[x.r][0]}`).join(". ")}.</p>` : ""; };
  function tarjeta() {
    if (persona() && fase !== "sale") return conVisita(); if (!mio) return `<h2>El globo</h2><p>Desde aquí salen los Amigovos a visitar otras islas. Primero necesitas el tuyo.</p><div class="ta-b"><a class="boton f" href="crear.html?nuevo">Buscar mi huevo</a></div>${libro()}`;
    const yoN = esc(quienEs(mio)), x = debe(); if (enlace) return `<h2>${yoN} va en camino</h2><p>Manda este enlace. ${yoN} llega cuando lo abran.</p><input class="vi-e" readonly value="${esc(enlace)}" aria-label="Enlace de la visita"><div class="ta-b"><button class="boton f" data-v="compartir">${navigator.share ? "Compartir" : "Copiar enlace"}</button><a class="boton b" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(texto() + " " + enlace)}">WhatsApp</a><button class="enlace" data-v="otra">Mandarlo a otra persona</button></div>`;
    return `<h2>${x ? `Le debes una visita a ${esc(x.n)}` : `Manda a ${yoN} de visita`}</h2><p>Aparece en la isla de quien tú quieras. ¿Qué le lleva?</p>${elegir()}${repertorio()}<div class="ta-b"><button class="boton f" data-v="mandar">Que parta</button></div>${libro()}`;
  }
  // --- Recibir ---
  function conVisita() {
    const n = esc(v.n); if (v.regalo !== null && !v.abierto) return `<h2>${n} ${v.vuelta ? "vino a devolverte la visita" : "vino a verte"}</h2><p>Trae algo para ti.</p><div class="ta-b"><button class="boton f" data-v="abrir">Recibir el regalo</button></div>`;
    if (clase) return leccion(); return `<h2>¿Qué hacen con ${n}?</h2><p role="status">${jugado || (v.propia ? "Así lo va a ver la otra persona." : "Va a andar contigo por la isla.")}${deQuien()}</p>${medidor()}<div class="ta-g">${v.cancion ? `${v.cancion.t === suya() ? "" : `<button data-v="aprender">${aprendidas().some(x => x.t === v.cancion.t) ? "Repasar su canción" : "Que te enseñe su canción"}</button>`}<button data-v="canta" aria-pressed="${Mu.cual().fijada === "visita"}">Que cante</button>` : ""}<button data-v="pinta">Jugar a la pinta</button><button data-v="bailar" aria-pressed="${!!baila}">${baila ? "Dejar de bailar" : "Bailar"}</button><button data-v="foto">Sacarse una foto</button></div><div class="ta-b"><button class="boton b" data-v="despedir">Despedirse</button></div>`;
  }
  const deQuien = () => { const c = v.cancion; if (!c || jugado) return ""; if (c.t === suya() && !v.propia) return ` Se sabe tu canción${c.v ? `: pasó por ${c.v} ${c.v === 1 ? "Amigovo" : "Amigovos"} y volvió a ti` : ""}.`; return c.de ? ` Se sabe una canción que inventó ${esc(c.de)}${c.v > 1 ? ` y que ya pasó por ${c.v} Amigovos` : ""}.` : " Se sabe una canción propia."; };
  // ---- La amistad: parte según el carácter de los dos, sube con lo que hacen juntos y queda para la próxima visita ----
  const CONFIA = 50, gen = () => v.d.gen, mia = () => w.diseno().gen, nivel = () => v.amistad >= 80 ? "Son amigos" : v.amistad >= CONFIA ? "Ya hay confianza" : v.amistad >= 28 ? "Se están conociendo" : "Se miran de lejos";
  function conocerse() { const base = (100 - gen().timidez) * .5 + (100 - mia().timidez) * .3, antes = lee("amigovo.amigos", {})[quien(v.codigo)] || 0; v.amistad = Math.min(100, Math.round(Math.max(base, antes))); v.antes = antes; v.hizo = {}; }
  function sube(que, n) { const veces = v.hizo[que] = (v.hizo[que] || 0) + 1, habia = v.amistad; if (veces > 1) n = que === "pinta" ? n / 2 : 0; v.amistad = Math.min(100, Math.round(habia + n)); if (!v.propia) { const l = Object.entries(lee("amigovo.amigos", {})).filter(([k]) => k !== quien(v.codigo)).slice(-29); guarda("amigovo.amigos", Object.fromEntries([...l, [quien(v.codigo), v.amistad]])); } if (habia < CONFIA && v.amistad >= CONFIA) { persona()?.p.sentir("feliz", 1800); setTimeout(() => voz("amor"), 500); } }
  const medidor = () => `<div class="vi-am"><span>${nivel()}</span><i><b style="width:${v.amistad}%"></b></i></div>`;
  function pedirClase() { // no le enseña a cualquiera
    const n = esc(v.n), g = gen(), porfia = g.travesura >= 65 && !v.hizo.pinta && v.antes < CONFIA; if (v.amistad >= CONFIA && !porfia || aprendidas().some(x => x.t === v.cancion.t)) return empezarClase(); voz(g.travesura >= 65 ? "hipo" : "puchero"); persona().p.sentir(g.travesura >= 65 ? "travieso" : g.timidez >= 55 ? "calma" : "sorpresa", 2200, false);
    jugado = g.travesura >= 65 ? `${n} se ríe y sale con otra cosa. Primero quiere que lo pillen.` : g.timidez >= 55 ? `A ${n} le da vergüenza. Jueguen o bailen primero.` : mia().timidez >= 55 ? `${esc(w.nombre())} es de pocas palabras y ${n} no sabe qué decirle. Jueguen o bailen primero.` : `${n} todavía no tiene confianza. Jueguen o bailen primero.`; rehacer();
  }
  // ---- La lección: el visitante canta un trozo y el tuyo lo repite ----
  const leccion = () => `<h2>${clase.t}</h2><p role="status">${clase.q}</p><div class="vi-n">${TONOS.map((c, i) => `<button data-vn="${i + 1}" style="background:${c}" aria-label="Nota ${i + 1}">${i + 1}</button>`).join("")}</div><div class="nd-av vi-av" aria-hidden="true">${clase.trozos.map((_, i) => `<i class="${i < clase.i ? "ya" : ""}"></i>`).join("")}</div><div class="ta-b"><button class="enlace" data-v="dejar">Dejarlo para después</button></div>`;
  function empezarClase() { const n = notasDe(v.cancion.t), k = Math.max(1, Math.round(n.length / 4)), trozos = []; for (let i = 0; i < k; i++) trozos.push(n.slice(Math.round(i * n.length / k), Math.round((i + 1) * n.length / k))); baila = 0; Mu.fijar(null); Mu.bajar(600, .08); clase = { trozos, i: 0, j: 0, fallas: 0, juega: false, t: "", q: "" }; const q = persona(); q.va = null; canta(); }
  function dejarClase() { if (!clase) return; clearTimeout(clase.reloj); clase = null; Mu.bajar(.1); }
  const prende = (n, quien) => { cantar(n); quien?.brincar(); const b = document.querySelector(`[data-vn="${n}"]`); b?.classList.add("ya"); setTimeout(() => b?.classList.remove("ya"), 300); };
  function canta() { const c = clase, l = c.trozos[c.i]; c.juega = false; c.j = 0; c.t = `${esc(v.n)} canta`; c.q = c.fallas ? "Otra vez, más lento." : c.i ? "Sigue así." : "Escucha y mira las notas."; mostrar(leccion(), "globo"); let k = 0; const va = () => { if (clase !== c) return; if (!w.abierta()) return dejarClase(); if (k < l.length) { prende(l[k++], persona()?.p); c.reloj = setTimeout(va, (640 - gen().energia * 3) * (c.fallas ? 1.45 : 1)); } else { c.juega = true; c.t = `Ahora ${esc(w.nombre())}`; c.q = "Repite las mismas notas."; rehacer(); if (c.fallas > 1) guia(); } }; c.reloj = setTimeout(va, 750); }
  const guia = () => { document.querySelectorAll("[data-vn]").forEach(b => b.classList.toggle("toca", +b.dataset.vn === clase.trozos[clase.i][clase.j])); }; // si cuesta, muestra cuál viene
  function repetir(n) {
    const c = clase; if (!c?.juega) return; prende(n, yo.p); if (n !== c.trozos[c.i][c.j]) { c.juega = false; c.fallas++; c.reloj = setTimeout(() => { if (clase !== c) return; voz("no"); yo.p?.sentir("sorpresa", 900, false); c.reloj = setTimeout(() => clase === c && canta(), 700); }, 350); return; }
    if (++c.j < c.trozos[c.i].length) { if (c.fallas > 1) guia(); return; } c.juega = false; c.fallas = 0; c.i++; if (c.i < c.trozos.length) { persona()?.p.sentir("feliz", 900); c.reloj = setTimeout(() => clase === c && canta(), 800); return; }
    c.reloj = setTimeout(() => { if (clase !== c) return; dejarClase(); const x = v.cancion, de = x.de || v.n; if (!v.propia) { aprender(x.t, de, x.v + 1); anota(`Aprendió la canción de ${esc(de)}.`); } jugado = v.propia ? "Así se la va a enseñar a la otra persona." : `${esc(w.nombre())} se aprendió la canción de ${esc(de)}. Cuando salga de visita se la puede enseñar a otro.`; sube("clase", 20); baila = 1; Mu.fijar("visita"); voz("orden"); for (const p of [yo.p, persona()?.p]) p?.sentir("amor", 3000); confeti(document.body, TONOS); mostrar(conVisita(), "globo"); }, 600);
  }
  const final = () => { const n = esc(v.n); return `<h2>${n} se fue contento</h2><p>${v.propia ? "" : v.amistad >= 80 ? "Quedaron de amigos. " : v.amistad >= CONFIA ? "La próxima vez llega con confianza. " : "Quedó con ganas de conocerte más. "}${v.propia ? "Ahora manda el enlace para que llegue de verdad." : mio ? `Su regalo queda en tu isla. ¿Le devuelves la visita con ${esc(quienEs(mio))}?` : "Su regalo queda en tu isla. Para devolverle la visita necesitas tu propio Amigovo."}</p><div class="ta-b">${v.propia ? "" : mio ? '<button class="boton f" data-v="devolver">Devolver la visita</button>' : '<a class="boton f" href="crear.html?nuevo">Buscar mi huevo</a>'}<button class="boton b" data-v="seguir">Seguir en la isla</button></div>`; };
  function llegar(x) {
    v = { ...x, propia: !!miCodigo && quien(x.codigo) === quien(miCodigo) }; g = w.piezas(); fase = "llega"; t0 = performance.now(); jugado = false; conocerse(); if (v.cancion) registrar("visita", v.cancion.t, esc(v.cancion.de || v.n)); pasajero = hacerPersonaje(g, v.d); globo.add(pasajero.n); pasajero.n.position.y = 7; cerrar(); voz("nombre", v.n);
  }
  function bajar() {
    fase = ""; pasajero.n.removeFromParent(); mundo.add(pasajero.n); vecinos.visita = { p: pasajero, k: "visita", x: B.x + 20, z: B.z + 78, a: 0, casa, va: null }; pasajero.sentir("feliz", 2600); voz("nace"); pasajero = null; setTimeout(() => { if (persona() && !pinta && !w.abierta()) mostrar(conVisita(), "globo"); }, 1300);
  }
  function abrirRegalo() {
    v.abierto = true; sube("regalo", 5); const l = suelo(), r = v.regalo; yo.p?.sentir("sorpresa", 2400); persona().p.sentir("amor", 2600); voz("orden"); confeti(document.body, [REGALOS[r][2], color("Crema"), color("Yema")]);
    if (!v.propia && !l.some(x => quien(x.c) === quien(v.codigo) && x.r === r)) { anota(`${esc(v.n)} vino de visita y trajo ${REGALOS[r][0]}.`); guarda("amigovo.visitas", [...l, { c: v.codigo, n: v.n, r, f: Date.now() }].slice(-18)); plantar(); } aviso(`Te trajo ${REGALOS[r][0]}.`, v.propia ? "En la isla de la otra persona queda puesto junto al globo." : "Queda puesto junto al globo.");
  }
  // la pinta: lo persigues y lo tocas tres veces
  function escapar() { const q = persona(); let m = null; for (let i = 0; i < 24; i++) { const a = Math.random() * 7, R = 190 + Math.random() * 170, x = q.x + Math.sin(a) * R, z = q.z + Math.cos(a) * R; if (Math.hypot(x, z) > 930 || w.ocupado(x, z) || Math.hypot(x - B.x, z - B.z) > 620) continue; const d = Math.hypot(x - yo.x, z - yo.z); if (!m || d > m[2]) m = [x, z, d]; } if (m) q.va = [m[0], m[1]]; }
  function empezarPinta() { dejarClase(); baila = 0; Mu.fijar(null); pinta = { n: 0, t: performance.now(), libre: performance.now() + 900 }; cerrar(); voz("feliz"); aviso("Tócalo tres veces.", "Corre detrás. Con las flechas, o tocando donde va."); escapar(); }
  function atrapado() { const q = persona(), s = (performance.now() - pinta.t) / 1000; pinta.n++; voz(pinta.n < 3 ? "golpe" : "orden"); q.p.sentir(pinta.n < 3 ? "sorpresa" : "feliz", 1500); yo.p?.brincar(); pinta.libre = performance.now() + 1100; q.va = null; if (pinta.n < 3) { aviso(`Van ${pinta.n}.`, pinta.n === 2 ? "Falta una." : "Faltan dos."); setTimeout(() => pinta && escapar(), 700); return; } const r = lee("amigovo.pinta", 0), mejor = !r || s < r; if (mejor) guarda("amigovo.pinta", +s.toFixed(1)); pinta = null; jugo(`Jugó a la pinta con ${esc(v.n)}.`); sube("pinta", 14 + gen().energia * .14 + (gen().travesura >= 65 ? 12 : 0)); jugado = `Lo pillaste en ${s.toFixed(1).replace(".", ",")} segundos.${mejor ? " Es tu mejor tiempo." : ` Tu mejor tiempo es ${String(r).replace(".", ",")}.`}`; w.frenar(); setTimeout(() => persona() && mostrar(conVisita(), "globo"), 900); }
  // la foto: los dos mirando a la cámara
  function sacarFoto() {
    const q = persona(); q.va = null; w.frenar(); yo.x = B.x + 8; q.x = B.x + 92; yo.z = q.z = B.z + 135; q.a = yo.a = 0; for (const p of [yo.p, q.p]) p.sentir("feliz", 5000, false); voz("crac"); const img = w.retratar(q), n = `${esc(w.nombre())} y ${esc(v.n)}`;
    let D = document.querySelector("#foto-v"); if (!D) { D = document.createElement("dialog"); D.id = "foto-v"; document.body.append(D); }
    D.innerHTML = `<img alt="${n} en la isla"><div class="ta-b">${navigator.canShare ? '<button class="boton f" data-f="compartir">Compartir</button>' : ""}<a class="boton ${navigator.canShare ? "b" : "f"}" download="visita-amigovo.jpg">Guardar</a><button class="boton b" data-f="cerrar">Cerrar</button></div>`; D.querySelector("img").src = D.querySelector("a").href = img; D.showModal();
    D.onclick = async e => { const f = e.target.dataset.f; if (f === "cerrar" || e.target === D) D.close(); if (f === "compartir") try { const b = await (await fetch(img)).blob(); await navigator.share({ files: [new File([b], "visita-amigovo.jpg", { type: "image/jpeg" })] }); } catch (x) { if (x.name !== "AbortError") aviso("No se pudo compartir.", "Usa Guardar."); } }; { const verg = gen().timidez >= 65 && v.amistad < CONFIA; sube("foto", verg ? 6 : 14); jugado = verg ? `Quedaron bien, aunque a ${esc(v.n)} no le gustan las fotos.` : "Quedaron bien."; } rehacer();
  }
  function despedir() { dejarClase(); baila = 0; pinta = null; Mu.fijar(null); const q = persona(); q.p.sentir("amor", 2600); voz("amor"); q.va = [B.x + 20, B.z + 74]; fase = "camina"; t0 = performance.now(); mostrar(final(), "globo"); if (!v.propia && v.regalo !== null) guarda("amigovo.debe", { n: v.n }); }
  async function compartir() { try { if (navigator.share) return await navigator.share({ text: texto(), url: enlace }); await navigator.clipboard.writeText(enlace); aviso("Enlace copiado.", "Pégalo donde quieras."); } catch (x) { if (x.name !== "AbortError") { document.querySelector(".vi-e")?.select(); aviso("No se pudo copiar solo.", "Cópialo del recuadro."); } } }
  return {
    tarjeta, llegar, sacarFoto, get jugando() { return !!pinta; }, get baila() { return baila; }, get aqui() { return !!persona(); }, get viaja() { return fase === "llega"; }, abrir: () => mostrar(tarjeta(), "globo"), dejar() { enlace = ""; }, dejarClase,
    clic(d) {
      if (d.vn) repetir(+d.vn); if (d.vm) { cual = +d.vm; voz("tic"); rehacer(); } if (d.vr) { elegido = +d.vr; voz("tic"); rehacer(); } const a = d.v; if (!a) return;
      if (a === "mandar") { enlace = armarEnlace(!!debe()); fase = "sale"; t0 = performance.now(); g = w.piezas(); if (g) { pasajero = hacerPersonaje(g, mio); globo.add(pasajero.n); pasajero.n.position.y = 7; pasajero.sentir("feliz", 5000); } voz("nace"); rehacer(); }
      if (a === "compartir") { compartir(); guarda("amigovo.debe", null); } if (a === "otra") { enlace = ""; guarda("amigovo.debe", null); rehacer(); } if (a === "abrir") { abrirRegalo(); rehacer(); } if (a === "pinta") empezarPinta(); if (a === "foto") sacarFoto();
      if (a === "bailar") { baila = baila ? 0 : 1; Mu.fijar(baila ? "fiesta" : null); if (baila) { if (!v.hizo.baile) jugo("", 20); sube("baile", 12 + gen().energia * .08); jugado = gen().timidez >= 65 && v.hizo.baile === 1 ? `${esc(v.n)} se soltó un poco.` : gen().energia >= 70 ? `${esc(v.n)} no para.` : "Van al mismo ritmo."; persona().p.sentir("feliz", 3000); yo.p?.sentir("feliz", 3000); } rehacer(); } if (a === "aprender") pedirClase(); if (a === "dejar") { dejarClase(); rehacer(); } if (a === "canta") { const si = Mu.cual().fijada !== "visita"; baila = si ? 1 : 0; Mu.fijar(si ? "visita" : null); if (si) sube("canto", 8); if (si) persona().p.sentir("feliz", 3000); rehacer(); } if (a === "despedir") despedir(); if (a === "devolver") { enlace = ""; if (fase === "camina") subir(); w.irAlGlobo(); } if (a === "seguir") cerrar();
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
