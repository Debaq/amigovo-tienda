// Su casa por dentro: un cuarto que se decora con lo que ha ido encontrando, donde vive, recibe invitados y se le muestra a otros.
import * as T from "./lib/three.js";
import { ANCHO, HONDO, FILAS, CASILLA, ALTO, MUROS, PISOS, MUEBLES, INICIO, ficha, construir, cuarto, empacar, desempacar, cabe, pone, hueco, casillas, centro, talla, retratos } from "./interior.js";
import { INVENTOS, hechos, efectos } from "./inventos.js";
import { cargarLiviano, hacerPersonaje } from "./personaje.js";
import { codificar, decodificar } from "./diseno.js";
import { esc, lee, guarda, corazones, confeti, quienEs } from "./comun.js";
import { voz } from "./sonido.js";
import { vigilante, fina } from "./calidad.js";
import { TESOROS, anota, caracter, cuida, nacer, vida, jugo } from "./vida.js";
import { REGALOS } from "./regalos.js";
import { TIPOS, vividas } from "./epoca.js";
import { enmarcar, fotos, guardarFoto, verFoto } from "./album.js";
import { quien } from "./visitas.js";
import { lugar, musica as Mu } from "./lugar.js";
const $ = s => document.querySelector(s), entre = (v, a, b) => Math.max(a, Math.min(b, v)), PI = Math.PI, quieto = matchMedia("(prefers-reduced-motion: reduce)").matches, K = "amigovo.pieza";

// ---- De quién es la casa ----
const mio = decodificar(lee("amigovo.diseno", "") || ""), ajena = (() => { const m = /^#casa=([^.]+\.[^.]*)\.(.+)$/.exec(location.hash); if (!m) return null; const c = desempacar(m[1]), d = decodificar(m[2]); return c && d ? { c, d, codigo: m[2] } : null; })(), deOtro = ajena && !(mio && quien(codificar(mio)) === quien(ajena.codigo)) ? ajena : null;
if (mio) { mio.gen = caracter(mio.gen); nacer(); } const duena = deOtro?.d || mio, nombre = duena ? quienEs(duena) : "";
const revisada = g => { const c = { m: MUROS[g?.m] ? g.m : 0, p: PISOS[g?.p] ? g.p : 0, l: [] }; for (const x of g?.l || []) try { if (x[0][0] !== "f" || fotos().some(f => "f" + f.f === x[0])) pone(c, [...x]); } catch { } return c; };
const casa = deOtro ? deOtro.c : revisada(lee(K, null) || INICIO), graba = () => { if (!deOtro) guarda(K, casa); };

// ---- La escena ----
const lienzo = $("#cuarto"), caja = $("#tarjeta"); let R; try { R = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true }); } catch { caja.innerHTML = '<h1>Su casa por dentro</h1><p>Este equipo no puede mostrarla en 3D.</p>'; throw Error("sin 3D"); }
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; const mundo = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, 20, 5000), hemi = new T.HemisphereLight("#FFF8EE", "#C9A58C", 2.1), sol = new T.DirectionalLight("#FFE9C8", 2.1); sol.position.set(-230, 620, 560); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -380, right: 380, top: 420, bottom: -380, near: 100, far: 1500 }); sol.shadow.bias = -.0014; sol.shadow.normalBias = 1.6; mundo.add(hemi, sol, sol.target);
let base = null; function pintarCuarto() { if (base) { base.removeFromParent(); base.geometry.dispose(); base.material.dispose(); } base = cuarto(casa.m, casa.p); mundo.add(base); } pintarCuarto();
const puestas = new Map(), colocar = x => { const g = puestas.get(x[0]), c = centro(x); g.userData.muro(x[4]); g.position.set(...c); g.rotation.y = x[4] ? 0 : -x[3] * PI / 2; }; let noche = false;
function poner(x) { const g = construir(x[0], fotos().find(f => "f" + f.f === x[0])?.img); g.userData.x = x; mundo.add(g); puestas.set(x[0], g); g.userData.noche(noche); colocar(x); return g; } casa.l.forEach(poner);
function sacar(id) { const g = puestas.get(id); g.removeFromParent(); g.traverse(m => m.isMesh && (m.geometry.dispose(), m.material.dispose())); puestas.delete(id); casa.l = casa.l.filter(x => x[0] !== id); }
const marca = new T.Group(), franja = new T.MeshBasicMaterial({ color: "#FFC247", transparent: true, opacity: .75, depthWrite: false }), lados = Array.from({ length: 4 }, () => { const m = new T.Mesh(new T.BoxGeometry(1, 1, 1), franja); marca.add(m); return m; }); marca.visible = false; mundo.add(marca);
let tope = fina; const calidad = vigilante({ sombras(n) { R.shadowMap.autoUpdate = false; if (n === 2) sol.castShadow = false; }, nitidez(n) { tope = n; medir(); } });
function medir() { // el cuarto entero queda a la vista, sobre la tarjeta
  const w = innerWidth, h = innerHeight, lado = w >= 860, anchoL = lado ? w - 424 : w, t = caja.hidden || lado ? 0 : Math.min(h * .56, caja.offsetHeight + 22), libre = Math.max(h * .36, h - t - 64), cs = Math.tan(cam.fov * PI / 360); R.setPixelRatio(Math.min(devicePixelRatio, tope)); R.setSize(w, h, false); cam.aspect = w / h; const d = Math.max(500 * w / anchoL / (2 * cs * cam.aspect), 455 * h / libre / (2 * cs)) + HONDO * CASILLA / 2;
  cam.position.set(0, 150 + d * .3, d * .96); cam.lookAt(0, 128, -60); cam.setViewOffset(w, h, Math.round((w - anchoL) / 2), Math.round((h / 2) - (64 + libre / 2)), w, h); cam.updateProjectionMatrix();
} addEventListener("resize", medir); new ResizeObserver(medir).observe(caja);

