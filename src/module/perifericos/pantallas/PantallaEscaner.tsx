import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { router } from 'expo-router';
import { useRef } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { Boton } from '@/module/compartido/componentes/Boton';
import { haptico } from '../contenedor';
import { interpretarCodigo } from '../logica/interpretarCodigo';

const TIPOS = ['qr', 'ean13', 'ean8', 'upc_a', 'code128', 'code39'] as const;

export function PantallaEscaner() {
  const [permiso, pedirPermiso] = useCameraPermissions();
  const leido = useRef(false);

  const alEscanear = ({ data }: BarcodeScanningResult) => {
    if (leido.current) return;
    const codigo = interpretarCodigo(data);
    if (codigo.tipo === 'vacio') return;
    leido.current = true;
    void haptico.exito();
    if (codigo.tipo === 'receta') {
      router.replace({ pathname: '/recetas/[id]', params: { id: codigo.id } });
    } else {
      router.replace({ pathname: '/recetas', params: { buscar: codigo.texto } });
    }
  };

  if (!permiso) return <ThemedView style={estilos.centro} />;

  if (!permiso.granted) {
    return (
      <ThemedView style={estilos.centro}>
        <View style={estilos.caja}>
          <ThemedText type="small">
            Necesitamos la cámara para escanear códigos QR de recetas e ingredientes.
          </ThemedText>
          {permiso.canAskAgain ? (
            <Boton titulo="Permitir cámara" alPresionar={() => void pedirPermiso()} />
          ) : (
            <Boton titulo="Abrir Ajustes" alPresionar={() => void Linking.openSettings()} />
          )}
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={estilos.pantalla}>
      <CameraView
        style={estilos.camara}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: [...TIPOS] }}
        onBarcodeScanned={alEscanear}
      />
      <View style={estilos.pie}>
        <ThemedText type="small" themeColor="textSecondary">
          Apunta al código QR de una receta o al código de barras de un ingrediente.
        </ThemedText>
        <Boton
          titulo="Cancelar"
          alPresionar={() => (router.canGoBack() ? router.back() : router.replace('/recetas'))}
        />
      </View>
    </ThemedView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1 },
  camara: { flex: 1 },
  pie: { padding: Spacing.three, gap: Spacing.two },
  centro: { flex: 1, justifyContent: 'center', padding: Spacing.four },
  caja: { gap: Spacing.three },
});