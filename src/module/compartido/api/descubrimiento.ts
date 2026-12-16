import * as Network from 'expo-network';
import { generarHostsRed } from './red';

const PUERTO_BACKEND = 8000;

export async function probarServidor(urlApi: string, esperaMs = 4000): Promise<boolean> {
  const control = new AbortController();
  const temporizador = setTimeout(() => control.abort(), esperaMs);
  try {
    const respuesta = await fetch(`${urlApi.replace(/\/+$/, '')}/estado/`, {
      headers: { Accept: 'application/json' },
      signal: control.signal,
    });
    if (!respuesta.ok) return false;
    const datos = (await respuesta.json()) as { estado?: string } | null;
    return datos?.estado === 'ok';
  } catch {
    return false;
  } finally {
    clearTimeout(temporizador);
  }
}

export async function descubrirServidoresEnRed(puerto = PUERTO_BACKEND): Promise<string[]> {
  let ip = '';
  try {
    ip = await Network.getIpAddressAsync();
  } catch {
    return [];
  }
  const hosts = generarHostsRed(ip, puerto);
  if (!hosts.length) return [];

  const encontrados: string[] = [];
  let siguiente = 0;
  const trabajador = async () => {
    while (siguiente < hosts.length) {
      const host = hosts[siguiente];
      siguiente += 1;
      const url = `http://${host}/api`;
      if (await probarServidor(url, 700)) encontrados.push(url);
    }
  };
  await Promise.all(Array.from({ length: 24 }, () => trabajador()));
  return encontrados;
}
