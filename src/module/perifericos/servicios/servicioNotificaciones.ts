// 4. servicioNotificaciones.ts
import type { AvisoLocal, ProveedorNotificaciones } from '../contratos';

export class ServicioNotificaciones {
  constructor(private readonly proveedor: ProveedorNotificaciones) {}

  async notificar(aviso: AvisoLocal): Promise<boolean> {
    try {
      const permitido = await this.proveedor.pedirPermiso();
      if (!permitido) return false;
      await this.proveedor.programar(aviso);
      return true;
    } catch {
      return false;
    }
  }
}