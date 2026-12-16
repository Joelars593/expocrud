import type { CategoriaReceta, DatosReceta, Receta } from '../recetas';

export interface FotoParaSubir {
  uri: string;
  nombre: string;
  tipo: string;
}

export interface Pagina<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface FiltrosRecetas {
  texto?: string;
  categoria?: CategoriaReceta;
  pagina?: number;
}

export interface ServicioRecetas {
  listar(filtros?: FiltrosRecetas): Promise<Pagina<Receta>>;
  obtener(id: string): Promise<Receta>;
  crear(datos: DatosReceta): Promise<Receta>;
  actualizar(id: string, datos: DatosReceta): Promise<Receta>;
  eliminar(id: string): Promise<void>;
  subirFoto(id: string, foto: FotoParaSubir): Promise<Receta>;
}