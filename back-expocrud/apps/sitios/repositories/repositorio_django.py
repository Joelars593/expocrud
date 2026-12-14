# apps/sitios/repositories/repositorio_django.py
from django.db.models import Q
from apps.nucleo.persistencia import traducir_errores
from apps.sitios.interfaces import RepositorioSitios
from apps.sitios.models import Sitio


class RepositorioSitiosDjango(RepositorioSitios):
    def listar(self, propietario, texto=None, categoria=None):
        with traducir_errores():
            consulta = Sitio.objects.filter(propietario=propietario)
            if texto:
                consulta = consulta.filter(
                    Q(nombre__icontains=texto) | Q(descripcion__icontains=texto)
                )
            if categoria:
                consulta = consulta.filter(categoria=categoria)
            return list(consulta)

    def obtener_por_id(self, propietario, sitio_id):
        with traducir_errores():
            return Sitio.objects.filter(propietario=propietario, id=sitio_id).first()

    def existe_nombre(self, propietario, nombre, excluir_id=None):
        with traducir_errores():
            consulta = Sitio.objects.filter(propietario=propietario, nombre__iexact=nombre)
            if excluir_id:
                consulta = consulta.exclude(id=excluir_id)
            return consulta.exists()

    def crear(self, propietario, datos):
        with traducir_errores():
            return Sitio.objects.create(propietario=propietario, **datos)

    def actualizar(self, sitio, datos):
        with traducir_errores():
            for campo, valor in datos.items():
                setattr(sitio, campo, valor)
            sitio.save()
            return sitio

    def eliminar(self, sitio):
        with traducir_errores():
            if sitio.foto:
                sitio.foto.delete(save=False)
            sitio.delete()

    def guardar_foto(self, sitio, archivo):
        with traducir_errores():
            if sitio.foto:
                sitio.foto.delete(save=False)
            sitio.foto.save(archivo.name, archivo, save=True)
            return sitio