// ---- Quienes están adentro ----
let G = null, yo = null, otro = null; const ocupadas = () => new Set(casa.l.flatMap(casillas).filter(k => k[0] === "p").map(k => k.slice(1))), deCasilla = (x, y) => [(x + .5 - ANCHO / 2) * CASILLA, (y + .5 - HONDO / 2) * CASILLA], aCasilla = (X, Z) => [entre(Math.floor(X / CASILLA + ANCHO / 2), 0, ANCHO - 1), entre(Math.floor(Z / CASILLA + HONDO / 2), 0, HONDO - 1)];
function camino(de, meta) { // por las casillas libres hasta la primera que sirva
  const o = ocupadas(), ini = de.join(), vino = new Map([[ini, null]]), cola = [de]; while (cola.length) { const [x, y] = cola.shift(); if (meta(x, y) && !o.has(`${x},${y}`)) { const l = []; for (let k = `${x},${y}`; k; k = vino.get(k)) l.unshift(k.split(",").map(Number)); return l; } for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + c, k = `${X},${Y}`; if (X < 0 || Y < 0 || X >= ANCHO || Y >= HONDO || vino.has(k) || o.has(k) && !o.has(`${x},${y}`)) continue; vino.set(k, `${x},${y}`); cola.push([X, Y]); } } return null;
}
function persona(d, X, Z) { const p = hacerPersonaje(G, d); p.n.scale.setScalar(.86); mundo.add(p.n); return { p, x: X, z: Z, a: 0, va: [], al: null, prox: performance.now() + 3500 }; }
function mandar(q, meta, al) { const l = camino(aCasilla(q.x, q.z), meta); if (!l) { al?.(false); return false; } q.va = l.slice(l.length > 1 ? 1 : 0).map(c => deCasilla(...c)); q.al = al || null; return true; }
function alLado(q, x, al) { // se para junto a una cosa
  const s = new Set(casillas(x).map(k => k.slice(1))), otraC = q === yo ? otro : yo, oc = otraC ? aCasilla(...(otraC.va.at(-1) || [otraC.x, otraC.z])).join() : "", F = ficha(x[0]); return mandar(q, (a, b) => `${a},${b}` !== oc && (x[4] ? b <= 1 + (ocupadas().size > 24) && Math.abs(a - x[1] - (F.w - 1) / 2) <= 1 : F.plano ? s.has(`${a},${b}`) : [[0, 1], [1, 0], [-1, 0], [0, -1]].some(([u, v]) => s.has(`${a + u},${b + v}`))), al);
}
const libre = q => { const o = ocupadas(), c = aCasilla(q.x, q.z); if (o.has(c.join())) { const l = camino(c, () => true); if (l) { [q.x, q.z] = deCasilla(...l.at(-1)); } q.va = []; } };
function mirarHacia(q, x) { const [X, , Z] = centro(x); q.mira = entre(Math.atan2(X - q.x, Z - q.z), -1.9, 1.9) * .6; }

