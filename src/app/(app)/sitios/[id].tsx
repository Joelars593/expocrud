import { useLocalSearchParams } from 'expo-router';
import { FormularioSitioScreen } from '@/module/sitios/pantallas/FormularioSitioScreen';
export default function EditarSitioRuta() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <FormularioSitioScreen id={id} />;
}