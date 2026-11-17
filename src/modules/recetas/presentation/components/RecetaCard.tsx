import { Pressable, StyleSheet, Text, View } from "react-native";
import { colores } from "@/shared/theme/colores";
import type { Receta } from "../../domain/entities/Receta";

type Props = {
  receta: Receta;
  onEditar: () => void;
  onEliminar: () => void;
};

export function RecetaCard({ receta, onEditar, onEliminar }: Props) {
  return (
    <View style={styles.tarjeta}>
      <Text style={styles.categoria}>{receta.categoria}</Text>
      <Text style={styles.nombre}>{receta.nombre}</Text>
      <Text style={styles.tiempo}>Tiempo: {receta.tiempo}</Text>
      <Text style={styles.ingredientes}>{receta.ingredientes}</Text>
      <View style={styles.acciones}>
        <Pressable onPress={onEditar} accessibilityRole="button">
          <Text style={styles.accion}>Editar</Text>
        </Pressable>
        <Pressable onPress={onEliminar} accessibilityRole="button">
          <Text style={[styles.accion, styles.peligro]}>Eliminar</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: colores.superficie,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colores.borde,
    padding: 16,
    gap: 4,
  },
  categoria: {
    fontSize: 12,
    fontWeight: "700",
    color: colores.primario,
    textTransform: "uppercase",
  },
  nombre: { fontSize: 18, fontWeight: "700", color: colores.texto },
  tiempo: { fontSize: 14, color: colores.textoSuave },
  ingredientes: { fontSize: 15, color: colores.texto, marginTop: 4 },
  acciones: { flexDirection: "row", gap: 24, marginTop: 12 },
  accion: { fontSize: 15, fontWeight: "700", color: colores.primario },
  peligro: { color: colores.error },
});
