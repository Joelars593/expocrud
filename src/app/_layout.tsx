import { Stack } from "expo-router";
import { colores } from "@/shared/theme/colores";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colores.primario },
        headerTintColor: colores.sobrePrimario,
      }}
    >
      <Stack.Screen name="index" options={{ title: "Mis Recetas" }} />
      <Stack.Screen name="recetas/nuevo" options={{ title: "Registrar receta" }} />
      <Stack.Screen name="recetas/[id]" options={{ title: "Editar receta" }} />
    </Stack>
  );
}
