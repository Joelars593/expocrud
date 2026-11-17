import { useLocalSearchParams } from "expo-router";
import { FormularioRecetaScreen } from "@/modules/recetas/presentation/screens/FormularioRecetaScreen";

export default function EditarReceta() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <FormularioRecetaScreen id={id} />;
}
