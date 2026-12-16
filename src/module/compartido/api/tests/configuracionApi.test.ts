import { normalizarUrlApi } from '../configuracionApi';
import { generarHostsRed } from '../red';

describe('configuración del servidor', () => {
  it('normaliza IP sin esquema y agrega /api', () => {
    expect(normalizarUrlApi('192.168.1.50:8000')).toBe('http://192.168.1.50:8000/api');
    expect(normalizarUrlApi(' http://192.168.1.50:8000/api/ ')).toBe('http://192.168.1.50:8000/api');
    expect(normalizarUrlApi('https://mi-servidor.com')).toBe('https://mi-servidor.com/api');
  });

  it('rechaza direcciones inválidas', () => {
    expect(() => normalizarUrlApi('')).toThrow();
    expect(() => normalizarUrlApi('http://')).toThrow();
    expect(() => normalizarUrlApi('ftp://servidor')).toThrow();
  });

  it('genera candidatos de la red local excluyendo la IP del teléfono', () => {
    const hosts = generarHostsRed('192.168.1.25', 8000);
    expect(hosts).toHaveLength(253);
    expect(hosts).toContain('192.168.1.1:8000');
    expect(hosts).not.toContain('192.168.1.25:8000');
    expect(generarHostsRed('0.0.0.0')).toEqual([]);
    expect(generarHostsRed('no-es-ip')).toEqual([]);
  });
});
