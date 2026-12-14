import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { Colores } from '@/constants/theme';

interface Props extends TextInputProps {
  etiqueta: string;
  error?: string;
}

export function CampoTexto({ etiqueta, error, style, ...resto }: Props) {
  return (
    <View style={estilos.grupo}>
      <Text style={estilos.etiqueta}>{etiqueta}</Text>
      <TextInput
        placeholderTextColor={Colores.textoSecundario}
        style={[estilos.entrada, error ? { borderColor: Colores.peligro } : null, style]}
        {...resto}
      />
      {error ? <Text style={estilos.error}>{error}</Text> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  grupo: { gap: 4 },
  etiqueta: { fontSize: 14, fontWeight: '600', color: Colores.texto },
  entrada: {
    backgroundColor: Colores.superficie,
    borderWidth: 1,
    borderColor: Colores.borde,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: Colores.texto,
  },
  error: { fontSize: 13, color: Colores.peligro },
});