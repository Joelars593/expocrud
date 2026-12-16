export type CodigoLeido =
  | { tipo: 'receta'; id: string }
  | { tipo: 'busqueda'; texto: string }
  | { tipo: 'vacio' };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ENLACE_RECETA = /^recetario:\/\/receta\/([^/?#\s]+)\/?$/i;

export function interpretarCodigo(contenido: string): CodigoLeido {
  const texto = contenido.trim();
  if (!texto) return { tipo: 'vacio' };
  const enlace = ENLACE_RECETA.exec(texto);
  if (enlace && UUID.test(enlace[1])) return { tipo: 'receta', id: enlace[1].toLowerCase() };
  if (UUID.test(texto)) return { tipo: 'receta', id: texto.toLowerCase() };
  return { tipo: 'busqueda', texto };
}

export function enlaceDeReceta(id: string): string {
  return `recetario://receta/${id}`;
}