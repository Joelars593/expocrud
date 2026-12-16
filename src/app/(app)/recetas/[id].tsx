import { useLocalSearchParams } from 'expo-router';
import { FormularioRecetaScreen } from '@/module/recetas/pantallas/FormularioRecetaScreen';

export default function RutaEditarReceta() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <FormularioRecetaScreen id={id} />;
}