import { Image, StyleSheet, useColorScheme, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { Boton } from '@/module/compartido/componentes/Boton';
import type { CategoriaReceta, Receta } from '../recetas';

interface Props {
  receta: Receta;
  alEditar: () => void;
  alEliminar: () => void;
  alCompartir: () => void;
}

const COLOR_CATEGORIA: Record<CategoriaReceta, string> = {
  desayuno: '#D97706',
  almuerzo: '#15803D',
  postre: '#BE185D',
  bebida: '#0369A1',
};

export function TarjetaReceta({ receta, alEditar, alEliminar, alCompartir }: Props) {
  const esOscuro = useColorScheme() === 'dark';
  const fondoTarjeta = esOscuro ? '#1E293B' : '#FFFFFF';
  const bordeTarjeta = esOscuro ? '#334155' : '#E2E8F0';
  const fondoBloque = esOscuro ? '#0F172A' : '#F8FAFC';

  return (
    <View
      style={[
        estilos.tarjeta,
        { backgroundColor: fondoTarjeta, borderColor: bordeTarjeta },
      ]}>
      {receta.foto ? <Image source={{ uri: receta.foto }} style={estilos.foto} /> : null}

      <View style={estilos.etiquetas}>
        <View
          style={[
            estilos.pildoraCategoria,
            { backgroundColor: COLOR_CATEGORIA[receta.categoria] ?? '#C2410C' },
          ]}>
          <ThemedText style={estilos.textoPildora}>{receta.categoria.toUpperCase()}</ThemedText>
        </View>
        <View style={[estilos.pildoraTiempo, { backgroundColor: fondoBloque }]}>
          <ThemedText type="small" style={estilos.textoTiempo}>
            {receta.tiempo_minutos} min
          </ThemedText>
        </View>
      </View>

      <ThemedText type="subtitle" style={estilos.titulo}>
        {receta.titulo}
      </ThemedText>

      <View style={[estilos.seccion, { backgroundColor: fondoBloque }]}>
        <ThemedText type="small" style={estilos.subtituloSeccion}>
          Ingredientes
        </ThemedText>
        <ThemedText type="small" numberOfLines={3}>
          {receta.ingredientes}
        </ThemedText>
      </View>

      <View style={estilos.seccionTexto}>
        <ThemedText type="small" style={estilos.subtituloSeccion}>
          Preparación
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary" numberOfLines={3}>
          {receta.preparacion}
        </ThemedText>
      </View>

      {receta.coordenada ? (
        <ThemedText type="small" themeColor="textSecondary">
          Origen GPS: {receta.coordenada.latitud.toFixed(4)}, {receta.coordenada.longitud.toFixed(4)}
        </ThemedText>
      ) : null}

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
    padding: Spacing.three,
    borderRadius: 14,
    borderWidth: 1,
    gap: Spacing.two,
  },
  foto: { width: '100%', height: 180, borderRadius: 10 },
  etiquetas: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  pildoraCategoria: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 6 },
  textoPildora: { color: '#FFFFFF', fontSize: 11, fontWeight: '800', letterSpacing: 0.6 },
  pildoraTiempo: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 6 },
  textoTiempo: { fontWeight: '700' },
  titulo: { fontWeight: '800', fontSize: 19 },
  seccion: { padding: Spacing.two, borderRadius: 8, gap: 2 },
  seccionTexto: { gap: 2 },
  subtituloSeccion: { fontWeight: '700', color: '#C2410C' },
  acciones: { flexDirection: 'row', gap: Spacing.two, marginTop: Spacing.one, flexWrap: 'wrap' },
});