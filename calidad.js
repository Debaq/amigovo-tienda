// Cuida la fluidez sin ensuciar la imagen: primero aligera las sombras y solo al final, si va muy lento, baja la nitidez.
// Mide por tandas y con la mediana, después de que todo cargó, para no confundir la carga con un equipo lento.
export function vigilante({ sombras, nitidez }) {
  let desde = performance.now(), l = [], nivel = 0, media = 16, salta = 0;
  return {
    get ms() { return media; }, get nivel() { return nivel; },
    cuadro(ms) {
      if (ms > 1000) { desde = performance.now(); l = []; return; } if (performance.now() - desde < 6000) return; l.push(ms); if (l.length < 45) return;
      media = l.sort((a, b) => a - b)[22]; l = []; if (nivel === 0 && media > 30) { nivel = 1; sombras(1); } else if (nivel === 1 && media > 34) { nivel = 2; nitidez(1.25); } else if (nivel === 2 && media > 40) { nivel = 3; sombras(2); nitidez(1); } else if (nivel === 3 && media > 75) { nivel = 4; nitidez(.8); } else return; desde = performance.now() - 4500;
    },
    // con las sombras aligeradas se redibujan una de cada tres veces
    toca: () => nivel < 1 || ++salta % 3 === 0,
  };
}
