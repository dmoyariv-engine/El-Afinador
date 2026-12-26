// Catálogo de piezas: nombre -> [caja en unidades de juego, dibujo]. La caja es [x0, y0, x1, y1]
// respecto al origen de la pieza, que es también su punto de giro en el juego.
const PIEZAS = {
  fondo: [[0, 0, 1280, 720], fondo],
  rayos: [[200, 0, 940, 640], rayos],
  lampara: [[-30, 0, 30, 156], lampara],
  lampara_luz: [[-12, -12, 12, 12], bombillaLuz],
  destello: [[-64, -64, 64, 64], destello],
  ropa1: [[-18, -6, 20, 36], () => prenda('#8c6b4a', 0)],
  ropa2: [[-18, -6, 20, 36], () => prenda('#6f7a62', 1)],
  ropa3: [[-18, -6, 20, 36], () => prenda('#9a5a3a', 2)],
  rueda1: [[-36, -36, 36, 36], () => rueda(0, 0, 30, 11, '#8d6a34')],
  rueda2: [[-24, -24, 24, 24], () => rueda(0, 0, 19, 8, '#75603a')],

  cuerpo_oculto: [[-130, -224, 134, 4], CUERPOS.oculto],
  cuerpo_inflarse: [[-196, -284, 204, 4], CUERPOS.inflarse],
  cuerpo_aflojarse: [[-240, -110, 244, 22], CUERPOS.aflojarse],
  cuerpo_chirriar: [[-214, -332, 214, 10], CUERPOS.chirriar],
  cuerpo_embestir: [[-254, -212, 168, 4], CUERPOS.embestir],
  cuerpo_afinada: [[-144, -238, 148, 4], CUERPOS.afinada],
  mascara: [[-78, -80, 82, 80], mascara],
  ojo_a: [[-32, -32, 32, 32], () => ojo(20)],
  ojo_b: [[-38, -38, 38, 38], () => ojo(26)],
  pupila: [[-10, -10, 10, 10], pupila],
  parpado_a: [[-22, -22, 22, 22], () => parpado(20)],
  parpado_b: [[-28, -28, 28, 28], () => parpado(26)],
  boca_silbato: [[-26, -26, 28, 22], BOCAS.silbato],
  boca_grito: [[-40, -30, 40, 46], BOCAS.grito],
  boca_mustia: [[-30, -10, 30, 28], BOCAS.mustia],
  boca_sonrisa: [[-36, -18, 36, 18], BOCAS.sonrisa],
  antenas: [[-96, -78, 20, 6], antenas],
  tubo_a: [[-22, -100, 22, 38], () => tuboLomo(24, 88, '#7f6a3c')],
  tubo_b: [[-26, -110, 26, 38], () => tuboLomo(32, 98, '#a07a38')],
  tubo_c: [[-22, -86, 22, 38], () => tuboLomo(26, 74, '#8f7236')],
  pata: [[-26, -52, 16, 8], pata],
  bracito: [[-66, -30, 8, 20], bracito],
  nube: [[-54, -46, 52, 32], nube],
  vapor: [[-34, -34, 36, 32], vapor],
  chirridos: [[-270, -60, 270, 60], chirridos],
  sombra: [[-190, -36, 190, 36], sombraSuelo],

  caja: [[-46, -62, 46, 10], cajaHerramientas],
  afinador_cuerpo: [[-34, -84, 36, 8], cuerpoAfinador],
  afinador_cabeza: [[-32, -92, 36, 22], cabezaAfinador],
  afinador_bufanda: [[-40, -12, 10, 14], bufanda],
  afinador_brazo: [[-10, -72, 64, 14], brazoMazo],

  afinador_pierna: [[-12, -8, 18, 34], pierna],

  fondo_llegada: [[0, 0, 1280, 720], fondoLlegada],
  hoja: [[-78, -270, 78, 8], hoja],
  tubo_corto: [[-42, -130, 42, 10], tuboPuzle(56, 112, '#8c6a34')],
  tubo_mediano: [[-42, -196, 42, 10], tuboPuzle(60, 178, '#7f6a3c')],
  tubo_largo: [[-42, -268, 42, 10], tuboPuzle(64, 250, '#94713a')],
  tela: [[-72, -126, 74, 14], tela],
  pajaro: [[-70, -96, 42, 10], pajaro],
  pajaro_cabeza: [[-26, -52, 54, 14], pajaroCabeza],
  vecina: [[-40, -54, 40, 50], vecina],
  postigo: [[-6, -54, 46, 54], postigo],

  fondo_taller: [[0, 0, 1280, 720], fondoTaller],
  cajon: [[-78, -32, 78, 32], cajon],
  diapason: [[-22, -76, 22, 12], diapason],
  fuego: [[-44, -82, 44, 8], fuego],
  vineta_seQueda: [[-206, -164, 212, 170], vinetaQueda],
  vineta_acompana: [[-206, -164, 212, 170], vinetaAcompana],
  pensamiento: [[-130, -186, 190, 8], pensamiento],
  salida: [[-48, -36, 56, 36], salida],

  boton_golpear: [[-80, -80, 80, 84], placa(60, '#b4562a', 'mazo')],
  boton_tensar: [[-80, -80, 80, 84], placa(60, '#2f7d80', 'cuerda')],
  boton_silenciar: [[-80, -80, 80, 84], placa(60, '#a8922c', 'silencio')],
  boton_usarEscenario: [[-80, -80, 80, 84], placa(60, '#77497f', 'palanca')],
  boton_escuchar: [[-80, -80, 80, 84], placa(60, '#5d4a30', 'oreja')],
  boton_jugar: [[-112, -112, 112, 116], placa(90, '#a8702c', 'jugar')],
  boton_repetir: [[-80, -80, 80, 84], placa(60, '#a8702c', 'repetir')],
  liston: [[-122, -14, 122, 14], liston],
  temple_si: [[-22, -8, 22, 50], clavija(true)],
  temple_no: [[-22, -8, 22, 50], clavija(false)],
  barra: [[-158, -60, 158, 12], barra],
  cadena_si: [[-30, -4, 30, 62], campana(true)],
  cadena_no: [[-30, -4, 30, 62], campana(false)],
  accion_si: [[-16, -24, 16, 16], bombilla(true)],
  accion_no: [[-16, -24, 16, 16], bombilla(false)],
  escucha_si: [[-13, -13, 13, 13], farolillo(true)],
  escucha_no: [[-13, -13, 13, 13], farolillo(false)],
  alambre: [[-68, -14, 70, 4], alambre],
  pista_oculta: [[-48, -48, 48, 48], incognita],
  pista_inflarse: [[-48, -48, 48, 48], retrato('inflarse')],
  pista_aflojarse: [[-48, -48, 48, 48], retrato('aflojarse')],
  pista_chirriar: [[-48, -48, 48, 48], retrato('chirriar')],
  pista_embestir: [[-48, -48, 48, 48], retrato('embestir')],
  flecha: [[-16, -14, 20, 14], flecha],
  bucle: [[-124, -14, 118, 32], bucle],
  mano: [[-20, -96, 96, 16], mano],
  rotulo: [[-318, -170, 318, 74], rotulo],
};

function exportar(nombre) {
  const [[x0, y0, x1, y1], dibujar] = PIEZAS[nombre];
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.round((x1 - x0) * S);
  lienzo.height = Math.round((y1 - y0) * S);
  c = lienzo.getContext('2d');
  c.scale(S, S);
  c.translate(-x0, -y0);
  // Semilla por nombre: cambiar una pieza no altera las demás.
  sem = [...nombre].reduce((s, l) => (s * 31 + l.charCodeAt(0)) | 0, 7);
  dibujar();
  return {
    url: lienzo.toDataURL('image/webp', nombre.startsWith('fondo') ? 0.86 : 0.9),
    origen: [-x0 / (x1 - x0), -y0 / (y1 - y0)].map((v) => +v.toFixed(5)),
  };
}
window.listo = true;
