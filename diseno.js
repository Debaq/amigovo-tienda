// El diseño de un amigovo: catálogo, personajes y el código corto que viaja en los enlaces.
// El objeto es compatible con el de la herramienta de taller (Amigovo_proyecto.html).
export const COLORES = [["Yema","#FFC247"],["Naranjo","#EE9A2B"],["Coral","#FF7A5C"],["Rojo","#F2645A"],["Rosado","#F7A8BC"],["Lila","#B394E6"],["Violeta","#6B4BB8"],["Azul","#3E6FCB"],["Celeste","#7DB3E8"],["Turquesa","#2FA8A2"],["Menta","#8FD6A6"],["Verde hoja","#3C9A60"],["Crema","#FFF1D8"],["Durazno","#FFE0D6"],["Blanco","#F7F8FA"],["Gris","#D5DDE8"],["Café","#7A5038"],["Grafito","#2A2536"]];
export const OJOS = [["Agua","#7CF0E0"],["Miel","#FFC65A"],["Lima","#C9F77A"],["Cielo","#8BE9FF"],["Rosa","#FFB3D1"],["Blanco","#F7F8FA"]];
export const ENCAJES = { arriba_izquierda:"Arriba izquierda", arriba_centro:"Arriba centro", arriba_derecha:"Arriba derecha", lado_izquierda:"Lado izquierdo", espalda:"Espalda", lado_derecha:"Lado derecho", abajo_izquierda:"Abajo izquierda", abajo_centro:"Abajo centro", abajo_derecha:"Abajo derecha" };
export const CARAS = { tierno:"Tierno", feliz:"Feliz", travieso:"Travieso", robot:"Robot", sorpresa:"Sorpresa", calma:"En calma" };
export const CASCARONES = { yema:"Roto", brote:"Ondas", chispa:"Escamas", tuerca:"Metal", pinguino:"Panza" };
export const CATALOGO = {
  cabeza: { yema:"Copete", brote:"Hojas", chispa:"Cuerno", tuerca:"Antena", pinguino:"Plumas" },
  mano: { yema:"Mano", brote:"Hoja", chispa:"Ala", tuerca:"Pinza", pinguino:"Aleta" },
  pie: { yema:"Pata", brote:"Raíz", chispa:"Garra", tuerca:"Bota", pinguino:"Palmeada" },
  espalda: { yema:"Rabo", brote:"Brote", chispa:"Cola", tuerca:"Llave", pinguino:"Cola corta" },
  base: { soporte:"Soporte", nido:"Nido" },
};
// Pares de piezas que se tocan: [encaje, pieza, encaje, pieza]
const CRUCES = [["arriba_centro","pinguino","arriba_derecha","brote"],["arriba_centro","pinguino","arriba_izquierda","brote"],["arriba_centro","brote","arriba_derecha","pinguino"],["arriba_centro","brote","arriba_izquierda","pinguino"],["arriba_centro","brote","arriba_derecha","brote"],["arriba_centro","brote","arriba_izquierda","brote"],["arriba_centro","brote","arriba_derecha","chispa"],["arriba_centro","brote","arriba_izquierda","chispa"],["arriba_centro","brote","arriba_derecha","tuerca"],["arriba_centro","brote","arriba_izquierda","tuerca"],["arriba_centro","tuerca","arriba_derecha","brote"],["arriba_centro","tuerca","arriba_izquierda","brote"]];
const SENTIDOS = ["botones","mpu","toque","vibrador","buzzer","ldr"];

export const color = n => COLORES.find(c => c[0] === n)[1];
export const nombreColor = h => ([...COLORES, ...OJOS].find(c => c[1].toUpperCase() === String(h).toUpperCase()) || [h])[0];
export const copia = o => JSON.parse(JSON.stringify(o));
export const tipo = l => /arriba/.test(l) ? "cabeza" : /lado/.test(l) ? "mano" : l === "abajo_centro" ? "base" : /abajo/.test(l) ? "pie" : "espalda";
export const nombrePieza = (l, p) => CATALOGO[tipo(l)][p];

