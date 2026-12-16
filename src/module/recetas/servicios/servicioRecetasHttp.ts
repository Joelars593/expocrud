import { Platform } from 'react-native';
import { peticion } from '@/module/compartido/api/clienteHttp';
import type { Receta } from '../recetas';
import type {
  FiltrosRecetas,
  FotoParaSubir,
  Pagina,
  ServicioRecetas,
} from './contratoServicioRecetas';

const rutaDeReceta = (id: string) => `/recetas/${encodeURIComponent(id)}/`;

export function armarConsulta(filtros: FiltrosRecetas = {}): string {
  const parametros = new URLSearchParams();
  const texto = filtros.texto?.trim();
  if (texto) parametros.set('search', texto);
  if (filtros.categoria) parametros.set('categoria', filtros.categoria);
  if (filtros.pagina && filtros.pagina > 1) parametros.set('page', String(filtros.pagina));
  const consulta = parametros.toString();
  return consulta ? `?${consulta}` : '';
}

async function adjuntarFoto(formulario: FormData, foto: FotoParaSubir): Promise<void> {
  const esPng = foto.tipo === 'image/png' || foto.nombre.toLowerCase().endsWith('.png');
  const tipoNormalizado = esPng ? 'image/png' : 'image/jpeg';
  const nombreNormalizado = foto.nombre?.trim()
    ? foto.nombre
    : esPng
      ? 'receta.png'
      : 'receta.jpg';

  if (Platform.OS === 'web') {
    const respuesta = await fetch(foto.uri);
    formulario.append('foto', await respuesta.blob(), nombreNormalizado);
    return;
  }

  formulario.append('foto', {
    uri: foto.uri,
    name: nombreNormalizado,
    type: tipoNormalizado,
  } as unknown as Blob);
}

export const servicioRecetasHttp: ServicioRecetas = {
  listar: (filtros) => peticion<Pagina<Receta>>(`/recetas/${armarConsulta(filtros)}`),
  obtener: (id) => peticion<Receta>(rutaDeReceta(id)),
  crear: (datos) => peticion<Receta>('/recetas/', { metodo: 'POST', cuerpo: datos }),
  actualizar: (id, datos) => peticion<Receta>(rutaDeReceta(id), { metodo: 'PUT', cuerpo: datos }),
  eliminar: (id) => peticion<void>(rutaDeReceta(id), { metodo: 'DELETE' }),
  subirFoto: async (id, foto) => {
    const formulario = new FormData();
    await adjuntarFoto(formulario, foto);
    return peticion<Receta>(`${rutaDeReceta(id)}foto/`, { metodo: 'POST', formulario });
  },
};