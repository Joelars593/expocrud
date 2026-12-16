import { Platform } from 'react-native';
import * as NativeSecureStore from 'expo-secure-store';

const memoriaWeb = new Map<string, string>();

export async function getItemAsync(clave: string): Promise<string | null> {
  if (Platform.OS !== 'web') return NativeSecureStore.getItemAsync(clave);
  if (typeof window === 'undefined') return memoriaWeb.get(clave) ?? null;
  try {
    return window.localStorage.getItem(clave);
  } catch {
    return memoriaWeb.get(clave) ?? null;
  }
}

export async function setItemAsync(clave: string, valor: string): Promise<void> {
  if (Platform.OS !== 'web') return NativeSecureStore.setItemAsync(clave, valor);
  if (typeof window === 'undefined') {
    memoriaWeb.set(clave, valor);
    return;
  }
  try {
    window.localStorage.setItem(clave, valor);
  } catch {
    memoriaWeb.set(clave, valor);
  }
}

export async function deleteItemAsync(clave: string): Promise<void> {
  if (Platform.OS !== 'web') return NativeSecureStore.deleteItemAsync(clave);
  if (typeof window === 'undefined') {
    memoriaWeb.delete(clave);
    return;
  }
  try {
    window.localStorage.removeItem(clave);
  } catch {
    memoriaWeb.delete(clave);
  }
}

export default { getItemAsync, setItemAsync, deleteItemAsync };