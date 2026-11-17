import { ActualizarReceta } from "./application/usecases/ActualizarReceta";
import { CrearReceta } from "./application/usecases/CrearReceta";
import { EliminarReceta } from "./application/usecases/EliminarReceta";
import { ObtenerRecetaPorId } from "./application/usecases/ObtenerRecetaPorId";
import { ObtenerRecetas } from "./application/usecases/ObtenerRecetas";
import { RecetaRepositorySupabase } from "./infrastructure/repositories/RecetaRepositorySupabase";

const repositorio = new RecetaRepositorySupabase();

export const crearReceta = new CrearReceta(repositorio);
export const obtenerRecetas = new ObtenerRecetas(repositorio);
export const obtenerRecetaPorId = new ObtenerRecetaPorId(repositorio);
export const actualizarReceta = new ActualizarReceta(repositorio);
export const eliminarReceta = new EliminarReceta(repositorio);
