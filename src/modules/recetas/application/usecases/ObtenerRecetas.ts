import type { Receta } from "../../domain/entities/Receta";
import type { RecetaRepository } from "../../domain/ports/RecetaRepository";

export class ObtenerRecetas {
  constructor(private readonly repositorio: RecetaRepository) {}

  async ejecutar(): Promise<Receta[]> {
    const recetas = await this.repositorio.obtenerTodos();
    return [...recetas].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  }
}