const par = (a, p) => ({ [a + "_izquierda"]: p, [a + "_derecha"]: p });
const personaje = (cascaron, cara, piezas, cuerpo, casc, pieza, ojos) => {
  const col = { cuerpo: color(cuerpo), cascaron: color(casc), marco: color("Grafito"), cara: ojos };
  for (const l in piezas) col[l] = color(pieza);
  return { cascaron, cara, piezas, col };
};
export const PERSONAJES = {
  Yema: personaje("yema","tierno",{...par("lado","yema"),...par("abajo","yema")},"Yema","Crema","Naranjo","#7CF0E0"),
  Brote: personaje("brote","feliz",{arriba_centro:"brote",...par("lado","brote"),...par("abajo","yema")},"Menta","Crema","Verde hoja","#C9F77A"),
  Chispa: personaje("chispa","travieso",{...par("arriba","chispa"),...par("lado","chispa"),...par("abajo","chispa"),espalda:"chispa"},"Lila","Durazno","Coral","#FFC65A"),
  Tuerca: personaje("tuerca","robot",{arriba_centro:"tuerca",...par("lado","tuerca"),...par("abajo","tuerca")},"Celeste","Gris","Rojo","#8BE9FF"),
  Pingu: (() => { const p = personaje("pinguino","tierno",{arriba_centro:"pinguino",...par("lado","pinguino"),...par("abajo","pinguino"),espalda:"pinguino"},"Grafito","Blanco","Grafito","#8BE9FF"); for (const l of ["abajo_derecha","abajo_izquierda","pico"]) p.col[l] = color("Naranjo"); return p; })(),
};
export const nuevo = (p = "Yema") => ({ v: 5, nombre: "", elec: { placa: "s3", mod: [...SENTIDOS] }, mano: "d", gen: { energia: 60, timidez: 30, travesura: 40 }, ...copia(PERSONAJES[p]) });

export const colorDe = (d, k) => d.col[k] || (k === "botones" ? colorDe(d, "marco") : k === "panel" ? colorDe(d, "cuerpo") : ENCAJES[k] || k === "pico" ? color("Naranjo") : { cuerpo: color("Yema"), cascaron: color("Crema"), marco: color("Grafito"), cara: "#7CF0E0" }[k]);

// Las patas van de a dos e iguales. Las manos también van de a dos, pero cada una puede ser distinta. El soporte reemplaza a las patas.
export function emparejar(p, tocado) {
  for (const a of ["lado", "abajo"]) {
    const d = a + "_derecha", i = a + "_izquierda";
    if (tocado === d || tocado === i) { const otro = tocado === d ? i : d; if (!p[tocado]) delete p[otro]; else if (a === "abajo" || !p[otro]) p[otro] = p[tocado]; }
    else if (a === "lado" && (p[d] || p[i])) { p[d] ||= p[i]; p[i] ||= p[d]; }
    else if (p[d]) p[i] = p[d]; else delete p[i];
  }
  if (p.abajo_centro && p.abajo_derecha) {
    if (tocado && tocado !== "abajo_centro") delete p.abajo_centro;
    else { delete p.abajo_derecha; delete p.abajo_izquierda; }
  }
  return p;
}
// Al poner una pieza, saca las que se tocan con ella. Devuelve los nombres de las que sacó.
export function despejar(p, puesto) {
  const fuera = [];
  for (const [a, x, b, y] of CRUCES) if (p[a] === x && p[b] === y && (a === puesto || b === puesto)) { const o = a === puesto ? b : a; fuera.push(nombrePieza(o, p[o])); delete p[o]; }
  return fuera;
}
export function choque(p) {
  for (const [a, x, b, y] of CRUCES) if (p[a] === x && p[b] === y)
    return `${nombrePieza(a, x)} (${ENCAJES[a].toLowerCase()}) y ${nombrePieza(b, y)} (${ENCAJES[b].toLowerCase()}) se tocan. Cambia o quita una para seguir.`;
  return "";
}

