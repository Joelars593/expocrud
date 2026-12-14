import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colores, Spacing } from '@/constants/theme';
import { Boton } from '@/module/compartido/componentes/Boton';
import { useSesion } from '@/module/cuentas/SesionProvider';
import { haptico, servicioCompartir } from '@/module/perifericos/contenedor';
import { useSacudida } from '@/module/perifericos/hooks/useSacudida';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { TarjetaSitio } from '../componentes/TarjetaSitio';
import { useSitios } from '../hooks/useSitios';
import { CATEGORIAS } from '../sitios';

export function ListaSitiosScreen() {
  const { cerrarSesion } = useSesion();
  const { buscar } = useLocalSearchParams<{ buscar?: string }>();
  const {
    sitios,
    texto,
    setTexto,
    categoria,
    setCategoria,
    cargando,
    cargandoMas,
    error,
    recargar,
    cargarMas,
    eliminar,
  } = useSitios(typeof buscar === 'string' ? buscar : '');

  useFocusEffect(
    useCallback(() => {
      void recargar();
    }, [recargar]),
  );

  useSacudida(() => {
    void haptico.toque();
    void recargar();
  });

  const confirmarEliminacion = (id: string, nombre: string) => {
    Alert.alert('Eliminar sitio', `¿Borrar "${nombre}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => void eliminar(id) },
    ]);
  };

  return (
    <ThemedView style={estilos.pantalla}>
      <View style={estilos.cabecera}>
        <ThemedText type="title">Sitios Patrimoniales</ThemedText>
        <Boton titulo="Salir" secundario alPresionar={() => void cerrarSesion()} />
      </View>

      <View style={estilos.barraSuperior}>
        <Boton titulo="+ Nuevo sitio" alPresionar={() => router.push('/sitios/nuevo')} />
        <Boton titulo="Escanear QR / barras" secundario alPresionar={() => router.push('/escaner')} />
      </View>

      <TextInput
        value={texto}
        onChangeText={setTexto}
        placeholder="Buscar por nombre o descripción..."
        placeholderTextColor={Colores.textoSecundario}
        style={estilos.buscador}
      />

      <View style={estilos.filtros}>
        <Pressable
          onPress={() => setCategoria(undefined)}
          style={[estilos.chip, !categoria && estilos.chipActivo]}
        >
          <ThemedText type="small" style={!categoria ? estilos.chipTextoActivo : undefined}>
            Todas
          </ThemedText>
        </Pressable>
        {CATEGORIAS.map((cat) => {
          const activa = categoria === cat.valor;
          return (
            <Pressable
              key={cat.valor}
              onPress={() => setCategoria(activa ? undefined : cat.valor)}
              style={[estilos.chip, activa && estilos.chipActivo]}
            >
              <ThemedText type="small" style={activa ? estilos.chipTextoActivo : undefined}>
                {cat.etiqueta}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>

      {error ? (
        <View style={estilos.cajaError}>
          <ThemedText type="small" themeColor="danger">
            {error}
          </ThemedText>
          <Boton titulo="Reintentar" alPresionar={() => void recargar()} />
        </View>
      ) : null}

      {cargando ? (
        <ActivityIndicator style={{ marginTop: Spacing.four }} />
      ) : (
        <FlatList
          data={sitios}
          keyExtractor={(item) => item.id}
          contentContainerStyle={estilos.lista}
          onEndReached={() => void cargarMas()}
          onEndReachedThreshold={0.4}
          ListFooterComponent={cargandoMas ? <ActivityIndicator /> : undefined}
          ListEmptyComponent={
            <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
              No hay sitios registrados. Sacude el teléfono para recargar.
            </ThemedText>
          }
          renderItem={({ item }) => (
            <TarjetaSitio
              sitio={item}
              alEditar={() => router.push({ pathname: '/sitios/[id]', params: { id: item.id } })}
              alCompartir={() => void servicioCompartir.compartirSitio(item)}
              alEliminar={() => confirmarEliminacion(item.id, item.nombre)}
            />
          )}
        />
      )}
    </ThemedView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, padding: Spacing.three, paddingTop: 48, gap: Spacing.two },
  cabecera: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  barraSuperior: { flexDirection: 'row', gap: Spacing.two, flexWrap: 'wrap' },
  buscador: {
    backgroundColor: Colores.superficie,
    borderWidth: 1,
    borderColor: Colores.borde,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: Colores.texto,
  },
  filtros: { flexDirection: 'row', gap: Spacing.two, flexWrap: 'wrap' },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colores.borde,
    backgroundColor: Colores.superficie,
  },
  chipActivo: { backgroundColor: Colores.primario, borderColor: Colores.primario },
  chipTextoActivo: { color: Colores.primarioTexto, fontWeight: '600' },
  cajaError: {
    backgroundColor: Colores.superficie,
    borderWidth: 1,
    borderColor: Colores.peligro,
    borderRadius: 8,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  lista: { gap: Spacing.three, paddingBottom: Spacing.five },
});