// 5. movimientoExpo.ts
import { Accelerometer } from 'expo-sensors';
import type { MuestraMovimiento, ProveedorMovimiento } from '../contratos';

export class MovimientoExpo implements ProveedorMovimiento {
  escuchar(alMedir: (muestra: MuestraMovimiento) => void): () => void {
    Accelerometer.setUpdateInterval(150);
    const sub = Accelerometer.addListener(alMedir);
    return () => sub.remove();
  }
}