import { useState } from 'react';
import { Image, Linking, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Colores, Spacing } from '@/constants/theme';
import { Boton } from '@/module/compartido/componentes/Boton';
import type { FotoParaSubir } from '@/module/sitios/servicios';
import { servicioFotos } from '../contenedor';
import { ErrorPeriferico } from '../contratos/errores';
import type { OrigenFoto } from '../servicios/servicioFotos';

interface Props {
  fotoActual: string | null;
  fotoPendiente: FotoParaSubir | null;
  alElegir: (foto: FotoParaSubir | null) => void;
}

export function PanelFoto({ fotoActual, fotoPendiente, alElegir }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [bloqueado, setBloqueado] = useState(false);

  const seleccionar = async (origen: OrigenFoto) => {
    setError(null);
    setBloqueado(false);
    try {
      const elegida = await servicioFotos.elegir(origen);
      if (elegida) {
        alElegir({ uri: elegida.uri, nombre: elegida.nombre, tipo: elegida.tipo });
      }
    } catch (fallo) {
      setError((fallo as Error).message);
      if (fallo instanceof ErrorPeriferico && fallo.bloqueado) setBloqueado(true);
    }
  };

  const vistaPrevia = fotoPendiente?.uri ?? fotoActual;

  return (
    <View style={estilos.caja}>
      <ThemedText type="small" style={{ fontWeight: '600' }}>
        Foto del sitio (JPG/PNG, máx. 2 MB)
      </ThemedText>

      {vistaPrevia ? <Image source={{ uri: vistaPrevia }} style={estilos.imagen} /> : null}

      <View style={estilos.fila}>
        <Boton titulo="Tomar foto" secundario alPresionar={() => void seleccionar('camara')} />
        <Boton titulo="Galería" secundario alPresionar={() => void seleccionar('galeria')} />
      </View>

      {error ? (
        <ThemedText type="small" themeColor="danger">
          {error}
        </ThemedText>
      ) : null}

      {bloqueado ? (
        <Boton titulo="Abrir Ajustes" secundario alPresionar={() => void Linking.openSettings()} />
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  caja: {
    backgroundColor: Colores.superficie,
    borderWidth: 1,
    borderColor: Colores.borde,
    borderRadius: 8,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  imagen: { width: '100%', height: 180, borderRadius: 8, backgroundColor: Colores.etiquetaFondo },
  fila: { flexDirection: 'row', gap: Spacing.two },
});