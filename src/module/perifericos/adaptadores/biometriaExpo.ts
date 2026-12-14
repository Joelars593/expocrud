// 4. biometriaExpo.ts
import * as LocalAuthentication from 'expo-local-authentication';
import type { ProveedorBiometria } from '../contratos';

export class BiometriaExpo implements ProveedorBiometria {
  async disponible(): Promise<boolean> {
    const hardware = await LocalAuthentication.hasHardwareAsync();
    const registros = await LocalAuthentication.isEnrolledAsync();
    return hardware && registros;
  }

  async autenticar(motivo: string): Promise<boolean> {
    const res = await LocalAuthentication.authenticateAsync({
      promptMessage: motivo,
      cancelLabel: 'Cancelar',
      fallbackLabel: 'Usar código',
    });
    return res.success;
  }
}