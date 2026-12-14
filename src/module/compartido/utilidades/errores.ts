import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { ErrorApi } from '../api/clienteHttp';

export function aplicarErrorServidor<T extends FieldValues>(
  fallo: unknown,
  setError: UseFormSetError<T>,
  camposPermitidos: readonly string[],
): string | null {
  if (fallo instanceof ErrorApi) {
    let asignado = false;
    for (const [campo, mensaje] of Object.entries(fallo.campos)) {
      if (camposPermitidos.includes(campo)) {
        setError(campo as Path<T>, { type: 'server', message: mensaje });
        asignado = true;
      }
    }
    return asignado ? null : fallo.message;
  }
  return fallo instanceof Error ? fallo.message : 'Error inesperado.';
}