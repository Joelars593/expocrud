# apps/sitios/services/servicio_sitios.py
from apps.sitios.excepciones import NombreDuplicado, SitioNoEncontrado
from apps.sitios.interfaces import RepositorioSitios


class ServicioSitios:
    def __init__(self, repositorio: RepositorioSitios):
        self._repositorio = repositorio

    def listar(self, usuario, texto=None, categoria=None):
        texto = texto.strip() if texto else None
        return self._repositorio.listar(usuario, texto, categoria)

    def obtener(self, usuario, sitio_id):
        sitio = self._repositorio.obtener_por_id(usuario, sitio_id)
        if sitio is None:
            raise SitioNoEncontrado()
        return sitio

    def crear(self, usuario, datos):
        self._validar_nombre_disponible(usuario, datos["nombre"])
        return self._repositorio.crear(usuario, datos)

    def actualizar(self, usuario, sitio_id, datos):
        sitio = self.obtener(usuario, sitio_id)
        if "nombre" in datos:
            self._validar_nombre_disponible(usuario, datos["nombre"], excluir_id=sitio.id)
        return self._repositorio.actualizar(sitio, datos)

    def eliminar(self, usuario, sitio_id):
        self._repositorio.eliminar(self.obtener(usuario, sitio_id))

    def subir_foto(self, usuario, sitio_id, archivo):
        sitio = self.obtener(usuario, sitio_id)
        return self._repositorio.guardar_foto(sitio, archivo)

    def _validar_nombre_disponible(self, usuario, nombre, excluir_id=None):
        if self._repositorio.existe_nombre(usuario, nombre, excluir_id):
            raise NombreDuplicado()