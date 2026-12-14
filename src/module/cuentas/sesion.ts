import { AlmacenSecureStore } from './almacenSecureStore';
import { GestorSesion } from './gestorSesion';
import { servicioCuentasHttp } from './servicios/servicioCuentasHttp';

export const gestorSesion = new GestorSesion(
  new AlmacenSecureStore(),
  (refresh) => servicioCuentasHttp.refrescar(refresh),
);