import type { Receta } from "../../domain/entities/Receta";
import type { RecetaRepository } from "../../domain/ports/RecetaRepository";
import {
  limpiarDatos,
  validarReceta,
  type DatosReceta,
  type ErroresReceta,
} from "../../domain/rules/validarReceta";

export type ResultadoActualizarReceta =
  | { ok: true; receta: Receta }
  | { ok: false; errores: ErroresReceta };

export class ActualizarReceta {
  constructor(private readonly repositorio: RecetaRepository) {}

  async ejecutar(id: string, datos: DatosReceta): Promise<ResultadoActualizarReceta> {
    const limpios = limpiarDatos(datos);
    const errores = validarReceta(limpios);

    if (Object.keys(errores).length > 0) {
      return { ok: false, errores };
    }

    const receta: Receta = { id, ...limpios };
    await this.repositorio.actualizar(receta);
    return { ok: true, receta };
  }
}
