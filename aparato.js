// Conversa por USB con un amigovo de verdad (ver firmware/amigovo/veterinario.h).
export const sePuede = () => "serial" in navigator;
const PEDAZO = 4096;

export async function conectar(puerto) {
  puerto ||= await navigator.serial.requestPort({ filters: [{ usbVendorId: 0x303a }] });
  await puerto.open({ baudRate: 115200, bufferSize: 16384 });
  const lector = puerto.readable.getReader(), pluma = puerto.writable.getWriter(), texto = new TextDecoder();
  let resto = "", vivo = true; const esperan = new Set();
  const avisa = l => { for (const e of [...esperan]) if (e.si.test(l) || /^@error/.test(l)) { esperan.delete(e); clearTimeout(e.t); /^@error/.test(l) && !e.si.test(l) ? e.mal(Error(l.slice(7))) : e.bien(l); } };
  const fin = () => { vivo = false; for (const e of esperan) { clearTimeout(e.t); e.mal(Error("se desconectó")); } esperan.clear(); };
  (async () => { try { for (;;) { const { value, done } = await lector.read(); if (done) break; resto += texto.decode(value, { stream: true }); const ls = resto.split("\n"); resto = ls.pop().slice(-4000); ls.forEach(l => avisa(l.trim())); } } catch { } fin(); })();
  const espera = (si, ms) => new Promise((bien, mal) => { if (!vivo) return mal(Error("se desconectó")); const e = { si, bien, mal }; e.t = setTimeout(() => { esperan.delete(e); mal(Error("no contesta")); }, ms); esperan.add(e); });
  const di = t => pluma.write(new TextEncoder().encode(`@${t}\n`));
  const pide = (t, si, ms = 3000) => { const p = espera(si, ms); di(t).catch(() => { }); return p; };
  return {
    di: t => di(t).catch(() => { }),
    // Al abrir el puerto puede reiniciarse: insiste mientras despierta.
    async ficha(intentos = 6) {
      for (let i = 0; ; i++) try {
        const l = await pide("hola", /^@ficha |^formato:/, 2000);
        if (l[0] !== "@") throw Object.assign(Error("firmware antiguo"), { antiguo: true });
        return JSON.parse(l.slice(7));
      } catch (e) { if (e.antiguo || !vivo || i >= intentos - 1) throw e; }
    },
    control: () => pide("control", /^@control ok/),
    async parche(bytes, md5, avance) {
      let sig = await pide(`parche ${bytes.length} ${md5}`, /^@dame 0$/, 15000);
      while (sig !== "@puesto") {
        const n = +sig.split(" ")[1], p = espera(/^@dame \d+$|^@puesto$/, 20000);
        p.catch(() => { }); await pluma.write(bytes.subarray(n, n + PEDAZO)); avance(Math.min(1, (n + PEDAZO) / bytes.length)); sig = await p;
      }
    },
    async cerrar() { try { if (vivo) await di("chao"); await lector.cancel(); lector.releaseLock(); pluma.releaseLock(); await puerto.close(); } catch { } },
  };
}

// Después del parche se reinicia: lo busca de nuevo para comprobar que despertó con la versión nueva.
export async function reencontrar(ms = 15000) {
  for (const t = Date.now(); Date.now() - t < ms;) {
    await new Promise(r => setTimeout(r, 1200));
    for (const p of await navigator.serial.getPorts()) { let a; try { a = await conectar(p); return { aparato: a, ficha: await a.ficha(3) }; } catch { await a?.cerrar(); } }
  }
  return null;
}

// Paciente de práctica: contesta igual, sin nada enchufado.
export function practica(nombre) {
  const dormir = ms => new Promise(r => setTimeout(r, ms));
  return {
    practica: true, di() { }, async control() { }, async cerrar() { },
    async ficha() { return { version: "0.0.0", nombre, etapa: "nino", dias: 34, salud: .9, animo: .1, confianza: .7, cansancio: .4, bateria: 80, estado: 1, faltan: 0 }; },
    async parche(b, m, avance) { for (let i = 1; i <= 40; i++) { await dormir(130); avance(i / 40); } },
  };
}
