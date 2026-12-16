import { router } from 'expo-router';
import { useState } from 'react';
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
import { obtenerUrlApiActual, guardarUrlApi, normalizarUrlApi } from '../api/configuracionApi';
import { descubrirServidoresEnRed, probarServidor } from '../api/descubrimiento';

export function PantallaServidor() {
  const [servidor, setServidor] = useState(() => obtenerUrlApiActual());
  const [error, setError] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [probando, setProbando] = useState(false);
  const [buscando, setBuscando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const esOscuro = useColorScheme() === 'dark';

  const fondoInput = esOscuro ? '#0F172A' : '#F8FAFC';
  const bordeTarjeta = esOscuro ? '#334155' : '#E2E8F0';
  const colorTexto = esOscuro ? '#F8FAFC' : '#0F172A';

  const probar = async () => {
    setError(null);
    setMensaje(null);
    let url: string;
    try {
      url = normalizarUrlApi(servidor);
    } catch (fallo) {
      setError((fallo as Error).message);
      return;
    }
    setProbando(true);
    const correcta = await probarServidor(url);
    setProbando(false);
    setServidor(url);
    if (correcta) setMensaje('Conexión correcta con el backend.');
    else setError(`No se pudo conectar con ${url}. Verifica que Django esté encendido en 0.0.0.0:8000 y en la misma red Wi-Fi.`);
  };

  const guardar = async () => {
    setError(null);
    setMensaje(null);
    setGuardando(true);
    try {
      const url = await guardarUrlApi(servidor);
      setServidor(url);
      setMensaje(`Servidor guardado: ${url}`);
    } catch (fallo) {
      setError((fallo as Error).message);
    } finally {
      setGuardando(false);
    }
  };

  const buscarEnRed = async () => {
    setError(null);
    setMensaje(null);
    setBuscando(true);
    try {
      const encontrados = await descubrirServidoresEnRed();
      if (!encontrados.length) {
        setError('No se encontró el backend en tu red Wi-Fi. Revisa que estés en la misma red que la PC, que Django corra con 0.0.0.0:8000 y que el firewall lo permita.');
        return;
      }
      const url = await guardarUrlApi(encontrados[0]);
      setServidor(url);
      setMensaje(
        encontrados.length > 1
          ? `Servidores encontrados y guardado ${url}. Otros: ${encontrados.slice(1).join(', ')}`
          : `Servidor encontrado y guardado: ${url}`,
      );
    } catch (fallo) {
      setError((fallo as Error).message);
    } finally {
      setBuscando(false);
    }
  };

  return (
    <ThemedView style={estilos.pantalla}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={estilos.flex}>
        <ScrollView contentContainerStyle={estilos.contenedor}>
          <ThemedText type="title" style={estilos.titulo}>
            Servidor del backend
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Guarda la dirección actual de tu backend. Si cambias de red Wi-Fi y la IP de la PC cambia,
            vuelve aquí y usa «Buscar en mi red» o escribe la nueva IP.
          </ThemedText>

          <View style={[estilos.tarjeta, { borderColor: bordeTarjeta }]}>
            <ThemedText type="small" style={estilos.etiqueta}>
              Dirección del API (termina en /api)
            </ThemedText>
            <TextInput
              value={servidor}
              onChangeText={setServidor}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              placeholder="http://192.168.1.50:8000/api"
              placeholderTextColor="#64748B"
              style={[
                estilos.input,
                { backgroundColor: fondoInput, borderColor: bordeTarjeta, color: colorTexto },
              ]}
            />
            {error ? <ThemedText style={estilos.error}>{error}</ThemedText> : null}
            {mensaje ? <ThemedText style={estilos.exito}>{mensaje}</ThemedText> : null}

            <Boton
              titulo={buscando ? 'Buscando en la red...' : 'Buscar en mi red Wi-Fi'}
              cargando={buscando}
              deshabilitado={probando || guardando}
              alPresionar={() => void buscarEnRed()}
            />
            <Boton
              titulo={probando ? 'Probando...' : 'Probar conexión'}
              secundario
              cargando={probando}
              deshabilitado={buscando || guardando}
              alPresionar={() => void probar()}
            />
            <Boton
              titulo="Guardar servidor"
              cargando={guardando}
              deshabilitado={buscando || probando}
              alPresionar={() => void guardar()}
            />
            <Boton
              titulo="Volver"
              secundario
              alPresionar={() => (router.canGoBack() ? router.back() : router.replace('/login'))}
            />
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
    gap: Spacing.three,
    maxWidth: 460,
    width: '100%',
    alignSelf: 'center',
  },
  titulo: { fontWeight: '800' },
  tarjeta: {
    padding: Spacing.four,
    borderRadius: 14,
    borderWidth: 1,
    gap: Spacing.three,
  },
  etiqueta: { fontWeight: '700' },
  input: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    fontSize: 15,
  },
  error: { color: '#DC2626', fontSize: 13 },
  exito: { color: '#15803D', fontSize: 13 },
});
