import { z } from 'zod';
import type { CategoriaReceta, DatosReceta, Receta } from '../recetas';

export const esquemaReceta = z.object({
  titulo: z.string().trim().min(2, 'Mínimo 2 caracteres.').max(120, 'Máximo 120 caracteres.'),
  ingredientes: z.string().trim().min(3, 'Escribe los ingredientes.'),
  preparacion: z.string().trim().min(5, 'Describe la preparación.'),
  categoria: z.enum(['desayuno', 'almuerzo', 'postre', 'bebida']),
  tiempoMinutos: z
    .string()
    .trim()
    .refine(
      (v) => /^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= 1440,
      'Tiempo entre 1 y 1440 minutos.',
    ),
  latitud: z
    .string()
    .trim()
    .refine(
      (v) => v === '' || (!Number.isNaN(Number(v)) && Number(v) >= -90 && Number(v) <= 90),
      'Latitud entre -90 y 90.',
    ),
  longitud: z
    .string()
    .trim()
    .refine(
      (v) => v === '' || (!Number.isNaN(Number(v)) && Number(v) >= -180 && Number(v) <= 180),
      'Longitud entre -180 y 180.',
    ),
});

export type CamposFormularioReceta = z.infer<typeof esquemaReceta>;

export const FORMULARIO_RECETA_VACIO: CamposFormularioReceta = {
  titulo: '',
  ingredientes: '',
  preparacion: '',
  categoria: 'almuerzo',
  tiempoMinutos: '20',
  latitud: '',
  longitud: '',
};

export function recetaAFormulario(receta: Receta): CamposFormularioReceta {
  return {
    titulo: receta.titulo,
    ingredientes: receta.ingredientes,
    preparacion: receta.preparacion,
    categoria: receta.categoria,
    tiempoMinutos: String(receta.tiempo_minutos),
    latitud: receta.coordenada ? String(receta.coordenada.latitud) : '',
    longitud: receta.coordenada ? String(receta.coordenada.longitud) : '',
  };
}

export function camposADatosReceta(campos: CamposFormularioReceta): DatosReceta {
  const tieneCoord = campos.latitud.trim() !== '' && campos.longitud.trim() !== '';
  return {
    titulo: campos.titulo.trim(),
    ingredientes: campos.ingredientes.trim(),
    preparacion: campos.preparacion.trim(),
    categoria: campos.categoria as CategoriaReceta,
    tiempo_minutos: Number(campos.tiempoMinutos.trim()),
    coordenada: tieneCoord
      ? { latitud: Number(campos.latitud.trim()), longitud: Number(campos.longitud.trim()) }
      : null,
  };
}