// Los huevos del nidal. Cada uno trae un carácter y una tendencia; la forma exacta sale al azar y después la persona la cambia.
export const HUEVOS = {
  sol: { n: "Huevo soleado", de: "un huevo soleado", q: "Colores alegres. No sabe estar quieto.", tono: "#FFC247", pintas: "#FF7A5C", cuerpo: ["Yema", "Naranjo", "Coral", "Rosado"], casc: ["Crema", "Durazno", "Blanco"], pieza: ["Naranjo", "Coral", "Rojo", "Turquesa"], fam: ["yema", "yema", "chispa", "brote"], caras: ["feliz", "tierno"], ojos: ["Miel", "Agua", "Blanco"], gen: [84, 14, 42] },
  mar: { n: "Huevo de mar", de: "un huevo de mar", q: "Llegó flotando. Calmado, hasta que se aburre.", tono: "#8FD3DE", pintas: "#2C7FA8", cuerpo: ["Turquesa", "Azul", "Celeste", "Coral"], casc: ["Blanco", "Crema", "Durazno"], pieza: ["Coral", "Yema", "Blanco", "Azul"], fam: ["pinguino", "yema", "pinguino", "brote"], caras: ["calma", "feliz", "sorpresa"], ojos: ["Agua", "Cielo", "Blanco"], gen: [46, 26, 52] },
  bosque: { n: "Huevo del bosque", de: "un huevo del bosque", q: "Tonos de hoja. Le cuesta confiar.", tono: "#A9D3A4", pintas: "#3C9A60", cuerpo: ["Menta", "Verde hoja", "Café", "Turquesa"], casc: ["Crema", "Durazno"], pieza: ["Verde hoja", "Café", "Yema", "Menta"], fam: ["brote", "brote", "brote", "yema"], caras: ["tierno", "calma"], ojos: ["Lima", "Miel"], gen: [34, 86, 18] },
  luna: { n: "Huevo de luna", de: "un huevo de luna", q: "Duerme de día. Despierta si alguien le canta.", tono: "#4A4580", pintas: "#FFE58A", cuerpo: ["Violeta", "Grafito", "Lila", "Azul"], casc: ["Lila", "Gris", "Crema"], pieza: ["Yema", "Lila", "Blanco", "Rosado"], fam: ["chispa", "brote", "pinguino", "yema"], caras: ["calma", "sorpresa"], ojos: ["Miel", "Blanco", "Cielo"], gen: [22, 72, 40] },
  tormenta: { n: "Huevo de tormenta", de: "un huevo de tormenta", q: "Cuernos, quizás alas. Trae problemas.", tono: "#B394E6", pintas: "#4B3A8C", cuerpo: ["Lila", "Violeta", "Grafito", "Azul"], casc: ["Durazno", "Gris", "Lila"], pieza: ["Coral", "Violeta", "Yema"], fam: ["chispa", "chispa", "chispa", "tuerca"], caras: ["travieso"], ojos: ["Miel", "Rosa", "Lima"], gen: [72, 18, 90] },
  metal: { n: "Huevo de metal", de: "un huevo de metal", q: "Algo suena adentro. Es muy ordenado.", tono: "#B9CADD", pintas: "#4F6F99", cuerpo: ["Celeste", "Gris", "Azul", "Turquesa"], casc: ["Gris", "Blanco"], pieza: ["Rojo", "Naranjo", "Azul", "Grafito"], fam: ["tuerca", "tuerca", "tuerca", "yema"], caras: ["robot", "calma"], ojos: ["Cielo", "Agua", "Lima"], gen: [52, 34, 10] },
  hielo: { n: "Huevo de hielo", de: "un huevo de hielo", q: "Tiene frío. Podría nacer con pico.", tono: "#F1F8FD", pintas: "#8CC4EA", cuerpo: ["Blanco", "Celeste", "Grafito", "Gris"], casc: ["Blanco", "Gris"], pieza: ["Grafito", "Celeste", "Azul"], fam: ["pinguino"], caras: ["tierno", "sorpresa"], ojos: ["Cielo", "Blanco"], gen: [40, 58, 28] },
  sorpresa: { n: "Huevo sorpresa", de: "un huevo sorpresa", q: "Ni nosotros sabemos qué trae.", tono: "#F4EFFA", pintas: "#B9AECB" },
};
export function nacerDe(k) {
  const h = HUEVOS[k], uno = a => a[Math.floor(Math.random() * a.length)], t = Object.keys(CASCARONES), d = nuevo();
  if (!h.cuerpo) { const x = azar(d); x.gen = { energia: 10 + Math.round(Math.random() * 80), timidez: 10 + Math.round(Math.random() * 80), travesura: 10 + Math.round(Math.random() * 80) }; return x; }
  const fam = () => Math.random() < .12 ? uno(t) : uno(h.fam), otra = (l, ...no) => uno(l.filter(c => !no.includes(c))), cuerpo = uno(h.cuerpo), casc = otra(h.casc, cuerpo), pieza = otra(h.pieza, cuerpo); let p, n = 0;
  do { p = {}; const r = Math.random(); if (r < .45) p.arriba_centro = fam(); else if (r < .8) Object.assign(p, par("arriba", fam())); else Object.assign(p, par("arriba", fam()), { arriba_centro: fam() }); } while (choque(p) && n++ < 40);
  if (choque(p)) delete p.arriba_centro;
  Object.assign(p, par("lado", fam())); if (Math.random() < .2) p.lado_izquierda = fam(); Object.assign(p, par("abajo", fam())); if (Math.random() < .6) p.espalda = fam();
  const col = { cuerpo: color(cuerpo), cascaron: color(casc), marco: color(cuerpo === "Grafito" ? "Gris" : "Grafito"), cara: Object.fromEntries(OJOS)[uno(h.ojos)] }; for (const l in p) col[l] = color(pieza);
  for (const l of ["abajo_derecha", "abajo_izquierda"]) if (p[l] === "pinguino") col[l] = color("Naranjo");
  const gen = Object.fromEntries(["energia", "timidez", "travesura"].map((g, i) => [g, Math.max(0, Math.min(100, Math.round(h.gen[i] + Math.random() * 20 - 10)))]));
  return { ...d, cascaron: fam(), cara: uno(h.caras), piezas: p, col, gen };
}

