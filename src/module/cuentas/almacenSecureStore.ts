import * as SecureStore from '@/module/compartido/almacenSeguro';
import type { AlmacenTokens, Tokens } from './tokens';

const CLAVE = 'ruta_patrimonial_tokens';

export class AlmacenSecureStore implements AlmacenTokens {
  async leer(): Promise<Tokens | null> {
    const dato = await SecureStore.getItemAsync(CLAVE);
    if (!dato) return null;
    try {
      return JSON.parse(dato) as Tokens;
    } catch {
      return null;
    }
  }

  async guardar(tokens: Tokens): Promise<void> {
    await SecureStore.setItemAsync(CLAVE, JSON.stringify(tokens));
  }

  async borrar(): Promise<void> {
    await SecureStore.deleteItemAsync(CLAVE);
  }
}