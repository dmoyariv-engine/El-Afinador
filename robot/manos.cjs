// Lo que sabe hacer quien juega: andar, tocar, abrir la caja, ver cinemáticas, elegir y combatir.
const { abrir } = require('./juego.cjs');
const { SALIDAS } = require('./salidas.cjs');

const RAIZ = '/El-Afinador/src';

/** Cómo se traduce cada acción del plan de un combate a un toque, en coordenadas de pantalla. */
const DUELOS = {
  CombatePolillas: {
    logica: 'enjambre',
    plan: 'planEnjambre',
    toque: ({ tipo, a, sitio }) =>
      tipo === 'mover'
        ? [160 + a * 160, 560]
        : tipo === 'cadena'
          ? [206 + sitio * 160, 500]
          : [1220, 420],
  },
  CombateBostezo: {
    logica: 'pulmones',
    plan: 'planPulmones',
    toque: ({ tipo, a, sitio }) =>
      tipo === 'mover'
        ? [200 + a * 320, 560]
        : tipo === 'compuerta'
          ? [200 + sitio * 320, 340]
          : [1216, 420],
  },
  CombateTrompeton: {
    logica: 'rebote',
    plan: 'planRebote',
    toque: ({ tipo, a, plancha }, { datos }) => {
      const en = tipo === 'mover' ? a : tipo === 'girar' ? datos.planchas[plancha].en : null;
      return en ? [340 + en[0] * 120, 198 + en[1] * 104] : [1216, 420];
    },
  },
};

