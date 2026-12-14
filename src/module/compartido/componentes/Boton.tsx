import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { Colores } from '@/constants/theme';

interface Props {
  titulo: string;
  alPresionar: () => void;
  cargando?: boolean;
  deshabilitado?: boolean;
  peligro?: boolean;
  secundario?: boolean;
}

export function Boton({
  titulo,
  alPresionar,
  cargando = false,
  deshabilitado = false,
  peligro = false,
  secundario = false,
}: Props) {
  const inactivo = cargando || deshabilitado;
  const fondo = peligro
    ? Colores.peligro
    : secundario
      ? Colores.superficie
      : Colores.primario;
  const colorTexto = secundario ? Colores.texto : Colores.primarioTexto;

  return (
    <Pressable
      onPress={alPresionar}
      disabled={inactivo}
      style={({ pressed }) => [
        estilos.boton,
        {
          backgroundColor: fondo,
          borderColor: secundario ? Colores.borde : fondo,
          opacity: inactivo ? 0.5 : pressed ? 0.85 : 1,
        },
      ]}
    >
      {cargando ? (
        <ActivityIndicator color={colorTexto} />
      ) : (
        <Text style={[estilos.texto, { color: colorTexto }]}>{titulo}</Text>
      )}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  boton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texto: { fontSize: 15, fontWeight: '600' },
});