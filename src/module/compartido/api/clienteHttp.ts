import { Platform } from 'react-native';
import { obtenerUrlApi } from './configuracionApi';

const ESPERA_MAXIMA_MS = 15000;

export class ErrorApi extends Error {
  estado: number | null;
  campos: Record<string, string>;

  constructor(mensaje: string, estado: number | null, campos: Record<string, string> = {}) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
    this.campos = campos;
  }
}

export interface ProveedorAutorizacion {
  obtenerAcceso(): string | null;
  renovar(): Promise<boolean>;
  alSesionExpirada(): void;
}

let proveedor: ProveedorAutorizacion | null = null;

export function configurarAutorizacion(nuevo: ProveedorAutorizacion | null) {
  proveedor = nuevo;
}

export interface OpcionesPeticion {
  metodo?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  cuerpo?: unknown;
  formulario?: FormData;
  publica?: boolean;
  reintento?: boolean;
}

function aplanarErrores(datos: object, resultado: Record<string, string> = {}): Record<string, string> {
  for (const [campo, valor] of Object.entries(datos)) {
    if (Array.isArray(valor)) {
      resultado[campo] = valor.join(' ');
    } else if (valor && typeof valor === 'object') {
      aplanarErrores(valor, resultado);
    }
  }
  return resultado;
}

function crearError(estado: number, datos: unknown): ErrorApi {
  if (datos && typeof datos === 'object') {
    if ('detail' in datos) {
      return new ErrorApi(String(datos.detail), estado);
    }
    const campos = aplanarErrores(datos);
    const resumen = Object.entries(campos).map(([campo, texto]) => `${campo}: ${texto}`);
    return new ErrorApi(resumen.join('\n') || 'Datos no válidos.', estado, campos);
  }
  return new ErrorApi(`El servidor respondió con el código ${estado}.`, estado);
}

function leerJson(texto: string): unknown {
  try {
    return texto ? JSON.parse(texto) : undefined;
  } catch {
    return undefined;
  }
}

function armarCabeceras(opciones: OpcionesPeticion): Record<string, string> {
  const cabeceras: Record<string, string> = { Accept: 'application/json' };
  if (!opciones.formulario) cabeceras['Content-Type'] = 'application/json';
  const acceso = opciones.publica ? null : proveedor?.obtenerAcceso();
  if (acceso) cabeceras.Authorization = `Bearer ${acceso}`;
  return cabeceras;
}

function subirFormularioNativo(
  url: string,
  metodo: string,
  cabeceras: Record<string, string>,
  formulario: FormData,
): Promise<{ status: number; ok: boolean; texto: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(metodo, url);
    xhr.timeout = ESPERA_MAXIMA_MS;
    for (const [clave, valor] of Object.entries(cabeceras)) {
      if (clave.toLowerCase() !== 'content-type') {
        xhr.setRequestHeader(clave, valor);
      }
    }
    xhr.onload = () => {
      resolve({
        status: xhr.status,
        ok: xhr.status >= 200 && xhr.status < 300,
        texto: xhr.responseText ?? '',
      });
    };
    xhr.onerror = () => reject(new Error('Network request failed'));
    xhr.ontimeout = () => reject(new Error('Timeout'));
    xhr.send(formulario);
  });
}

export async function peticion<T>(ruta: string, opciones: OpcionesPeticion = {}): Promise<T> {
  const url = `${obtenerUrlApi()}${ruta}`;
  const metodo = opciones.metodo ?? 'GET';
  const cabeceras = armarCabeceras(opciones);

  let status = 0;
  let ok = false;
  let texto = '';

  if (opciones.formulario && Platform.OS !== 'web') {
    try {
      const resNativo = await subirFormularioNativo(url, metodo, cabeceras, opciones.formulario);
      status = resNativo.status;
      ok = resNativo.ok;
      texto = resNativo.texto;
    } catch {
      throw new ErrorApi(
        `No se pudo subir la imagen al servidor (${url}). Revisa que Django esté encendido y en la misma red.`,
        null,
      );
    }
  } else {
    const control = new AbortController();
    const temporizador = setTimeout(() => control.abort(), ESPERA_MAXIMA_MS);
    try {
      const respuesta = await fetch(url, {
        method: metodo,
        headers: cabeceras,
        body: opciones.formulario ?? (opciones.cuerpo ? JSON.stringify(opciones.cuerpo) : undefined),
        signal: control.signal,
      });
      status = respuesta.status;
      ok = respuesta.ok;
      texto = await respuesta.text();
    } catch {
      throw new ErrorApi(
        `No se pudo conectar con el servidor (${url}). Revisa que Django esté encendido y en la misma red.`,
        null,
      );
    } finally {
      clearTimeout(temporizador);
    }
  }

  if (status === 401 && !opciones.publica && !opciones.reintento && proveedor) {
    if (await proveedor.renovar()) {
      return peticion<T>(ruta, { ...opciones, reintento: true });
    }
    proveedor.alSesionExpirada();
    throw new ErrorApi('Tu sesión expiró. Inicia sesión de nuevo.', 401);
  }

  const datos = leerJson(texto);
  if (!ok) {
    throw crearError(status, datos);
  }

  return datos as T;
}