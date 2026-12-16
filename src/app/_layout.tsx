import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { SesionProvider, useSesion } from '@/module/cuentas/SesionProvider';

SplashScreen.preventAutoHideAsync();

function Rutas() {
  const { cargando, autenticado } = useSesion();
  if (cargando) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={autenticado}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={!autenticado}>
        <Stack.Screen name="login" />
        <Stack.Screen name="registro" />
      </Stack.Protected>
      <Stack.Screen name="servidor" />
    </Stack>
  );
}

export default function LayoutRaiz() {
  return (
    <SesionProvider>
      <AnimatedSplashOverlay />
      <Rutas />
    </SesionProvider>
  );
}