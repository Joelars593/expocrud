// 4. formatoCompartir.ts
import type { MensajeCompartido } from '../contratos';

interface SitioCompartible {
  nombre: string;
  descripcion: string;
  categoria: string;
  coordenada: { latitud: number; longitud: number };
}

export function mensajeDeSitio(sitio: SitioCompartible): MensajeCompartido {
  const { latitud, longitud } = sitio.coordenada;
  const enlaceMapa = `https://www.google.com/maps?q=${latitud},${longitud}`;
  return {
    titulo: sitio.nombre,
    texto: `${sitio.nombre} (${sitio.categoria})\n${sitio.descripcion}\nUbicación: ${enlaceMapa}`,
  };
}