// ---- Usar las cosas ----
const Ef = efectos(mundo, quieto);
let dormido = 0; function apagar(v) { noche = v; document.body.classList.toggle("apagada", v); puestas.forEach(g => g.userData.noche(v)); }
const H = { m0: "sueno", m5: "calma", m2: "feliz", m9: "feliz", mc: "sorpresa", me: "calma", mf: "sorpresa", ma: "travieso" };
function usar(x) {
  const id = x[0], F = ficha(id), g = puestas.get(id); g.userData.brinca = 1; if (id === "m1") { voz("tic"); apagar(!noche); return; } if (F.k === "f") { const f = fotos().find(f => "f" + f.f === id); if (f) verFoto(f.img, f.n, { f: f.f, alBorrar() { sacar(id); graba(); if (modo === "decora") pintar(); } }); return; }
  if (id === "m6") { const l = Object.keys(Mu.CANCIONES).filter(k => k !== "visita" && k !== "fiesta"), k = l[(l.indexOf(Mu.cual().k) + 1) % l.length]; Mu.encender(true); Mu.fijar(k); decir("En la radio", `${Mu.CANCIONES[k].n}.`); baila = performance.now() + 9000; return; }
  if (F.k === "i") { Ef.usa(F.i, { en: () => [yo?.x || 0, 0, yo?.z || 0, yo?.a || 0], radio: 70, techo: 95, avisa: decir, llama() { const [n, t] = [["Pingu", "Pregunta si ahí hay hielo."], ["Chispa", "Dice que no fue. Nadie le preguntó nada."], ["Brote", "Contestó, pero no dijo nada."], ["Tuerca", "Colgó a los sesenta segundos exactos."], ["Yema", "Se ríe y pasa el teléfono."]][Math.floor(Math.random() * 5)]; voz("nombre", n); return [`Contestó ${n}.`, t]; }, corre() { let k = 0; const va = () => { if (Ef.activo !== 3 || k++ > 9) return; if (!mandar(yo, (() => { const a = Math.floor(Math.random() * ANCHO), b = Math.floor(Math.random() * HONDO); return (x, y) => Math.abs(x - a) + Math.abs(y - b) < 2; })(), va)) return; }; yo && va(); } }); yo?.p.sentir("feliz", 2200); if (yo) yo.prox = performance.now() + 9000; if (F.i === 7 && yo) mandar(yo, (x, y) => Math.abs(x - aCasilla(yo.x, yo.z)[0]) > 2); return; }
  if (id === "mg") { [0, 1, 2, 4].forEach((n, i) => setTimeout(() => Mu.tocarEncima(n, "piano"), i * 230)); } else voz("tic");
  if (F.k === "t") decir(F.n, vida()?.tesoros[F.i] > 1 && !deOtro ? `${esc(nombre)} ha encontrado ${vida().tesoros[F.i]}.` : `La encontró ${esc(nombre)} en la isla.`.replace("La", /^una /.test(TESOROS[F.i]) ? "La" : "Lo")); if (F.k === "e") decir(F.n, deOtro ? `${esc(nombre)} estuvo ahí.` : "Lo armaron juntos en la isla."); if (F.k === "r") { const de = !deOtro && lee("amigovo.visitas", []).find(v => v.r === F.i); decir(F.n, de ? `Lo trajo ${esc(de.n)}.` : "Se lo trajo una visita."); } if (id === "m7") decir(new Date().toLocaleTimeString("es-CL", { hour: "numeric", minute: "2-digit" }), "Está a la hora.");
  if (!yo) return; yo.prox = performance.now() + 11000; alLado(yo, x, ok => { if (ok === false) return; mirarHacia(yo, x); const c = H[id] || (F.k === "e" ? "feliz" : "sorpresa"); yo.p.sentir(c, c === "sueno" ? 7000 : 2600, c !== "sueno" && c !== "calma"); if (id === "m0") { dormido = performance.now() + 7000; apagar(true); voz("bostezo"); Mu.bajar(6, .5); if (!deOtro) cuida("s", 60); setTimeout(() => apagar(false), 7000); } else if (c === "feliz") voz("feliz"); });
}
let baila = 0, calla; function decir(a, b) { const n = $("#aviso"); n.innerHTML = `<b>${a}</b><span>${b}</span>`; n.classList.add("ya"); clearTimeout(calla); calla = setTimeout(() => n.classList.remove("ya"), 4200); }

