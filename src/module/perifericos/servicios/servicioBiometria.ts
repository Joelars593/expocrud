import type { ProveedorBiometria } from '../contratos';

export type ResultadoBiometria = 'omitido' | 'autenticado' | 'rechazado';

export class ServicioBiometria {
  constructor(private readonly proveedor: ProveedorBiometria) {}

  async desbloquear(): Promise<ResultadoBiometria> {
    if (!(await this.proveedor.disponible())) return 'omitido';
    const ok = await this.proveedor.autenticar('Confirma tu identidad para abrir Ruta Patrimonial');
    return ok ? 'autenticado' : 'rechazado';
  }
}