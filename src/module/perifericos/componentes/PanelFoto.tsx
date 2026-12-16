import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { Boton } from '@/module/compartido/componentes/Boton';
import { servicioFotos } from '../contenedor';
import type { FotoElegida } from '../contratos';
import type { OrigenFoto } from '../servicios/servicioFotos';

interface Props {
  fotoActual: string | null;
  fotoPendiente: FotoElegida | null;
  alCambiar: (foto: FotoElegida | null) => void;
}

export function PanelFoto({ fotoActual, fotoPendiente, alCambiar }: Props) {
  const [error, setError] = useState<string | null>(null);
  const vistaPrevia = fotoPendiente?.uri ?? fotoActual;

  const seleccionar = async (origen: OrigenFoto) => {
    setError(null);
    try {
      const elegida = await servicioFotos.elegir(origen);
      if (elegida) alCambiar(elegida);
    } catch (fallo) {
      setError((fallo as Error).message);
    }
  };

  return (
    <View style={estilos.contenedor}>
      <ThemedText type="small" style={estilos.etiqueta}>
        Foto del plato (JPG o PNG, máx. 2 MB)
      </ThemedText>
      {vistaPrevia ? <Image source={{ uri: vistaPrevia }} style={estilos.imagen} /> : null}
      <View style={estilos.fila}>
        <Boton titulo="Cámara" secundario alPresionar={() => void seleccionar('camara')} />
        <Boton titulo="Galería" secundario alPresionar={() => void seleccionar('galeria')} />
        {fotoPendiente ? (
          <Boton titulo="Quitar" peligro alPresionar={() => alCambiar(null)} />
        ) : null}
      </View>
      {error ? (
        <ThemedText type="small" style={estilos.error}>
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { gap: Spacing.two },
  etiqueta: { fontWeight: '600' },
  imagen: { width: '100%', height: 170, borderRadius: 10 },
  fila: { flexDirection: 'row', gap: Spacing.two, flexWrap: 'wrap' },
  error: { color: '#DC2626' },
});