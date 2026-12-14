import { peticion } from '@/module/compartido/api/clienteHttp';
import type { Tokens } from '../tokens';

export interface DatosRegistro {
  username: string;
  email: string;
  password: string;
}

export const servicioCuentasHttp = {
  iniciarSesion: (username: string, password: string) =>
    peticion<Tokens>('/auth/token/', {
      metodo: 'POST',
      cuerpo: { username, password },
      publica: true,
    }),

  registrar: (datos: DatosRegistro) =>
    peticion<unknown>('/auth/registro/', {
      metodo: 'POST',
      cuerpo: datos,
      publica: true,
    }),

  refrescar: (refresh: string) =>
    peticion<Tokens>('/auth/token/refrescar/', {
      metodo: 'POST',
      cuerpo: { refresh },
      publica: true,
    }),
};