import type { Receta } from "../entities/Receta";

export interface RecetaRepository {
  guardar(receta: Receta): Promise<void>;
  obtenerTodos(): Promise<Receta[]>;
  obtenerPorId(id: string): Promise<Receta | null>;
  actualizar(receta: Receta): Promise<void>;
  eliminar(id: string): Promise<void>;
}
