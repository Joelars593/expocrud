import { zodResolver } from '@hookform/resolvers/zod';
import { Link, router, useFocusEffect, type Href } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { obtenerUrlApiActual } from '@/module/compartido/api/configuracionApi';
import { Boton } from '@/module/compartido/componentes/Boton';
import { aplicarErrorServidor } from '@/module/compartido/utilidades/errores';
import { esquemaLogin, type CamposLogin } from '../esquemas';
import { useSesion } from '../SesionProvider';
import { useCallback, useState } from 'react';

export function PantallaLogin() {
  const { iniciarSesion } = useSesion();
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [servidor, setServidor] = useState('');
  const esOscuro = useColorScheme() === 'dark';

  useFocusEffect(
    useCallback(() => {
      setServidor(obtenerUrlApiActual());
    }, []),
  );

  const fondoTarjeta = esOscuro ? '#1E293B' : '#FFFFFF';
  const bordeTarjeta = esOscuro ? '#334155' : '#E2E8F0';
  const fondoInput = esOscuro ? '#0F172A' : '#F8FAFC';
  const colorTexto = esOscuro ? '#F8FAFC' : '#0F172A';

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CamposLogin>({
    resolver: zodResolver(esquemaLogin),
    defaultValues: { username: '', password: '' },
  });

  const enviar = handleSubmit(async (datos) => {
    setErrorGeneral(null);
    try {
      await iniciarSesion(datos.username, datos.password);
    } catch (fallo) {
      setErrorGeneral(aplicarErrorServidor(fallo, setError, ['username', 'password']));
    }
  });

  return (
    <ThemedView style={estilos.pantalla}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={estilos.flex}>
        <ScrollView contentContainerStyle={estilos.contenedor}>
          <View style={estilos.cabecera}>
            <View style={estilos.insignia}>
              <ThemedText style={estilos.textoInsignia}>RECETARIO MÓVIL</ThemedText>
            </View>
            <ThemedText type="title" style={estilos.titulo}>
              Tu cocina, siempre contigo
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Inicia sesión para organizar tus recetas, tiempos de cocción y fotos de tus platos.
            </ThemedText>
          </View>

          <View
            style={[
              estilos.tarjeta,
              { backgroundColor: fondoTarjeta, borderColor: bordeTarjeta },
            ]}>
            {errorGeneral ? <ThemedText style={estilos.error}>{errorGeneral}</ThemedText> : null}

            <View style={estilos.campo}>
              <ThemedText type="small" style={estilos.etiqueta}>
                Usuario
              </ThemedText>
              <Controller
                control={control}
                name="username"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    autoCapitalize="none"
                    placeholder="Tu nombre de usuario"
                    placeholderTextColor="#64748B"
                    style={[
                      estilos.input,
                      {
                        backgroundColor: fondoInput,
                        borderColor: bordeTarjeta,
                        color: colorTexto,
                      },
                    ]}
                  />
                )}
              />
              {errors.username ? (
                <ThemedText style={estilos.error}>{errors.username.message}</ThemedText>
              ) : null}
            </View>

            <View style={estilos.campo}>
              <ThemedText type="small" style={estilos.etiqueta}>
                Contraseña
              </ThemedText>
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    secureTextEntry
                    placeholder="••••••••"
                    placeholderTextColor="#64748B"
                    style={[
                      estilos.input,
                      {
                        backgroundColor: fondoInput,
                        borderColor: bordeTarjeta,
                        color: colorTexto,
                      },
                    ]}
                  />
                )}
              />
              {errors.password ? (
                <ThemedText style={estilos.error}>{errors.password.message}</ThemedText>
              ) : null}
            </View>

            <Boton titulo="Entrar a mi recetario" cargando={isSubmitting} alPresionar={() => void enviar()} />
          </View>

          <View style={estilos.servidor}>
            <ThemedText type="small" themeColor="textSecondary">
              Servidor: {servidor || 'Sin configurar'}
            </ThemedText>
            <Boton
              titulo="Configurar servidor"
              secundario
              alPresionar={() => router.push('/servidor' as Href)}
            />
          </View>

          <View style={estilos.pie}>
            <ThemedText type="small" themeColor="textSecondary">
              ¿Aún no tienes tu recetario?{' '}
            </ThemedText>
            <Link href="/registro">
              <ThemedText type="small" style={estilos.enlace}>
                Crear cuenta
              </ThemedText>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1 },
  flex: { flex: 1 },
  contenedor: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: Spacing.four,
    gap: Spacing.four,
    maxWidth: 460,
    width: '100%',
    alignSelf: 'center',
  },
  cabecera: { gap: Spacing.two },
  insignia: {
    alignSelf: 'flex-start',
    backgroundColor: '#C2410C',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  textoInsignia: { color: '#FFFFFF', fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  titulo: { fontWeight: '800' },
  tarjeta: {
    padding: Spacing.four,
    borderRadius: 14,
    borderWidth: 1,
    gap: Spacing.three,
  },
  campo: { gap: 6 },
  etiqueta: { fontWeight: '700' },
  input: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    fontSize: 15,
  },
  servidor: { gap: Spacing.two },
  pie: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  enlace: { color: '#C2410C', fontWeight: '700' },
  error: { color: '#DC2626', fontSize: 13 },
});