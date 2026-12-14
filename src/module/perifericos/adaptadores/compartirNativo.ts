// 7. compartirNativo.ts
import { Share } from 'react-native';
import type { Compartidor, MensajeCompartido } from '../contratos';

export class CompartirNativo implements Compartidor {
  async compartir({ titulo, texto }: MensajeCompartido): Promise<boolean> {
    const res = await Share.share({ title: titulo, message: texto });
    return res.action === Share.sharedAction;
  }
}