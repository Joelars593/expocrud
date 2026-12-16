// 6. servicioCompartir.ts
import type { Compartidor } from '../contratos';
import { mensajeDeReceta } from '../logica/formatoCompartir';

export class ServicioCompartir {
  constructor(private readonly compartidor: Compartidor) {}

  async compartirReceta(sitio: Parameters<typeof mensajeDeReceta>[0]): Promise<boolean> {
    return this.compartidor.compartir(mensajeDeReceta(sitio));
  }

  compartir(mensaje: import('../contratos').MensajeCompartido) {
    return this.compartidor.compartir(mensaje);
  }
}