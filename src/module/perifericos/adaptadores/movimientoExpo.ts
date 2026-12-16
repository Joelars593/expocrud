import { Accelerometer } from 'expo-sensors';
import { Platform } from 'react-native';
import type { MuestraMovimiento, ProveedorMovimiento } from '../contratos';

export class MovimientoExpo implements ProveedorMovimiento {
  escuchar(alMedir: (muestra: MuestraMovimiento) => void): () => void {
    if (Platform.OS === 'web') return () => {};
    Accelerometer.setUpdateInterval(100);
    const suscripcion = Accelerometer.addListener(alMedir);
    return () => suscripcion.remove();
  }
}