// ---- El invitado: recorre la casa y dice lo que piensa ----
const conocidos = () => { const s = new Set(); return lee("amigovo.visitas", []).toReversed().filter(v => { const k = quien(v.c); if (s.has(k)) return false; s.add(k); return true; }); };
let tour = null, dicho = "";
function invitar(codigo) {
  const d = decodificar(codigo); if (!d || !G || otro) return; const n = quienEs(d); otro = persona(d, CASILLA * 2.5, HONDO * CASILLA / 2 + 90); otro.n = n; otro.prox = Infinity; voz("nombre", n); otro.p.sentir("feliz", 1800); yo?.p.sentir("feliz", 1800); dicho = "Pasó a mirar."; modo = "casa"; pintar();
  const suyas = x => { const F = ficha(x[0]); if (F.k === "f") { const t = fotos().find(f => "f" + f.f === x[0])?.n || ""; return t.includes(n) ? [0, "Se encontró en la foto y no se movió de ahí."] : [2, "Miró la foto de cerca."]; } if (F.k === "r" && lee("amigovo.visitas", []).some(v => v.r === F.i && quien(v.c) === quien(codigo))) return [0, `Vio que ${esc(nombre)} guardó su regalo.`]; return [(F.k === "m" ? 3 : 1.5) + Math.random() * 2, F.dice]; };
  const l = casa.l.map(x => ({ x, s: suyas(x) })).sort((a, b) => a.s[0] - b.s[0]).slice(0, 4).reverse(), q = otro; tour = { l, i: 0 };
  const sigue = () => { if (otro !== q) return; if (tour.i >= l.length) { dicho = l.length < 3 ? "Dice que a la casa le faltan cosas." : casa.l.length > 14 ? "Dice que se quedaría a vivir aquí." : "Dice que es una buena casa."; q.p.sentir(l.length < 3 ? "calma" : "amor", 3000); voz(l.length < 3 ? "tic" : "amor"); tour.fin = true; if (!deOtro && !(mio && quien(codigo) === quien(codificar(mio)))) { const a = lee("amigovo.amigos", {}), k = quien(codigo), hoy = new Date().toDateString(), ya = lee("amigovo.invitados", {}); if (ya[k] !== hoy) { guarda("amigovo.amigos", { ...a, [k]: Math.min(100, (a[k] || 30) + 8) }); guarda("amigovo.invitados", { ...ya, [k]: hoy }); jugo(`Le mostró su casa a ${esc(n)}.`, 25); } } q.prox = performance.now() + 5000; pintar(); return; }
    const { x, s } = l[tour.i++]; if (!casa.l.includes(x)) return sigue(); const pasa = () => { if (otro !== q) return; mirarHacia(q, x); q.p.sentir(s[0] === 0 ? "amor" : ["sorpresa", "feliz"][tour.i % 2], 2400, s[0] === 0); voz(s[0] === 0 ? "amor" : "feliz"); const g = puestas.get(x[0]); if (g) g.userData.brinca = 1; dicho = s[1]; if (modo === "casa") pintar(); setTimeout(sigue, 3300); }; alLado(q, x, ok => ok === false ? setTimeout(pasa, 300) : pasa()); }; setTimeout(sigue, 1900);
}
function despedir() { const q = otro; if (!q) return; q.p.sentir("feliz", 3000); voz("feliz"); otro = null; tour = null; q.sale = true; saliendo = q; q.va = [[q.x, HONDO * CASILLA / 2 + 120]]; q.al = () => { q.p.quitar(); saliendo = null; }; dicho = `${esc(q.n)} se fue contento.`; pintar(); } let saliendo = null;

