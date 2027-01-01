// Cuida la fluidez sin ensuciar la imagen: primero aligera las sombras y solo al final, si va muy lento, baja la nitidez.
// Mide por tandas y con la mediana, después de que todo cargó, para no confundir la carga con un equipo lento.
// Un teléfono en bajo consumo va a 30 cuadros (33 ms): eso es normal y no se toca.
export const fina = Math.min(devicePixelRatio, innerWidth < 900 ? 2.6 : 2); // los teléfonos tienen los puntos más juntos
export function vigilante({ sombras, nitidez }) {
  let desde = performance.now(), l = [], nivel = 0, media = 16, salta = 0;
  return {
    get ms() { return media; }, get nivel() { return nivel; },
    cuadro(ms) {
      if (ms > 1000) { desde = performance.now(); l = []; return; } if (performance.now() - desde < 6000) return; l.push(ms); if (l.length < 45) return;
      media = l.sort((a, b) => a - b)[22]; l = []; if (nivel === 0 && media > 37) { nivel = 1; sombras(1); } else if (nivel === 1 && media > 45) { nivel = 2; sombras(2); } else if (nivel === 2 && media > 50) { nivel = 3; nitidez(Math.max(1, fina * .8)); } else if (nivel === 3 && media > 80) { nivel = 4; nitidez(Math.max(1, fina * .65)); } else return; desde = performance.now() - 4500;
    },
    // con las sombras aligeradas se redibujan una de cada tres veces
    toca: () => nivel < 1 || ++salta % 3 === 0,
  };
}
