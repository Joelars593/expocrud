export function generarHostsRed(ip: string, puerto = 8000): string[] {
  const partes = ip.trim().split('.').map((parte) => Number(parte));
  if (partes.length !== 4 || partes.some((parte) => !Number.isInteger(parte) || parte < 0 || parte > 255)) {
    return [];
  }
  if (partes[0] === 0 || partes[0] === 127 || (partes[0] === 169 && partes[1] === 254)) {
    return [];
  }
  const prefijo = `${partes[0]}.${partes[1]}.${partes[2]}`;
  const hosts: string[] = [];
  for (let ultimo = 1; ultimo <= 254; ultimo += 1) {
    if (ultimo === partes[3]) continue;
    hosts.push(`${prefijo}.${ultimo}:${puerto}`);
  }
  return hosts;
}
