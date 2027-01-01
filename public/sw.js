// Deja jugar sin conexión. Los archivos de assets/ llevan su huella en el nombre: si están, valen siempre.
const CAJON = 'el-afinador';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (evento) => evento.waitUntil(self.clients.claim()));

const guardada = (peticion, opciones) =>
  caches.open(CAJON).then((cajon) => cajon.match(peticion, { ignoreVary: true, ...opciones }));

async function traer(peticion) {
  const respuesta = await fetch(peticion);
  if (respuesta.ok) {
    const copia = respuesta.clone();
    await caches.open(CAJON).then((cajon) => cajon.put(peticion, copia));
  }
  return respuesta;
}

self.addEventListener('fetch', (evento) => {
  const { request } = evento;
  const { origin, pathname } = new URL(request.url);
  if (request.method !== 'GET' || origin !== self.location.origin) return;
  evento.respondWith(
    pathname.includes('/assets/')
      ? guardada(request).then((copia) => copia ?? traer(request))
      : traer(request).catch(async (fallo) => {
          const copia = await guardada(request, { ignoreSearch: true });
          if (copia) return copia;
          throw fallo;
        }),
  );
});

// La página manda la lista de lo que usa esta versión: se baja lo que falte y se tira lo viejo.
self.addEventListener('message', (evento) => {
  if (!Array.isArray(evento.data)) return;
  evento.waitUntil(
    (async () => {
      const cajon = await caches.open(CAJON);
      const lista = evento.data.map((url) => new URL(url, self.location.href).href);
      for (const peticion of await cajon.keys()) {
        if (peticion.url.includes('/assets/') && !lista.includes(peticion.url)) {
          await cajon.delete(peticion);
        }
      }
      for (const url of lista) {
        if (!(await guardada(url))) await traer(url).catch(() => undefined);
      }
    })(),
  );
});
