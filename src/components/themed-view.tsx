import { View, type ViewProps } from 'react-native';
import { Colores } from '@/constants/theme';

export function ThemedView({ style, ...resto }: ViewProps) {
  return <View style={[{ backgroundColor: Colores.fondo }, style]} {...resto} />;
}