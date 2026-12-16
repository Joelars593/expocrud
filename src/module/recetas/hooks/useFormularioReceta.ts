import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { ErrorApi } from '@/module/compartido/api/clienteHttp';
import { aplicarErrorServidor } from '@/module/compartido/utilidades/errores';
import { servicioRecetas, type FotoParaSubir, type ServicioRecetas } from '../servicios';
import type { Receta } from '../recetas';
import {
  camposADatosReceta,
  esquemaReceta,
  FORMULARIO_RECETA_VACIO,
  recetaAFormulario,
  type CamposFormularioReceta,
} from '../utilidades/formularioReceta';

const NOMBRES_CAMPOS = [
  'titulo',
  'ingredientes',
  'preparacion',
  'categoria',
  'tiempo_minutos',
  'latitud',
  'longitud',
];

export interface OpcionesFormularioReceta {
  servicio?: ServicioRecetas;
  alGuardar?: (receta: Receta, esNuevo: boolean) => void;
}

export function useFormularioReceta(id?: string, opciones: OpcionesFormularioReceta = {}) {
  const { servicio = servicioRecetas, alGuardar } = opciones;
  const formulario = useForm<CamposFormularioReceta>({
    resolver: zodResolver(esquemaReceta),
    mode: 'onTouched',
    defaultValues: FORMULARIO_RECETA_VACIO,
  });
  const { handleSubmit, reset, setError } = formulario;

  const [error, setErrorGeneral] = useState<string | null>(null);
  const [cargando, setCargando] = useState(Boolean(id));
  const [listo, setListo] = useState(!id);
  const [fotoPendiente, setFotoPendiente] = useState<FotoParaSubir | null>(null);
  const [fotoActual, setFotoActual] = useState<string | null>(null);
  const idGuardado = useRef<string | undefined>(id);

  useEffect(() => {
    if (!id) return;
    let vigente = true;
    servicio
      .obtener(id)
      .then((receta) => {
        if (!vigente) return;
        reset(recetaAFormulario(receta));
        setFotoActual(receta.foto ?? null);
        setListo(true);
      })
      .catch((fallo: Error) => vigente && setErrorGeneral(fallo.message))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [id, servicio, reset]);

  const guardar = (): Promise<boolean> =>
    new Promise((resolver) => {
      void handleSubmit(
        async (campos) => {
          setErrorGeneral(null);
          const datos = camposADatosReceta(campos);
          try {
            const idExistente = idGuardado.current;
            const receta = idExistente
              ? await servicio.actualizar(idExistente, datos)
              : await servicio.crear(datos);
            idGuardado.current = receta.id;

            let resultado = receta;
            if (fotoPendiente) {
              resultado = await servicio.subirFoto(receta.id, fotoPendiente);
              setFotoPendiente(null);
              setFotoActual(resultado.foto ?? null);
            }

            alGuardar?.(resultado, !idExistente);
            resolver(true);
          } catch (fallo) {
            if (fallo instanceof ErrorApi && fallo.estado === 409) {
              setError('titulo', { type: 'server', message: fallo.message });
              setErrorGeneral(null);
            } else {
              setErrorGeneral(aplicarErrorServidor(fallo, setError, NOMBRES_CAMPOS));
            }
            resolver(false);
          }
        },
        () => resolver(false),
      )();
    });

  return {
    ...formulario,
    error,
    cargando,
    listo,
    guardar,
    fotoPendiente,
    setFotoPendiente,
    fotoActual,
    hayFotoNueva: fotoPendiente !== null,
  };
}