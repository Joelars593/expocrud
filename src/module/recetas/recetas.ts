export type CategoriaReceta = 'desayuno' | 'almuerzo' | 'postre' | 'bebida';

export const CATEGORIAS_RECETA: readonly { valor: CategoriaReceta; etiqueta: string }[] = [
  { valor: 'desayuno', etiqueta: 'Desayuno' },
  { valor: 'almuerzo', etiqueta: 'Almuerzo' },
  { valor: 'postre', etiqueta: 'Postre' },
  { valor: 'bebida', etiqueta: 'Bebida' },
];

export interface Coordenada {
  latitud: number;
  longitud: number;
}

export interface Receta {
  id: string;
  titulo: string;
  ingredientes: string;
  preparacion: string;
  categoria: CategoriaReceta;
  tiempo_minutos: number;
  coordenada: Coordenada | null;
  foto: string | null;
}

export interface DatosReceta {
  titulo: string;
  ingredientes: string;
  preparacion: string;
  categoria: CategoriaReceta;
  tiempo_minutos: number;
  coordenada: Coordenada | null;
}