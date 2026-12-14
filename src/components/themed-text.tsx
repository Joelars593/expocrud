import { StyleSheet, Text, type TextProps } from 'react-native';
import { Colores } from '@/constants/theme';

interface Props extends TextProps {
  type?: 'default' | 'title' | 'subtitle' | 'small' | 'link';
  themeColor?: 'text' | 'textSecondary' | 'danger';
}

export function ThemedText({ style, type = 'default', themeColor = 'text', ...resto }: Props) {
  const color =
    themeColor === 'textSecondary'
      ? Colores.textoSecundario
      : themeColor === 'danger'
        ? Colores.peligro
        : Colores.texto;

  return <Text style={[{ color }, estilos[type], style]} {...resto} />;
}

const estilos = StyleSheet.create({
  default: { fontSize: 16, lineHeight: 22 },
  title: { fontSize: 24, fontWeight: '700', lineHeight: 30 },
  subtitle: { fontSize: 18, fontWeight: '600', lineHeight: 24 },
  small: { fontSize: 14, lineHeight: 20 },
  link: { fontSize: 15, fontWeight: '600', color: Colores.primario },
});