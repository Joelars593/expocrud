import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import type { DatosReceta, ErroresReceta } from "../../domain/rules/validarReceta";
import { actualizarReceta, crearReceta, obtenerRecetaPorId } from "../../composicion";

const DATOS_VACIOS: DatosReceta = {
  nombre: "",
  ingredientes: "",
  categoria: "",
  tiempo: "",
};

export function useFormularioReceta(id?: string) {
  const router = useRouter();
  const [datos, setDatos] = useState<DatosReceta>(DATOS_VACIOS);
  const [errores, setErrores] = useState<ErroresReceta>({});
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [cargando, setCargando] = useState(id !== undefined);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (id === undefined) return;
    obtenerRecetaPorId
      .ejecutar(id)
      .then((receta) => {
        if (receta) {
          setDatos({
            nombre: receta.nombre,
            ingredientes: receta.ingredientes,
            categoria: receta.categoria,
            tiempo: receta.tiempo,
          });
        } else {
          setErrorGeneral("Esta receta ya no existe.");
        }
      })
      .catch(() => setErrorGeneral("No se pudo cargar la receta."))
      .finally(() => setCargando(false));
  }, [id]);

  function cambiar(campo: keyof DatosReceta, valor: string) {
    setDatos((anterior) => ({ ...anterior, [campo]: valor }));
  }

  async function guardar() {
    setGuardando(true);
    setErrorGeneral(null);
    try {
      const resultado =
        id === undefined
          ? await crearReceta.ejecutar(datos)
          : await actualizarReceta.ejecutar(id, datos);

      if (!resultado.ok) {
        setErrores(resultado.errores);
        return;
      }

      router.back();
    } catch {
      setErrorGeneral("No se pudo guardar. Revisa tu internet e inténtalo de nuevo.");
    } finally {
      setGuardando(false);
    }
  }

  return { datos, errores, errorGeneral, cargando, guardando, cambiar, guardar };
}
