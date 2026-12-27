import type { Pantalla } from '../datos/aventura';
import type { Adorno, DatosAmbiente } from './Ambiente';

/** Reloj de pared que ha perdido la cuenta: las agujas corren demasiado. */
const reloj = (x: number, y: number, escala: number): Adorno[] => [
  { pieza: 'reloj', x, y, escala, suena: 'tintineo' },
  { pieza: 'pendulo', x, y: y + 42 * escala, escala, mueve: { tipo: 'mece', grados: 13, ms: 700 } },
  { pieza: 'aguja_corta', x, y, escala, mueve: { tipo: 'gira', ms: 60000 } },
  { pieza: 'aguja_larga', x, y, escala, mueve: { tipo: 'gira', ms: 5000 } },
];
const ventilador = (x: number, y: number, escala: number, ms = 3600): Adorno[] => [
  { pieza: 'ventilador', x, y, escala },
  { pieza: 'aspas', x, y, escala, mueve: { tipo: 'gira', ms } },
];
const esfera = (x: number, y: number, escala = 1, grados = 26): Adorno[] => [
  { pieza: 'esfera', x, y, escala, suena: 'toque' },
  { pieza: 'aguja_presion', x, y, escala, mueve: { tipo: 'mece', grados, ms: 560 } },
];
/** Dos ruedas que engranan: la pequeña va al revés y más deprisa. */
const engranajes = (x: number, y: number, escala: number, ms = 9000): Adorno[] => [
  { pieza: 'engranaje_p', x: x + 58 * escala, y: y + 54 * escala, escala, mueve: { tipo: 'gira', ms: (-ms * 8) / 11 } },
  { pieza: 'engranaje_g', x, y, escala, mueve: { tipo: 'gira', ms } },
];
const pajarito = (x: number, y: number, espejo?: true): Adorno => ({
  pieza: 'pajarito',
  x,
  y,
  escala: 0.8,
  ...(espejo ? { espejo } : {}),
  mueve: { tipo: 'mece', grados: 5, ms: 480 },
  suena: 'chillido',
});
const colgada = (cual: Adorno['pieza'], x: number, y: number, escala = 0.78, tinte?: number): Adorno => ({
  pieza: cual,
  x,
  y,
  escala,
  ...(tinte === undefined ? {} : { tinte }),
  mueve: { tipo: 'mece', grados: 5, ms: 1500 },
  suena: 'suspiro',
});
const liana = (cual: 'a' | 'b' | 'c', x: number, y: number, escala = 1): Adorno => ({
  pieza: `liana_${cual}`,
  x,
  y,
  escala,
  mueve: { tipo: 'mece', grados: 3.4, ms: 2100 },
});
const tizne = (x: number, y: number, dx: number, dy: number, cada: number, escala = 0.9): Adorno => ({
  pieza: 'tizne',
  x,
  y,
  escala,
  mueve: { tipo: 'asoma', dx, dy, cada },
  suena: 'chillido',
});
/** Ojos que se abren un momento en lo oscuro. */
const ojos = (x: number, y: number, escala = 0.8, ms = 3400): Adorno => ({
  pieza: 'ojillos',
  x,
  y,
  escala,
  alfa: 0,
  mueve: { tipo: 'late', hasta: 0.9, ms },
});
const caracol = (x: number, y: number, dx: number, escala = 0.8): Adorno => ({
  pieza: 'caracol',
  x,
  y,
  escala,
  mueve: { tipo: 'cruza', dx, ms: 46000, cada: 4000, vuelve: true },
  suena: 'toque',
});
const raton = (x: number, y: number, dx: number, cada: number): Adorno => ({
  pieza: 'raton',
  x,
  y,
  escala: 0.7,
  mueve: { tipo: 'cruza', dx, ms: Math.abs(dx) * 6, cada, vuelve: true },
});
const rayo = (x: number, tinte: number, giro = 0, alfa = 0.2, y = -14): Adorno => ({
  pieza: 'rayo',
  x,
  y,
  giro,
  tinte,
  alfa,
  escala: 1.12,
  luz: true,
  mueve: { tipo: 'late', hasta: alfa * 0.4, ms: 4200 },
});
const niebla = (x: number, y: number, dx: number, tinte: number, alfa = 0.34): Adorno => ({
  pieza: 'bruma',
  x,
  y,
  tinte,
  alfa,
  escala: 1.5,
  plano: 'lejos',
  mueve: { tipo: 'cruza', dx, ms: 38000, cada: 200, vuelve: true },
});
const molinillo = (x: number, y: number, escala = 0.9): Adorno => ({
  pieza: 'molinillo',
  x,
  y,
  escala,
  mueve: { tipo: 'gira', ms: 2300 },
});
const caballito = (x: number, y: number, escala = 0.92): Adorno => ({
  pieza: 'caballito',
  x,
  y,
  escala,
  mueve: { tipo: 'mece', grados: 3, ms: 1700 },
  suena: 'crujido',
});
const farolillo = (cual: 'a' | 'b' | 'c', x: number, y: number, escala = 0.86): Adorno => ({
  pieza: `farolillo_${cual}`,
  x,
  y,
  escala,
  mueve: { tipo: 'mece', grados: 6, ms: 1900 },
  suena: 'toque',
});
const globo = (x: number, y: number, dx: number, dy = -60, escala = 0.7): Adorno => ({
  pieza: 'globo',
  x,
  y,
  escala,
  plano: 'lejos',
  tinte: 0xe4d8c4,
  mueve: { tipo: 'cruza', dx, dy, ms: 90000, cada: 9000 },
});
const ascensor = (x: number, y: number, dy: number, escala = 0.8): Adorno => ({
  pieza: 'ascensor',
  x,
  y,
  escala,
  tinte: 0xd8ccb4,
  plano: 'lejos',
  mueve: { tipo: 'sube', dy, ms: 8000, para: 2600 },
});
const delante = (
  cual: Adorno['pieza'],
  x: number,
  y: number,
  escala = 1,
  resto: Partial<Adorno> = {},
): Adorno => ({ pieza: cual, x, y, escala, plano: 'delante', ...resto });
const VERDE = 0xc4d49a;

