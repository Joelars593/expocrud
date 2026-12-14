export function obtenerUrlApi(): string {
  const url = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (!url) throw new Error('Falta EXPO_PUBLIC_API_URL en .env');
  return url.replace(/\/+$/, '');
}