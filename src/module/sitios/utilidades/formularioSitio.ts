import { z } from 'zod';
import type { CategoriaSitio, DatosSitio, Sitio } from '../sitios';

export const esquemaSitio = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio.').max(120, 'Máximo 120 caracteres.'),
  descripcion: z.string().trim().min(1, 'La descripción es obligatoria.'),
  categoria: z.enum(['iglesia', 'plaza', 'museo', 'mirador']),
  latitud: z
    .string()
    .trim()
    .min(1, 'Latitud obligatoria.')
    .refine((v) => !Number.isNaN(Number(v)) && Number(v) >= -90 && Number(v) <= 90, {
      message: 'Entre -90 y 90.',
    }),
  longitud: z
    .string()
    .trim()
    .min(1, 'Longitud obligatoria.')
    .refine((v) => !Number.isNaN(Number(v)) && Number(v) >= -180 && Number(v) <= 180, {
      message: 'Entre -180 y 180.',
    }),
});

export type CamposFormulario = z.infer<typeof esquemaSitio>;

export const FORMULARIO_VACIO: CamposFormulario = {
  nombre: '',
  descripcion: '',
  categoria: 'plaza',
  latitud: '',
  longitud: '',
};

export function camposADatos(campos: CamposFormulario): DatosSitio {
  return {
    nombre: campos.nombre.trim(),
    descripcion: campos.descripcion.trim(),
    categoria: campos.categoria as CategoriaSitio,
    coordenada: {
      latitud: Number(campos.latitud),
      longitud: Number(campos.longitud),
    },
  };
}

export function sitioAFormulario(sitio: Sitio): CamposFormulario {
  return {
    nombre: sitio.nombre,
    descripcion: sitio.descripcion,
    categoria: sitio.categoria,
    latitud: String(sitio.coordenada.latitud),
    longitud: String(sitio.coordenada.longitud),
  };
}