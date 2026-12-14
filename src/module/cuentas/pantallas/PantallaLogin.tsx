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
import { esquemaLogin, type CamposLogin } from '../esquemas';
import { useSesion } from '../SesionProvider';

export function PantallaLogin() {
  const { iniciarSesion } = useSesion();
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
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
      setErrorGeneral((fallo as Error).message);
    }
  });

  return (
    <ThemedView style={estilos.pantalla}>
      <ScrollView contentContainerStyle={estilos.contenido}>
        <View style={estilos.tarjeta}>
          <ThemedText type="title">Ruta Patrimonial</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Inicia sesión para gestionar tus sitios
          </ThemedText>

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
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <CampoTexto
                etiqueta="Contraseña"
                secureTextEntry
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                error={errors.password?.message}
              />
            )}
          />

          {errorGeneral ? (
            <ThemedText type="small" themeColor="danger">
              {errorGeneral}
            </ThemedText>
          ) : null}

          <Boton titulo="Entrar" alPresionar={() => void enviar()} cargando={isSubmitting} />

          <Link href="./registro" asChild>
            <ThemedText type="link" style={estilos.enlace}>
              ¿No tienes cuenta? Regístrate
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