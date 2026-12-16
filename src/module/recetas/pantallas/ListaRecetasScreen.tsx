import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useEffect } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { Boton } from '@/module/compartido/componentes/Boton';
import { useSesion } from '@/module/cuentas/SesionProvider';
import { haptico, servicioCompartir } from '@/module/perifericos/contenedor';
import { useSacudida } from '@/module/perifericos/hooks/useSacudida';
import { mensajeDeReceta } from '@/module/perifericos/logica/formatoCompartir';
import { TarjetaReceta } from '../componentes/TarjetaReceta';
import { useRecetas } from '../hooks/useRecetas';
import { CATEGORIAS_RECETA, type Receta } from '../recetas';

export function ListaRecetasScreen() {
  const { cerrarSesion } = useSesion();
  const { buscar } = useLocalSearchParams<{ buscar?: string }>();
  const {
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
  } = useRecetas();

  const esOscuro = useColorScheme() === 'dark';
  const fondoInput = esOscuro ? '#1E293B' : '#FFFFFF';
  const bordeInput = esOscuro ? '#334155' : '#CBD5E1';
  const colorTexto = esOscuro ? '#F8FAFC' : '#0F172A';
  const colorPrincipal = '#C2410C';

  useEffect(() => {
    if (typeof buscar === 'string' && buscar.trim()) {
      setTexto(buscar.trim());
    }
  }, [buscar, setTexto]);

  useSacudida(() => {
    void haptico.toque();
    void recargar();
  });

  const confirmarEliminar = (receta: Receta) => {
    Alert.alert('Eliminar receta', `¿Seguro que deseas eliminar "${receta.titulo}" de tu recetario?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => void eliminar(receta.id),
      },
    ]);
  };

  return (
    <ThemedView style={estilos.pantalla}>
      <View style={estilos.contenedor}>
        <View style={estilos.encabezado}>
          <View>
            <ThemedText type="title" style={estilos.tituloPrincipal}>
              Mi Recetario
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Tus platos, ingredientes y tiempos de cocina
            </ThemedText>
          </View>
          <Boton titulo="Salir" secundario alPresionar={() => void cerrarSesion()} />
        </View>

        <View style={estilos.filaAcciones}>
          <Boton titulo="+ Nueva receta" alPresionar={() => router.push('/recetas/nuevo')} />
          <Boton
            titulo="Escanear QR / Ingrediente"
            secundario
            alPresionar={() => router.push('/escaner')}
          />
        </View>

        <TextInput
          value={texto}
          onChangeText={setTexto}
          placeholder="Buscar plato, ingrediente o paso..."
          placeholderTextColor="#64748B"
          style={[
            estilos.buscador,
            { backgroundColor: fondoInput, borderColor: bordeInput, color: colorTexto },
          ]}
        />

        <View style={estilos.filtros}>
          <Pressable
            onPress={() => setCategoria(undefined)}
            style={[
              estilos.chip,
              {
                backgroundColor: !categoria ? colorPrincipal : fondoInput,
                borderColor: !categoria ? colorPrincipal : bordeInput,
              },
            ]}>
            <ThemedText style={{ color: !categoria ? '#FFF' : colorTexto, fontSize: 13, fontWeight: '600' }}>
              Todas
            </ThemedText>
          </Pressable>
          {CATEGORIAS_RECETA.map((cat) => {
            const activa = categoria === cat.valor;
            return (
              <Pressable
                key={cat.valor}
                onPress={() => setCategoria(activa ? undefined : cat.valor)}
                style={[
                  estilos.chip,
                  {
                    backgroundColor: activa ? colorPrincipal : fondoInput,
                    borderColor: activa ? colorPrincipal : bordeInput,
                  },
                ]}>
                <ThemedText style={{ color: activa ? '#FFF' : colorTexto, fontSize: 13, fontWeight: '600' }}>
                  {cat.etiqueta}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>

        {error ? (
          <View style={estilos.centro}>
            <ThemedText style={estilos.error}>{error}</ThemedText>
            <Boton titulo="Reintentar" alPresionar={() => void recargar()} />
            <Boton titulo="Cambiar servidor" secundario alPresionar={() => router.push('/servidor' as Href)} />
          </View>
        ) : cargando ? (
          <View style={estilos.centro}>
            <ActivityIndicator color={colorPrincipal} />
          </View>
        ) : (
          <FlatList
            data={recetas}
            keyExtractor={(item) => item.id}
            contentContainerStyle={estilos.lista}
            onRefresh={() => void recargar()}
            refreshing={cargando}
            onEndReached={cargarSiguiente}
            onEndReachedThreshold={0.4}
            ListFooterComponent={cargandoMas ? <ActivityIndicator color={colorPrincipal} /> : undefined}
            ListEmptyComponent={
              <View style={[estilos.vacio, { backgroundColor: fondoInput, borderColor: bordeInput }]}>
                <ThemedText type="subtitle">Tu recetario está vacío</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  Presiona «+ Nueva receta» para registrar tu primer plato con ingredientes y foto.
                </ThemedText>
              </View>
            }
            renderItem={({ item }) => (
              <TarjetaReceta
                receta={item}
                alEditar={() =>
                  router.push({ pathname: '/recetas/[id]', params: { id: item.id } })
                }
                alEliminar={() => confirmarEliminar(item)}
                alCompartir={() => void servicioCompartir.compartir(mensajeDeReceta(item))}
              />
            )}
          />
        )}
      </View>
    </ThemedView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1 },
  contenedor: {
    flex: 1,
    padding: Spacing.three,
    gap: Spacing.two,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  encabezado: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.three,
  },
  tituloPrincipal: { fontWeight: '800' },
  filaAcciones: { flexDirection: 'row', gap: Spacing.two, flexWrap: 'wrap' },
  buscador: {
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    fontSize: 15,
  },
  filtros: { flexDirection: 'row', gap: Spacing.one, flexWrap: 'wrap' },
  chip: { paddingVertical: 6, paddingHorizontal: 13, borderRadius: 20, borderWidth: 1 },
  lista: { gap: Spacing.three, paddingBottom: Spacing.four },
  vacio: {
    padding: Spacing.four,
    borderRadius: 12,
    borderWidth: 1,
    gap: Spacing.one,
    marginTop: Spacing.two,
  },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.two },
  error: { color: '#DC2626', textAlign: 'center' },
});