exports.jugar = async (nombre, opciones, guion) => {
  const juego = await abrir(opciones);
  const { pagina, prisa } = juego;
  const dedo = await pagina.context().newCDPSession(pagina);
  const empieza = Date.now();
  let fotos = 0;
  const m = { juego, pagina };

  await pagina.evaluate(async (raiz) => {
    window.S = () => window.juego.scene.getScenes(true).at(-1);
    window.PT = await import(`${raiz}/logica/partida.ts`);
    window.ESCENA = (await import(`${raiz}/escenas/nombres.ts`)).ESCENA;
  }, RAIZ);

  const dormir = (ms) => pagina.waitForTimeout(ms);
  const tope = (ms) => ms / prisa + 12000;
  m.foto = (que) => juego.foto(`${nombre}_${String(++fotos).padStart(3, '0')}_${que}`);
  m.clave = () => pagina.evaluate(() => window.S()?.scene.key);
  m.decir = (texto) => console.log(' ', texto);
  m.hecho = (cual) => pagina.evaluate((h) => window.PT.hecho(window.S().partida, h), cual);

  m.en = async (escena, max = 60000) => {
    const desde = Date.now();
    while ((await m.clave()) !== escena) {
      if (Date.now() - desde > tope(max)) {
        throw new Error(`esperaba ${escena}, sigue en ${await m.clave()}`);
      }
      await dormir(60);
    }
  };
  /** Verdadero si hay que escoger con quién se entra en un combate. */
  const escogiendo = () =>
    pagina.evaluate(() =>
      window.S()?.children.list.some((o) => o.list?.[2]?.frame?.name?.startsWith?.('oficio_')),
    );
  m.libre = async (max = 45000) => {
    const desde = Date.now();
    for (;;) {
      if ((await m.clave()) === 'Cine') throw new Error('Cine');
      if (await escogiendo()) throw new Error('escogiendo equipo');
      const libre = await pagina.evaluate(() => {
        const s = window.S();
        return !!s && s.ocupado === false && s.sys.settings.status === 5;
      });
      if (libre) return;
      if (Date.now() - desde > tope(max)) throw new Error(`ocupada en ${await m.clave()}`);
      await dormir(40);
    }
  };
  /** Espera a que haya dejado de andar y no pase nada. */
  m.quieto = async () => {
    const mirar = () =>
      pagina.evaluate(() => {
        const s = window.S();
        return s?.afinador
          ? [s.afinador.x, s.cameras.main.scrollX, s.ocupado]
          : [Math.random(), 0, true];
      });
    for (let i = 0; i < 400; i++) {
      await m.libre();
      const antes = await mirar();
      await dormir(90);
      const ahora = await mirar();
      if (antes[0] === ahora[0] && Math.abs(antes[1] - ahora[1]) < 1.5 && !ahora[2]) return;
    }
    throw new Error('no para');
  };

  const enPagina = (x, y) =>
    pagina.evaluate(
      ([x, y]) => {
        const r = window.juego.canvas.getBoundingClientRect();
        return { x: r.left + (x / 1280) * r.width, y: r.top + (y / 720) * r.height };
      },
      [x, y],
    );
  const izquierda = () => pagina.evaluate(() => window.S().cameras.main.scrollX + 320);
  /** Toca un punto de la pantalla, sin mirar qué parte del escenario se ve. */
  m.pulsar = async (x, y) => {
    const punto = await enPagina(x, y);
    await pagina.touchscreen.tap(punto.x, punto.y);
  };
  /** Toca un punto del escenario; si no se ve, anda hasta que se vea. */
  m.tocar = async (x, y, espera = true) => {
    for (let i = 0; i < 14; i++) {
      const lejos = x - (await izquierda());
      if (lejos > 40 && lejos < 1240) break;
      await m.pulsar(lejos > 640 ? 1190 : 90, 700);
      await m.quieto();
    }
    await m.pulsar(x - (await izquierda()), y);
    await dormir(70);
    if (espera) await m.quieto();
  };
  m.arrastrar = async (desde, hasta) => {
    const evento = async (type, punto) =>
      dedo.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: punto ? [await enPagina(punto.x, punto.y)] : [],
      });
    await evento('touchStart', desde);
    await dormir(40);
    for (let i = 1; i <= 8; i++) {
      const t = i / 8;
      await evento('touchMove', {
        x: desde.x + (hasta.x - desde.x) * t,
        y: desde.y + (hasta.y - desde.y) * t,
      });
      await dormir(25);
    }
    await evento('touchEnd');
    await dormir(350 / prisa + 60);
  };
  m.boton = (icono) =>
    pagina.evaluate((icono) => {
      const boton = window.S().utiles.find((b) => b.list[0].frame.name === `boton_${icono}`);
      return boton && { x: boton.x, y: boton.y };
    }, icono);
  /** Abre la caja y coge de ella lo primero que haya: herramienta, objeto, habilidad o compañero. */
  m.util = async (cual, espera = true) => {
    const caja = await pagina.evaluate(() => {
      const { x, y } = window.S().afinador.sitioCaja;
      return { x, y };
    });
    // Con algo en la mano, el primer toque lo guarda.
    if (await pagina.evaluate(() => !!window.S().enMano)) await m.tocar(caja.x, caja.y - 4);
    await m.tocar(caja.x, caja.y - 4);
    let boton = null;
    for (const este of [cual].flat()) boton ??= await m.boton(este);
    if (!boton) throw new Error(`no sale ${cual} de la caja en ${await m.clave()}`);
    await m.foto('caja');
    await m.tocar(boton.x, boton.y, espera);
  };
  const siguiente = () =>
    pagina.evaluate(() => {
      const s = window.S();
      const punto = s.siguiente();
      if (!punto) return null;
      const caja = s.afinador.sitioCaja;
      return {
        x: punto.x,
        y: punto.y,
        caja: Math.abs(punto.x - caja.x) < 2 && Math.abs(punto.y - caja.y) < 2,
        // Los dibujos de la pista dicen qué hay que sacar de ella.
        pista: s.dibujosPista(3),
      };
    });
  /** Hace lo que señala la mano hasta que ocurre algo. */
  m.seguir = async (cual, { cada = 0, max = 70 } = {}) => {
    for (let i = 0; i < max; i++) {
      if (await m.fuera()) return;
      if (await m.hecho(cual)) {
        m.decir(`${cual} en ${i} toques`);
        return;
      }
      const punto = await siguiente();
      if (!punto) throw new Error(`sin ayuda para ${cual}`);
      try {
        if (punto.caja) await m.util(punto.pista);
        else await m.tocar(punto.x, punto.y);
      } catch (error) {
        if (!(await m.fuera())) throw error;
        return;
      }
      if (cada && i % cada === cada - 1) await m.foto(cual);
    }
    throw new Error(`no se resuelve ${cual}`);
  };
  /** Verdadero si ha empezado una cinemática o un combate. */
  m.fuera = async () => /^(Cine|Combate)/.test((await m.clave()) ?? '') || (await escogiendo());
  m.ir = async (destino) => {
    const desde = await pagina.evaluate(() => window.S().partida.pantalla);
    const salida = SALIDAS[`${desde}-${destino}`];
    if (!salida) throw new Error(`no sé ir de ${desde} a ${destino}`);
    const toques = Array.isArray(salida[0]) ? salida : [salida];
    // En el pozo, las salidas se mueven con la cesta.
    if (salida[2]) {
      toques[0] = await pagina.evaluate((cual) => {
        const { x, y } = window.S().zonas[cual];
        return [x, y];
      }, salida[2]);
    }
    for (const [i, [x, y]] of toques.entries()) await m.tocar(x, y, i < toques.length - 1);
    await m.en(await pagina.evaluate((a) => window.ESCENA[a], destino));
    await m.quieto();
    await m.foto(destino);
  };
  /** Va a una pantalla ya visitada, como desde el mapa. */
  m.viajar = async (destino) => {
    await pagina.evaluate((a) => void window.S().viajar(a), destino);
    await m.en(await pagina.evaluate((a) => window.ESCENA[a], destino));
    await m.quieto();
    await m.foto(destino);
  };
  m.cine = async (cual, vuelve) => {
    await m.en('Cine');
    await dormir(2500 / prisa);
    await m.foto(`cine_${cual}`);
    await m.en(vuelve, 90000);
  };
  m.elegir = async (cual, de = 2) => {
    await pagina.waitForFunction(
      () =>
        window.S()?.children.list.some((o) => o.list?.[1]?.frame?.name?.startsWith?.('vineta_')),
      null,
      { timeout: 30000 },
    );
    await dormir(2200 / prisa + 500);
    await m.pulsar(640 + (cual - (de - 1) / 2) * (de > 2 ? 418 : 578), 340);
    await dormir(900 / prisa + 200);
    await m.foto('eleccion');
    // Se escoge una carta y luego se confirma.
    await m.pulsar(490, 652);
    await dormir(300);
  };
  /** Decide, ve la cinemática de lo que ha provocado y las que vengan detrás, y vuelve. */
  m.decidir = async (decision, opcion, vuelve) => {
    const [cual, de] = await pagina.evaluate(
      async ([raiz, decision, opcion]) => {
        const opciones = (await import(`${raiz}/datos/aventura.ts`)).DECISIONES[decision];
        return [opciones.indexOf(opcion), opciones.length];
      },
      [RAIZ, decision, opcion],
    );
    await m.elegir(cual, de);
    await m.cine(`${decision}_${opcion}`, vuelve);
  };
  /** Entra en un combate. Si hay que escoger con quién, da por buenos a los que ya están. */
  m.entrar = async (escena) => {
    for (let i = 0; i < 400 && (await m.clave()) !== escena && !(await escogiendo()); i++) {
      await dormir(100);
    }
    if (await escogiendo()) {
      await dormir(700);
      await m.foto('equipo');
      await m.pulsar(640, 606);
    }
    await m.en(escena);
    // Primero se lee quién es y qué hay que hacer.
    await dormir(1400 / prisa + 500);
    await m.foto(`${escena}_quien`);
    await m.pulsar(640, 300);
  };
  /** Gana un combate con su propio plan. */
  m.duelo = async (escena, vuelve) => {
    await m.entrar(escena);
    await m.libre();
    await m.foto(escena);
    const { logica, plan, toque } = DUELOS[escena];
    let toques = 0;
    for (;;) {
      const accion = await pagina.evaluate(
        async ([raiz, escena, logica, plan]) => {
          const s = window.S();
          if (s.scene.key !== escena || s.estado.resultado !== 'enCurso') return null;
          const reglas = await import(`${raiz}/logica/${logica}.ts`);
          const { datos, sitio } = s.estado;
          return { ...reglas[plan](s.estado)[0], sitio, datos };
        },
        [RAIZ, escena, logica, plan],
      );
      if (!accion) break;
      await m.pulsar(...toque(accion, accion));
      await dormir(80);
      await pagina.waitForFunction((escena) => {
        const s = window.S();
        return s && (s.scene.key !== escena || !s.ocupado || s.estado.resultado !== 'enCurso');
      }, escena);
      if (++toques % 6 === 2) await m.foto(escena);
      if (toques > 90) throw new Error('combate sin fin');
    }
    m.decir(`${escena} ganado en ${toques} toques`);
    await m.en(vuelve);
  };
  /** Gana un combate haciendo lo que señala la mano, que es lo que enseña la tercera pista. */
  m.dueloConPistas = async (escena, vuelve) => {
    await m.entrar(escena);
    await m.libre();
    await pagina.evaluate(async (raiz) => {
      const mano = Object.getPrototypeOf(window.S().mano);
      if (!mano.original) {
        mano.original = { señalar: mano.señalar, llevar: mano.llevar };
        mano.señalar = function (punto) {
          this.señala = punto ? { x: punto.x, y: punto.y } : null;
          return this.original.señalar.call(this, punto);
        };
        mano.llevar = function (desde, hasta) {
          const sale = this.original.llevar.call(this, desde, hasta);
          this.señala = { x: hasta.x, y: hasta.y };
          return sale;
        };
      }
      window.COMBATE = await import(`${raiz}/logica/combate.ts`);
      window.CORRECTA = (await import(`${raiz}/datos/gestos.ts`)).RESPUESTA_CORRECTA;
    }, RAIZ);
    let toques = 0;
    for (let vueltas = 0; (await m.clave()) === escena; vueltas++) {
      if (vueltas > 900 || toques > 90) throw new Error('combate sin fin');
      const que = await pagina.evaluate(() => {
        const s = window.S();
        // Carcoma: se contesta de memoria cuando se encienden los botones.
        if (s.respuestas) {
          if (!s.respuestas.values().next().value?.activo) return null;
          if (s.mano?.señala) return s.mano.señala;
          const gesto = s.estado.patron[window.COMBATE.posicion(s.estado)];
          const { x, y } = s.respuestas.get(window.CORRECTA[gesto]);
          return { x, y };
        }
        if (s.ocupado !== false || s.estado?.resultado !== 'enCurso') return null;
        return s.mano?.señala ?? { x: s.afinador.x, y: s.afinador.y - 50, pista: true };
      });
      if (!que) {
        await dormir(60);
        continue;
      }
      await m.pulsar(que.x, que.y);
      await dormir(90);
      if (!que.pista && ++toques % 6 === 2) await m.foto(escena);
    }
    m.decir(`${escena} ganado en ${toques} toques`);
    await m.en(vuelve);
  };
  /** Empieza en una pantalla con lo que haga falta ya hecho, y sin haber pisado las que se digan. */
  m.empezar = async (pantalla, pasos, nuevas = []) => {
    await pagina.evaluate(
      ([pantalla, pasos, nuevas]) => {
        const { nuevaPartida, completar, decidir, irA, porAprender, aprender } = window.PT;
        let partida = nuevaPartida();
        for (const paso of pasos) {
          const [cual, opcion] = paso.split(':');
          const antes = partida;
          partida = opcion ? decidir(partida, cual, opcion) : completar(partida, cual);
          if (partida === antes) throw new Error(`no toca ${paso}`);
          for (const habilidad of porAprender(partida)) partida = aprender(partida, habilidad);
        }
        for (const visitada of Object.keys(window.ESCENA)) {
          if (!nuevas.includes(visitada)) partida = irA(partida, visitada);
        }
        partida = irA(partida, pantalla);
        if (partida.pantalla !== pantalla) throw new Error(`no se puede ir a ${pantalla}`);
        const { scene } = window.juego;
        for (const activa of scene.getScenes(true)) scene.stop(activa.scene.key);
        scene.start(window.ESCENA[pantalla], { partida, por: 'dentro' });
      },
      [pantalla, pasos, nuevas],
    );
    await dormir(900 / prisa + 200);
    await m.quieto();
  };

  let bien = false;
  try {
    await guion(m);
    bien = juego.errores.length === 0;
  } catch (error) {
    console.log(
      '  PARA en',
      await m.clave(),
      '->',
      error.stack.split('\n').slice(0, 5).join('\n   '),
    );
    await m.foto('PARA');
  }
  const segundos = Math.round((Date.now() - empieza) / 1000);
  console.log(bien ? 'BIEN' : 'MAL', nombre, juego.errores.length, 'errores', segundos, 's');
  await juego.cerrar();
  process.exitCode ||= bien ? 0 : 1;
};
