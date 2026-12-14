// 3. validarFoto.ts
import type { FotoElegida } from '../contratos';

export const FOTO_MAX_BYTES = 2 * 1024 * 1024;
const TIPOS_PERMITIDOS = ['image/jpeg', 'image/png'];

export function validarFoto(foto: FotoElegida): string | null {
  if (!TIPOS_PERMITIDOS.includes(foto.tipo.toLowerCase())) {
    return 'Solo se aceptan fotos JPG o PNG.';
  }
  if (foto.bytes !== undefined && foto.bytes > FOTO_MAX_BYTES) {
    return 'La foto no puede superar 2 MB.';
  }
  return null;
}