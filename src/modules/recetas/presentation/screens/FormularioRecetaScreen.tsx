import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { Boton } from "@/shared/components/Boton";
import { CampoTexto } from "@/shared/components/CampoTexto";
import { colores } from "@/shared/theme/colores";
import { useFormularioReceta } from "../hooks/useFormularioReceta";

type Props = {
  id?: string;
};

export function FormularioRecetaScreen({ id }: Props) {
  const { datos, errores, errorGeneral, cargando, guardando, cambiar, guardar } =
    useFormularioReceta(id);

  if (cargando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color={colores.primario} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.pantalla}
      contentContainerStyle={styles.contenido}
      keyboardShouldPersistTaps="handled"
    >
      <CampoTexto
        etiqueta="Nombre"
        value={datos.nombre}
        onChangeText={(texto) => cambiar("nombre", texto)}
        error={errores.nombre}
        placeholder="Locro de Papa"
      />
      <CampoTexto
        etiqueta="Ingredientes"
        value={datos.ingredientes}
        onChangeText={(texto) => cambiar("ingredientes", texto)}
        error={errores.ingredientes}
        placeholder="Papas, queso, aguacate, cebolla..."
        multiline
        numberOfLines={4}
        style={styles.multilinea}
      />
      <CampoTexto
        etiqueta="Categoría"
        value={datos.categoria}
        onChangeText={(texto) => cambiar("categoria", texto)}
        error={errores.categoria}
        placeholder="Sopa, Postre, Plato fuerte..."
      />
      <CampoTexto
        etiqueta="Tiempo de preparación"
        value={datos.tiempo}
        onChangeText={(texto) => cambiar("tiempo", texto)}
        error={errores.tiempo}
        placeholder="45 minutos"
      />
      {errorGeneral ? <Text style={styles.errorGeneral}>{errorGeneral}</Text> : null}
      <Boton
        titulo={id === undefined ? "Guardar receta" : "Guardar cambios"}
        onPress={guardar}
        cargando={guardando}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.fondo },
  centro: { flex: 1, alignItems: "center", justifyContent: "center" },
  contenido: { padding: 16, gap: 16 },
  multilinea: { minHeight: 96, textAlignVertical: "top" },
  errorGeneral: { color: colores.error, fontSize: 14 },
});
