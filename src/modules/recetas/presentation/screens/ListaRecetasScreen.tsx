import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Boton } from "@/shared/components/Boton";
import { colores } from "@/shared/theme/colores";
import type { Receta } from "../../domain/entities/Receta";
import { RecetaCard } from "../components/RecetaCard";
import { useRecetas } from "../hooks/useRecetas";

export function ListaRecetasScreen() {
  const router = useRouter();
  const { recetas, cargando, refrescando, error, refrescar, eliminar } = useRecetas();

  function confirmarEliminar(receta: Receta) {
    Alert.alert(
      "Eliminar receta",
      `¿Eliminar "${receta.nombre}"? No se puede deshacer.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            const eliminado = await eliminar(receta.id);
            if (!eliminado) Alert.alert("Error", "No se pudo eliminar la receta.");
          },
        },
      ],
    );
  }

  if (cargando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color={colores.primario} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centro}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.contenedor}>
      <FlatList
        data={recetas}
        keyExtractor={(receta) => receta.id}
        renderItem={({ item }) => (
          <RecetaCard
            receta={item}
            onEditar={() =>
              router.push({ pathname: "/recetas/[id]", params: { id: item.id } })
            }
            onEliminar={() => confirmarEliminar(item)}
          />
        )}
        ItemSeparatorComponent={() => <View style={styles.separador} />}
        ListEmptyComponent={
          <Text style={styles.vacio}>Aún no hay recetas registradas.</Text>
        }
        contentContainerStyle={styles.lista}
        refreshing={refrescando}
        onRefresh={refrescar}
      />
      <View style={styles.pie}>
        <Boton titulo="Registrar receta" onPress={() => router.push("/recetas/nuevo")} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: colores.fondo },
  centro: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  lista: { padding: 16 },
  separador: { height: 12 },
  vacio: { textAlign: "center", color: colores.textoSuave, marginTop: 32 },
  error: { color: colores.error, fontSize: 16, textAlign: "center" },
  pie: { padding: 16 },
});
