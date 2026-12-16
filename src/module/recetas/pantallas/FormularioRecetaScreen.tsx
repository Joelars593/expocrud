import { router } from 'expo-router';
import { Controller } from 'react-hook-form';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { Boton } from '@/module/compartido/componentes/Boton';
import { PanelFoto } from '@/module/perifericos/componentes/PanelFoto';
import { haptico, servicioNotificaciones } from '@/module/perifericos/contenedor';
import { useUbicacion } from '@/module/perifericos/hooks/useUbicacion';
import { useFormularioReceta } from '../hooks/useFormularioReceta';
import { CATEGORIAS_RECETA } from '../recetas';

interface Props {
  id?: string;
}

export function FormularioRecetaScreen({ id }: Props) {
  const {
    control,
    setValue,
    formState: { errors, isSubmitting, isDirty },
    error,
    cargando,
    listo,
    guardar,
    fotoPendiente,
    setFotoPendiente,
    fotoActual,
    hayFotoNueva,
  } = useFormularioReceta(id, {
    alGuardar: (receta, esNuevo) => {
      void haptico.exito();
      void servicioNotificaciones.notificar({
        titulo: esNuevo ? 'Receta creada' : 'Receta actualizada',
        cuerpo: `Se guardó "${receta.titulo}" correctamente.`,
        segundos: 1,
      });
      if (router.canGoBack()) router.back();
      else router.replace('/recetas');
    },
  });

  const gps = useUbicacion();
  const esOscuro = useColorScheme() === 'dark';
  const fondoInput = esOscuro ? '#1E293B' : '#F1F5F9';
  const colorTexto = esOscuro ? '#F8FAFC' : '#0F172A';
  const colorPrincipal = '#D95D24';

  const usarUbicacion = async () => {
    const punto = await gps.obtener();
    if (!punto) return;
    void haptico.toque();
    setValue('latitud', String(punto.latitud), { shouldDirty: true, shouldValidate: true });
    setValue('longitud', String(punto.longitud), { shouldDirty: true, shouldValidate: true });
  };

  if (cargando) {
    return (
      <ThemedView style={estilos.centro}>
        <ActivityIndicator />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={estilos.pantalla}>
      <ScrollView contentContainerStyle={estilos.contenido}>
        <ThemedText type="subtitle">{id ? 'Editar receta' : 'Nueva receta'}</ThemedText>

        {error ? <ThemedText style={estilos.error}>{error}</ThemedText> : null}

        <View style={estilos.campo}>
          <ThemedText type="small" style={estilos.etiqueta}>
            Título del plato
          </ThemedText>
          <Controller
            control={control}
            name="titulo"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder="Ej. Locro de Papa"
                placeholderTextColor="#888"
                style={[estilos.input, { backgroundColor: fondoInput, color: colorTexto }]}
              />
            )}
          />
          {errors.titulo ? <ThemedText style={estilos.error}>{errors.titulo.message}</ThemedText> : null}
        </View>

        <View style={estilos.campo}>
          <ThemedText type="small" style={estilos.etiqueta}>
            Categoría
          </ThemedText>
          <Controller
            control={control}
            name="categoria"
            render={({ field: { value, onChange } }) => (
              <View style={estilos.categorias}>
                {CATEGORIAS_RECETA.map((cat) => {
                  const activa = value === cat.valor;
                  return (
                    <Pressable
                      key={cat.valor}
                      onPress={() => onChange(cat.valor)}
                      style={[
                        estilos.chip,
                        { backgroundColor: activa ? colorPrincipal : fondoInput },
                      ]}>
                      <ThemedText style={{ color: activa ? '#FFF' : colorTexto }}>
                        {cat.etiqueta}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            )}
          />
        </View>

        <View style={estilos.campo}>
          <ThemedText type="small" style={estilos.etiqueta}>
            Tiempo de preparación (minutos)
          </ThemedText>
          <Controller
            control={control}
            name="tiempoMinutos"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                keyboardType="numeric"
                placeholder="25"
                placeholderTextColor="#888"
                style={[estilos.input, { backgroundColor: fondoInput, color: colorTexto }]}
              />
            )}
          />
          {errors.tiempoMinutos ? (
            <ThemedText style={estilos.error}>{errors.tiempoMinutos.message}</ThemedText>
          ) : null}
        </View>

        <View style={estilos.campo}>
          <ThemedText type="small" style={estilos.etiqueta}>
            Ingredientes
          </ThemedText>
          <Controller
            control={control}
            name="ingredientes"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                multiline
                placeholder="Lista de ingredientes..."
                placeholderTextColor="#888"
                style={[estilos.area, { backgroundColor: fondoInput, color: colorTexto }]}
              />
            )}
          />
          {errors.ingredientes ? (
            <ThemedText style={estilos.error}>{errors.ingredientes.message}</ThemedText>
          ) : null}
        </View>

        <View style={estilos.campo}>
          <ThemedText type="small" style={estilos.etiqueta}>
            Preparación
          </ThemedText>
          <Controller
            control={control}
            name="preparacion"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                multiline
                placeholder="Pasos de preparación..."
                placeholderTextColor="#888"
                style={[estilos.area, { backgroundColor: fondoInput, color: colorTexto }]}
              />
            )}
          />
          {errors.preparacion ? (
            <ThemedText style={estilos.error}>{errors.preparacion.message}</ThemedText>
          ) : null}
        </View>

        <View style={estilos.campo}>
          <ThemedText type="small" style={estilos.etiqueta}>
            Ubicación GPS (opcional)
          </ThemedText>
          <Boton
            titulo={gps.buscando ? 'Obteniendo GPS...' : 'Usar mi ubicación'}
            secundario
            deshabilitado={gps.buscando}
            alPresionar={() => void usarUbicacion()}
          />
          {gps.error ? <ThemedText style={estilos.error}>{gps.error}</ThemedText> : null}
          <View style={estilos.fila}>
            <Controller
              control={control}
              name="latitud"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  keyboardType="numeric"
                  placeholder="Latitud"
                  placeholderTextColor="#888"
                  style={[estilos.inputMitad, { backgroundColor: fondoInput, color: colorTexto }]}
                />
              )}
            />
            <Controller
              control={control}
              name="longitud"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  keyboardType="numeric"
                  placeholder="Longitud"
                  placeholderTextColor="#888"
                  style={[estilos.inputMitad, { backgroundColor: fondoInput, color: colorTexto }]}
                />
              )}
            />
          </View>
          {errors.latitud ? <ThemedText style={estilos.error}>{errors.latitud.message}</ThemedText> : null}
          {errors.longitud ? <ThemedText style={estilos.error}>{errors.longitud.message}</ThemedText> : null}
        </View>

        <PanelFoto
          fotoActual={fotoActual}
          fotoPendiente={fotoPendiente}
          alCambiar={setFotoPendiente}
        />

        <View style={estilos.botones}>
          <Boton
            titulo="Guardar receta"
            cargando={isSubmitting}
            deshabilitado={!listo || (!isDirty && !hayFotoNueva)}
            alPresionar={() => void guardar()}
          />
          <Boton
            titulo="Cancelar"
            secundario
            alPresionar={() => (router.canGoBack() ? router.back() : router.replace('/recetas'))}
          />
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1 },
  contenido: { padding: Spacing.three, gap: Spacing.three, paddingTop: Spacing.four },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  campo: { gap: Spacing.one },
  etiqueta: { fontWeight: '600' },
  input: { padding: Spacing.two, borderRadius: 10, fontSize: 15 },
  area: { padding: Spacing.two, borderRadius: 10, fontSize: 15, minHeight: 80, textAlignVertical: 'top' },
  categorias: { flexDirection: 'row', gap: Spacing.one, flexWrap: 'wrap' },
  chip: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 16 },
  fila: { flexDirection: 'row', gap: Spacing.two },
  inputMitad: { flex: 1, padding: Spacing.two, borderRadius: 10, fontSize: 15 },
  botones: { gap: Spacing.two, marginTop: Spacing.two },
  error: { color: '#DC2626', fontSize: 13 },
});