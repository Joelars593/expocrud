import { useCallback, useEffect, useState } from 'react';
import { servicioSitios, type ServicioSitios } from '../servicios';
import type { CategoriaSitio, Sitio } from '../sitios';

export function useSitios(busquedaInicial = '', servicio: ServicioSitios = servicioSitios) {
  const [sitios, setSitios] = useState<Sitio[]>([]);
  const [texto, setTexto] = useState(busquedaInicial);
  const [textoDebounced, setTextoDebounced] = useState(busquedaInicial);
  const [categoria, setCategoria] = useState<CategoriaSitio | undefined>(undefined);
  const [pagina, setPagina] = useState(1);
  const [hayMas, setHayMas] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTexto(busquedaInicial);
  }, [busquedaInicial]);

  useEffect(() => {
    const id = setTimeout(() => setTextoDebounced(texto), 400);
    return () => clearTimeout(id);
  }, [texto]);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const resp = await servicio.listar({ texto: textoDebounced, categoria, pagina: 1 });
      setSitios(resp.results);
      setPagina(1);
      setHayMas(resp.next !== null);
    } catch (fallo) {
      setError((fallo as Error).message);
    } finally {
      setCargando(false);
    }
  }, [servicio, textoDebounced, categoria]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const cargarMas = useCallback(async () => {
    if (cargando || cargandoMas || !hayMas) return;
    setCargandoMas(true);
    try {
      const siguiente = pagina + 1;
      const resp = await servicio.listar({ texto: textoDebounced, categoria, pagina: siguiente });
      setSitios((prev) => [...prev, ...resp.results]);
      setPagina(siguiente);
      setHayMas(resp.next !== null);
    } catch (fallo) {
      setError((fallo as Error).message);
    } finally {
      setCargandoMas(false);
    }
  }, [cargando, cargandoMas, hayMas, pagina, servicio, textoDebounced, categoria]);

  const eliminar = useCallback(
    async (id: string) => {
      await servicio.eliminar(id);
      setSitios((prev) => prev.filter((s) => s.id !== id));
    },
    [servicio],
  );

  return {
    sitios,
    texto,
    setTexto,
    categoria,
    setCategoria,
    cargando,
    cargandoMas,
    error,
    recargar: cargar,
    cargarMas,
    eliminar,
  };
}