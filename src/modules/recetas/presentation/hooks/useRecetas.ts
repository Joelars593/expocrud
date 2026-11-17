import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import type { Receta } from "../../domain/entities/Receta";
import { eliminarReceta, obtenerRecetas } from "../../composicion";

export function useRecetas() {
  const [recetas, setRecetas] = useState<Receta[]>([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    try {
      setRecetas(await obtenerRecetas.ejecutar());
      setError(null);
    } catch {
      setError(
        "No se pudieron cargar las recetas. Revisa tu internet y el archivo .env.",
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function refrescar() {
    setRefrescando(true);
    await cargar();
    setRefrescando(false);
  }

  async function eliminar(id: string): Promise<boolean> {
    try {
      await eliminarReceta.ejecutar(id);
      await cargar();
      return true;
    } catch {
      return false;
    }
  }

  return { recetas, cargando, refrescando, error, refrescar, eliminar };
}
