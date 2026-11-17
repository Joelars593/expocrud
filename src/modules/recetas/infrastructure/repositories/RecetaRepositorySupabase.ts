import { supabase } from "@/core/supabase/cliente";
import type { Receta } from "../../domain/entities/Receta";
import type { RecetaRepository } from "../../domain/ports/RecetaRepository";

const TABLA = "recetas";

type FilaReceta = {
  id: string;
  nombre: string;
  ingredientes: string;
  categoria: string;
  tiempo: string;
};

function aEntidad(fila: FilaReceta): Receta {
  return {
    id: fila.id,
    nombre: fila.nombre,
    ingredientes: fila.ingredientes,
    categoria: fila.categoria,
    tiempo: fila.tiempo,
  };
}

function aFila(receta: Receta): FilaReceta {
  return {
    id: receta.id,
    nombre: receta.nombre,
    ingredientes: receta.ingredientes,
    categoria: receta.categoria,
    tiempo: receta.tiempo,
  };
}

export class RecetaRepositorySupabase implements RecetaRepository {
  async obtenerTodos(): Promise<Receta[]> {
    const { data, error } = await supabase.from(TABLA).select("*");
    if (error) throw new Error(error.message);
    return (data ?? []).map(aEntidad);
  }

  async obtenerPorId(id: string): Promise<Receta | null> {
    const { data, error } = await supabase
      .from(TABLA)
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data ? aEntidad(data) : null;
  }

  async guardar(receta: Receta): Promise<void> {
    const { error } = await supabase.from(TABLA).insert(aFila(receta));
    if (error) throw new Error(error.message);
  }

  async actualizar(receta: Receta): Promise<void> {
    const { data, error } = await supabase
      .from(TABLA)
      .update(aFila(receta))
      .eq("id", receta.id)
      .select("id");

    if (error) throw new Error(error.message);
    if (!data || data.length === 0) {
      throw new Error(
        "No se actualizó ninguna fila: la receta no existe o falta la política RLS.",
      );
    }
  }

  async eliminar(id: string): Promise<void> {
    const { data, error } = await supabase
      .from(TABLA)
      .delete()
      .eq("id", id)
      .select("id");

    if (error) throw new Error(error.message);
    if (!data || data.length === 0) {
      throw new Error(
        "No se eliminó ninguna fila: la receta no existe o falta la política RLS.",
      );
    }
  }
}
