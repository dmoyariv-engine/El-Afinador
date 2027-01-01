import type { Pantalla } from '../datos/aventura';
import type { Grupo } from '../graficos/piezas';
import { barrio, type Partida } from '../logica/partida';

/** Escena de Phaser de cada pantalla. */
export const ESCENA: Record<Pantalla, string> = {
  llegada: 'Llegada',
  calle: 'Calle',
  taller: 'Taller',
  galeria: 'Galeria',
  sotano: 'Sotano',
  desvan: 'Desvan',
  tejados: 'Tejados',
  pasarela: 'Pasarela',
  puente: 'Puente',
  camara: 'Camara',
  pozo: 'Pozo',
  plaza: 'Plaza',
  curtiduria: 'Curtiduria',
  entonadores: 'Entonadores',
  mina: 'Mina',
  columnas: 'Columnas',
  garganta: 'Garganta',
  muralla: 'Muralla',
  patio: 'Patio',
  banda: 'Banda',
  palomar: 'Palomar',
  fundicion: 'Fundicion',
  torre: 'Torre',
  bastion: 'Bastion',
};

const GRUPO_DE_BARRIO: readonly Grupo[] = ['barrio1', 'barrio2', 'barrio3'];

/** Los dibujos del barrio en el que está. */
export const grupoDe = (partida: Partida): Grupo => GRUPO_DE_BARRIO[barrio(partida)]!;
