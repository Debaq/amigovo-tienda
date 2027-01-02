// Las canciones. Todo está escrito en Do y `tono` lo sube o baja en semitonos.
// Melodía: cada símbolo dura un paso (div pasos por pulso). 1 a 7 son las notas de la escala, 8 es el Do de arriba, "-" alarga, "." calla, # y b alteran. "|" separa compases.
// arp: qué nota del acorde suena. bajo: 1 raíz, 3, 5, 8. ac: x golpea, "-" alarga. bat: un renglón por tambor.
// forma: en qué orden van las partes y quién toca en cada vuelta.
export const CANCIONES = {
  mundo: { n: "La isla", bpm: 108, tono: 0, div: 2, pulsos: 4, swing: .1,
    voces: { mel: { i: "kalimba", v: .9 }, mel2: { i: "silbo", v: .5 }, arp: { i: "cuerda", p: "0 2 1 3 2 1 3 2", o: 0, v: .5 }, bajo: { i: "bajo", p: "1 - . 1 5 - . 5", v: .8 }, ac: { i: "cuerda", p: ". . x - . x x -", v: .3 }, pad: { i: "colchon", v: .35 }, bat: { k: "x...x...", p: "..x...x.", h: "xxxxxxxx", v: .6 } },
    sec: {
      A: { ac: "C F G7 C C Am7 F.G C", mel: "5 - 3 5 8 - 7 5 | 6 - - 5 4 - - . | 4 - 2 4 7 - 6 4 | 5 - - 4 3 - - . | 5 - 3 5 8 - 9 8 | 10 - 9 8 6 - - . | 4 - 6 8 7 - 5 7 | 8 - - - - - . ." },
      B: { ac: "Am7 F C C F C Dm7 G7", mel: "3 - 3 - 4 - 5 - | 6 - 8 - 6 - - . | 5 - 5 - 6 - 5 - | 3 - - - - - . . | 4 - 4 - 5 - 6 - | 5 - 8 - 7 - 5 - | 6 - - 4 2 - 4 - | 5 - - - - - . ." },
      C: { ac: "F Em7 Dm7 C F Em7 Dm7 G7", mel: "8 - - - 6 - 8 - | 7 - - - 5 - - . | 6 - - - 4 - 6 - | 5 - - - - - . . | 8 - - - 6 - 8 - | 7 - 9 - 7 - 5 - | 6 - 4 - 2 - 4 - | 7 - - - 5 - . ." } },
    forma: ["A arp bajo pad", "A mel arp bajo pad", "A mel arp bajo ac bat", "B mel arp bajo ac bat pad", "A mel mel2 arp bajo ac bat", "C mel arp pad bajo", "C mel mel2 arp pad bajo bat", "B mel ac bajo bat", "A mel mel2 arp ac bajo bat pad"] },

  nidal: { n: "Ocho huevos", bpm: 76, tono: 5, div: 2, pulsos: 3, swing: 0,
    voces: { mel: { i: "cajita", v: .8 }, mel2: { i: "flauta", v: .45, o: -12 }, arp: { i: "arpa", p: "0 1 2 3 2 1", v: .5 }, bajo: { i: "bajo", p: "1 - - - - -", v: .55 }, pad: { i: "colchon", v: .6 }, bat: { h: "..x.x.", v: .25 } },
    sec: {
      A: { ac: "Cmaj7 Am7 Fmaj7 G7 Cmaj7 Am7 Dm7.G7 C", mel: "3 - - 5 - 8 | 7 - 5 - - . | 6 - - 8 - 10 | 9 - - - - . | 8 - - 7 - 5 | 3 - 5 - - . | 4 - 6 5 - 7 | 8 - - - - ." },
      B: { ac: "Fmaj7 Em7 Dm7 Cmaj7 Fmaj7 Em7 Am7 G7", mel: "8 - 6 - 8 - | 7 - 5 - - - | 6 - 4 - 6 - | 5 - - - - . | 8 - 9 10 - 8 | 7 - - 5 - 7 | 8 - 7 - 6 - | 5 - - - - ." } },
    forma: ["A arp pad", "A mel arp pad", "A mel arp pad bajo", "B mel arp pad bajo bat", "A mel mel2 arp pad bajo bat", "B mel2 arp pad bajo", "B mel mel2 arp pad bajo", "A arp pad bajo"] },

  crear: { n: "Darle forma", bpm: 92, tono: 2, div: 2, pulsos: 4, swing: .22,
    voces: { mel: { i: "marimba", v: .8 }, mel2: { i: "flauta", v: .4 }, ac: { i: "piano", p: "x - . x - . x -", v: .55 }, bajo: { i: "bajo", p: "1 - . 1 . 5 1 .", v: .85 }, arp: { i: "cuerda", p: ". 2 . 3 . 1 . 2", v: .35 }, bat: { k: "x..x....", s: "..r...r.", h: "xxxxxxxx", v: .5 } },
    sec: {
      A: { ac: "Dm7 G7 Cmaj7 Am7 Dm7 G7 Cmaj7 C6", mel: "4 - 6 - 8 - 6 . | 5 - 4 - 2 - . . | 3 - 5 - 7 - 5 . | 3 - - 1 - - . . | 4 - 6 - 8 - 9 . | 7 - 5 - 4 - 2 . | 3 - - - - - . . | . . 3 5 6 - 5 ." },
      B: { ac: "Fmaj7 Fm6 Em7 A7 Dm7 G7 Cmaj7 Am7", mel: "6 - - 5 6 - 8 - | 6b - - 5 6b - 8 - | 7 - 5 - 3 - 5 - | 1# - 3 - 5 - - . | 6 - 4 - 2 - 4 - | 5 - - 4 2 - - . | 3 - 5 - 7 - 9 - | 8 - - - - - . ." } },
    forma: ["A ac bajo", "A mel ac bajo bat", "B mel ac bajo bat arp", "A mel mel2 ac bajo bat arp", "B mel2 ac bajo arp", "B mel ac bajo bat arp", "A arp ac bajo bat"] },

  piezas: { n: "Mesón y destornillador", bpm: 118, tono: -2, div: 4, pulsos: 4, swing: .12,
    voces: { mel: { i: "pizz", v: .95 }, mel2: { i: "chip", v: .3 }, bajo: { i: "bajo", p: "1 - . 1 . . 8 . 1 . . 5 . . 8 .", v: .95 }, ac: { i: "piano", p: ". . . . x . . x . . . . x . . .", v: .45 }, arp: { i: "marimba", p: "0 . 2 . 3 . 2 . 0 . 2 . 4 . 2 .", v: .3 }, bat: { k: "x.....x.x.......", s: "....x.......x..x", h: "x.xxx.xxx.xxx.xx", l: "..x....x..x....x", v: .6 } },
    sec: {
      A: { ac: "Am7 Am7 Dm7 E7 Am7 Am7 F.E7 Am7", mel: "6 . 8 . 10 - . 8 . 9 . 8 6 - . . | 5 . 6 . 8 - . 6 . . 5 6 - - . . | 4 . 6 . 8 - . 6 . 9 . 8 6 - . . | 5# - . 7 - . 9 - . 8 . 7 5# - . . | 6 . 8 . 10 - . 8 . 9 . 8 6 - . . | 5 . 6 . 8 - . 10 . . 9 8 - - . . | 8 . 6 . 4 . 6 . 7 . 5# . 3 . 5# . | 6 - - - . . 3 . 6 - . . . . . ." },
      B: { ac: "Dm7 G7 Cmaj7 F Dm7 E7 Am7 E7", mel: "9 - - - 8 - 6 - 4 - - - 6 - 8 - | 7 - - - 5 - 4 - 2 - - - . . . . | 10 - - - 8 - 7 - 5 - - - 7 - 8 - | 6 - - - - - - - 4 - 5 - 6 - . . | 9 - - - 8 - 6 - 4 - - - 6 - 8 - | 7 - - - 9 - 7 - 5# - - - 3 - . . | 8 - 6 - 3 - 6 - 8 - 10 - 8 - 6 - | 7 - - - 5# - - - 3 - - - . . . ." } },
    forma: ["A bajo bat", "A mel bajo bat", "A mel bajo bat ac arp", "B mel2 mel bajo bat ac", "A mel bajo bat ac arp", "B mel bajo arp", "A mel mel2 bajo bat ac arp", "A bat arp ac"] },

  veterinario: { n: "Sala de espera", bpm: 104, tono: 3, div: 2, pulsos: 4, swing: .05,
    voces: { mel: { i: "vibra", v: .75 }, mel2: { i: "silbo", v: .4 }, ac: { i: "cuerda", p: "x . x x . x . x", v: .42 }, bajo: { i: "bajo", p: "1 - . 5 5 - . 1", v: .8 }, pad: { i: "colchon", v: .3 }, bat: { k: "x..xx..x", r: "x..x..x.", h: "xxxxxxxx", v: .42 } },
    sec: {
      A: { ac: "Cmaj7 Cmaj7 Dm7 G7 Em7 A7 Dm7.G7 Cmaj7", mel: "3 - - 5 - - 7 - | 5 - - - - - . . | 4 - - 6 - - 8 - | 7 - - - 5 - . . | 7 - - 5 - - 3 - | 5 - 3 - 1# - . . | 4 - 6 - 7 - 5 - | 3 - - - - - . ." },
      B: { ac: "Fmaj7 Fm6 Cmaj7 A7 Dm7 G7 Cmaj7 G7", mel: "8 - - - 6 - 5 - | 6b - - - 8 - 6b - | 7 - - 5 - - 3 - | 5 - - 3 1# - . . | 6 - 8 - 6 - 4 - | 5 - 7 - 5 - 4 - | 3 - - - 5 - - - | 4 - 2 - . . . ." } },
    forma: ["A ac bajo bat", "A mel ac bajo bat", "B mel ac bajo bat pad", "A mel mel2 ac bajo bat", "B mel2 ac bajo bat pad", "A ac bajo pad"] },

  manual: { n: "Paso a paso", bpm: 78, tono: -4, div: 2, pulsos: 4, swing: .3,
    voces: { mel: { i: "piano", v: .6, o: 0 }, mel2: { i: "vibra", v: .4 }, ac: { i: "piano", p: "x - - - . x - -", v: .5 }, bajo: { i: "bajo", p: "1 - - . . 1 5 -", v: .9 }, arp: { i: "arpa", p: ". . 3 . . 2 . 1", v: .3 }, bat: { k: "x..x.x..", s: "..r...r.", h: "x.xxx.xx", v: .5 } },
    sec: {
      A: { ac: "Fmaj7 Em7 Dm7 Cmaj7 Fmaj7 Em7 Am7 Am7", mel: ". . 8 - 7 - 5 - | 7 - 5 - - - . . | . . 6 - 5 - 4 - | 5 - 3 - - - . . | . . 8 - 9 - 10 - | 7 - 5 - - - . . | . . 6 - 5 - 3 - | 6 - - - - - . ." },
      B: { ac: "Dm7 G7 Em7 Am7 Dm7 G7 Cmaj7 C6", mel: "4 - - 6 - - 8 - | 7 - - 5 - - . . | 7 - - 5 - - 3 - | 5 - - 3 - - . . | 4 - 6 - 8 - 9 - | 7 - - 5 - - 4 - | 3 - - - - - . . | . . . . . . . ." } },
    forma: ["A ac bajo", "A ac bajo bat", "A mel bajo bat ac", "B mel bajo bat ac arp", "A mel mel2 bajo bat ac", "B mel2 bajo arp bat", "A arp ac bajo bat"] },

  tiempo: { n: "Tres años", bpm: 84, tono: 0, div: 2, pulsos: 4, swing: 0,
    voces: { mel: { i: "flauta", v: .7 }, mel2: { i: "coro", v: .5 }, arp: { i: "arpa", p: "0 1 2 3 4 3 2 1", v: .6 }, bajo: { i: "bajo", p: "1 - - - 5 - - -", v: .7 }, pad: { i: "cuerdas", v: .55 }, bat: { t: "x.....x.x..xx...", v: .5 } },
    sec: {
      A: { ac: "Am F C G Am F C.G Am", mel: "6 - - - 8 - 7 - | 6 - - - 4 - - - | 5 - - - 3 - 5 - | 7 - - - - - . . | 8 - - - 10 - 9 - | 8 - 7 - 6 - 4 - | 5 - 3 - 7 - 5 - | 6 - - - - - . ." },
      B: { ac: "F G Am Am F G C E7", mel: "8 - - - 6 - 8 - | 9 - - - 7 - 9 - | 10 - - - 8 - - - | 6 - - - - - . . | 8 - - - 6 - 8 - | 9 - - - 11 - 9 - | 10 - - - 8 - 5 - | 7 - - - 5# - . ." } },
    forma: ["A arp pad", "A mel arp pad", "A mel arp pad bajo bat", "B mel arp pad bajo bat", "B mel mel2 arp pad bajo bat", "A mel2 arp pad bajo bat", "A mel arp"] },

  lago: { n: "Tres botones", bpm: 132, tono: 7, div: 2, pulsos: 4, swing: 0,
    voces: { mel: { i: "chip", v: 1.5, o: -12 }, mel2: { i: "chip2", v: .9, o: -12 }, arp: { i: "chip2", p: "0 1 2 3 0 1 2 3", v: .6 }, bajo: { i: "bajochip", p: "1 1 8 1 1 1 8 5", v: 1.5 }, bat: { k: "x.x.x.x.", s: "..x...x.", h: ".x.x.x.x", v: .7 } },
    sec: {
      A: { ac: "C G Am F C G F.G C", mel: "8 - 5 - 3 - 5 - | 7 - 5 - 2 - . . | 8 - 6 - 3 - 6 - | 6 - - 5 4 - . . | 3 - 5 - 8 - 10 - | 9 - 7 - 5 - . . | 6 - 8 6 7 - 9 7 | 8 - . 8 8 - . ." },
      B: { ac: "Am Em F C Am Em F G", mel: "10 - . 10 10 - 9 8 | 7 - - - 5 - . . | 8 - . 8 8 - 6 4 | 5 - - - 3 - . . | 10 - . 10 10 - 9 8 | 7 - 8 - 7 - 5 - | 6 - 8 - 6 - 4 - | 5 - 7 - 9 - . ." } },
    forma: ["A arp bajo", "A mel arp bajo bat", "B mel arp bajo bat", "A mel mel2 bajo bat", "B mel2 arp bajo", "A mel arp bajo bat"] },

  feria: { n: "Cumbia de la feria", bpm: 98, tono: -3, div: 4, pulsos: 4, swing: 0,
    voces: { mel: { i: "acordeon", v: .6 }, mel2: { i: "flauta", v: .4 }, ac: { i: "cuerda", p: ". . . . x . x . . . . . x . x .", v: .5 }, bajo: { i: "bajo", p: "1 - - - . . 3 - 5 - - - . . 3 -", v: 1 }, arp: { i: "marimba", p: ". . 2 . . . 1 . . . 2 . . . 3 .", v: .35 }, bat: { k: "x.......x.......", g: "x.xxx.xxx.xxx.xx", c: "......x.......x.", t: "..........x..x.x", v: .6 } },
    sec: {
      A: { ac: "Am Am E7 E7 E7 E7 Am Am", mel: "6 . 6 . 8 . 10 - . . 9 . 8 . 6 . | 10 - - . 9 . 8 - . . . . . . . . | 7 . 7 . 9 . 11 - . . 10 . 9 . 7 . | 5# - - . 7 . 9 - . . . . . . . . | 9 . 9 . 7 . 5# - . . 7 . 9 . 11 . | 10 - - . 9 . 7 - . . . . . . . . | 8 . 7 . 6 . 3 - . . 6 . 8 . 10 . | 6 - - - . . 6 . 6 - . . . . . ." },
      B: { ac: "Dm Dm Am Am E7 E7 Am Am", mel: "9 - . 9 - . 8 . 6 . 4 - - - . . | 6 . 8 . 9 - - - . . . . . . . . | 10 - . 10 - . 8 . 6 . 3 - - - . . | 6 . 8 . 10 - - - . . . . . . . . | 11 - . 11 - . 10 . 9 . 7 - - - . . | 5# . 7 . 9 - - - . . 10 . 9 . 7 . | 8 - . 6 - . 8 . 10 . 8 . 6 - - - | 6 - . 6 - - . . . . . . . . . ." } },
    forma: ["A ac bajo bat", "A mel ac bajo bat", "A mel ac bajo bat arp", "B mel mel2 ac bajo bat", "A mel2 ac bajo bat arp", "B mel ac bajo bat arp", "A arp bajo bat"] },

  claro: { n: "Te contesta", bpm: 88, tono: -5, div: 3, pulsos: 2, swing: 0,
    voces: { mel: { i: "silbo", v: .55 }, mel2: { i: "cajita", v: .5 }, arp: { i: "cuerda", p: "0 1 2 3 2 1", v: .6 }, bajo: { i: "bajo", p: "1 - - 5 - -", v: .75 }, ac: { i: "cuerda", p: "x . x x . x", o: 12, v: .25 }, bat: { k: "x..x..", b: ".xx.xx", v: .4 } },
    sec: {
      A: { ac: "C Am F G C Am Dm.G C", mel: "3 - 4 5 - 8 | 6 - 5 3 - - | 4 - 5 6 - 8 | 7 - - 5 - . | 5 - 6 8 - 10 | 8 - 6 3 - - | 4 - 6 7 - 5 | 8 - - - - ." },
      B: { ac: "F G C Am F G C G7", mel: "8 - 6 8 - 9 | 7 - 5 7 - 9 | 10 - 8 5 - 8 | 6 - - - - . | 8 - 6 4 - 6 | 5 - 7 9 - 7 | 8 - 5 3 - 5 | 7 - - 5 - ." } },
    forma: ["A arp bajo", "A mel arp bajo", "A mel arp bajo ac bat", "B mel arp bajo ac bat", "A mel mel2 arp bajo bat", "B mel2 arp bajo", "B mel arp bajo ac bat", "A arp ac bajo bat"] },

  carrera: { n: "Cuesta arriba", bpm: 152, tono: 2, div: 2, pulsos: 4, swing: 0,
    voces: { mel: { i: "marimba", v: .95 }, mel2: { i: "acordeon", v: .34 }, arp: { i: "pizz", p: "0 2 1 2 3 2 1 2", v: .5 }, ac: { i: "cuerda", p: ". x . x . x . x", v: .3 }, bajo: { i: "bajo", p: "1 . 1 . 5 . 5 .", v: .9 }, pad: { i: "cuerdas", v: .3 }, bat: { k: "x...x...", s: "..x...x.", h: "xxxxxxxx", v: .5 } },
    sec: {
      A: { ac: "C G7 Am7 F C G7 F.G C", mel: "5 5 8 - 5 - 3 - | 4 4 7 - 5 - 2 - | 3 3 6 - 8 - 6 - | 6 - 5 4 6 - - . | 5 5 8 - 10 - 8 - | 9 - 7 5 7 - - . | 6 - 8 6 7 - 9 7 | 8 - - - - - . ." },
      B: { ac: "Am7 F C G7 Am7 F Dm7 G7", mel: "6 - 8 - 10 - 8 - | 6 - 8 - 6 - 4 - | 5 - 8 - 10 - 8 - | 7 - 9 - 7 - 5 - | 6 - 8 - 10 - 8 - | 6 - 8 - 11 - 10 - | 9 - 6 - 4 - 6 - | 7 - 5 - 7 - . ." } },
    forma: ["A arp bajo bat", "A mel arp bajo bat", "B mel arp bajo bat pad", "A mel mel2 ac bajo bat", "B mel mel2 arp bajo bat", "A mel arp bajo pad"] },

  taller: { n: "Hora de inventar", bpm: 124, tono: 0, div: 2, pulsos: 4, swing: .2,
    voces: { mel: { i: "pizz", v: 1 }, mel2: { i: "silbo", v: .42 }, arp: { i: "marimba", p: "0 . 2 0 1 . 2 1", v: .42 }, ac: { i: "cuerda", p: ". . x . . . x x", v: .34 }, bajo: { i: "bajo", p: "1 . 5 . 1 . 5 3", v: .95 }, bat: { k: "x...x...", r: "..x...xx", h: "x.xxx.x.", v: .55 } },
    sec: {
      A: { ac: "C Am7 Dm7 G7 C Am7 Dm7.G7 C", mel: "5 . 5 6 5 . 3 . | 8 . 5 . 3 . . . | 4 . 4 5 4 . 2 . | 7 . 5 . 2 . . . | 5 . 5 6 5 . 3 . | 8 . 10 . 8 . 5 . | 6 . 4 . 7 . 9 . | 8 . . 8 8 . . ." },
      B: { ac: "F C G7 C F C Dm7 G7", mel: "6 - 8 - . 8 6 . | 5 - 3 - . . 3 . | 4 - 5 - . 7 5 . | 3 - 5 - . . . . | 8 - 11 - . 10 8 . | 10 - 8 - . . 5 . | 6 . 8 . 9 . 11 . | 9 . 7 . 5 . . ." } },
    forma: ["A arp bajo bat", "A mel arp bajo bat", "B mel ac bajo bat", "A mel mel2 arp bajo bat", "B mel mel2 ac arp bajo bat"] },

  mudanza: { n: "Con la maleta lista", bpm: 100, tono: 5, div: 2, pulsos: 4, swing: .1,
    voces: { mel: { i: "acordeon", v: .7 }, mel2: { i: "vibra", v: .4 }, arp: { i: "cuerda", p: "0 2 1 3 2 1 3 1", v: .46 }, ac: { i: "piano", p: ". . x . . . x .", v: .32 }, bajo: { i: "bajo", p: "1 . . 1 5 . . 3", v: .85 }, pad: { i: "colchon", v: .3 }, bat: { k: "x..x....", r: "..x...x.", h: ".x.x.x.x", v: .4 } },
    sec: {
      A: { ac: "C Em7 F G7 C Am7 Dm7.G7 C", mel: "5 - . 3 5 . 8 - | 7 - 5 - . . . . | 6 - . 4 6 . 9 - | 9 - 7 - . . 5 . | 5 - . 3 5 . 8 - | 10 - 8 - . 6 5 . | 4 . 6 . 5 . 7 . | 8 - - - . . . ." },
      B: { ac: "F C Dm7 Am7 F C Dm7 G7", mel: "6 . 8 . 11 - 10 . | 8 - 5 - . . 5 . | 6 . 8 . 9 - 8 . | 6 - 5 - . . . . | 6 . 8 . 11 - 10 . | 12 - 10 - 8 . . . | 9 . 8 . 6 . 4 . | 5 - 7 - 9 - . ." } },
    forma: ["A arp pad", "A mel arp bajo pad", "B mel ac bajo bat pad", "A mel mel2 arp bajo bat", "B mel mel2 arp ac bajo bat"] },

  sueno: { n: "Lo que sueña", bpm: 72, tono: -3, div: 2, pulsos: 4, swing: 0,
    voces: { mel: { i: "vibra", v: .72 }, mel2: { i: "cajita", v: .42 }, arp: { i: "arpa", p: "0 2 1 3 2 4 3 1", v: .4 }, bajo: { i: "bajo", p: "1 - - - 5 - - -", v: .5 }, pad: { i: "coro", v: .3 }, ac: { i: "kalimba", p: ". . . x . . x .", v: .2 } },
    sec: {
      A: { ac: "Cmaj7 D7 Cmaj7 D7 Am7 Em7 Fmaj7 G7", mel: "5 - - 7 - - 9 - | 8 - - 6 - - 4# - | 7 - - 5 - - 3 - | 4# - - - - . . . | 3 - - 5 - - 8 - | 7 - - 5 - - 2 - | 3 - - 6 - - 8 - | 7 - - - 5 - . ." },
      B: { ac: "Fmaj7 Fm6 Em7 A7 Dm7 G7 Cmaj7 Cmaj7", mel: "8 - 10 - 12 - 10 - | 8 - 9 - 8 - 6b - | 7 - - - 5 - - - | 5 - 6 - 8# - - - | 8 - 6 - 4 - 6 - | 7 - 9 - 11 - - . | 10 - - 9 - - 7 - | 5 - - - - - . ." } },
    forma: ["A arp pad", "A mel arp pad", "A mel arp pad bajo", "B mel arp pad bajo", "A mel2 arp pad bajo ac", "B mel mel2 arp pad bajo", "A mel mel2 pad bajo ac"] },

  // ---- Las de cada época ----
  radio: { n: "Onda larga", bpm: 112, tono: -2, div: 2, pulsos: 4, swing: .16,
    voces: { mel: { i: "vibra", v: .9 }, mel2: { i: "silbo", v: .4 }, ac: { i: "piano", p: ". x - . x - . .", v: .42 }, bajo: { i: "bajo", p: "1 - 3 - 5 - 3 -", v: .8 }, pad: { i: "colchon", v: .3 }, bat: { k: "x.....x.", r: "..x...x.", h: "x.xxx.xx", v: .5 } },
    sec: {
      A: { ac: "Cmaj7 Am7 Dm7 G7 Em7 A7 Dm7.G7 C6", mel: "5 - 6 5 3 - - 5 | 6 - 5 3 1 - - . | 2 - 4 6 8 - 7 6 | 5 - 4 - 2 - - . | 3 - 5 7 9 - 8 7 | 6 - 5 - 3 - - . | 4 - 6 8 7 - 6 5 | 8 - - 6 8 - . ." },
      B: { ac: "F6 Fm6 Em7 A7 Dm7 G7 C6 G7", mel: "8 - 6 4 6 - - . | 8 - 6b 4 6b - - . | 7 - 5 3 5 - - . | 8# - 7 6 5 - - . | 6 - 4 2 4 - 6 - | 7 - 6 5 4 - 2 - | 3 - 5 6 8 - - . | 7 - 5 - 2 - 5 -" } },
    forma: ["A ac bajo", "A mel ac bajo bat", "A mel mel2 ac bajo bat", "B mel ac bajo bat pad", "A mel ac bajo bat", "B mel mel2 ac bajo bat pad"] },

  noticias: { n: "Boletín", bpm: 132, tono: 0, div: 2, pulsos: 4, swing: 0,
    voces: { mel: { i: "marimba", v: .9 }, mel2: { i: "flauta", v: .35 }, arp: { i: "pizz", p: "0 0 1 0 2 0 1 0", v: .45 }, ac: { i: "cuerda", p: ". . x - . . x -", v: .3 }, bajo: { i: "bajo", p: "1 - - 1 5 - - 5", v: .75 }, pad: { i: "cuerdas", v: .32 }, bat: { k: "x...x...", r: "xx.xxx.x", h: "..x...x.", v: .45 } },
    sec: {
      A: { ac: "C C F F Am7 Am7 Dm7 G7", mel: "5 5 5 - 5 5 6 - | 5 - 3 - 1 - - . | 6 6 6 - 6 6 8 - | 6 - 4 - 1 - - . | 8 8 8 - 8 8 9 - | 8 - 5 - 3 - - . | 4 - 6 - 8 - 6 - | 7 - 5 - 5 5 5 ." },
      B: { ac: "F G7 Em7 Am7 F G7 C C", mel: "6 - 6 8 - - 6 - | 7 - 7 9 - - 7 - | 8 - 7 - 5 - 3 - | 6 - - - - - . . | 6 - 6 8 - - 10 - | 9 - 7 - 5 - 7 - | 8 - 5 - 3 - 5 - | 8 - - - . . . ." } },
    forma: ["A arp bajo", "A mel arp bajo bat", "B mel arp bajo bat", "A mel mel2 ac bajo bat", "B mel mel2 arp bajo bat pad"] },

  musgo: { n: "Donde crece el musgo", bpm: 66, tono: 3, div: 2, pulsos: 3, swing: 0,
    voces: { mel: { i: "flauta", v: .7 }, mel2: { i: "vibra", v: .35 }, arp: { i: "arpa", p: "0 1 2 3 2 1", v: .6 }, bajo: { i: "bajo", p: "1 - - - - -", v: .6 }, pad: { i: "cuerdas", v: .5 }, bat: { h: "..x.x.", v: .25 } },
    sec: {
      A: { ac: "C Am7 F G Em7 Am7 Dm7 G7", mel: "5 - - - 6 5 | 3 - - - - . | 4 - - - 5 6 | 5 - - - - . | 7 - - - 5 - | 8 - - - 6 - | 6 - 4 - 2 - | 2 - - - - ." },
      B: { ac: "F C Dm7 Am7 F C G7 C", mel: "6 - 8 - 6 - | 5 - - - - . | 4 - 6 - 4 - | 3 - - - - . | 6 - 8 - 10 - | 9 - 8 - 5 - | 7 - - - 5 - | 8 - - - - ." } },
    forma: ["A arp pad", "A mel arp pad", "B mel arp bajo pad", "A mel mel2 arp bajo pad", "B mel2 arp bajo pad", "B mel mel2 arp bajo pad bat"] },

  hielo: { n: "Pista de hielo", bpm: 150, tono: 5, div: 2, pulsos: 3, swing: 0,
    voces: { mel: { i: "cajita", v: .9 }, mel2: { i: "silbo", v: .42 }, arp: { i: "kalimba", p: "0 - 2 - 1 -", v: .4 }, ac: { i: "pizz", p: ". . x - x -", v: .5 }, bajo: { i: "bajo", p: "1 - - - - -", v: .8 }, pad: { i: "colchon", v: .35 }, bat: { k: "x.....", r: "..x.x.", h: "..x.x.", v: .45 } },
    sec: {
      A: { ac: "C C G7 G7 G7 G7 C C", mel: "3 - - - 5 - | 8 - - - 5 - | 7 - - - 6 - | 4 - - - - . | 2 - - - 4 - | 7 - - - 4 - | 6 - - - 5 - | 3 - - - - ." },
      B: { ac: "F F C C Dm7 G7 C C", mel: "6 - 6 - 8 - | 6 - - - 4 - | 5 - 5 - 8 - | 5 - - - 3 - | 4 - 4 - 6 - | 7 - 9 - 7 - | 8 - - - - - | 8 - . . . ." } },
    forma: ["A ac bajo", "A mel ac bajo", "A mel mel2 ac bajo bat", "B mel arp bajo bat pad", "B mel mel2 ac bajo bat pad", "A mel arp ac bajo bat"] },

  misterio: { n: "¿Quién fue?", bpm: 108, tono: 0, div: 2, pulsos: 4, swing: .24,
    voces: { mel: { i: "vibra", v: .9 }, mel2: { i: "flauta", v: .36 }, ac: { i: "piano", p: ". . x . . x . .", v: .4 }, bajo: { i: "bajo", p: "1 - 3 - 5 - 3 -", v: .9 }, pad: { i: "cuerdas", v: .28 }, bat: { r: "..x...x.", h: "x.xxx.xx", v: .5 } },
    sec: {
      A: { ac: "Am6 Am6 Dm7 Dm7 E7 E7 Am7 E7", mel: "6 - . 8 - 7 6 . | 5# - - - . . 3 . | 4 - . 6 - 5 4 . | 2 - - - . . . . | 3 - . 5# - 7 9 . | 8 - 7 - 5# - - . | 6 - 8 - 10 - - - | 7 - - - . . . ." },
      B: { ac: "F E7 Am7 D7 F E7 Am7 Am7", mel: "8 - 8 - 10 - 8 - | 7 - - 5# - - . . | 8 - 6 - 3 - 6 - | 4# - - - 6 - . . | 8 - 8 - 10 - 11 - | 10 - 9 - 7 - 5# - | 6 - - - . 3 5# . | 6 - - - . . . ." } },
    forma: ["A bajo bat", "A mel bajo bat", "A mel ac bajo bat", "B mel ac bajo bat pad", "A mel mel2 ac bajo bat", "B mel mel2 ac bajo bat pad"] },

  sospecha: { n: "Sala de preguntas", bpm: 84, tono: 0, div: 2, pulsos: 4, swing: 0,
    voces: { mel: { i: "flauta", v: .62 }, mel2: { i: "cajita", v: .4 }, arp: { i: "pizz", p: "0 . 2 . 1 . 2 .", v: .5 }, bajo: { i: "bajo", p: "1 - - . . . 1 .", v: .8 }, pad: { i: "cuerdas", v: .4 }, bat: { r: "x...x...", h: "..x...x.", v: .35 } },
    sec: {
      A: { ac: "Am7 Am7 F F Dm7 Dm7 E7 E7", mel: "3 - - - 6 - 5# - | 6 - - - - - . . | 4 - - - 8 - 7 - | 6 - - - - - . . | 6 - 5 - 4 - 2 - | 4 - - - 6 - . . | 5# - - - 7 - 9 - | 7 - - - - - . ." },
      B: { ac: "Am7 G F E7 Am7 G F E7", mel: "8 - 7 - 6 - - . | 7 - 5 - 2 - - . | 6 - 4 - 1 - - . | 5# - - - 3 - - . | 8 - 9 - 10 - - . | 9 - 7 - 5 - - . | 8 - 6 - 4 - 6 - | 5# - - - - - . ." } },
    forma: ["A arp bajo bat pad", "A mel arp bajo bat", "B mel arp bajo bat pad", "A mel2 arp bajo pad", "B mel mel2 arp bajo bat pad"] },

  resuelto: { n: "Caso cerrado", bpm: 138, tono: 0, div: 2, pulsos: 4, swing: .2,
    voces: { mel: { i: "acordeon", v: .6 }, mel2: { i: "vibra", v: .6 }, ac: { i: "cuerda", p: ". . x . . . x .", v: .5 }, bajo: { i: "bajo", p: "1 - - . 5 - - .", v: .9 }, pad: { i: "colchon", v: .3 }, bat: { k: "x...x...", s: "..x...x.", h: "x.xxx.xx", v: .5 } },
    sec: {
      A: { ac: "C A7 Dm7 G7 C A7 Dm7.G7 C", mel: "5 . 5 6 . 5 3 . | 5 - 3 - 1# - - . | 2 . 2 4 . 6 8 . | 7 - 6 - 5 - - . | 5 . 5 6 . 8 10 . | 9 - 8 - 6 - - . | 4 - 6 8 7 - 5 7 | 8 - - . 8 . . ." },
      B: { ac: "F F C C D7 D7 G7 G7", mel: "6 - 8 - 10 - 8 6 | 8 - - - . . . . | 5 - 8 - 10 - 8 5 | 8 - - - . . . . | 6 - 9 - 4# - 6 - | 9 - 8 - 6 - - . | 7 - 9 - 11 - 9 - | 7 - 5 - 6 - 7 -" } },
    forma: ["A mel ac bajo bat", "A mel mel2 ac bajo bat", "B mel ac bajo bat pad", "A mel2 ac bajo bat", "B mel mel2 ac bajo bat pad"] },

  mar: { n: "Bajo la bahía", bpm: 88, tono: 2, div: 2, pulsos: 3, swing: 0,
    voces: { mel: { i: "vibra", v: .8 }, mel2: { i: "coro", v: .32 }, arp: { i: "arpa", p: "0 1 2 3 2 1", v: .55 }, bajo: { i: "bajo", p: "1 - - - 5 -", v: .7 }, pad: { i: "colchon", v: .42 }, bat: { b: "x.x.x.", v: .4 } },
    sec: {
      A: { ac: "Cmaj7 Am7 Fmaj7 G Cmaj7 Em7 Fmaj7 G7", mel: "5 - - - 3 5 | 8 - - - 7 - | 6 - - - 5 6 | 7 - - - - . | 5 - - - 3 5 | 10 - - - 9 - | 8 - - 6 - 8 | 9 - - - - ." },
      B: { ac: "Am7 Em7 Fmaj7 C Dm7 Em7 Fmaj7 G7", mel: "10 - - 8 - 6 | 9 - - 7 - - | 8 - - 6 - 4 | 5 - - - - . | 6 - 8 - 10 - | 9 - 7 - 5 - | 6 - 8 - 9 - | 7 - - - - ." } },
    forma: ["A arp pad", "A mel arp pad bajo", "B mel arp pad bajo bat", "A mel mel2 arp pad bajo bat", "B mel2 arp pad bajo", "A mel arp pad bajo bat"] },

  hondo: { n: "Donde no llega la luz", bpm: 60, tono: -3, div: 2, pulsos: 4, swing: 0,
    voces: { mel: { i: "cajita", v: .6 }, mel2: { i: "flauta", v: .42 }, arp: { i: "vibra", p: "0 - - 2 - - 1 -", v: .34 }, bajo: { i: "bajo", p: "1 - - - - - - -", v: .8 }, pad: { i: "cuerdas", v: .6 } },
    sec: {
      A: { ac: "Am7 Fmaj7 Cmaj7 G Am7 Fmaj7 Dm7 E7", mel: "6 - - - 10 - 9 - | 8 - - - - - . . | 5 - - - 10 - 7 - | 9 - - - - - . . | 6 - - - 10 - 12 - | 10 - - - 8 - . . | 9 - - - 8 - 6 - | 7 - - - 5# - . ." },
      B: { ac: "Fmaj7 G Em7 Am7 Fmaj7 G Am7 Am7", mel: "8 - - 9 10 - - - | 9 - - 8 7 - - - | 7 - - 8 9 - - - | 8 - - - 6 - . . | 8 - - 9 10 - - - | 9 - - 10 11 - - - | 10 - - - - - - - | 6 - - - - - . ." } },
    forma: ["A arp pad bajo", "A mel arp pad bajo", "B mel arp pad bajo", "A mel2 arp pad bajo", "B mel mel2 arp pad bajo"] },

  ballena: { n: "La ballena", bpm: 72, tono: 0, div: 2, pulsos: 4, swing: 0,
    voces: { mel: { i: "coro", v: .75 }, mel2: { i: "cajita", v: .5 }, arp: { i: "arpa", p: "0 1 2 3 4 3 2 1", v: .55 }, bajo: { i: "bajo", p: "1 - - - 5 - - -", v: .85 }, pad: { i: "cuerdas", v: .6 }, bat: { k: "x...x...", b: "..x...x.", v: .4 } },
    sec: {
      A: { ac: "C G Am7 F C G F.G C", mel: "3 - - - 5 - - - | 7 - - - 5 - - . | 8 - - - 7 - 6 - | 6 - - - - - . . | 5 - - - 8 - - - | 9 - - - 7 - - . | 8 - 6 - 7 - 9 - | 8 - - - - - . ." },
      B: { ac: "F G Em7 Am7 F G C C", mel: "10 - - - 8 - - - | 9 - - - 7 - - - | 7 - - 8 9 - - - | 8 - - - 6 - - . | 10 - - - 8 - - - | 9 - - 10 11 - - - | 10 - - - 8 - - - | 8 - - - - - . ." } },
    forma: ["A mel arp pad bajo", "A mel mel2 arp pad bajo bat", "B mel arp pad bajo bat", "B mel mel2 arp pad bajo bat"] },

  cine: { n: "Función de las nueve", bpm: 120, tono: 0, div: 2, pulsos: 4, swing: .22,
    voces: { mel: { i: "acordeon", v: .6 }, mel2: { i: "vibra", v: .5 }, ac: { i: "cuerda", p: ". . x . . . x .", v: .45 }, bajo: { i: "bajo", p: "1 - . 5 1 - 5 .", v: .85 }, pad: { i: "colchon", v: .3 }, bat: { k: "x...x...", g: "..x...x.", h: "x.xxx.xx", v: .45 } },
    sec: {
      A: { ac: "C Am7 Dm7 G7 C Am7 Dm7.G7 C", mel: "3 - 5 - 6 - 5 - | 8 - - 7 6 - - . | 4 - 6 - 8 - 6 - | 7 - - 5 4 - - . | 3 - 5 - 6 - 5 - | 8 - 9 - 10 - 8 - | 9 - 8 - 7 - 5 - | 8 - - - - - . ." },
      B: { ac: "F F C C D7 D7 G7 G7", mel: "6 - - - 8 - 6 - | 4 - - - 6 - - . | 5 - - - 8 - 5 - | 3 - - - 5 - - . | 4# - 6 - 8 - 9 - | 8 - 6 - 4# - - . | 5 - 7 - 9 - 11 - | 7 - - - 5 - . ." } },
    forma: ["A ac bajo pad", "A mel ac bajo bat", "B mel2 ac bajo bat pad", "A mel mel2 ac bajo bat"] },

  suspenso: { n: "Algo respira", bpm: 72, tono: 0, div: 2, pulsos: 4, swing: 0,
    voces: { mel: { i: "silbo", v: .55 }, mel2: { i: "cajita", v: .5 }, arp: { i: "pizz", p: "0 . . 1 . . 2 .", v: .5 }, bajo: { i: "bajo", p: "1 - - - . . 1 .", v: .9 }, pad: { i: "cuerdas", v: .55 }, bat: { k: "xx......", v: .5 } },
    sec: {
      A: { ac: "Am7 Am7 Fmaj7 Fmaj7 Dm7 Dm7 E7 E7", mel: "6 - - - - - 7 - | 8 - - - 7 - - . | 6 - - - - - 5 - | 4 - - - - - . . | 4 - - - 6 - 8 - | 7 - - - 6 - - . | 5# - - - - - 7 - | 5# - - - - - . ." },
      B: { ac: "Am7 F Dm7 E7 Am7 F E7 Am7", mel: "10 - - 9 8 - - . | 8 - - 7 6 - - . | 6 - - 5 4 - - . | 5# - - - 7 - - . | 10 - - 9 8 - - . | 11 - - 10 8 - - . | 9 - 8 - 7 - 5# - | 6 - - - - - . ." } },
    forma: ["A mel2 bajo pad", "A mel arp bajo pad bat", "B mel arp bajo pad bat", "B mel2 bajo pad bat"] },

  oeste: { n: "Polvo y espuelas", bpm: 126, tono: 0, div: 2, pulsos: 4, swing: 0,
    voces: { mel: { i: "silbo", v: .62 }, mel2: { i: "coro", v: .45 }, ac: { i: "charango", p: "x . x x x . x x", v: .32 }, bajo: { i: "bajo", p: "1 - . . 5 - . .", v: .9 }, pad: { i: "cuerdas", v: .3 }, bat: { k: "x...x...", r: "..xx..xx", v: .5 } },
    sec: {
      A: { ac: "Am Am F G Am Am G Am", mel: "3 - 6 - 6 - 7 - | 8 - - 7 6 - - . | 8 - - 7 6 - 4 - | 5 - - - - - . . | 3 - 6 - 6 - 7 - | 8 - - 9 10 - - . | 9 - 7 - 5 - 7 - | 6 - - - - - . ." },
      B: { ac: "C G Am F C G F.G Am", mel: "10 - - 9 8 - 5 - | 9 - - - 7 - - . | 8 - - 7 6 - 3 - | 6 - - - 4 - - . | 5 - - 6 8 - 10 - | 9 - - - 7 - 5 - | 6 - 8 - 7 - 9 - | 6 - - - - - . ." } },
    forma: ["A ac bajo bat", "A mel ac bajo bat", "B mel mel2 ac bajo bat pad", "A mel mel2 ac bajo bat"] },

  verano: { n: "Verano", bpm: 116, tono: 5, div: 2, pulsos: 4, swing: .14,
    voces: { mel: { i: "marimba", v: .9 }, mel2: { i: "silbo", v: .42 }, ac: { i: "cuerda", p: ". . x . . . x .", v: .4 }, arp: { i: "kalimba", p: "0 . 2 1 . 2 3 .", v: .4 }, bajo: { i: "bajo", p: "1 - . 5 . 5 1 -", v: .85 }, pad: { i: "colchon", v: .28 }, bat: { k: "x...x...", r: "..x...x.", h: ".x.x.x.x", v: .5 } },
    sec: {
      A: { ac: "C F C G7 C F G7 C", mel: "3 - 5 - . 5 8 - | 6 - 4 - . 4 6 - | 5 - 3 - . 3 5 - | 4 - - 3 2 - - . | 3 - 5 - . 5 8 - | 10 - 8 - 6 - 8 - | 7 - 9 7 5 - 7 - | 8 - - - - . . ." },
      B: { ac: "F C G7 C F C Dm7 G7", mel: "8 - 8 6 . 6 8 - | 5 - - - 3 - 5 - | 7 - 7 5 . 4 5 - | 3 - - - - . . . | 8 - 8 6 . 6 8 - | 10 - 8 - 5 - 3 - | 4 - 6 - 8 - 6 - | 7 - 5 - - . . ." } },
    forma: ["A ac arp bajo", "A mel ac bajo bat", "B mel ac bajo bat pad", "A mel mel2 ac arp bajo bat", "B mel2 arp bajo bat pad"] },

  otono: { n: "Otoño", bpm: 84, tono: -3, div: 2, pulsos: 3, swing: .08,
    voces: { mel: { i: "acordeon", v: .5 }, mel2: { i: "vibra", v: .45 }, arp: { i: "arpa", p: "0 1 2 3 2 1", v: .45 }, ac: { i: "cuerda", p: ". . x - x -", v: .3 }, bajo: { i: "bajo", p: "1 - - - 5 -", v: .75 }, pad: { i: "cuerdas", v: .3 } },
    sec: {
      A: { ac: "Am7 Dm7 G7 Cmaj7 Fmaj7 Dm7 E7 Am", mel: "10 - 9 8 6 - | 8 - - - 6 4 | 7 - 6 5 4 - | 5 - - - 3 - | 6 - 5 4 6 - | 8 - 6 - 4 - | 5# - 7 - 9 - | 6 - - - - ." },
      B: { ac: "Fmaj7 Cmaj7 Dm7 Am7 Fmaj7 Cmaj7 E7 E7", mel: "8 - - - 6 - | 7 - - 5 3 - | 6 - - 4 2 - | 3 - - - - . | 8 - - 9 10 - | 12 - - 10 7 - | 9 - 7 - 5# - | 7 - - - - ." } },
    forma: ["A arp bajo", "A mel arp bajo", "B mel ac bajo pad", "A mel2 arp ac bajo", "B mel mel2 arp bajo pad"] },

  invierno: { n: "Invierno", bpm: 96, tono: 0, div: 2, pulsos: 4, swing: 0,
    voces: { mel: { i: "cajita", v: .85 }, mel2: { i: "coro", v: .34 }, arp: { i: "pizz", p: "0 . 2 . 1 . 2 .", v: .5 }, bajo: { i: "bajo", p: "1 - - - 5 - - -", v: .65 }, pad: { i: "cuerdas", v: .32 }, bat: { h: "x.x.x.x.", r: "x...x...", v: .3 } },
    sec: {
      A: { ac: "C Em7 F C Am7 Dm7 G7 C", mel: "8 - 12 - 10 - 8 - | 7 - 10 - 7 - - . | 6 - 8 - 11 - 10 - | 8 - - - 5 - - . | 8 - 10 - 8 - 6 - | 9 - 8 - 6 - 4 - | 5 - 7 - 9 - 7 - | 8 - - - - - . ." },
      B: { ac: "F G7 Em7 Am7 F G7 C C", mel: "6 - 8 - 10 - 8 - | 9 - 7 - 5 - - . | 7 - 9 - 10 - 7 - | 8 - - - 6 - - . | 6 - 8 - 11 - 8 - | 9 - 11 - 9 - 7 - | 10 - - 9 8 - - - | 8 - - - . . . ." } },
    forma: ["A arp pad", "A mel arp bajo", "B mel arp bajo pad bat", "A mel mel2 arp bajo pad bat", "B mel2 arp pad"] },

  primavera: { n: "Primavera", bpm: 120, tono: 2, div: 2, pulsos: 3, swing: .06,
    voces: { mel: { i: "flauta", v: .55 }, mel2: { i: "pizz", v: .5 }, arp: { i: "arpa", p: "0 2 1 3 2 1", v: .45 }, ac: { i: "pizz", p: ". . x . x .", v: .42 }, bajo: { i: "bajo", p: "1 - - - 5 -", v: .7 }, pad: { i: "cuerdas", v: .28 } },
    sec: {
      A: { ac: "C G7 Am7 F C F G7 C", mel: "5 - 8 - 10 - | 9 - 7 - 5 - | 6 - 8 - 10 - | 8 - 6 - 4 - | 5 - 8 - 12 - | 11 - 10 - 8 - | 9 - 11 9 7 - | 8 - - - - ." },
      B: { ac: "F C Dm7 G7 F C G7 C", mel: "11 - 10 - 8 - | 10 - 8 - 5 - | 6 - 8 6 4 - | 5 - 7 - 9 - | 11 - 10 - 8 - | 12 - 10 - 8 - | 9 - 7 - 5 7 | 8 - - - - ." } },
    forma: ["A ac bajo", "A mel ac bajo", "B mel arp bajo pad", "A mel mel2 ac bajo", "B mel2 arp bajo pad"] },

  nuevo: { n: "Por los viejos tiempos", bpm: 100, tono: -5, div: 2, pulsos: 4, swing: .1, // tradicional de Escocia
    voces: { mel: { i: "acordeon", v: .55 }, mel2: { i: "vibra", v: .36 }, arp: { i: "arpa", p: "0 1 2 3 2 1 2 1", v: .4 }, ac: { i: "cuerda", p: ". . x - . . x -", v: .36 }, bajo: { i: "bajo", p: "1 - - - 5 - - -", v: .8 }, pad: { i: "cuerdas", v: .3 }, bat: { k: "x...x...", r: "..x...x.", h: "x.x.x.x.", v: .4 } },
    sec: {
      I: { ac: "C G7", mel: ". . . . . . . . | . . . . . . 5 -" },
      A: { ac: "C G7 C F C G7 F.G7 C", mel: "8 - - 8 8 - 10 - | 9 - - 8 9 - 10 - | 8 - - 8 10 - 12 - | 13 - - - - - 13 - | 12 - - 10 10 - 8 - | 9 - - 8 9 - 10 - | 8 - - 6 6 - 5 - | 8 - - - - - 13 -" },
      B: { ac: "C G7 C F C G7 F.G7 C", mel: "12 - - 10 10 - 8 - | 9 - - 8 9 - 13 - | 12 - - 10 10 - 12 - | 13 - - - - - 13 - | 12 - - 10 10 - 8 - | 9 - - 8 9 - 10 - | 8 - - 6 6 - 5 - | 8 - - - - - 5 -" } },
    forma: ["I arp mel", "A mel arp bajo", "B mel arp bajo ac pad", "A mel mel2 ac bajo bat", "B mel mel2 ac bajo bat pad"] },

  patrias: { n: "Pie de cueca", bpm: 132, tono: 0, div: 2, pulsos: 3, swing: 0,
    voces: { mel: { i: "acordeon", v: .6 }, mel2: { i: "arpa", v: .6 }, ac: { i: "charango", p: "x . x x x .", v: .42 }, arp: { i: "arpa", p: "0 2 1 3 2 3", v: .42 }, bajo: { i: "bajo", p: "1 - . 5 . 5", v: .9 }, bat: { k: "x..x..", r: "..x.xx", h: "x.xx.x", v: .55 } },
    sec: {
      A: { ac: "C C G7 G7 G7 G7 C C", mel: "5 - 5 8 - 10 | 12 - 10 8 - 5 | 7 - 7 9 - 11 | 9 - - - - . | 11 - 11 9 - 7 | 5 - 7 9 - 11 | 10 - 9 8 - 5 | 8 - - - - ." },
      B: { ac: "F F C C G7 G7 C C", mel: "8 - 8 11 - 13 | 11 - 8 6 - 8 | 10 - 12 10 - 8 | 5 - - - - . | 7 - 9 11 - 9 | 7 - 5 4 - 2 | 3 - 5 8 - 10 | 8 - - - - ." } },
    forma: ["A ac bajo bat", "A mel ac bajo bat", "B mel ac arp bajo bat", "A mel mel2 ac bajo bat", "B mel2 ac bajo bat"] },

  brujas: { n: "Noche de Brujas", bpm: 104, tono: -3, div: 2, pulsos: 4, swing: .22,
    voces: { mel: { i: "vibra", v: .75 }, mel2: { i: "silbo", v: .42 }, arp: { i: "pizz", p: "0 . 1 . 2 . 1 .", v: .6 }, ac: { i: "pizz", p: ". . x . . . x x", v: .45 }, bajo: { i: "bajo", p: "1 . . 1 5 . 3 .", v: .95 }, pad: { i: "coro", v: .22 }, bat: { k: "x..x..x.", r: "....x...", h: "x.xxx.xx", v: .42 } },
    sec: {
      A: { ac: "Am Dm E7 Am Am Dm E7 Am", mel: "6 - 8 - 10 - . 9# | 11 - 10 - 9 - . . | 9 - 7 - 5# - . 5 | 6 - - - . . 3 - | 6 - 8 - 10 - . 9# | 11 - 9 - 13 - . . | 12# - 10 - 9 - 7 - | 6 - - - . . . ." },
      B: { ac: "Dm Am E7 Am Dm Am E7 E7", mel: "9 - 11 - 13 - 11 - | 10 - - - 8 - . . | 7 - 9 - 7 - 5# - | 6 - . 8 . 10 . . | 9 - 11 - 13 - 11 - | 10 - 8 - 6 - . . | 5# - 7 - 9 - 11 - | 10 - - - . . . ." } },
    forma: ["A arp bajo", "A mel arp bajo bat", "B mel ac bajo bat pad", "A mel mel2 arp bajo bat", "B mel2 ac bajo bat pad"] },

  navidad: { n: "Noche de paz", bpm: 88, tono: -2, div: 2, pulsos: 3, swing: 0, // F. X. Gruber, 1818
    voces: { mel: { i: "cajita", v: .9 }, mel2: { i: "coro", v: .42 }, arp: { i: "arpa", p: "0 1 2 3 2 1", v: .42 }, bajo: { i: "bajo", p: "1 - - - 5 -", v: .6 }, pad: { i: "cuerdas", v: .34 }, ac: { i: "vibra", p: "x - - . . .", v: .2 } },
    sec: {
      A: { ac: "C C C C G7 G7 C C", mel: "5 - - 6 5 - | 3 - - - - - | 5 - - 6 5 - | 3 - - - - - | 9 - - - 9 - | 7 - - - - - | 8 - - - 8 - | 5 - - - - ." },
      B: { ac: "F F C C F F C C", mel: "6 - - - 6 - | 8 - - 7 6 - | 5 - - 6 5 - | 3 - - - - . | 6 - - - 6 - | 8 - - 7 6 - | 5 - - 6 5 - | 3 - - - - ." },
      C: { ac: "G7 G7 C C C G7 C C", mel: "9 - - - 9 - | 11 - - 9 7 - | 8 - - - - - | 10 - - - - . | 8 - 5 - 3 - | 5 - - 4 2 - | 1 - - - - - | 1 - - . . ." } },
    forma: ["C arp pad", "A mel arp pad", "B mel arp bajo pad", "C mel arp bajo pad", "A mel mel2 arp bajo ac", "B mel mel2 arp bajo pad", "C mel mel2 arp bajo pad ac"] },

  cumple: { n: "Cumpleaños feliz", bpm: 112, tono: -2, div: 2, pulsos: 3, swing: .1, // M. Hill, 1893
    voces: { mel: { i: "kalimba", v: .95 }, mel2: { i: "silbo", v: .45 }, ac: { i: "cuerda", p: ". . x - x -", v: .42 }, arp: { i: "pizz", p: "0 . 1 . 2 .", v: .45 }, bajo: { i: "bajo", p: "1 - - - 5 -", v: .85 }, pad: { i: "cuerdas", v: .26 }, bat: { k: "x.....", r: "..x.x.", h: "x.x.x.", v: .45 } },
    sec: {
      I: { ac: "C G7", mel: ". . . . . . | . . . . 5 5" },
      A: { ac: "C G7 G7 C C F C.G7 C", mel: "6 - 5 - 8 - | 7 - - - 5 5 | 6 - 5 - 9 - | 8 - - - 5 5 | 12 - 10 - 8 - | 7 - 6 - 11 11 | 10 - 8 - 9 - | 8 - - - 5 5" } },
    forma: ["I ac bajo mel", "A mel ac bajo", "A mel arp bajo bat", "A mel mel2 ac bajo bat pad"] },

  casa: { n: "En casa", bpm: 82, tono: -2, div: 2, pulsos: 4, swing: .2,
    voces: { mel: { i: "vibra", v: .7 }, mel2: { i: "flauta", v: .35 }, arp: { i: "piano", p: "0 . 2 . 1 . 3 2", v: .4 }, ac: { i: "cuerda", p: "x - . x - . x -", v: .34 }, bajo: { i: "bajo", p: "1 - - . 5 - 1 .", v: .8 }, pad: { i: "colchon", v: .35 }, bat: { k: "x..x....", r: "....x...", b: "x.x.x.x.", v: .4 } },
    sec: {
      A: { ac: "C Am7 Dm7 G7 C Am7 Dm7.G7 C", mel: "3 - 5 - 8 - 7 5 | 6 - 5 3 1 - - . | 2 - 4 - 6 - 5 4 | 5 - - - - - . . | 3 - 5 - 8 - 9 8 | 6 - 8 6 5 - - . | 4 - 6 5 4 - 2 - | 1 - - - - - . ." },
      B: { ac: "F G Em7 Am7 Dm7 G7 C C", mel: "6 - - 8 6 - 5 - | 7 - - 5 4 - 2 - | 5 - - 7 5 - 3 - | 6 - - - 5 - 3 - | 4 - - 6 4 - 2 - | 5 - 4 - 2 - 4 - | 3 - - - - - . . | 5 - - - - - . ." } },
    forma: ["A arp bajo", "A mel arp bajo", "A mel ac bajo bat", "B mel ac bajo bat pad", "A mel2 arp bajo pad", "B mel mel2 arp bajo bat", "A mel ac bajo bat", "A arp bajo pad"] },

  globo: { n: "De visita", bpm: 126, tono: -5, div: 2, pulsos: 3, swing: 0,
    voces: { mel: { i: "acordeon", v: .5 }, mel2: { i: "silbo", v: .4 }, arp: { i: "cuerda", p: ". . 1 - 2 -", v: .5 }, ac: { i: "cuerda", p: ". . x - x -", v: .35 }, bajo: { i: "bajo", p: "1 - - - . .", v: .9 }, pad: { i: "colchon", v: .3 }, bat: { k: "x.....", b: "..x.x.", v: .45 } },
    sec: {
      A: { ac: "C Am7 Dm7 G7 C E7 F.G C", mel: "5 - 8 7 - 5 | 6 - 5 3 - - | 4 - 6 8 - 6 | 7 - - 5 - . | 5 - 8 9 - 10 | 9 - 7 5# - - | 6 - 8 7 - 9 | 8 - - - - ." },
      B: { ac: "F G Em7 Am7 F G C C", mel: "8 - 9 10 - 8 | 9 - 7 5 - - | 7 - 8 9 - 7 | 8 - 6 3 - - | 6 - 8 10 - 8 | 9 - 10 11 - 9 | 10 - 8 5 - 8 | 8 - - - - ." } },
    forma: ["A arp bajo", "A mel ac bajo", "A mel ac bajo bat", "B mel ac bajo bat pad", "A mel2 arp bajo pad", "B mel mel2 ac bajo bat", "A mel ac bajo bat", "B mel2 arp bajo pad"] },

  fiesta: { n: "El concierto", bpm: 126, tono: 2, div: 4, pulsos: 4, swing: .06,
    voces: { mel: { i: "acordeon", v: .55 }, mel2: { i: "kalimba", v: .7 }, ac: { i: "cuerda", p: "x . . x . . x . x . . x . x x .", v: .5 }, bajo: { i: "bajo", p: "1 - . 1 - . 5 - 8 - . 5 - . 3 -", v: 1 }, arp: { i: "arpa", p: "0 1 2 3 4 3 2 1 0 1 2 3 4 3 2 1", v: .35 }, pad: { i: "coro", v: .4 }, bat: { k: "x...x...x...x...", s: "....x.......x...", p: "....x..x....x..x", h: "..x...x...x...x.", t: "..........x.xx.x", v: .7 } },
    sec: {
      A: { ac: "C F G7 C C Am7 F.G C", mel: "5 - - - 3 - 5 - 8 - - - 7 - 5 - | 6 - - - - - 5 - 4 - - - - - . . | 4 - - - 2 - 4 - 7 - - - 6 - 4 - | 5 - - - - - 4 - 3 - - - - - . . | 5 - - - 3 - 5 - 8 - - - 9 - 8 - | 10 - - - 9 - 8 - 6 - - - - - . . | 4 - - - 6 - 8 - 7 - - - 5 - 7 - | 8 - - - . . 5 . 8 - - - . . . ." },
      B: { ac: "Am7 F C G Am7 F Dm7 G7", mel: "10 . 10 . 9 . 8 - . . 6 . 8 . 9 . | 8 - - - 6 - - - . . . . . . . . | 10 . 10 . 9 . 8 - . . 5 . 8 . 10 . | 9 - - - 7 - - - . . . . . . . . | 10 . 10 . 12 . 10 - . . 8 . 6 . 8 . | 6 - - - 8 - - - . . . . . . . . | 9 . 8 . 6 . 4 - . . 6 . 8 . 9 . | 11 - - - 9 - 7 - 5 - . . . . . ." } },
    forma: ["A mel ac bajo bat", "A mel mel2 ac bajo bat arp", "B mel ac bajo bat pad", "B mel mel2 ac bajo bat pad", "A mel mel2 ac bajo bat arp pad"] },

  noche: { n: "Para dormirlo", bpm: 62, tono: -2, div: 2, pulsos: 3, swing: 0,
    voces: { mel: { i: "cajita", v: .7 }, mel2: { i: "coro", v: .35 }, arp: { i: "arpa", p: "0 2 1 3 2 1", v: .4 }, bajo: { i: "bajo", p: "1 - - - - -", v: .5 }, pad: { i: "cuerdas", v: .4 } },
    sec: {
      A: { ac: "C G7 Am7 Em7 F C Dm7.G7 C", mel: "5 - - 3 - 5 | 4 - - 2 - - | 3 - - 1 - 3 | 2 - - - - . | 6 - - 4 - 6 | 5 - 8 - 5 - | 4 - 2 7 - 5 | 8 - - - - ." },
      B: { ac: "F Em7 Dm7 Cmaj7 F Em7 Am7 G7", mel: "8 - - 6 - 4 | 7 - - 5 - - | 6 - - 4 - 2 | 5 - - 3 - . | 8 - - 6 - 8 | 7 - 5 - 3 - | 5 - - 3 - 1 | 2 - - - - ." } },
    forma: ["A arp pad", "A mel arp pad", "B mel arp pad bajo", "A mel mel2 arp pad bajo", "B mel2 arp pad"] },
};

// Los ocho músicos perdidos de la isla. Cada uno que aparece se suma a cualquier canción.
export const MUSICOS = {
  campanas: { n: "Las campanas", c: "#FFC247" }, tambor: { n: "El bombo", c: "#C7553F" }, flauta: { n: "La flauta", c: "#8FD6A6" }, charango: { n: "El charango", c: "#EE9A2B" },
  coro: { n: "El coro", c: "#F7A8BC" }, acordeon: { n: "El acordeón", c: "#F2645A" }, marimba: { n: "La marimba", c: "#7DB3E8" }, silbido: { n: "El silbido", c: "#B394E6" },
};
