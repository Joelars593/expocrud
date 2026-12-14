import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colores, Spacing } from '@/constants/theme';
import { Boton } from '@/module/compartido/componentes/Boton';
import { CampoTexto } from '@/module/compartido/componentes/CampoTexto';
import { aplicarErrorServidor } from '@/module/compartido/utilidades/errores';
import { esquemaRegistro, type CamposRegistro } from '../esquemas';
import { useSesion } from '../SesionProvider';

export function PantallaRegistro() {
  const { registrar } = useSesion();
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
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
      setErrorGeneral(aplicarErrorServidor(fallo, setError, ['username', 'email', 'password']));
    }
  });

  return (
    <ThemedView style={estilos.pantalla}>
      <ScrollView contentContainerStyle={estilos.contenido}>
        <View style={estilos.tarjeta}>
          <ThemedText type="title">Crear cuenta</ThemedText>

          <Controller
            control={control}
            name="username"
            render={({ field: { onChange, onBlur, value } }) => (
              <CampoTexto
                etiqueta="Usuario"
                autoCapitalize="none"
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                error={errors.username?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <CampoTexto
                etiqueta="Correo electrónico"
                autoCapitalize="none"
                keyboardType="email-address"
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                error={errors.email?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <CampoTexto
                etiqueta="Contraseña (mín. 8 caracteres)"
                secureTextEntry
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                error={errors.password?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="confirmar"
            render={({ field: { onChange, onBlur, value } }) => (
              <CampoTexto
                etiqueta="Confirmar contraseña"
                secureTextEntry
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                error={errors.confirmar?.message}
              />
            )}
          />

          {errorGeneral ? (
            <ThemedText type="small" themeColor="danger">
              {errorGeneral}
            </ThemedText>
          ) : null}

          <Boton titulo="Registrarme" alPresionar={() => void enviar()} cargando={isSubmitting} />

          <Link href="./login" asChild>
            <ThemedText type="link" style={estilos.enlace}>
              ¿Ya tienes cuenta? Inicia sesión
            </ThemedText>
          </Link>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1 },
  contenido: { flexGrow: 1, justifyContent: 'center', padding: Spacing.four },
  tarjeta: {
    backgroundColor: Colores.superficie,
    borderWidth: 1,
    borderColor: Colores.borde,
    borderRadius: 12,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  enlace: { textAlign: 'center', marginTop: Spacing.two },
});