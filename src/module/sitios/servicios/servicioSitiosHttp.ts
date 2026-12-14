import { Platform } from 'react-native';
import { peticion } from '@/module/compartido/api/clienteHttp';
import type { Sitio } from '../sitios';
import type { FiltrosSitios, FotoParaSubir, Pagina, ServicioSitios } from './contratoServicioSitios';

const rutaDeSitio = (id: string) => `/sitios/${encodeURIComponent(id)}/`;

export function armarConsulta(filtros: FiltrosSitios = {}): string {
  const parametros = new URLSearchParams();
  const texto = filtros.texto?.trim();
  if (texto) parametros.set('search', texto);
  if (filtros.categoria) parametros.set('categoria', filtros.categoria);
  if (filtros.pagina && filtros.pagina > 1) parametros.set('page', String(filtros.pagina));
  const consulta = parametros.toString();
  return consulta ? `?${consulta}` : '';
}

async function adjuntarFoto(formulario: FormData, foto: FotoParaSubir): Promise<void> {
  if (Platform.OS === 'web') {
    const respuesta = await fetch(foto.uri);
    formulario.append('foto', await respuesta.blob(), foto.nombre);
    return;
  }
  formulario.append('foto', { uri: foto.uri, name: foto.nombre, type: foto.tipo } as unknown as Blob);
}

export const servicioSitiosHttp: ServicioSitios = {
  listar: (filtros) => peticion<Pagina<Sitio>>(`/sitios/${armarConsulta(filtros)}`),
  obtener: (id) => peticion<Sitio>(rutaDeSitio(id)),
  crear: (datos) => peticion<Sitio>('/sitios/', { metodo: 'POST', cuerpo: datos }),
  actualizar: (id, datos) => peticion<Sitio>(rutaDeSitio(id), { metodo: 'PUT', cuerpo: datos }),
  eliminar: (id) => peticion<void>(rutaDeSitio(id), { metodo: 'DELETE' }),
  subirFoto: async (id, foto) => {
    const formulario = new FormData();
    await adjuntarFoto(formulario, foto);
    return peticion<Sitio>(`${rutaDeSitio(id)}foto/`, { metodo: 'POST', formulario });
  },
};