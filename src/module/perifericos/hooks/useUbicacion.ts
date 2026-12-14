// 1. useUbicacion.ts
import { useCallback, useState } from 'react';
import { servicioUbicacion, type ServicioUbicacionContrato } from '../contenedor';
import type { PuntoGps } from '../contratos';

export function useUbicacion(servicio: ServicioUbicacionContrato = servicioUbicacion) {
  const [buscando, setBuscando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const obtener = useCallback(async (): Promise<PuntoGps | null> => {
    setBuscando(true);
    setError(null);
    try {
      return await servicio.obtenerPosicionActual();
    } catch (fallo) {
      setError((fallo as Error).message);
      return null;
    } finally {
      setBuscando(false);
    }
  }, [servicio]);

  return { buscando, error, obtener };
}