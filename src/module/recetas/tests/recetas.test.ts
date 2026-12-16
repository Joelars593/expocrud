import { GestorSesion } from '@/module/cuentas/gestorSesion';
import { esquemaRegistro } from '@/module/cuentas/esquemas';
import { armarConsulta } from '../servicios/servicioRecetasHttp';
import { camposADatosReceta, esquemaReceta } from '../utilidades/formularioReceta';

describe('recetas - validación y consultas', () => {
  it('arma query string con búsqueda, categoría y página', () => {
    expect(armarConsulta({ texto: 'papa', categoria: 'almuerzo', pagina: 2 })).toBe(
      '?search=papa&categoria=almuerzo&page=2',
    );
    expect(armarConsulta({})).toBe('');
  });

  it('valida formulario de receta y convierte coordenadas opcionales', () => {
    const parsed = esquemaReceta.parse({
      titulo: 'Ceviche',
      ingredientes: 'Camarón, limón',
      preparacion: 'Curtir el camarón.',
      categoria: 'almuerzo',
      tiempoMinutos: '25',
      latitud: '-0.31',
      longitud: '-78.44',
    });
    const datos = camposADatosReceta(parsed);
    expect(datos.tiempo_minutos).toBe(25);
    expect(datos.coordenada).toEqual({ latitud: -0.31, longitud: -78.44 });
  });
});

describe('cuentas - sesión single-flight y esquemas', () => {
  it('renueva el token una sola vez ante múltiples llamadas simultáneas', async () => {
    let llamadasRemotas = 0;
    const gestor = new GestorSesion(
      {
        leer: async () => ({ access: 'viejo', refresh: 'ref1' }),
        guardar: async () => {},
        borrar: async () => {},
      },
      async () => {
        llamadasRemotas += 1;
        return { access: 'nuevo', refresh: 'ref2' };
      },
    );
    await gestor.restaurar();
    const [r1, r2, r3] = await Promise.all([gestor.renovar(), gestor.renovar(), gestor.renovar()]);
    expect([r1, r2, r3]).toEqual([true, true, true]);
    expect(llamadasRemotas).toBe(1);
    expect(gestor.obtenerAcceso()).toBe('nuevo');
  });

  it('rechaza contraseñas que no coinciden en registro', () => {
    const res = esquemaRegistro.safeParse({
      username: 'joel',
      email: 'joel@correo.ec',
      password: 'Clave-Segura-1',
      confirmar: 'Otra-Clave-2',
    });
    expect(res.success).toBe(false);
  });
});