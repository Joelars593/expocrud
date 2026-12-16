import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import { useState } from 'react';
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
import { Boton } from '@/module/compartido/componentes/Boton';
import { aplicarErrorServidor } from '@/module/compartido/utilidades/errores';
import { esquemaRegistro, type CamposRegistro } from '../esquemas';
import { useSesion } from '../SesionProvider';

export function PantallaRegistro() {
  const { registrar } = useSesion();
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const esOscuro = useColorScheme() === 'dark';

  const fondoTarjeta = esOscuro ? '#1E293B' : '#FFFFFF';
  const bordeTarjeta = esOscuro ? '#334155' : '#E2E8F0';
  const fondoInput = esOscuro ? '#0F172A' : '#F8FAFC';
  const colorTexto = esOscuro ? '#F8FAFC' : '#0F172A';

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CamposRegistro>({
    resolver: zodResolver(esquemaRegistro),
    defaultValues: { username: '', email: '', password: '', confirmar: '' },
  });

  const enviar = handleSubmit(async (datos) => {
    setErrorGeneral(null);
    try {
      await registrar({
        username: datos.username,
        email: datos.email,
        password: datos.password,
      });
    } catch (fallo) {
      setErrorGeneral(
        aplicarErrorServidor(fallo, setError, ['username', 'email', 'password', 'confirmar']),
      );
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
              <ThemedText style={estilos.textoInsignia}>NUEVA CUENTA</ThemedText>
            </View>
            <ThemedText type="title" style={estilos.titulo}>
              Crea tu recetario personal
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Guarda desayunos, almuerzos, postres y bebidas con foto y pasos detallados.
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
                    placeholder="chef_joel"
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
                Correo electrónico
              </ThemedText>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    placeholder="chef@correo.ec"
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
              {errors.email ? (
                <ThemedText style={estilos.error}>{errors.email.message}</ThemedText>
              ) : null}
            </View>

            <View style={estilos.campo}>
              <ThemedText type="small" style={estilos.etiqueta}>
                Contraseña (mínimo 8 caracteres)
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

            <View style={estilos.campo}>
              <ThemedText type="small" style={estilos.etiqueta}>
                Confirmar contraseña
              </ThemedText>
              <Controller
                control={control}
                name="confirmar"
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
              {errors.confirmar ? (
                <ThemedText style={estilos.error}>{errors.confirmar.message}</ThemedText>
              ) : null}
            </View>

            <Boton titulo="Registrarme y entrar" cargando={isSubmitting} alPresionar={() => void enviar()} />
          </View>

          <View style={estilos.pie}>
            <ThemedText type="small" themeColor="textSecondary">
              ¿Ya tienes cuenta?{' '}
            </ThemedText>
            <Link href="/login">
              <ThemedText type="small" style={estilos.enlace}>
                Iniciar sesión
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
  pie: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  enlace: { color: '#C2410C', fontWeight: '700' },
  error: { color: '#DC2626', fontSize: 13 },
});