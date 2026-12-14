import { Image, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Colores, Spacing } from '@/constants/theme';
import { Boton } from '@/module/compartido/componentes/Boton';
import type { Sitio } from '../sitios';

interface Props {
  sitio: Sitio;
  alEditar: () => void;
  alCompartir: () => void;
  alEliminar: () => void;
}

export function TarjetaSitio({ sitio, alEditar, alCompartir, alEliminar }: Props) {
  return (
    <View style={estilos.tarjeta}>
      <View style={estilos.filaSuperior}>
        {sitio.foto ? (
          <Image source={{ uri: sitio.foto }} style={estilos.miniatura} />
        ) : (
          <View style={estilos.sinFoto}>
            <ThemedText type="small" themeColor="textSecondary">
              Sin foto
            </ThemedText>
          </View>
        )}
        <View style={estilos.info}>
          <ThemedText type="subtitle">{sitio.nombre}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {sitio.categoria.toUpperCase()} · {sitio.coordenada.latitud.toFixed(4)},{' '}
            {sitio.coordenada.longitud.toFixed(4)}
          </ThemedText>
          <ThemedText type="small" numberOfLines={2}>
            {sitio.descripcion}
          </ThemedText>
        </View>
      </View>

      <View style={estilos.acciones}>
        <Boton titulo="Editar" secundario alPresionar={alEditar} />
        <Boton titulo="Compartir" secundario alPresionar={alCompartir} />
        <Boton titulo="Eliminar" peligro alPresionar={alEliminar} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  tarjeta: {
    backgroundColor: Colores.superficie,
    borderWidth: 1,
    borderColor: Colores.borde,
    borderRadius: 10,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  filaSuperior: { flexDirection: 'row', gap: Spacing.three },
  miniatura: { width: 72, height: 72, borderRadius: 8, backgroundColor: Colores.etiquetaFondo },
  sinFoto: {
    width: 72,
    height: 72,
    borderRadius: 8,
    backgroundColor: Colores.etiquetaFondo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1, gap: 4 },
  acciones: { flexDirection: 'row', gap: Spacing.two, flexWrap: 'wrap' },
});