/**
 * Lo que vive en cada pantalla sin hacer falta para nada. Nada de esto da pistas ni guarda progreso.
 * En primer término solo se ponen cosas por abajo y por las esquinas.
 */
export const AMBIENTES: { readonly [P in Pantalla]?: DatosAmbiente } = {
  llegada: {
    adornos: [
      niebla(260, 420, 760, 0xf0eab8),
      ascensor(566, 330, -110, 0.62),
      rayo(720, 0xfff0b0, 6),
      ...ventilador(1236, 330, 0.7),
      liana('a', 1000, -6, 1.1),
      liana('b', 1258, -6),
      pajarito(706, 122),
      molinillo(442, 232),
      ojos(56, 420, 1),
      ojos(1096, 330, 0.7, 4300),
      caracol(760, 676, 150),
      delante('frente_helecho', 40, 770, 1),
      delante('frente_ramas', -30, -26, 0.74),
      delante('frente_tubo', 1262, 800, 1, { espejo: true }),
    ],
    sueltas: [
      { que: 'hojas', x: 600, y: -16, ancho: 1200, cada: 1500, tinte: VERDE },
      { que: 'esporas', x: 640, y: 470, ancho: 900, cada: 900 },
    ],
    curiosidades: [
      { x: 480, radio: 90, ademan: 'asombro' },
      { x: 700, radio: 110, ademan: 'silbar' },
      { x: 1090, radio: 90, ademan: 'viento' },
    ],
  },
  calle: {
    adornos: [
      niebla(300, 420, 900, 0xd8ecd8),
      niebla(1400, 440, -700, 0xd8ecd8),
      globo(120, 330, 1500),
      ascensor(1080, 340, -130, 0.62),
      ...reloj(1700, 318, 0.7),
      ...ventilador(2248, 190, 0.8),
      colgada('tendida_camisa', 421, 254, 0.72),
      colgada('tendida_sabana', 1372, 247, 0.74),
      colgada('tendida_vestido', 1850, 271, 0.74, 0xffb8d0),
      caballito(1092, 492),
      pajarito(500, 162),
      pajarito(920, 322, true),
      pajarito(1700, 60),
      liana('b', 2200, 276),
      ojos(74, 410, 0.8),
      ojos(2338, 376, 0.7, 4600),
      raton(1600, 506, 210, 7000),
      delante('frente_helecho', 20, 776, 1),
      delante('frente_ramas', -40, -30, 0.7),
      delante('frente_baranda', 690, 796, 1),
      delante('frente_cadena', 1560, -90, 0.9, { mueve: { tipo: 'mece', grados: 2, ms: 2600 } }),
      delante('frente_tubo', 1500, 806, 1),
      delante('frente_engranaje', 2540, 806, 1, { mueve: { tipo: 'gira', ms: 52000 } }),
    ],
    sueltas: [
      { que: 'papeles', x: 1200, y: -16, ancho: 2400, cada: 2600 },
      { que: 'hojas', x: 1300, y: -16, ancho: 2500, cada: 1500, tinte: 0xb8d4b0 },
      { que: 'vapor', x: 1484, y: 530, cada: 620 },
      { que: 'gotas', x: 1530, y: 560, suelo: 648, cada: 1900 },
    ],
    curiosidades: [
      { x: 1346, radio: 80, ademan: 'reverencia' },
      { x: 1092, radio: 70, ademan: 'saludo' },
      { x: 1602, radio: 80, ademan: 'asombro' },
      { x: 420, radio: 90, ademan: 'mirar' },
      { x: 2110, radio: 70, ademan: 'viento' },
    ],
  },
  taller: {
    adornos: [
      rayo(560, 0xffd8a0, -4, 0.16),
      ...reloj(948, 170, 0.62),
      ...engranajes(1112, 150, 0.72),
      ...esfera(1010, 252, 0.9),
      raton(440, 502, 160, 9000),
      tizne(320, 268, 0, -26, 8000, 0.8),
      ojos(74, 400, 0.8),
      delante('frente_tarros', 110, 806, 1),
      delante('frente_libros', 1200, 806, 1),
      delante('frente_cadena', 34, -120, 0.9, { mueve: { tipo: 'mece', grados: 2, ms: 2400 } }),
    ],
    sueltas: [{ que: 'chispas', x: 1010, y: 460, ancho: 40, cada: 260 }],
    curiosidades: [
      { x: 1000, radio: 90, ademan: 'calor' },
      { x: 690, radio: 100, ademan: 'asombro' },
      { x: 280, radio: 80, ademan: 'estornudo' },
    ],
  },
  galeria: {
    adornos: [
      niebla(300, 420, 700, 0xd8f0e0),
      rayo(430, 0xd8ffe8, 5, 0.18),
      rayo(880, 0xd8ffe8, -5, 0.15),
      liana('b', 547, 160, 0.8),
      liana('a', 836, 160),
      liana('b', 1100, -6),
      pajarito(250, 152),
      pajarito(1062, 152, true),
      caracol(1040, 676, -120),
      ojos(74, 410, 0.8),
      delante('frente_ramas', -40, -34, 0.7),
      delante('frente_helecho', 1240, 776, 1),
      delante('frente_setas', 40, 800, 1),
    ],
    sueltas: [
      { que: 'gotas', x: 402, y: 330, suelo: 648, cada: 2300 },
      { que: 'gotas', x: 1086, y: 240, suelo: 640, cada: 3100 },
      { que: 'hojas', x: 700, y: -16, ancho: 1000, cada: 2200, tinte: 0xa8d4b8 },
    ],
    curiosidades: [
      { x: 330, radio: 80, ademan: 'gota' },
      { x: 1060, radio: 80, ademan: 'mirar' },
      { x: 640, radio: 90, ademan: 'asombro' },
    ],
  },
  sotano: {
    adornos: [
      ...ventilador(180, 112, 0.66, 2600),
      ...esfera(430, 226, 1.05, 34),
      ...esfera(486, 236, 0.7, 18),
      tizne(1000, 440, 0, -34, 7000, 0.8),
      tizne(196, 470, 0, -30, 10000, 0.8),
      raton(330, 664, 380, 8000),
      delante('frente_tubo', 20, 806, 1),
      delante('frente_tarros', 1190, 812, 0.9),
      delante('frente_cadena', 610, -190, 1, { mueve: { tipo: 'mece', grados: 2, ms: 2300 } }),
    ],
    sueltas: [
      { que: 'gotas', x: 800, y: 420, suelo: 608, cada: 2100 },
      { que: 'vapor', x: 292, y: 44, cada: 700 },
      { que: 'chispas', x: 420, y: 470, ancho: 60, cada: 180, si: (p) => p.hechos.includes('caldera') },
    ],
    curiosidades: [
      { x: 440, radio: 110, ademan: 'calor', si: (p) => p.hechos.includes('caldera') },
      { x: 200, radio: 90, ademan: 'estornudo' },
      { x: 900, radio: 90, ademan: 'frio' },
    ],
  },
  tejados: {
    adornos: [
      niebla(300, 360, 900, 0xffd8d8),
      niebla(1300, 420, -700, 0xffd8d8),
      globo(-60, 330, 1700, -150, 0.8),
      { pieza: 'veleta_pie', x: 566, y: 286, suena: 'crujido' },
      { pieza: 'veleta_giro', x: 566, y: 212, escala: 0.8, mueve: { tipo: 'vira', ms: 2400 } },
      { pieza: 'veleta_pie', x: 1190, y: 142, escala: 0.8 },
      { pieza: 'veleta_giro', x: 1190, y: 84, escala: 0.64, espejo: true, mueve: { tipo: 'vira', ms: 1900 } },
      pajarito(130, 242),
      pajarito(1700, 262, true),
      caballito(1550, 494, 0.86),
      ojos(108, 520, 0.7),
      delante('frente_tubo', 40, 806, 1),
      delante('frente_baranda', 760, 792, 1),
      delante('frente_ramas', -40, -30, 0.7),
      delante('frente_engranaje', 1560, 830, 1, { mueve: { tipo: 'gira', ms: 52000 } }),
    ],
    sueltas: [
      { que: 'papeles', x: 1000, y: -16, ancho: 2000, cada: 3000 },
      { que: 'hojas', x: 1000, y: -16, ancho: 2000, cada: 1500, tinte: 0xe0a0b8 },
      { que: 'esporas', x: 1000, y: 480, ancho: 1900, cada: 420, tinte: 0xffd890 },
      { que: 'vapor', x: 1134, y: 132, cada: 800, tinte: 0xe8c8d8 },
    ],
    curiosidades: [
      { x: 1950, radio: 80, ademan: 'vertigo' },
      { x: 620, radio: 90, ademan: 'viento' },
      { x: 330, radio: 70, ademan: 'sentarse' },
      { x: 1290, radio: 90, ademan: 'asombro' },
    ],
  },
  desvan: {
    adornos: [
      rayo(420, 0xd8c8ff, 12, 0.16),
      caballito(440, 494, 1),
      tizne(322, 430, 0, -40, 7000),
      tizne(1206, 420, 0, -40, 11000, 0.8),
      raton(990, 500, -170, 9000),
      delante('frente_libros', 60, 812, 1),
      delante('frente_tela', -50, -50, 0.62),
      delante('frente_tarros', 1200, 812, 1),
    ],
    sueltas: [{ que: 'esporas', x: 640, y: 420, ancho: 900, cada: 700, tinte: 0xe8d8ff }],
    curiosidades: [
      { x: 780, radio: 60, ademan: 'susto' },
      { x: 900, radio: 60, ademan: 'estornudo' },
      { x: 320, radio: 80, ademan: 'asombro' },
    ],
  },
  pasarela: {
    adornos: [
      niebla(300, 400, 700, 0xe0f0f0),
      niebla(900, 460, -600, 0xe0f0f0),
      liana('b', 560, 230, 0.7),
      liana('a', 730, 230, 0.8),
      { pieza: 'campanillas', x: 985, y: 232, mueve: { tipo: 'mece', grados: 5, ms: 900 }, suena: 'tintineo' },
      molinillo(960, 412),
      pajarito(470, 164),
      pajarito(1000, 168, true),
      ojos(74, 410, 0.8),
      delante('frente_ramas', -40, -34, 0.74),
      delante('frente_helecho', 30, 780, 1),
      delante('frente_cadena', 1180, 60, 0.8, { mueve: { tipo: 'mece', grados: 4, ms: 2000 } }),
    ],
    sueltas: [
      { que: 'papeles', x: 500, y: -16, ancho: 1100, cada: 2100 },
      { que: 'hojas', x: 500, y: -16, ancho: 1200, cada: 900, tinte: 0xb0d0c0 },
    ],
    curiosidades: [
      { x: 970, radio: 80, ademan: 'vertigo' },
      { x: 300, radio: 80, ademan: 'viento' },
      { x: 700, radio: 80, ademan: 'mirar' },
    ],
  },
  puente: {
    adornos: [
      niebla(300, 440, 700, 0xffecb0),
      farolillo('a', 438, 200),
      farolillo('b', 640, 207),
      farolillo('c', 838, 190),
      farolillo('b', 250, 180, 0.7),
      molinillo(426, 326),
      caballito(800, 498, 0.95),
      tizne(560, 440, 0, -34, 7000, 0.8),
      pajarito(300, 334),
      delante('frente_ramas', -40, -34, 0.7),
      delante('frente_baranda', 330, 800, 1),
      delante('frente_tarros', 1210, 812, 1),
    ],
    sueltas: [
      { que: 'papeles', x: 500, y: -16, ancho: 1000, cada: 2600 },
      { que: 'esporas', x: 560, y: 460, ancho: 900, cada: 500, tinte: 0xffd070 },
    ],
    curiosidades: [
      { x: 350, radio: 80, ademan: 'asombro' },
      { x: 700, radio: 60, ademan: 'saludo' },
      { x: 860, radio: 60, ademan: 'vertigo' },
    ],
  },
  camara: {
    adornos: [
      niebla(400, 430, 500, 0xd8f0b8, 0.26),
      rayo(520, 0xf0ffc0, 4, 0.22),
      rayo(820, 0xf0ffc0, -6, 0.16),
      liana('a', 470, -6, 1.1),
      liana('b', 1240, -6),
      liana('a', 160, -6, 1.2),
      pajarito(560, 312),
      caracol(330, 676, -140),
      ojos(74, 410, 0.8),
      ojos(1010, 330, 0.8, 4600),
      delante('frente_ramas', -40, -34, 0.8),
      delante('frente_helecho', 1240, 772, 1.1),
      delante('frente_setas', 60, 800, 1),
    ],
    sueltas: [
      { que: 'esporas', x: 640, y: 480, ancho: 1100, cada: 260 },
      { que: 'hojas', x: 640, y: -16, ancho: 1200, cada: 1200, tinte: VERDE },
    ],
    curiosidades: [
      { x: 820, radio: 90, ademan: 'estornudo' },
      { x: 1100, radio: 80, ademan: 'saludo' },
      { x: 420, radio: 90, ademan: 'mirar' },
    ],
  },
  pozo: {
    adornos: [
      rayo(560, 0xe0ffd8, 3, 0.2),
      rayo(760, 0xe0ffd8, -4, 0.14),
      { pieza: 'cubo_cuerda', x: 470, y: 30, escala: 0.9, mueve: { tipo: 'sube', dy: 260, ms: 7000, para: 2400 } },
      { pieza: 'engranaje_p', x: 470, y: 26, mueve: { tipo: 'gira', ms: 5200 } },
      liana('b', 350, 14, 0.9),
      liana('b', 936, 14, 1.1),
      caracol(1010, 470, 90, 0.6),
      tizne(236, 482, 0, -30, 8000, 0.7),
      delante('frente_ramas', -40, -40, 0.62),
      delante('frente_helecho', 20, 792, 1),
      delante('frente_helecho', 1262, 792, 1),
    ],
    sueltas: [
      { que: 'gotas', x: 520, y: 10, suelo: 676, cada: 1300 },
      { que: 'gotas', x: 800, y: 10, suelo: 676, cada: 1900 },
      { que: 'esporas', x: 640, y: 560, ancho: 560, cada: 700, tinte: 0xffd890 },
    ],
    curiosidades: [{ x: 640, radio: 200, ademan: 'mirar' }],
  },
  plaza: {
    adornos: [
      niebla(200, 420, 800, 0xffe0c0),
      globo(60, 330, 1300, -140, 0.8),
      ascensor(560, 330, -120, 0.62),
      ...reloj(1160, 330, 0.62),
      ...ventilador(2140, 210, 0.66),
      colgada('tendida_vestido', 1297, 319, 0.74, 0xffb0c4),
      pajarito(1096, 176),
      pajarito(1470, 190, true),
      liana('a', 434, 30),
      ojos(74, 410, 0.8),
      raton(440, 506, -190, 8000),
      delante('frente_engranaje', 20, 830, 1, { mueve: { tipo: 'gira', ms: 46000 } }),
      delante('frente_ramas', -40, -34, 0.7),
      delante('frente_baranda', 620, 812, 1),
      delante('frente_tarros', 2160, 816, 1),
    ],
    sueltas: [
      { que: 'vapor', x: 818, y: 158, cada: 620, tinte: 0xffe8d8 },
      { que: 'vapor', x: 1403, y: 130, cada: 760, tinte: 0xffe8d8 },
      { que: 'vapor', x: 1635, y: 206, cada: 900, tinte: 0xffe8d8 },
      { que: 'papeles', x: 1000, y: -16, ancho: 2000, cada: 3000 },
    ],
    curiosidades: [
      { x: 460, radio: 80, ademan: 'asombro' },
      { x: 220, radio: 80, ademan: 'viento' },
      { x: 1150, radio: 90, ademan: 'saludo' },
    ],
  },
  curtiduria: {
    adornos: [
      rayo(674, 0xffe8b0, 0, 0.26, 40),
      colgada('tenida_a', 690, 122, 0.86, 0xd8b8ff),
      { ...colgada('tenida_b', 950, 122, 0.7), mueve: { tipo: 'mece', grados: 3, ms: 1700 } },
      ojos(250, 330, 1),
      ojos(360, 410, 0.8, 4700),
      ojos(1204, 400, 0.8, 4100),
      raton(620, 506, 230, 8000),
      delante('frente_tela', -50, -50, 0.62),
      delante('frente_tarros', 1190, 808, 1),
      delante('frente_libros', 30, 820, 1),
    ],
    sueltas: [
      { que: 'vapor', x: 100, y: 410, cada: 520, tinte: 0xb8d890 },
      { que: 'vapor', x: 520, y: 408, cada: 520, tinte: 0xffa0a8 },
      { que: 'gotas', x: 690, y: 268, suelo: 512, cada: 1700, tinte: 0xc080ff },
    ],
    curiosidades: [
      { x: 520, radio: 90, ademan: 'peste' },
      { x: 320, radio: 80, ademan: 'susto' },
      { x: 1000, radio: 80, ademan: 'asombro' },
    ],
  },
  entonadores: {
    adornos: [
      rayo(420, 0xd0dcff, 5, 0.12),
      ...esfera(230, 190, 0.9),
      ...esfera(1062, 152, 0.8, 32),
      ...ventilador(1232, 190, 0.62, 2400),
      tizne(188, 470, 0, -30, 9000, 0.8),
      ojos(74, 410, 0.8),
      raton(300, 664, 420, 9000),
      delante('frente_tubo', 30, 806, 1),
      delante('frente_engranaje', 1270, 836, 1, { mueve: { tipo: 'gira', ms: -46000 } }),
      delante('frente_cadena', 34, -120, 0.9, { mueve: { tipo: 'mece', grados: 2, ms: 2400 } }),
    ],
    sueltas: [
      { que: 'vapor', x: 640, y: 34, cada: 560 },
      { que: 'gotas', x: 1130, y: 480, suelo: 618, cada: 2600 },
    ],
    curiosidades: [
      { x: 330, radio: 80, ademan: 'saludo' },
      { x: 1040, radio: 90, ademan: 'calor' },
      { x: 680, radio: 90, ademan: 'viento' },
    ],
  },
  mina: {
    adornos: [
      ojos(330, 250, 0.6),
      ojos(880, 480, 0.6, 4200),
      ojos(1150, 480, 0.6, 5100),
      ojos(60, 440, 0.6, 3900),
      ojos(560, 640, 0.6, 4700),
      delante('frente_rocas', 60, 806, 1),
      delante('frente_rocas', 1220, 816, 1, { espejo: true }),
    ],
    sueltas: [
      { que: 'esporas', x: 640, y: 520, ancho: 1200, cada: 320, tinte: 0x90f0e8 },
      { que: 'gotas', x: 470, y: 0, suelo: 700, cada: 2600 },
      { que: 'gotas', x: 940, y: 0, suelo: 690, cada: 3300 },
    ],
  },
  columnas: {
    adornos: [
      niebla(300, 480, 600, 0xb0e8e8, 0.26),
      rayo(600, 0xb8fff0, 4, 0.16),
      liana('b', 380, 130, 0.7),
      liana('a', 700, 130, 0.8),
      ...esfera(530, 116, 0.8),
      caracol(214, 500, 80, 0.62),
      { pieza: 'cubo_cuerda', x: 960, y: 100, escala: 0.8, mueve: { tipo: 'mece', grados: 3, ms: 1900 }, suena: 'goteo' },
      ojos(74, 410, 0.8),
      delante('frente_juncos', 50, 800, 1),
      delante('frente_juncos', 1240, 806, 1, { espejo: true }),
      delante('frente_ramas', -40, -34, 0.66),
    ],
    sueltas: [
      { que: 'gotas', x: 250, y: 130, suelo: 638, cada: 1200 },
      { que: 'gotas', x: 1040, y: 130, suelo: 648, cada: 1700 },
      { que: 'gotas', x: 446, y: 130, suelo: 560, cada: 2100 },
    ],
    curiosidades: [
      { x: 250, radio: 80, ademan: 'gota' },
      { x: 1080, radio: 80, ademan: 'frio' },
      { x: 930, radio: 60, ademan: 'asombro' },
    ],
  },
  garganta: {
    adornos: [
      ojos(74, 470, 0.8),
      farolillo('a', 376, 250, 0.7),
      farolillo('b', 1120, 330, 0.8),
      raton(260, 676, 460, 9000),
      delante('frente_tela', -50, -50, 0.62),
      delante('frente_cadena', 1230, 60, 0.9, { mueve: { tipo: 'mece', grados: 3, ms: 2200 } }),
      delante('frente_tarros', 60, 826, 0.9),
    ],
    sueltas: [
      { que: 'vapor', x: 566, y: 64, cada: 700, tinte: 0xffd0c8 },
      { que: 'vapor', x: 716, y: 64, cada: 700, tinte: 0xffd0c8 },
    ],
    curiosidades: [
      { x: 640, radio: 120, ademan: 'peste' },
      { x: 300, radio: 80, ademan: 'viento' },
      { x: 1040, radio: 80, ademan: 'asombro' },
    ],
  },
};