// ---- La tarjeta ----
let modo = "casa", hoja = "m", elegida = null, enlace = ""; const bot = (a, t, f = 0) => `<button class="boton ${f ? "f" : "b"}" data-p="${a}">${t}</button>`;
function pintar(foco) {
  if (!duena) { caja.innerHTML = '<h1>Una casa vacía</h1><p>Aquí va a vivir el tuyo. Primero búscalo.</p><div class="ta-b"><a class="boton f" href="crear.html?nuevo">Buscar mi huevo</a></div>'; return; }
  const f = document.activeElement?.closest?.("#tarjeta") && Object.entries(document.activeElement.dataset)[0], rueda = caja.querySelector(".pz-l")?.scrollLeft; caja.innerHTML = modo === "decora" ? decora() : modo === "invita" ? `<h1>¿A quién invitan?</h1><div class="ta-g">${conocidos().slice(0, 8).map((v, i) => `<button data-i="${i}">${esc(v.n)}</button>`).join("")}</div><div class="ta-b">${bot("volver", "Volver")}</div>` : modo === "manda" ? `<h1>Muestra su casa</h1><p>Quien abra el enlace entra a verla. Las fotos no viajan.</p><input class="vi-e" readonly value="${esc(enlace)}" aria-label="Enlace de la casa"><div class="ta-b">${bot("compartir", navigator.share ? "Compartir" : "Copiar enlace", 1)}<a class="boton b" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Pasa a ver la casa de ${nombre}: ${enlace}`)}">WhatsApp</a>${bot("volver", "Volver")}</div><p class="ta-n" role="status"></p>`
    : deOtro ? `<h1>La casa de ${esc(nombre)}</h1><p role="status">${dicho || `${esc(nombre)} te abrió la puerta. Toca las cosas.`}</p><div class="ta-b">${mio ? otro ? "" : bot("entra", `Entrar con ${esc(quienEs(mio))}`, 1) : '<a class="boton f" href="crear.html?nuevo">Buscar mi huevo</a>'}${bot("foto", "Sacar una foto")}<a class="boton b" href="${mio ? "pieza.html" : "index.html"}">${mio ? "Ir a mi casa" : "Ver la isla"}</a></div>`
    : `<h1>${otro ? `${esc(otro.n)} está de visita` : `La casa de ${esc(nombre)}`}</h1><p role="status">${dicho || "Toca las cosas para usarlas."}</p><div class="ta-b">${bot("decorar", "Decorar", 1)}${otro ? bot("despide", "Despedirse") : conocidos().length ? bot("invitar", "Invitar a alguien") : ""}${bot("foto", "Sacar una foto")}${bot("mandar", "Mostrarla")}</div>`;
  if (f) caja.querySelector(`[data-${f[0]}="${f[1]}"]`)?.focus({ preventScroll: true }); if (foco) { const t = caja.querySelector("h1,h2"); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); } } const s = caja.querySelector(".pz-l"); if (s && rueda) s.scrollLeft = rueda; const p = caja.querySelector(".pz-t [aria-pressed=true]"); if (p) p.parentNode.scrollLeft = p.offsetLeft - p.parentNode.offsetLeft - 40;
}
const HOJAS = [["m", "Muebles"], ["t", "Tesoros"], ["e", "Épocas"], ["i", "Inventos"], ["r", "Regalos"], ["f", "Fotos"], ["c", "Colores"]], FALTA = { i: "Se hacen en el taller, juntando dos tesoros.", e: "Completa una época en la isla y su recuerdo aparece aquí.", r: "Aquí quedan los regalos que traen las visitas.", f: "Sácate fotos en la isla y cuélgalas aquí." };
function disponibles() { // [id, nombre, lo que falta]
  const v = vida(); if (hoja === "m") return MUEBLES.map((m, i) => ["m" + i.toString(36), m.n, v.dias >= m.dias ? "" : `Con ${m.dias} ${m.dias === 1 ? "día" : "días"}`]); if (hoja === "t") return TESOROS.map((t, i) => ["t" + i.toString(36), ficha("t" + i.toString(36)).n, v.tesoros[i] ? "" : "Falta"]).sort((a, b) => !!a[2] - !!b[2]);
  if (hoja === "i") return hechos().l.toSorted().map(i => ["i" + i, INVENTOS[i].n, ""]); if (hoja === "e") return vividas().map(x => { const id = `e${TIPOS.indexOf(x.tipo)}.${x.anos}`; return [id, ficha(id).n, ""]; }); if (hoja === "r") return [...new Set(lee("amigovo.visitas", []).map(x => x.r))].sort().map(r => ["r" + r, REGALOS[r][1], ""]); return hoja === "f" ? fotos().map(f => ["f" + f.f, esc(f.n), ""]) : [];
}
function decora() {
  const x = elegida && casa.l.find(q => q[0] === elegida), F = x && ficha(x[0]), l = disponibles(); return `<div class="pz-b">${x ? `<b>${F.n}</b>${!x[4] ? '<button class="boton b" data-p="girar">Girar</button>' : ""}<button class="boton b" data-p="guardar">Guardar</button>` : "<b>Arrastra las cosas</b>"}<button class="boton f" data-p="listo">Listo</button></div><div class="pz-t" role="group" aria-label="Qué poner" style="margin-top:8px">${HOJAS.map(([k, n]) => `<button data-hoja="${k}" aria-pressed="${hoja === k}">${n}</button>`).join("")}</div>${hoja === "c" ? `<div class="pz-l">${MUROS.map(([n, c], i) => `<button data-muro="${i}" aria-pressed="${casa.m === i}"><i style="background:${c}"></i>${n}</button>`).join("")}${PISOS.map(([n, c, e], i) => `<button data-piso="${i}" aria-pressed="${casa.p === i}"><i style="background:repeating-linear-gradient(90deg,${c} 0 12px,${e} 12px 24px)"></i>${n}</button>`).join("")}</div>` : l.length ? `<div class="pz-l">${l.map(([id, n, no]) => `<button data-c="${id}" aria-pressed="${puestas.has(id)}" ${no ? "disabled" : ""}><img src="${mini(id)}" alt="">${no || n}</button>`).join("")}</div>` : `<p class="ta-n">${FALTA[hoja]}</p>`}${hoja === "i" && mio ? '<p class="ta-n"><a href="taller.html">Ir al taller</a></p>' : ""}`;
}
let pendiente = false; const retrato = retratos(R, lienzo, () => pendiente = true), mini = id => id[0] === "f" ? fotos().find(f => "f" + f.f === id).img : retrato(id);
const mostrarCasa = () => { enlace = `${location.origin}${location.pathname}#casa=${empacar(casa)}.${codificar(mio)}`; modo = "manda"; pintar(true); };
caja.onclick = async e => {
  const b = e.target.closest("button"), d = b?.dataset; if (!d) return; const a = d.p;
  if (d.hoja) { hoja = d.hoja; voz("tic"); pintar(); caja.querySelector(`[data-hoja=${hoja}]`).scrollIntoView({ inline: "nearest", block: "nearest" }); } if (d.muro || d.piso) { d.muro ? casa.m = +d.muro : casa.p = +d.piso; pintarCuarto(); graba(); voz("tic"); pintar(); }
  if (d.c) { if (puestas.has(d.c)) elegir(d.c); else { const x = hueco(casa, d.c); if (!x || !pone(casa, x)) { voz("no"); decir("No cabe.", "Guarda algo primero."); return; } const g = poner(x); g.userData.brinca = 1; elegir(d.c); graba(); voz("crac"); [yo, otro].forEach(q => q && libre(q)); yo?.p.sentir("feliz", 1500); } }
  if (d.i) { invitar(conocidos()[+d.i].c); } if (!a) return; voz("tic");
  if (a === "decorar") { modo = "decora"; dicho = ""; pintar(); } if (a === "listo") { modo = "casa"; elegir(null); pintar(true); if (!lee("amigovo.decoro", 0)) { guarda("amigovo.decoro", 1); anota("Arreglaron la casa por dentro."); } } if (a === "volver") { modo = "casa"; pintar(true); } if (a === "invitar") { modo = "invita"; pintar(true); } if (a === "despide") despedir(); if (a === "mandar") mostrarCasa(); if (a === "foto") sacarFoto(); if (a === "entra") invitar(codificar(mio));
  if (a === "guardar" && elegida) { sacar(elegida); elegir(null); graba(); } if (a === "girar") girar();
  if (a === "compartir") { const s = caja.querySelector("[role=status]"); try { if (navigator.share) return await navigator.share({ text: `Pasa a ver la casa de ${nombre}:`, url: enlace }); await navigator.clipboard.writeText(enlace); s.textContent = "Enlace copiado."; } catch (x) { if (x.name !== "AbortError") { caja.querySelector(".vi-e").select(); s.textContent = "Cópialo del recuadro."; } } }
};
function girar() { const x = casa.l.find(q => q[0] === elegida); if (!x || x[4]) return; for (let i = 1; i < 4; i++) for (const [u, v] of [[0, 0], [-1, 0], [0, -1], [1, 0], [0, 1], [-1, -1]]) { const y = [x[0], x[1] + u, x[2] + v, (x[3] + i) % 4, 0]; if (cabe({ l: casa.l.filter(q => q !== x) }, y)) { mover(x, y); return; } } voz("no"); }
function mover(x, y) { x.splice(0, 5, ...y); colocar(x); marcar(); graba(); [yo, otro].forEach(q => q && libre(q)); }
function elegir(id) { elegida = id; marcar(); if (modo === "decora") pintar(); }
function marcar() { const x = elegida && casa.l.find(q => q[0] === elegida); marca.visible = !!x; if (!x) return; const [a, d] = talla(ficha(x[0]), x[4] ? 0 : x[3]), W = a * CASILLA, D = d * (x[4] ? 66 : CASILLA), [X, Y, Z] = centro(x); marca.position.set(X, x[4] ? Y : 4.5, x[4] ? Z + 2 : Z); marca.rotation.x = x[4] ? PI / 2 : 0; lados.forEach((m, i) => { const h = i < 2; m.scale.set(h ? W : 4, 2, h ? 4 : D); m.position.set(h ? 0 : (i === 2 ? -W / 2 : W / 2), 0, h ? (i ? D / 2 : -D / 2) : 0); }); }

