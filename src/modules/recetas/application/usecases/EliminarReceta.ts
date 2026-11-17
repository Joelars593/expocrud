import type { RecetaRepository } from "../../domain/ports/RecetaRepository";

export class EliminarReceta {
  constructor(private readonly repositorio: RecetaRepository) {}

  async ejecutar(id: string): Promise<void> {
    await this.repositorio.eliminar(id);
  }
}
