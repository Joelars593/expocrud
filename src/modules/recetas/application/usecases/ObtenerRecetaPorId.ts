import type { Receta } from "../../domain/entities/Receta";
import type { RecetaRepository } from "../../domain/ports/RecetaRepository";

export class ObtenerRecetaPorId {
  constructor(private readonly repositorio: RecetaRepository) {}

  async ejecutar(id: string): Promise<Receta | null> {
    return this.repositorio.obtenerPorId(id);
  }
}
