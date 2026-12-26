import { expect, it } from 'vitest';
import { RESPUESTA_CORRECTA, type Gesto } from '../src/datos/gestos';
import { aplicarAccion, iniciarCombate, pistas, posicionActual } from '../src/logica/combate';
import { sugerencia } from '../src/logica/guia';

const PATRON: readonly Gesto[] = ['inflarse', 'aflojarse', 'chirriar'];

it('enseña a escuchar y responder, después a responder sin escuchar, y se retira', () => {
  let estado = iniciarCombate(PATRON);
  const señaladas: string[] = [];
  for (let accion = sugerencia(estado); accion; accion = sugerencia(estado)) {
    señaladas.push(accion.tipo === 'escuchar' ? 'escuchar' : accion.respuesta);
    estado = aplicarAccion(estado, accion).estado;
  }
  expect(señaladas).toEqual([
    'escuchar',
    'golpear',
    'escuchar',
    'tensar',
    'escuchar',
    'silenciar',
    'golpear',
  ]);
  expect(estado).toMatchObject({ temple: 5, cadena: 1, resultado: 'enCurso' });

  // A partir de ahí basta con copiar las pistas.
  while (estado.resultado === 'enCurso') {
    const gesto = pistas(estado)[posicionActual(estado)]!;
    const accion = { tipo: 'responder', respuesta: RESPUESTA_CORRECTA[gesto] } as const;
    estado = aplicarAccion(estado, accion).estado;
  }
  expect(estado).toMatchObject({ temple: 5, resultado: 'victoria' });
});

it('tras un fallo señala la respuesta del gesto que ha quedado a la vista', () => {
  const { estado } = aplicarAccion(iniciarCombate(PATRON), {
    tipo: 'responder',
    respuesta: 'tensar',
  });
  expect(sugerencia(estado)).toEqual({ tipo: 'responder', respuesta: 'golpear' });
});