// ---- Manos ----
const ray = new T.Raycaster(), P = new T.Vector2(); let dedo = null; const apunta = e => { P.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(P, cam); return ray.ray; };
const tocada = e => { apunta(e); const h = ray.intersectObjects([...puestas.values()], true).find(h => h.object.visible); let o = h?.object; while (o && !o.userData.x) o = o.parent; return o?.userData.x; };
const donde = e => { const r = apunta(e), o = r.origin, d = r.direction, t = -o.y / d.y, D = HONDO * CASILLA / 2, X = o.x + d.x * t, Z = o.z + d.z * t; if (t > 0 && Z > -D) return { w: 0, X, Z }; const u = (-D - o.z) / d.z; return { w: 1, X: o.x + d.x * u, Y: o.y + d.y * u }; };
lienzo.addEventListener("pointerdown", e => { if (!duena) return; lienzo.setPointerCapture?.(e.pointerId); const x = tocada(e); dedo = { x0: e.clientX, y0: e.clientY, x, va: false }; if (modo === "decora" && x) { if (elegida !== x[0]) { elegir(x[0]); voz("tic"); } const p = donde(e), c = centro(x); dedo.dx = p.w === x[4] ? p.X - c[0] : 0; dedo.dz = p.w === 0 && !x[4] ? p.Z - c[2] : 0; dedo.dy = p.w && x[4] ? p.Y - c[1] : 0; } });
lienzo.addEventListener("pointermove", e => {
  if (!dedo || modo !== "decora" || !dedo.x) return; if (!dedo.va && Math.hypot(e.clientX - dedo.x0, e.clientY - dedo.y0) < 8) return; dedo.va = true; const x = dedo.x, F = ficha(x[0]), p = donde(e); if (F.en === "p" && p.w || F.en === "m" && !p.w) { if (F.en === "m") return; p.w = 0; p.Z = -HONDO * CASILLA / 2 + 10; } const mismo = p.w === x[4], [a, d] = talla(F, p.w ? 0 : x[3]);
  const cx = Math.round((p.X - (mismo ? dedo.dx : 0)) / CASILLA + ANCHO / 2 - a / 2), cy = p.w ? Math.round((ALTO - 46 - (p.Y - (mismo ? dedo.dy : 0))) / 66 + .5 - d / 2) : Math.round((p.Z - (mismo ? dedo.dz : 0)) / CASILLA + HONDO / 2 - d / 2), y = [x[0], entre(cx, 0, ANCHO - a), entre(cy, 0, (p.w ? FILAS : HONDO) - d), p.w ? 0 : x[3], p.w]; if (y.join() !== x.join() && cabe({ l: casa.l.filter(q => q !== x) }, y)) { if (!mismo) dedo.dx = dedo.dy = dedo.dz = 0; mover(x, y); voz("tic"); }
});
addEventListener("pointerup", e => {
  const d = dedo; dedo = null; if (!d || d.va || Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 12) return; if (modo === "decora") { if (!d.x && elegida) elegir(null); return; } apunta(e); const V = new T.Vector3(); for (const q of [yo, otro]) if (q && ray.ray.distanceToPoint(V.set(q.x, 44, q.z)) < 36) { q.p.sentir("amor", 2200); voz("amor"); corazones(e.clientX, e.clientY, 7); if (q === yo && !deOtro) cuida("c", 20); return; }
  if (d.x) return usar(d.x); const p = donde(e); if (yo && !p.w && Math.abs(p.X) < ANCHO * CASILLA / 2 && p.Z < HONDO * CASILLA / 2) { const [a, b] = aCasilla(p.X, p.Z); yo.prox = performance.now() + 8000; mandar(yo, (x, y) => x === a && y === b); }
}); addEventListener("pointercancel", () => dedo = null);
addEventListener("keydown", e => { if (modo !== "decora" || !elegida || document.querySelector("dialog[open]") || document.activeElement !== lienzo) return; const x = casa.l.find(q => q[0] === elegida), m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (m) { e.preventDefault(); const y = [x[0], x[1] + m[0], x[2] + m[1], x[3], x[4]]; if (cabe({ l: casa.l.filter(q => q !== x) }, y)) mover(x, y); } if (e.key === "r") girar(); if (e.key === "Delete") { sacar(elegida); elegir(null); graba(); } });

