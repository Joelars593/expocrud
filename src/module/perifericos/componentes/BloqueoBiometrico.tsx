import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { Boton } from '@/module/compartido/componentes/Boton';
import { servicioBiometria } from '../contenedor';
import type { ServicioBiometria } from '../servicios/servicioBiometria';

type Estado = 'verificando' | 'bloqueado' | 'abierto';

interface Props {
  children: ReactNode;
  alSalir: () => void;
  servicio?: Pick<ServicioBiometria, 'desbloquear'>;
}

export function BloqueoBiometrico({ children, alSalir, servicio = servicioBiometria }: Props) {
  const [estado, setEstado] = useState<Estado>('verificando');

  const verificar = useCallback(async () => {
    setEstado('verificando');
    const resultado = await servicio.desbloquear();
    setEstado(resultado === 'rechazado' ? 'bloqueado' : 'abierto');
  }, [servicio]);

  useEffect(() => {
    let vigente = true;
    void servicio.desbloquear().then((resultado) => {
      if (vigente) setEstado(resultado === 'rechazado' ? 'bloqueado' : 'abierto');
    });
    return () => {
      vigente = false;
    };
  }, [servicio]);

  if (estado === 'abierto') return <>{children}</>;

  return (
    <ThemedView style={estilos.pantalla}>
      {estado === 'verificando' ? (
        <ActivityIndicator color="#C2410C" />
      ) : (
        <View style={estilos.caja}>
          <ThemedText type="subtitle">Recetario bloqueado</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Confirma tu identidad con huella o rostro para acceder a tus recetas.
          </ThemedText>
          <Boton titulo="Reintentar" alPresionar={() => void verificar()} />
          <Boton titulo="Cerrar sesión" peligro alPresionar={alSalir} />
        </View>
      )}
    </ThemedView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.four },
  caja: { gap: Spacing.three, alignItems: 'stretch', width: '100%', maxWidth: 360 },
});