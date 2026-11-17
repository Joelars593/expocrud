import type { Receta } from "../../domain/entities/Receta";
import type { RecetaRepository } from "../../domain/ports/RecetaRepository";
import {
  limpiarDatos,
  validarReceta,
  type DatosReceta,
  type ErroresReceta,
} from "../../domain/rules/validarReceta";

export type ResultadoCrearReceta =
  | { ok: true; receta: Receta }
  | { ok: false; errores: ErroresReceta };

function generarId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export class CrearReceta {
  constructor(private readonly repositorio: RecetaRepository) {}

  async ejecutar(datos: DatosReceta): Promise<ResultadoCrearReceta> {
    const limpios = limpiarDatos(datos);
    const errores = validarReceta(limpios);

    if (Object.keys(errores).length > 0) {
      return { ok: false, errores };
    }

    const receta: Receta = { id: generarId(), ...limpios };
    await this.repositorio.guardar(receta);
    return { ok: true, receta };
  }
}
