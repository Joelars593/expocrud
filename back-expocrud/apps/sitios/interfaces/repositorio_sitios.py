# apps/sitios/interfaces/repositorio_sitios.py
from abc import ABC, abstractmethod


class LectorSitios(ABC):
    @abstractmethod
    def listar(self, propietario, texto=None, categoria=None):
        pass

    @abstractmethod
    def obtener_por_id(self, propietario, sitio_id):
        pass

    @abstractmethod
    def existe_nombre(self, propietario, nombre, excluir_id=None):
        pass


class EscritorSitios(ABC):
    @abstractmethod
    def crear(self, propietario, datos):
        pass

    @abstractmethod
    def actualizar(self, sitio, datos):
        pass

    @abstractmethod
    def eliminar(self, sitio):
        pass

    @abstractmethod
    def guardar_foto(self, sitio, archivo):
        pass


class RepositorioSitios(LectorSitios, EscritorSitios, ABC):
    pass