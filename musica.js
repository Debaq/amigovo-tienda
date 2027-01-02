// La música de toda la web. Nada está grabado: los instrumentos se fabrican aquí y las canciones están escritas en canciones.js.
import { CANCIONES, MUSICOS } from "./canciones.js";
import { contexto } from "./sonido.js";
const lee = (a, k, x) => { try { return JSON.parse(a.getItem(k)) ?? x; } catch { return x; } }, guarda = (a, k, v) => { try { a.setItem(k, JSON.stringify(v)); } catch { } };
const SEMI = [0, 2, 4, 5, 7, 9, 11], TIPOS = { "": [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9] }, RAIZ = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

// ---- Leer las canciones ----
export function notaDe(s) { const m = /^(\d+)([#b]?)$/.exec(s), g = +m[1] - 1; return 60 + SEMI[g % 7] + 12 * Math.floor(g / 7) + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); }
export function acordeDe(s) { const m = /^([A-G])(.*)$/.exec(s); return { r: RAIZ[m[1]], t: TIPOS[m[2]] }; }
export function linea(txt) { // -> por compás, [paso, símbolo, largo]
  return txt.split("|").map(c => { const t = c.trim().split(/\s+/), l = []; t.forEach((s, i) => { if (s === "-") { if (l.length && !l.at(-1).fin) l.at(-1)[2]++; } else if (s === ".") { if (l.length) l.at(-1).fin = true; } else l.push([i, s, 1]); }); l.pasos = t.length; return l; });
}
const LISTAS = {};
export function preparar(k) {
  if (LISTAS[k]) return LISTAS[k]; const c = CANCIONES[k], P = c.div * c.pulsos;
  const sec = Object.fromEntries(Object.entries(c.sec).map(([n, s]) => [n, { ac: s.ac.split(" ").map(b => b.split(".").map(acordeDe)), mel: linea(s.mel) }]));
  const voces = Object.fromEntries(Object.entries(c.voces).map(([n, v]) => [n, v.p && n !== "bat" ? { ...v, l: linea(v.p)[0] } : v]));
  const forma = c.forma.map(f => { const [s, ...con] = f.split(" "); return { s, con }; }), comp = []; forma.forEach((f, v) => sec[f.s].ac.forEach((_, j) => comp.push({ ...f, j, v })));
  return LISTAS[k] = { ...c, k, P, sec, voces, forma, comp };
}

// ---- Instrumentos ----
const NIVEL = .4; let C, salida, eco, antena, estatica, aire = [1, 0], vol = lee(localStorage, "amigovo.volumen", .7), activa = lee(localStorage, "amigovo.musica", true);
const hz = m => 440 * 2 ** ((m - 69) / 12), ruidos = {}, cuerdas = new Map();
function ruido(seg = 1) { return ruidos[seg] ||= (() => { const b = C.createBuffer(1, C.sampleRate * seg, C.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; return b; })(); }
function sobre(t, d, v, at, out, sal = .06) { const g = C.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.setTargetAtTime(0, t + Math.max(at, d), sal); g.connect(out); return g; }
const cae = (t, v, d, out, at = .003) => { const g = C.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(v * .001, t + d); g.connect(out); return g; };
function osc(tipo, f, t, fin, out, det = 0) { const o = C.createOscillator(); o.type = tipo; o.frequency.value = f; o.detune.value = det; o.connect(out); o.start(t); o.stop(fin); return o; }
function filtro(tipo, f, q, out) { const b = C.createBiquadFilter(); b.type = tipo; b.frequency.value = f; b.Q.value = q; b.connect(out); return b; }
function vibrato(o, t, fin, hondo, r = 5.2, tarda = .25) { const l = C.createOscillator(), g = C.createGain(); l.frequency.value = r; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(hondo, t + tarda + .2); l.connect(g).connect(o.detune); l.start(t); l.stop(fin); }
function soplo(t, d, v, tipo, f, q, out) { const s = C.createBufferSource(); s.buffer = ruido(); s.connect(filtro(tipo, f, q, cae(t, v, d, out))); s.start(t, Math.random() * .5); s.stop(t + d + .02); }
function pulsada(m, brillo) { // cuerda pulsada de verdad: un ruido que da vueltas y se va apagando
  const k = m + "/" + brillo; if (cuerdas.has(k)) return cuerdas.get(k); const sr = C.sampleRate, f = hz(m), N = sr / f - .5, n = Math.floor(N), fr = N - n, L = Math.floor(sr * 1.5), b = C.createBuffer(1, L, sr), y = b.getChannelData(0), z = new Float32Array(n + 2); let p = 0, ant = 0, max = 0;
  for (let i = 0; i < n; i++) { p += ((Math.random() * 2 - 1) - p) * brillo; z[i] = p; } const med = z.reduce((a, x) => a + x, 0) / n; for (let i = 0; i < L; i++) { const a = i < n ? z[i] - med : 0, r = i > n ? (y[i - n] * (1 - fr) + y[i - n - 1] * fr) : 0; const v = a + .9965 * (.5 * r + .5 * ant); ant = r; y[i] = v; max = Math.max(max, Math.abs(v)); }
  for (let i = 0; i < L; i++) y[i] *= .9 / max * Math.min(1, (L - i) / (sr * .1)); cuerdas.set(k, b); return b;
}
const pulsa = (brillo, corto) => (t, m, d, v, o) => { const s = C.createBufferSource(), g = C.createGain(), x = corto || Math.max(.35, d + .25); s.buffer = pulsada(m, brillo); g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t + x * .7, x * .18); s.connect(g).connect(o); s.start(t); s.stop(t + Math.min(1.5, x * 1.8)); };
const INST = {
  kalimba: (t, m, d, v, o) => { const f = hz(m), g = cae(t, v * .5, 1.3, o); osc("sine", f, t, t + 1.35, g); osc("sine", f * 2.01, t, t + .5, cae(t, v * .1, .45, o)); osc("sine", f * 5.4, t, t + .1, cae(t, v * .09, .08, o)); },
  cajita: (t, m, d, v, o) => { const f = hz(m + 12); osc("sine", f, t, t + 1.9, cae(t, v * .3, 1.8, o)); osc("sine", f * 3.01, t, t + .7, cae(t, v * .07, .6, o)); osc("sine", f * 6.2, t, t + .2, cae(t, v * .03, .15, o)); },
  marimba: (t, m, d, v, o) => { const f = hz(m); osc("sine", f, t, t + .65, cae(t, v * .6, .6, o)); osc("sine", f * 3.93, t, t + .16, cae(t, v * .17, .13, o)); soplo(t, .02, v * .12, "bandpass", 1800, 1, o); },
  vibra: (t, m, d, v, o) => { const f = hz(m), g = C.createGain(), l = C.createOscillator(), h = C.createGain(); g.gain.value = .8; h.gain.value = .2; l.frequency.value = 5; l.connect(h).connect(g.gain); l.start(t); l.stop(t + 1.9); g.connect(o); osc("sine", f, t, t + 1.85, cae(t, v * .5, 1.8, g, .006)); osc("sine", f * 4, t, t + .5, cae(t, v * .08, .4, g)); },
  piano: (t, m, d, v, o) => { const f = hz(m), c = C.createOscillator(), mo = C.createOscillator(), mg = C.createGain(), x = Math.max(.5, d + .5), g = cae(t, v * .42, x + .5, o, .005); c.frequency.value = f; mo.frequency.value = f; mg.gain.setValueAtTime(f * 1.3 * v, t); mg.gain.exponentialRampToValueAtTime(f * .08, t + .7); mo.connect(mg).connect(c.frequency); c.connect(g); for (const q of [c, mo]) { q.start(t); q.stop(t + x + .5); } osc("sine", f * 7, t, t + .08, cae(t, v * .04, .06, o)); },
  cuerda: pulsa(.55), arpa: pulsa(.3), pizz: pulsa(.42, .34), charango: pulsa(.85),
  bajo: (t, m, d, v, o) => { const f = hz(m), g = sobre(t, d * .92, v * .5, .008, filtro("lowpass", 520, .7, o), .05); osc("triangle", f, t, t + d + .35, g); osc("sine", f, t, t + d + .35, g); },
  bajochip: (t, m, d, v, o) => { const g = sobre(t, d * .8, v * .26, .003, filtro("lowpass", 1400, .5, o), .02); osc("triangle", hz(m), t, t + d + .1, g); osc("square", hz(m), t, t + d + .1, sobre(t, d * .5, v * .05, .003, o, .02)); },
  chip: (t, m, d, v, o) => { const x = osc("square", hz(m), t, t + d + .15, sobre(t, d * .8, v * .17, .003, filtro("lowpass", 3800, .5, o), .03)); if (d > .3) vibrato(x, t, t + d + .15, 14, 6); },
  chip2: (t, m, d, v, o) => { osc("triangle", hz(m), t, t + d + .12, sobre(t, d * .7, v * .38, .003, o, .03)); },
  flauta: (t, m, d, v, o) => { const fin = t + d + .4, g = sobre(t, d * .93, v * .34, .05, o, .07), a = osc("sine", hz(m), t, fin, g), b = osc("triangle", hz(m), t, fin, g); vibrato(a, t, fin, 13); vibrato(b, t, fin, 13); const s = C.createBufferSource(); s.buffer = ruido(); s.loop = true; s.connect(filtro("bandpass", hz(m) * 2, 3, sobre(t, d * .7, v * .05, .03, o))); s.start(t); s.stop(fin); },
  silbo: (t, m, d, v, o) => { const fin = t + d + .3, a = C.createOscillator(), f = hz(m + 12); a.frequency.setValueAtTime(f * .955, t); a.frequency.exponentialRampToValueAtTime(f, t + .07); a.connect(sobre(t, d * .9, v * .26, .03, o, .05)); a.start(t); a.stop(fin); vibrato(a, t, fin, 20, 5.6, .15); },
  colchon: (t, m, d, v, o) => { const fin = t + d + 1.6, l = filtro("lowpass", 900, .3, o), g = sobre(t, d, v * .085, Math.min(.7, d * .5), l, .4); osc("sawtooth", hz(m), t, fin, g, -7); osc("sawtooth", hz(m), t, fin, g, 7); osc("triangle", hz(m), t, fin, g); },
  cuerdas: (t, m, d, v, o) => { const fin = t + d + 1.2, l = filtro("lowpass", 1700, .2, o), g = sobre(t, d, v * .075, Math.min(.45, d * .4), l, .3); for (const q of [-9, 0, 8]) { const x = osc("sawtooth", hz(m), t, fin, g, q); vibrato(x, t, fin, 6, 4.7 + q * .03); } },
  coro: (t, m, d, v, o) => { const fin = t + d + 1.1, g = sobre(t, d, v * .32, Math.min(.35, d * .4), o, .28), e = C.createGain(); e.gain.value = 1; for (const [f, q, a] of [[430, 5, 1], [820, 7, .5], [2600, 9, .1]]) { const x = C.createGain(); x.gain.value = a; x.connect(g); e.connect(filtro("bandpass", f, q, x)); } for (const q of [-11, 9]) vibrato(osc("sawtooth", hz(m), t, fin, e, q), t, fin, 11, 5 + q * .03); },
  acordeon: (t, m, d, v, o) => { const fin = t + d + .2, g = sobre(t, d * .9, v * .1, .025, filtro("lowpass", 3000, .4, o), .035); for (const [q, o2] of [[-8, 1], [8, 1], [0, 2]]) osc("sawtooth", hz(m) * o2, t, fin, o2 === 2 ? (() => { const h = C.createGain(); h.gain.value = .35; h.connect(g); return h; })() : g, q); },
};
const TAMBOR = {
  k: (t, v, o) => { const g = cae(t, v * .75, .26, o, .002), x = C.createOscillator(); x.frequency.setValueAtTime(130, t); x.frequency.exponentialRampToValueAtTime(46, t + .09); x.connect(g); x.start(t); x.stop(t + .28); },
  t: (t, v, o) => { const g = cae(t, v * .6, .38, o, .002), x = C.createOscillator(); x.frequency.setValueAtTime(150, t); x.frequency.exponentialRampToValueAtTime(82, t + .12); x.connect(g); x.start(t); x.stop(t + .4); soplo(t, .05, v * .12, "bandpass", 700, 1, o); },
  s: (t, v, o) => { soplo(t, .13, v * .3, "highpass", 1500, .6, o); osc("triangle", 190, t, t + .1, cae(t, v * .2, .09, o)); },
  r: (t, v, o) => { osc("triangle", 830, t, t + .05, cae(t, v * .28, .045, o, .001)); soplo(t, .03, v * .15, "bandpass", 2400, 2, o); }, // aro
  p: (t, v, o) => { for (const d of [0, .011, .023]) soplo(t + d, d > .02 ? .11 : .02, v * .24, "bandpass", 1300, 1.2, o); }, // palmas
  h: (t, v, o) => soplo(t, .045, v * .13, "highpass", 7200, .7, o), b: (t, v, o) => soplo(t, .09, v * .1, "highpass", 4200, .5, o), // platillo y escobilla
  l: (t, v, o) => { osc("square", 1480, t, t + .07, cae(t, v * .05, .06, o, .001)); osc("sine", 2210, t, t + .14, cae(t, v * .1, .13, o, .001)); }, // llave inglesa
  g: (t, v, o) => { for (let i = 0; i < 4; i++) soplo(t + i * .014, .016, v * .11, "bandpass", 3600, 2.5, o); }, // güiro
  c: (t, v, o) => { for (const f of [545, 815]) osc("square", f, t, t + .2, cae(t, v * .05, .18, filtro("bandpass", 900, 1, o), .001)); }, // cencerro
};
const ESPACIO = { kalimba: .3, cajita: .5, vibra: .3, flauta: .4, silbo: .45, coro: .5, cuerdas: .45, colchon: .35, arpa: .4, piano: .2, marimba: .2, cuerda: .15, charango: .2, pizz: .2, acordeon: .15, chip: .15, chip2: .15 };

// Fabricar un sonido cuesta; repetirlo no. Cada nota se dibuja una vez y queda guardada mientras se usa.
const hechas = new Map(), cola2 = []; let ocupado = false, ensayando = false;
const COLA = { kalimba: 1.4, cajita: 1.9, marimba: .7, vibra: 1.95, k: .3, t: .45, s: .2, r: .08, p: .18, h: .07, b: .12, l: .18, g: .09, c: .22 }, SUAVES = { colchon: 1, cuerdas: 1, coro: 1, bajo: 1 }, RESTO = { colchon: 1.7, cuerdas: 1.3, coro: 1.2, piano: .9, flauta: .45, silbo: .35, acordeon: .25, bajo: .4, bajochip: .15, chip: .2, chip2: .15 };
const DIRECTO = { cuerda: 1, arpa: 1, pizz: 1, charango: 1 };
async function dibujar() { if (ocupado) return; ocupado = true; while (cola2.length) { const [k, fn, seg, sr] = cola2.shift(); try { const x = new OfflineAudioContext(1, Math.ceil(seg * sr), sr), g = C; C = x; fn(x.destination); C = g; const b = await x.startRendering(); hechas.set(k, b); if (hechas.size > 320) hechas.delete(hechas.keys().next().value); } catch { hechas.set(k, null); } } ocupado = false; }
function dar(i, t, m, d, v, o) {
  notas++;
  const T = TAMBOR[i], fn = T ? (t, v, o) => T(t, v, o) : (t, v, o) => INST[i](t, m, d, v, o); if (DIRECTO[i]) return fn(t, v, o);
  const k = T ? i : i + m + (COLA[i] ? "" : "/" + d.toFixed(2)), b = hechas.get(k); if (b) { const s = C.createBufferSource(), g = C.createGain(); hechas.delete(k); hechas.set(k, b); s.buffer = b; g.gain.value = v; s.connect(g).connect(o); s.start(t); return; }
  fn(t, v, o); if (b === undefined && !cola2.some(q => q[0] === k)) { cola2.push([k, o => fn(0, 1, o), COLA[i] || d + RESTO[i], SUAVES[i] ? 22050 : 44100]); if (!ensayando) dibujar(); }
}
// ---- Mezcla ----
function armar(ctx) {
  C = ctx;
  const comp = C.createDynamicsCompressor(); Object.assign(comp.threshold, { value: -9 }); comp.ratio.value = 6; comp.attack.value = .008; comp.release.value = .2; comp.connect(C.destination);
  salida = C.createGain(); salida.gain.value = activa ? vol * NIVEL : 0; salida.connect(comp); antena = C.createGain(); antena.gain.value = ensayando ? 1 : aire[0]; antena.connect(salida);
  eco = C.createConvolver(); const L = C.sampleRate * 2.2, b = C.createBuffer(2, L, C.sampleRate); for (const c of [0, 1]) { const x = b.getChannelData(c); let p = 0; for (let i = 0; i < L; i++) { const e = (1 - i / L) ** 3.2; p += ((Math.random() * 2 - 1) - p) * (.75 - .5 * i / L); x[i] = p * e; } } eco.buffer = b; const g = C.createGain(); g.gain.value = .55; eco.connect(g).connect(antena); if (!ensayando) { estatica = null; sintonia(...aire); }
}
// La radio: cuánto llega de la canción y cuánto de estática, de 0 a 1
export function sintonia(llega, sucio) {
  aire = [llega, sucio]; if (!C) return; if (sucio && !estatica) { estatica = C.createGain(); estatica.gain.value = 0; const s = C.createBufferSource(); s.buffer = ruido(2); s.loop = true; s.connect(filtro("bandpass", 1700, .35, estatica)); estatica.connect(salida); s.start(); }
  antena.gain.setTargetAtTime(llega, C.currentTime, .06); estatica?.gain.setTargetAtTime(sucio * .22, C.currentTime, .05);
}
function mesa() { // los canales de una canción, para poder cruzarla con la siguiente
  const s = C.createGain(), m = C.createGain(); s.connect(antena); m.connect(eco); const canal = {};
  return { s, m, de(i, pan = 0) { return canal[i + pan] ||= (() => { const g = C.createGain(), p = C.createStereoPanner(), e = C.createGain(); p.pan.value = pan; e.gain.value = ESPACIO[i] ?? .08; g.connect(p); p.connect(s); p.connect(e).connect(m); return g; })(); } };
}
// las tres o cuatro notas del acorde, cerca de donde estaba el anterior
function voicing(a, tono, centro, antes) {
  const b = a.t.map(x => a.r + x + tono), ops = []; for (let i = 0; i < b.length; i++) { const l = b.map((x, j) => (x % 12 + 12) % 12 + (j < i ? 12 : 0)).sort((x, y) => x - y); while (l[0] < centro - 9) l.forEach((_, j) => l[j] += 12); ops.push(l); const q = l.map(x => x - 12); if (q[0] >= centro - 12) ops.push(q); }
  const ref = antes || Array(b.length).fill(centro); const costo = l => l.reduce((s, x, i) => s + Math.abs(x - (ref[i] ?? centro)), 0) + Math.abs(l.reduce((s, x) => s + x, 0) / l.length - centro) * .9; return ops.sort((x, y) => costo(x) - costo(y))[0];
}
const PAN = { mel: .06, mel2: -.25, arp: .32, ac: -.3, pad: 0, bajo: 0 };
export const banda = new Set(lee(localStorage, "amigovo.banda", [])); // los músicos que ya encontró
export const callados = new Set(lee(localStorage, "amigovo.callados", [])); // y los que mandó a descansar
let timbre = {}; // un lugar puede cambiar el instrumento de una voz: el huevo que se está mirando, por ejemplo

// La banda se turna: en cada parte tocan a lo más dos, uno que acompaña y uno que canta, y ocupan el lugar de alguien en vez de sumarse encima.
const ACOMPANA = ["charango", "marimba", "acordeon", "tambor"], CANTA = ["flauta", "campanas", "coro", "silbido"], OCUPA = { charango: ["arp", "ac"], marimba: ["arp", "ac"], acordeon: ["ac", "arp"], tambor: [], flauta: ["mel2"], campanas: ["mel2"], silbido: ["mel2"], coro: ["pad", "mel2"] };
let recien = null, notas = 0; export let tocando = [];
function turnar(est, sola) {
  if (sola) { est.van = tocando = []; return; } // en el concurso la melodía va sin la banda
  est.turno = (est.turno ?? -1) + 1; const hay = l => l.filter(k => banda.has(k) && !callados.has(k)), a = hay(ACOMPANA), b = hay(CANTA), t = est.turno, l = [];
  if (recien && banda.has(recien)) l.push(recien); // el que acaba de llegar se presenta solo
  else { if (a.length && (t % 3 !== 2 || !b.length)) l.push(a[Math.floor(t / 2) % a.length]); if (b.length && (t % 3 !== 0 || !a.length)) l.push(b[t % b.length]); }
  recien = null; est.van = l; tocando = l; if (!ensayando) setTimeout(() => { for (const f of oyentes) f(); }, 0);
}
function tocarCompas(S, M, n, t0, seg, est) { // escribe un compás completo
  const c = S.comp[n % S.comp.length], sec = S.sec[c.s], ac = sec.ac[c.j], en = p => { const f = Math.floor(p), par = S.div % 2 === 0 ? f % 2 : 0; return t0 + (p + (par ? S.swing : 0)) * seg; }, acEn = p => ac[Math.min(ac.length - 1, Math.floor(p / S.P * ac.length))];
  const V = ac.map(a => est.v = voicing(a, S.tono, 62, est.v)), vEn = p => V[Math.min(V.length - 1, Math.floor(p / S.P * V.length))], hum = () => .9 + Math.random() * .2, rep = (l, fn) => l.forEach(([p, s, d]) => fn(p, s, d));
  if (!est.van || c.j === 0 || recien) turnar(est, S.sola); const fuera = est.van.flatMap(k => OCUPA[k]);
  const suena = (voz, i, t, m, d, v) => dar(i, t, m, d, v * hum(), M.de(i, PAN[voz] ?? 0));
  for (const q of c.con) {
    const v = S.voces[q]; if (!v || fuera.includes(q)) continue; if (v.pads) { for (const [p, i, d] of v.pads[c.j] || []) capa(v, i, acEn(p), S, en(p), d * seg, M); continue; } const i = timbre[q] && INST[timbre[q]] ? timbre[q] : v.i, o = (v.o || 0) + S.tono;
    if (q === "mel") rep(sec.mel[c.j], (p, s, d) => suena(q, i, en(p), notaDe(s) + o, d * seg, v.v));
    if (q === "mel2") { const junta = c.con.includes("mel"); rep(sec.mel[c.j], (p, s, d) => { if (junta && d < 2) return; const m = notaDe(s) + o; let x = m; if (junta) { const t = acEn(p).t.map(y => (acEn(p).r + y + S.tono) % 12), f = y => t.includes(((y % 12) + 12) % 12); x = m - 3; while (!f(x)) x--; } suena(q, i, en(p), x, d * seg, v.v); }); } // con la melodía hace segunda voz, sola la canta
    if (q === "arp") rep(v.l, (p, s, d) => { const l = vEn(p), k = +s; suena(q, i, en(p), l[k % l.length] + 12 * Math.floor(k / l.length) + (v.o || 0), d * seg, v.v * (p % S.div ? .8 : 1)); });
    if (q === "ac") rep(v.l, (p, s, d) => vEn(p).forEach((m, k) => suena(q, i, en(p) + k * .011, m + (v.o || 0), d * seg, v.v * .55)));
    if (q === "bajo") rep(v.l, (p, s, d) => { const a = acEn(p), g = { 1: 0, 3: a.t[1], 5: 7, 8: 12 }[s], r = (a.r + S.tono + 120) % 12; suena(q, i, en(p), (r < 4 ? 36 : 24) + r + g + 0, d * seg, v.v); });
    if (q === "pad") V.forEach((l, k) => l.forEach(m => suena(q, i, t0 + k * S.P / V.length * seg, m, S.P / V.length * seg * .96, v.v)));
    if (q === "bat") for (const z in v) if (TAMBOR[z]) { const r = v[z], fin = c.j === sec.ac.length - 1; for (let p = 0; p < S.P; p++) { const x = r[p * r.length / S.P]; if (r.length > S.P) { for (let h = 0; h < r.length / S.P; h++) if (r[p * r.length / S.P + h] !== ".") dar(z, en(p) + h * seg * S.P / r.length, 0, 0, v.v * hum(), M.de("bat", z === "h" ? .25 : 0)); } else if (x && x !== ".") dar(TAMBOR[x] ? x : z, en(p), 0, 0, v.v * hum() * (p % S.div ? .8 : 1), M.de("bat", z === "h" || z === "g" ? .25 : z === "l" ? -.3 : 0)); } if (fin && z === "k" && S.pulsos === 4) for (let h = 0; h < 3; h++) dar("t", t0 + (S.pulsos - 1 + h / 3) * S.div * seg, 0, 0, v.v * .6, M.de("bat", -.15)); }
  }
  // Los músicos encontrados
  const hay = k => est.van.includes(k), pulso = S.div * seg, B = S.pulsos, canta = c.con.includes("mel");
  if (hay("campanas") && c.j % 4 === 0) dar("cajita", t0, V[0].at(-1) + 12, 1, .3, M.de("cajita", -.3));
  if (hay("tambor")) { dar("t", t0, 0, 0, .45, M.de("bat", -.15)); if (B === 4) dar("t", t0 + 2 * pulso, 0, 0, .34, M.de("bat", -.15)); }
  if (hay("flauta") && (!canta || c.j % 4 === 3)) dar("flauta", t0, V[0][1] + 12, B * pulso * .9, .26, M.de("flauta", .35)); // contesta al final de cada frase
  if (hay("charango")) for (let b = 0; b < B; b++) { const l = vEn(b * S.div); dar("charango", t0 + b * pulso, l[b % l.length], .2, .3, M.de("charango", .35)); if (S.div !== 3) dar("charango", en((b + .5) * S.div), l[(b + 2) % l.length], .2, .2, M.de("charango", .35)); }
  if (hay("coro")) V.forEach((l, k) => l.slice(0, 3).forEach(m => dar("coro", t0 + k * B * pulso / V.length, m, B * pulso / V.length * .95, .28, M.de("coro", 0))));
  if (hay("acordeon")) for (let b = 1; b < B; b += B === 4 ? 2 : 1) vEn(b * S.div).slice(0, 3).forEach(m => dar("acordeon", t0 + b * pulso, m, pulso * .4, .3, M.de("acordeon", -.3)));
  if (hay("marimba")) for (let b = 0; b < B; b++) { const l = vEn(b * S.div); dar("marimba", t0 + b * pulso, l[b % l.length], .2, .34, M.de("marimba", -.35)); }
  if (hay("silbido") && canta && c.j % 4 > 1) rep(sec.mel[c.j], (p, s, d) => { if (d > 1) dar("silbo", en(p), notaDe(s) + S.tono, d * seg, .2, M.de("silbo", .3)); });
}

// ---- Las capas de la banda: seis notas que siempre calzan con el acorde, o seis golpes ----
function capa(v, i, a, S, t, d, M) {
  if (v.bate) return dar(v.bate[i], t, 0, 0, v.v, M.de("bat", v.pan || 0)); const l = a.t.slice(0, 3).map(x => (a.r + x + S.tono + 120) % 12).sort((x, y) => x - y); dar(v.i, t, 60 + l[i % 3] + 12 * Math.floor(i / 3) + (v.o || 0), d, v.v, M.de(v.i, v.pan || 0));
}
export function paso() { if (!C || !ahora || !activa || C.state !== "running") return null; return (C.currentTime - Math.min(.25, C.outputLatency || C.baseLatency || 0) - ahora.ini) / segDe(ahora.S); } // en qué paso va la canción, contando desde que partió
export function tocarCapa(i, v, p = paso()) { despertar(); if (!C || C.state !== "running" || !ahora) return; const S = ahora.S, n = Math.max(0, Math.round(p ?? 0)), c = S.comp[Math.floor(n / S.P) % S.comp.length], ac = S.sec[c.s].ac[c.j]; capa(v, i, ac[Math.min(ac.length - 1, Math.floor(n % S.P / S.P * ac.length))], S, C.currentTime + .005, 2 * segDe(S), ahora.M); }
export function desdeCero(k) { deseo = k; fijada = null; delete LISTAS[k]; if (C?.state === "running" && activa) empezar(k); else despertar(); for (const f of oyentes) f(); }

// ---- El reloj ----
let ahora = null, reloj = 0, oyentes = new Set(), deseo = null, fijada = null;
const segDe = S => 60 / S.bpm / S.div;
function empezar(k, compas = 0) {
  const S = preparar(k), M = mesa(), t = C.currentTime + .08; if (ahora) { const v = ahora, x = C.currentTime; v.M.s.gain.setTargetAtTime(0, x, .45); v.M.m.gain.setTargetAtTime(0, x, .45); setTimeout(() => { v.M.s.disconnect(); v.M.m.disconnect(); }, 3500); M.s.gain.setValueAtTime(0, t); M.s.gain.linearRampToValueAtTime(1, t + .7); }
  ahora = { k, S, M, n: compas, t, ini: t - compas * S.P * segDe(S), est: {} }; for (const f of oyentes) f();
}
function latir() {
  if (!C || !ahora || !activa || C.state !== "running") return; const dur = ahora.S.P * segDe(ahora.S); if (ahora.t < C.currentTime - .3) { ahora.ini += C.currentTime + .05 - ahora.t; ahora.t = C.currentTime + .05; }
  const adelanto = document.hidden ? 2.6 : .35; while (ahora.t < C.currentTime + adelanto) { tocarCompas(ahora.S, ahora.M, ahora.n, ahora.t, segDe(ahora.S), ahora.est); ahora.n++; ahora.t += dur; }
}
function despertar() {
  if (!activa || !deseo) return; const x = contexto(); if (!x) return; if (C !== x) armar(x);
  const va = () => { if (C.state !== "running") return; const k = fijada || deseo; if (!ahora || ahora.k !== k) { const p = lee(sessionStorage, "amigovo.sonando", null); empezar(k, !ahora && p?.k === k && Date.now() - p.t < 20000 ? p.n : 0); } reloj ||= setInterval(latir, 90); latir(); }; if (C.state === "running") va(); else C.resume().then(va).catch(() => { });
}
if (typeof addEventListener === "function" && typeof document !== "undefined") {
  for (const e of ["pointerup", "keydown", "click"]) addEventListener(e, despertar, { capture: true, passive: true }); // los navegadores piden un toque antes de sonar
  addEventListener("pagehide", () => { if (ahora) guarda(sessionStorage, "amigovo.sonando", { k: ahora.k, n: ahora.n, t: Date.now() }); });
  document.addEventListener("visibilitychange", () => { if (!C || !activa) return; salida.gain.setTargetAtTime(document.hidden ? 0 : vol * NIVEL, C.currentTime, .2); });
}
// el pulso en que va, para que las cosas se muevan al compás
export function pulso() { if (!C || !ahora || !activa || C.state !== "running") return null; const x = (C.currentTime - ahora.ini) / (60 / ahora.S.bpm); return { n: Math.floor(x), f: ((x % 1) + 1) % 1, suena: true }; }
export function poner(k) { deseo = k; if (C && C.state === "running" && activa && !fijada && ahora?.k !== k) empezar(k); else if (!ahora) { const x = contexto(); if (x?.state === "running") despertar(); } for (const f of oyentes) f(); }
export function fijar(k) { fijada = k; despertar(); if (C?.state === "running" && activa && ahora?.k !== (k || deseo)) empezar(k || deseo); for (const f of oyentes) f(); } // la rocola: una canción se queda aunque cambies de lugar
export function vestir(t) { timbre = t || {}; }
export function recargar(k) { delete LISTAS[k]; if (ahora?.k === k) ahora.S = preparar(k); for (const f of oyentes) f(); } // la canción cambió mientras sonaba
export const cual = () => ({ k: ahora?.k || fijada || deseo, fijada, activa, vol });
export function volumen(v) { vol = v; guarda(localStorage, "amigovo.volumen", v); if (C) salida.gain.setTargetAtTime(activa ? v * NIVEL : 0, C.currentTime, .05); }
export function encender(v) { activa = v; guarda(localStorage, "amigovo.musica", v); if (C) salida.gain.setTargetAtTime(v ? vol * NIVEL : 0, C.currentTime, .15); if (v) { ahora = null; despertar(); } for (const f of oyentes) f(); }
export function bajar(seg = 1, hasta = .3) { if (C && activa) { const t = C.currentTime; salida.gain.cancelScheduledValues(t); salida.gain.setTargetAtTime(vol * NIVEL * hasta, t, .08); salida.gain.setTargetAtTime(vol * NIVEL, t + seg, .35); } } // se hace a un lado cuando hay que escuchar otra cosa
export const alCambiar = f => (oyentes.add(f), () => oyentes.delete(f));
export function encontrar(k) { banda.add(k); recien = k; guarda(localStorage, "amigovo.banda", [...banda]); for (const f of oyentes) f(); }
export function callar(k, v) { v ? callados.add(k) : callados.delete(k); guarda(localStorage, "amigovo.callados", [...callados]); for (const f of oyentes) f(); }
// tocar encima: la tecla i siempre cae en una nota que calza con el acorde que suena
export function tocarEncima(i, con = "kalimba") {
  despertar(); if (!C || C.state !== "running") return; const S = ahora?.S || preparar("mundo"), a = ahora ? (() => { const c = S.comp[Math.max(0, ahora.n - 1) % S.comp.length], q = S.sec[c.s].ac[c.j], x = (C.currentTime - (ahora.t - S.P * segDe(S))) / (S.P * segDe(S)); return q[Math.max(0, Math.min(q.length - 1, Math.floor(x * q.length)))]; })() : acordeDe("C");
  const l = [...a.t.slice(0, 3)].map(x => (a.r + x + S.tono + 120) % 12).sort((x, y) => x - y), m = 60 + l[i % 3] + 12 * Math.floor(i / 3); ahora && dar(con, C.currentTime + .005, m, .4, .8, ahora.M.de(con, .1));
}
export function tono(f, d = .32) { despertar(); if (C?.state === "running") INST.vibra(C.currentTime, Math.round(69 + 12 * Math.log2(f / 440)), d, .16, C.destination); } // suena aparte, aunque la música esté apagada
export async function ensayo(k, seg = 30, todos = false, desde = 0) { // para revisar una canción sin escucharla: la dibuja entera en memoria
  const antes = [C, salida, eco, activa, [...banda], antena], x = new OfflineAudioContext(2, 44100 * seg, 44100); activa = ensayando = true; armar(x); salida.gain.value = .7 * NIVEL; banda.clear(); if (todos) for (const m in MUSICOS) banda.add(m);
  const S = preparar(k), M = mesa(), est = {}; let t = .05; for (let n = desde; t < seg; n++) { tocarCompas(S, M, n, t, segDe(S), est); t += S.P * segDe(S); } const b = await x.startRendering(); banda.clear(); antes[4].forEach(m => banda.add(m)); [C, salida, eco, activa] = antes; antena = antes[5]; ensayando = false; dibujar(); return b;
}
export { CANCIONES, MUSICOS };
export const contadas = () => { const n = notas; notas = 0; return n; };
export const listas = () => [hechas.size, cola2.length, Math.round([...hechas.values()].reduce((a, b) => a + (b ? b.length * 4 : 0), 0) / 1e6) + " MB"];