// ---- La foto ----
function sacarFoto() {
  const W = 1080, H = 1160, t = performance.now() / 1000, de = [yo, otro].filter(Boolean), o = ocupadas(); marca.visible = false; de.forEach(q => { q.p.sentir("feliz", 4000, false); q.p.n.position.set(q.x, 0, q.z); q.p.n.rotation.y = 0; q.p.mover(t, 0, 0, null, true); }); R.setPixelRatio(1); R.setSize(W, H, false); cam.clearViewOffset(); cam.aspect = W / H; cam.position.set(0, 370, 985); cam.lookAt(0, 138, -40); cam.updateProjectionMatrix(); R.shadowMap.needsUpdate = true; R.render(mundo, cam);
  const n = otro ? `${nombre} y ${otro.n} en casa` : `La casa de ${nombre}`, img = enmarcar(lienzo, n, noche ? ["#171B45", "#5B4C8F"] : ["#F7C9A8", "#FFF1DC"]); medir(); voz("crac"); verFoto(img, n, { nota: "Queda guardada en el álbum." }); guardarFoto(img, n).then(si => { if (!si) $("#foto-v p").textContent = "No cupo en el álbum. Guárdala aquí."; });
}

// ---- Cuadro a cuadro ----
let ant = performance.now();
function paso(q, t, dt, real, beat) {
  let anda = 0; if (q.va.length) { anda = 1; let m = 165 * real * (q === yo ? Ef.rapido() : 1); while (m > 0 && q.va.length) { const [X, Z] = q.va[0], dx = X - q.x, dz = Z - q.z, l = Math.hypot(dx, dz); if (l <= m) { q.x = X; q.z = Z; m -= l; q.va.shift(); } else { q.x += dx / l * m; q.z += dz / l * m; m = 0; } if (l > 1) q.hacia = Math.atan2(dx, dz); } q.mira = 0; if (!q.va.length) { const f = q.al; q.al = null; f?.(true); } }
  let d = (q.va.length ? q.hacia : q.mira || 0) - q.a; d -= Math.round(d / (PI * 2)) * PI * 2; q.a += d * (1 - Math.exp(-dt * 9)); q.p.n.position.set(q.x, q === yo ? Ef.alto() : 0, q.z); q.p.n.rotation.y = q.a; q.p.mover(t, dt, anda, beat, quieto, performance.now() < baila && !q.va.length ? 1 : 0);
}
function cuadro(ms) {
  requestAnimationFrame(cuadro); if (document.hidden) { ant = ms; return; } const real = Math.min(.5, (ms - ant) / 1000), dt = Math.min(.1, real), t = ms / 1000, pul = Mu.pulso(), beat = pul ? pul.f : null; calidad.cuadro(ms - ant); if (calidad.toca()) R.shadowMap.needsUpdate = true; ant = ms; if (pendiente) { pendiente = false; medir(); R.shadowMap.needsUpdate = true; }
  for (const q of [yo, otro, saliendo]) { if (!q) continue; if (!q.va.length && ms > q.prox && ms > dormido && modo !== "decora") { q.prox = ms + 6500 + Math.random() * 6000; const x = casa.l[Math.floor(Math.random() * casa.l.length)]; if (x) alLado(q, x, ok => { if (ok) { mirarHacia(q, x); q.p.sentir(["feliz", "calma", "sorpresa"][Math.floor(Math.random() * 3)], 1900, false); } }); } paso(q, t, dt, real, beat); }
  Ef.cuadro(t, real); for (const g of puestas.values()) { if (!quieto) g.userData.mueve(t, dt, quieto); if (g.userData.brinca > 0) { g.userData.brinca = Math.max(0, g.userData.brinca - dt * 2.4); const s = quieto ? 0 : Math.sin(g.userData.brinca * PI * 2) * .07 * g.userData.brinca; g.scale.set(1 - s * .6, 1 + s, 1 - s * .6); } } franja.opacity = .6 + Math.sin(t * 5) * .2;
  hemi.intensity += ((noche ? .95 : 2.1) - hemi.intensity) * .08; sol.intensity += ((noche ? .35 : 2.1) - sol.intensity) * .08; R.render(mundo, cam);
}
pintar(); medir(); requestAnimationFrame(cuadro); lugar("casa", $("#sonido")); addEventListener("hashchange", () => location.reload());
if (duena) cargarLiviano().then(g => { G = g; yo = persona(duena, ...deCasilla(3, 3)); libre(yo); yo.p.sentir("feliz", 2000); let inv = null; try { inv = sessionStorage.getItem("amigovo.invitado"); sessionStorage.removeItem("amigovo.invitado"); } catch { } if (inv && !deOtro && mio) setTimeout(() => invitar(inv), 900); }).catch(e => console.error(e));
window.__p = { Ef, casa, puestas, get yo() { return yo; }, get otro() { return otro; }, get modo() { return modo; }, usar, invitar, get enlace() { return enlace; }, pantalla(x, y, z) { const v = new T.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, centro, info: () => ({ ms: Math.round(calidad.ms), tri: R.info.render.triangles, dib: R.info.render.calls }) };
