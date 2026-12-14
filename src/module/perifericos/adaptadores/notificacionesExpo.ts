import { Platform } from 'react-native';
import type { AvisoLocal, ProveedorNotificaciones } from '../contratos';

type ModuloNotificaciones = typeof import('expo-notifications');

let moduloCache: ModuloNotificaciones | null | undefined;

function cargarNotificaciones(): ModuloNotificaciones | null {
  if (moduloCache !== undefined) return moduloCache;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('expo-notifications') as ModuloNotificaciones;
    mod.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
    });
    moduloCache = mod;
  } catch {
    moduloCache = null;
  }
  return moduloCache;
}

export class NotificacionesExpo implements ProveedorNotificaciones {
  async pedirPermiso(): Promise<boolean> {
    const Notifications = cargarNotificaciones();
    if (!Notifications) return false;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('general', {
        name: 'Avisos generales',
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }
    const actual = await Notifications.getPermissionsAsync();
    if (actual.granted) return true;
    return (await Notifications.requestPermissionsAsync()).granted;
  }

  async programar({ titulo, cuerpo, segundos }: AvisoLocal): Promise<void> {
    const Notifications = cargarNotificaciones();
    if (!Notifications) return;

    await Notifications.scheduleNotificationAsync({
      content: { title: titulo, body: cuerpo },
      trigger:
        segundos > 0
          ? {
              type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
              seconds: segundos,
              channelId: 'general',
            }
          : null,
    });
  }
}