import { Platform } from 'react-native';
export function obtenerUrlApi(): string {
  const url = (Platform.OS === 'web' ? 'http://localhost:8000/api' : process.env.EXPO_PUBLIC_API_URL)?.trim();
  if (!url) throw new Error('Falta EXPO_PUBLIC_API_URL en .env');
  return url.replace(/\/+$/, '');
}