from django.db.models import Q
from apps.nucleo.persistencia import traducir_errores
from apps.recetas.interfaces import RepositorioRecetas
from apps.recetas.models import Receta


class RepositorioRecetasDjango(RepositorioRecetas):
    def listar(self, propietario, texto=None, categoria=None):
        with traducir_errores():
            consulta = Receta.objects.filter(propietario=propietario)
            if texto:
                consulta = consulta.filter(
                    Q(titulo__icontains=texto)
                    | Q(ingredientes__icontains=texto)
                    | Q(preparacion__icontains=texto)
                )
            if categoria:
                consulta = consulta.filter(categoria=categoria)
            return list(consulta)

    def obtener_por_id(self, propietario, receta_id):
        with traducir_errores():
            return Receta.objects.filter(propietario=propietario, id=receta_id).first()

    def existe_titulo(self, propietario, titulo, excluir_id=None):
        with traducir_errores():
            consulta = Receta.objects.filter(propietario=propietario, titulo__iexact=titulo)
            if excluir_id:
                consulta = consulta.exclude(id=excluir_id)
            return consulta.exists()

    def crear(self, propietario, datos):
        with traducir_errores():
            return Receta.objects.create(propietario=propietario, **datos)

    def actualizar(self, receta, datos):
        with traducir_errores():
            for campo, valor in datos.items():
                setattr(receta, campo, valor)
            receta.save()
            return receta

    def eliminar(self, receta):
        with traducir_errores():
            if receta.foto:
                receta.foto.delete(save=False)
            receta.delete()

    def guardar_foto(self, receta, archivo):
        with traducir_errores():
            if receta.foto:
                receta.foto.delete(save=False)
            receta.foto.save(archivo.name, archivo, save=True)
            return receta