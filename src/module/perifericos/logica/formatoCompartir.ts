import type { MensajeCompartido } from '../contratos';
import type { Receta } from '@/module/recetas/recetas';

export function mensajeDeReceta(
  receta: Pick<Receta, 'titulo' | 'ingredientes' | 'preparacion' | 'tiempo_minutos' | 'coordenada'>,
): MensajeCompartido {
  const lineas = [
    `${receta.titulo} (${receta.tiempo_minutos} min)`,
    `Ingredientes: ${receta.ingredientes}`,
    `Preparación: ${receta.preparacion}`,
  ];
  if (receta.coordenada) {
    lineas.push(
      `Ubicación: https://www.google.com/maps?q=${receta.coordenada.latitud},${receta.coordenada.longitud}`,
    );
  }
  return {
    titulo: receta.titulo,
    texto: lineas.join('\n'),
  };
}