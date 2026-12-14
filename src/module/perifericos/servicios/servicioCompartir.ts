// 6. servicioCompartir.ts
import type { Compartidor } from '../contratos';
import { mensajeDeSitio } from '../logica/formatoCompartir';

export class ServicioCompartir {
  constructor(private readonly compartidor: Compartidor) {}

  async compartirSitio(sitio: Parameters<typeof mensajeDeSitio>[0]): Promise<boolean> {
    return this.compartidor.compartir(mensajeDeSitio(sitio));
  }
}