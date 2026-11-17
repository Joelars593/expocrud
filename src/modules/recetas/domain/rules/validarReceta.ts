import type { Receta } from "../entities/Receta";

export type DatosReceta = Omit<Receta, "id">;
export type ErroresReceta = Partial<Record<keyof DatosReceta, string>>;

export function validarReceta(datos: DatosReceta): ErroresReceta {
  const errores: ErroresReceta = {};

  if (datos.nombre.trim().length < 3) {
    errores.nombre = "El nombre debe tener al menos 3 caracteres.";
  }

  if (datos.ingredientes.trim().length < 10) {
    errores.ingredientes = "Los ingredientes deben tener al menos 10 caracteres.";
  }

  if (datos.categoria.trim().length === 0) {
    errores.categoria = "Escribe una categoría (por ejemplo: Postre, Sopa).";
  }

  if (datos.tiempo.trim().length === 0) {
    errores.tiempo = "Escribe el tiempo de preparación (por ejemplo: 30 minutos).";
  }

  return errores;
}

export function limpiarDatos(datos: DatosReceta): DatosReceta {
  return {
    nombre: datos.nombre.trim(),
    ingredientes: datos.ingredientes.trim(),
    categoria: datos.categoria.trim(),
    tiempo: datos.tiempo.trim(),
  };
}
