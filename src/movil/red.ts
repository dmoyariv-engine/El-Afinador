/** Cada cuánto se vuelve a intentar solo, sin que nadie toque nada. */
const REINTENTO = 4000;

let esperando: Promise<void> | null = null;

/** No llega algo de la red: se avisa a toda pantalla y se espera a un toque, a que vuelva o a un rato. */
export function esperarRed(): Promise<void> {
  return (esperando ??= new Promise((seguir) => {
    const aviso = document.querySelector<HTMLElement>('#red');
    const reintentar = (): void => {
      clearTimeout(reloj);
      window.removeEventListener('online', reintentar);
      aviso?.removeEventListener('click', reintentar);
      aviso?.removeAttribute('data-visible');
      esperando = null;
      seguir();
    };
    const reloj = setTimeout(reintentar, REINTENTO);
    window.addEventListener('online', reintentar);
    aviso?.addEventListener('click', reintentar);
    aviso?.setAttribute('data-visible', '');
  }));
}

/**
 * Guarda en el móvil todo lo que hace falta para jugar sin conexión. Va poco a poco, por detrás, y solo en
 * la versión publicada. Donde no se pueda, se juega igual.
 */
export function jugarSinConexion(imagenes: readonly string[]): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  const { connection } = navigator as { connection?: { saveData?: boolean } };
  const codigo = [...document.querySelectorAll('script[src], link[href]')].map(
    (nodo) => nodo.getAttribute('src') ?? nodo.getAttribute('href') ?? '',
  );
  navigator.serviceWorker
    .register(`${import.meta.env.BASE_URL}sw.js`)
    .then(() => navigator.serviceWorker.ready)
    .then(({ active }) => {
      if (!connection?.saveData) active?.postMessage([import.meta.env.BASE_URL, ...codigo, ...imagenes]);
    })
    .catch(() => undefined);
  // Pide que el sistema no borre la partida cuando ande justo de espacio.
  void navigator.storage?.persist?.().catch(() => undefined);
}
