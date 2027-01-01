// Pitidos suaves, como los de su parlante. Solo suenan después de un toque de la persona.
let ctx, activo = true; try { activo = localStorage.getItem("amigovo.sonido") !== "no"; } catch { }
export const suena = () => activo;
export const contexto = () => { try { return ctx ||= new AudioContext(); } catch { return null; } };
export function alternarSonido() { activo = !activo; try { localStorage.setItem("amigovo.sonido", activo ? "si" : "no"); } catch { } if (activo) voz("feliz"); return activo; }
function nota(hz, en, dura, { a = hz, tipo = "triangle", vol = .09 } = {}) {
  const t = ctx.currentTime + en, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipo; o.frequency.setValueAtTime(hz, t); o.frequency.exponentialRampToValueAtTime(a, t + dura);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dura);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dura + .03);
}
function crujido() {
  const n = ctx.sampleRate * .09, b = ctx.createBuffer(1, n, ctx.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 4 * (Math.random() < .25 ? 1 : .2);
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.value = .35; s.connect(g).connect(ctx.destination); s.start();
}
const VOZ = {
  tic: () => nota(720, 0, .06, { a: 880, vol: .045 }),
  feliz: () => { nota(784, 0, .09, { a: 988 }); nota(1175, .09, .13, { a: 1319 }); },
  amor: () => { for (let i = 0; i < 7; i++) nota(150 + (i % 2) * 18, i * .075, .08, { vol: .1 }); nota(660, .3, .22, { a: 990, vol: .06 }); },
  latido: () => { nota(95, 0, .11, { a: 60, tipo: "sine", vol: .4 }); nota(82, .2, .13, { a: 52, tipo: "sine", vol: .3 }); },
  ronroneo: () => { for (let i = 0; i < 6; i++) nota(140 + (i % 2) * 16, i * .11, .1, { vol: .07 }); },
  achis: () => { nota(420, 0, .22, { a: 760, vol: .07 }); setTimeout(crujido, 230); nota(520, .25, .16, { a: 160, vol: .1 }); },
  hipo: () => nota(380, 0, .08, { a: 900, vol: .08 }),
  bostezo: () => nota(520, 0, .8, { a: 210, tipo: "sine", vol: .09 }),
  puchero: () => { nota(440, 0, .25, { a: 380, tipo: "sine" }); nota(392, .3, .4, { a: 300, tipo: "sine" }); },
  guatita: () => { for (let i = 0; i < 5; i++) nota(110 + (i * 53 % 60), i * .13, .14, { a: 80, tipo: "sine", vol: .2 }); },
  no: () => { nota(330, 0, .12); nota(262, .13, .2); },
  mareo: () => nota(900, 0, .55, { a: 220 }),
  crac: crujido,
  golpe: () => { nota(210, 0, .09, { a: 120, vol: .22 }); nota(1400, 0, .03, { a: 900, vol: .04 }); },
  trueno: () => { for (let i = 0; i < 6; i++) nota(70 + (i * 37 % 40), i * .06, .22, { a: 45, tipo: "sine", vol: .22 }); },
  nace: () => [523, 659, 784, 1047, 1319].forEach((f, i) => nota(f, .15 + i * .1, .18)),
  orden: () => [659, 784, 988, 1319, 988, 1319].forEach((f, i) => nota(f, i * .12, .17)),
  // cada nombre suena distinto: una nota por vocal
  nombre: n => (String(n).normalize("NFD").toLowerCase().match(/[^aeiou]*[aeiou]/g) || ["a"]).slice(0, 6).forEach((s, i) => { const v = { a: 660, e: 784, i: 988, o: 587, u: 494 }[s.at(-1)]; nota(v * .92, i * .17, .15, { a: v * (1 + (s.charCodeAt(0) % 5) / 40) }); }),
};
export function voz(k, dato) { if (!activo) return; try { ctx ||= new AudioContext(); ctx.resume(); VOZ[k](dato); } catch { } }
