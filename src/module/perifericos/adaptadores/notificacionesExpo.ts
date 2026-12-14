// 6. notificacionesExpo.ts
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { AvisoLocal, ProveedorNotificaciones } from '../contratos';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export class NotificacionesExpo implements ProveedorNotificaciones {
  async pedirPermiso(): Promise<boolean> {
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