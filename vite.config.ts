import { defineConfig } from 'vitest/config';

export default defineConfig({
  // GitHub Pages sirve el juego en /<nombre del repositorio>/ y distingue mayúsculas.
  base: '/El-Afinador/',
  build: {
    // Las imágenes van siempre como archivos: el cargador de Phaser no necesita tratar data URIs.
    assetsInlineLimit: 0,
    // Phaser ya pasa del límite de aviso por sí solo.
    chunkSizeWarningLimit: 2000,
  },
  test: {
    include: ['tests/**/*.test.ts'],
    // Los que recorren todas las partidas posibles tardan más en el servidor de GitHub que en local.
    testTimeout: 30000,
  },
});
