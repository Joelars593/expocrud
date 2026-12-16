import { Platform } from 'react-native';
import { deleteItemAsync, getItemAsync, setItemAsync } from '@/module/compartido/almacenSeguro';

const CLAVE_API_URL = 'recetario_api_url';
let urlGuardada: string | null = null;
let inicializacion: Promise<void> | null = null;

export function normalizarUrlApi(entrada: string): string {
  const limpia = entrada.trim();
  if (!limpia) {
    throw new Error('Escribe la dirección del servidor, por ejemplo http://192.168.1.50:8000/api');
  }
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(limpia) && !/^https?:\/\//i.test(limpia)) {
    throw new Error('Solo se admiten direcciones http:// o https://.');
  }
  const conEsquema = /^https?:\/\//i.test(limpia) ? limpia : `http://${limpia}`;
  const coincidencia = /^(https?):\/\/((?:\[[0-9a-f:]+\]|[a-z0-9.-]+)(?::\d{1,5})?)(\/[^?#\s]*)?$/i.exec(conEsquema);
  if (!coincidencia) {
    throw new Error('La dirección del servidor no es válida. Ejemplo: http://192.168.1.50:8000/api');
  }
  const [, protocolo, host, rutaCruda = ''] = coincidencia;
  const ruta = rutaCruda.replace(/\/+$/, '') || '/api';
  return `${protocolo.toLowerCase()}://${host}${ruta}`;
}

export function urlApiPorDefecto(): string {
  if (Platform.OS === 'web') return 'http://localhost:8000/api';
  return process.env.EXPO_PUBLIC_API_URL?.trim() || '';
}

export function obtenerUrlApiActual(): string {
  return urlGuardada ?? urlApiPorDefecto();
}

export async function inicializarConfiguracionApi(): Promise<void> {
  if (!inicializacion) {
    inicializacion = getItemAsync(CLAVE_API_URL)
      .then((valor) => {
        if (valor) {
          try {
            urlGuardada = normalizarUrlApi(valor);
          } catch {
            urlGuardada = null;
          }
        }
      })
      .catch(() => undefined);
  }
  await inicializacion;
}

export function obtenerUrlApi(): string {
  const url = obtenerUrlApiActual();
  if (!url) {
    throw new Error('Falta configurar la dirección del servidor. Toca "Configurar servidor".');
  }
  return url.replace(/\/+$/, '');
}

export async function guardarUrlApi(entrada: string): Promise<string> {
  const url = normalizarUrlApi(entrada);
  await setItemAsync(CLAVE_API_URL, url);
  urlGuardada = url;
  return url;
}

export async function restablecerUrlApi(): Promise<void> {
  await deleteItemAsync(CLAVE_API_URL);
  urlGuardada = null;
}