export function azar(d) {
  const uno = a => a[Math.floor(Math.random() * a.length)];
  const tonos = COLORES.map(c => c[1]).filter(c => c !== color("Grafito"));
  const cuerpo = uno(tonos), pieza = uno(tonos.filter(c => c !== cuerpo)), t = Object.keys(CASCARONES);
  let p, n = 0;
  do {
    p = {};
    if (Math.random() < .55) Object.assign(p, par("arriba", uno(t)));
    if (!p.arriba_derecha || Math.random() < .4) p.arriba_centro = uno(t);
  } while (choque(p) && n++ < 40);
  if (choque(p)) delete p.arriba_centro;
  Object.assign(p, par("lado", uno(t)), Math.random() < .3 ? { lado_izquierda: uno(t) } : {}, Math.random() < .2 ? { abajo_centro: uno(["soporte", "nido"]) } : par("abajo", uno(t)));
  if (Math.random() < .6) p.espalda = uno(t);
  const col = { cuerpo, cascaron: color(uno(["Crema", "Durazno", "Gris", "Blanco"])), marco: color("Grafito"), cara: uno(OJOS)[1] };
  for (const l in ENCAJES) col[l] = pieza;
  return { ...d, cascaron: uno(t), cara: uno(Object.keys(CARAS)), piezas: p, col };
}

// Código corto: 1.dyt.3c1e28.-b-yy-y-y.a…  (versión, base, carácter, piezas, colores, oído, nombre)
const ABC = "abcdefghijklmnopqrstuvwxyz", LETRA = { yema:"y", brote:"b", chispa:"c", tuerca:"t", pinguino:"p", soporte:"s", nido:"n" };
const PARTES = ["cuerpo", "cascaron", "marco", "cara", "botones", "panel", ...Object.keys(ENCAJES), "pico"];
const TONOS = [...COLORES, ...OJOS].map(c => c[1].toUpperCase());
const inversa = (o, v) => Object.keys(o).find(k => o[k] === v);

export function codificar(d) {
  const cols = PARTES.map(k => {
    const c = d.col[k]; if (!c || (ENCAJES[k] && !d.piezas[k]) || (k === "pico" && d.cascaron !== "pinguino")) return "-";
    const i = TONOS.indexOf(c.toUpperCase()); return i >= 0 ? ABC[i] : "_" + c.slice(1).toLowerCase();
  }).join("");
  return ["1", d.mano + LETRA[d.cascaron] + Object.keys(CARAS).indexOf(d.cara),
    ["energia", "timidez", "travesura"].map(k => Math.round(d.gen[k]).toString(16).padStart(2, "0")).join(""),
    Object.keys(ENCAJES).map(l => LETRA[d.piezas[l]] || "-").join(""), cols,
    d.elec.mod.includes("microfono") ? "1" : "0", encodeURIComponent(d.nombre || "")].join(".");
}
export function decodificar(txt) {
  try {
    const [v, base, gen, piezas, cols, oido, ...nombre] = txt.split(".");
    const d = nuevo();
    if (v !== "1" || !/^[di][ybctp][0-5]$/.test(base) || !/^[0-9a-f]{6}$/.test(gen) || piezas.length !== 9) return null;
    d.mano = base[0]; d.cascaron = inversa(LETRA, base[1]); d.cara = Object.keys(CARAS)[+base[2]];
    ["energia", "timidez", "travesura"].forEach((k, i) => d.gen[k] = Math.min(100, parseInt(gen.slice(i * 2, i * 2 + 2), 16)));
    d.piezas = {}; Object.keys(ENCAJES).forEach((l, i) => { const p = inversa(LETRA, piezas[i]); if (p && nombrePieza(l, p)) d.piezas[l] = p; });
    emparejar(d.piezas);
    d.col = {}; const c = cols.match(/_[0-9a-f]{6}|[a-z]|-/g) || [];
    PARTES.forEach((k, i) => { const x = c[i]; if (x && x !== "-") { const h = x[0] === "_" ? "#" + x.slice(1) : TONOS[ABC.indexOf(x)]; if (h) d.col[k] = h; } });
    if (oido === "1") d.elec.mod.push("microfono");
    d.nombre = decodeURIComponent(nombre.join(".")).slice(0, 24);
    return d;
  } catch { return null; }
}
