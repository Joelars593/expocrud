import { router } from 'expo-router';
import { Controller } from 'react-hook-form';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colores, Spacing } from '@/constants/theme';
import { Boton } from '@/module/compartido/componentes/Boton';
import { CampoTexto } from '@/module/compartido/componentes/CampoTexto';
import { PanelFoto } from '@/module/perifericos/componentes/PanelFoto';
import { haptico, servicioNotificaciones } from '@/module/perifericos/contenedor';
import { useUbicacion } from '@/module/perifericos/hooks/useUbicacion';
import { useFormularioSitio } from '../hooks/useFormularioSitio';
import { CATEGORIAS } from '../sitios';

export function FormularioSitioScreen({ id }: { id?: string }) {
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
  } = useFormularioSitio(id, {
    alGuardar: (sitio, esNuevo) => {
      void haptico.exito();
      void servicioNotificaciones.notificar({
        titulo: esNuevo ? 'Sitio creado' : 'Sitio actualizado',
        cuerpo: `${sitio.nombre} se guardó correctamente.`,
        segundos: 0,
      });
      router.back();
    },
  });

  const { buscando: buscandoGps, error: errorGps, obtener: obtenerGps } = useUbicacion();

  const usarMiUbicacion = async () => {
    const punto = await obtenerGps();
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
        <ThemedText type="title">{id ? 'Editar sitio' : 'Nuevo sitio'}</ThemedText>

        <Controller
          control={control}
          name="nombre"
          render={({ field: { onChange, onBlur, value } }) => (
            <CampoTexto
              etiqueta="Nombre"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.nombre?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="descripcion"
          render={({ field: { onChange, onBlur, value } }) => (
            <CampoTexto
              etiqueta="Descripción"
              multiline
              numberOfLines={3}
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.descripcion?.message}
            />
          )}
        />

        <View style={{ gap: 6 }}>
          <ThemedText type="small" style={{ fontWeight: '600' }}>
            Categoría
          </ThemedText>
          <Controller
            control={control}
            name="categoria"
            render={({ field: { value, onChange } }) => (
              <View style={estilos.categorias}>
                {CATEGORIAS.map((cat) => {
                  const activa = value === cat.valor;
                  return (
                    <Pressable
                      key={cat.valor}
                      onPress={() => onChange(cat.valor)}
                      style={[estilos.chip, activa && estilos.chipActivo]}
                    >
                      <ThemedText type="small" style={activa ? estilos.chipTextoActivo : undefined}>
                        {cat.etiqueta}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            )}
          />
        </View>

        <Boton
          titulo="Usar mi ubicación (GPS)"
          secundario
          cargando={buscandoGps}
          alPresionar={() => void usarMiUbicacion()}
        />
        {errorGps ? (
          <ThemedText type="small" themeColor="danger">
            {errorGps}
          </ThemedText>
        ) : null}

        <Controller
          control={control}
          name="latitud"
          render={({ field: { onChange, onBlur, value } }) => (
            <CampoTexto
              etiqueta="Latitud"
              keyboardType="numeric"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.latitud?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="longitud"
          render={({ field: { onChange, onBlur, value } }) => (
            <CampoTexto
              etiqueta="Longitud"
              keyboardType="numeric"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.longitud?.message}
            />
          )}
        />

        <PanelFoto
          fotoActual={fotoActual}
          fotoPendiente={fotoPendiente}
          alElegir={setFotoPendiente}
        />

        {error ? (
          <ThemedText type="small" themeColor="danger">
            {error}
          </ThemedText>
        ) : null}

        <Boton
          titulo="Guardar"
          cargando={isSubmitting}
          deshabilitado={!listo || (!isDirty && !hayFotoNueva)}
          alPresionar={() => void guardar()}
        />
        <Boton titulo="Cancelar" secundario alPresionar={() => router.back()} />
      </ScrollView>
    </ThemedView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1 },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  contenido: { padding: Spacing.three, paddingTop: 48, gap: Spacing.three, paddingBottom: 48 },
  categorias: { flexDirection: 'row', gap: Spacing.two, flexWrap: 'wrap' },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colores.borde,
    backgroundColor: Colores.superficie,
  },
  chipActivo: { backgroundColor: Colores.primario, borderColor: Colores.primario },
  chipTextoActivo: { color: Colores.primarioTexto, fontWeight: '600' },
});