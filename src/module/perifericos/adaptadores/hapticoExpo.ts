// 3. hapticoExpo.ts
import * as Haptics from 'expo-haptics';
import type { ProveedorHaptico } from '../contratos';

export class HapticoExpo implements ProveedorHaptico {
  async toque(): Promise<void> {
    await Haptics.selectionAsync().catch(() => {});
  }
  async exito(): Promise<void> {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }
  async error(): Promise<void> {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
  }
}