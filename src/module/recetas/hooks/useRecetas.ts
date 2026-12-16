import { useCallback, useEffect, useState } from 'react';
import type { CategoriaReceta, Receta } from '../recetas';
import { servicioRecetas, type ServicioRecetas } from '../servicios';

export function useRecetas(servicio: ServicioRecetas = servicioRecetas) {
  const [recetas, setRecetas] = useState<Receta[]>([]);
  const [cargando, setCargando] = useState(true);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [texto, setTexto] = useState('');
  const [textoDebounced, setTextoDebounced] = useState('');
  const [categoria, setCategoria] = useState<CategoriaReceta | undefined>(undefined);
  const [pagina, setPagina] = useState(1);
  const [hayMas, setHayMas] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setTextoDebounced(texto), 400);
    return () => clearTimeout(id);
  }, [texto]);

  const cargar = useCallback(
    async (paginaObjetivo = 1) => {
      if (paginaObjetivo === 1) setCargando(true);
      else setCargandoMas(true);
      setError(null);

      try {
        const res = await servicio.listar({
          texto: textoDebounced,
          categoria,
          pagina: paginaObjetivo,
        });
        setRecetas((prev) => (paginaObjetivo === 1 ? res.results : [...prev, ...res.results]));
        setPagina(paginaObjetivo);
        setHayMas(res.next !== null);
      } catch (fallo) {
        setError((fallo as Error).message);
      } finally {
        setCargando(false);
        setCargandoMas(false);
      }
    },
    [servicio, textoDebounced, categoria],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void cargar(1);
  }, [cargar]);

  const recargar = useCallback(() => cargar(1), [cargar]);

  const cargarSiguiente = useCallback(() => {
    if (!cargando && !cargandoMas && hayMas) {
      void cargar(pagina + 1);
    }
  }, [cargando, cargandoMas, hayMas, pagina, cargar]);

  const eliminar = useCallback(
    async (id: string) => {
      await servicio.eliminar(id);
      setRecetas((prev) => prev.filter((r) => r.id !== id));
    },
    [servicio],
  );

  return {
    recetas,
    cargando,
    cargandoMas,
    error,
    texto,
    setTexto,
    categoria,
    setCategoria,
    recargar,
    cargarSiguiente,
    eliminar,
  };
}