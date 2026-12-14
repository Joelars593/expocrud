// 5. servicioMovimiento.ts
import type { ProveedorMovimiento } from '../contratos';
import { crearDetectorSacudida, type OpcionesSacudida } from '../logica/detectorSacudida';

export class ServicioMovimiento {
  constructor(
    private readonly proveedor: ProveedorMovimiento,
    private readonly opciones: OpcionesSacudida = {},
  ) {}

  alSacudir(accion: () => void): () => void {
    const detectar = crearDetectorSacudida(this.opciones);
    return this.proveedor.escuchar((muestra) => {
      if (detectar(muestra)) accion();
    });
  }
}