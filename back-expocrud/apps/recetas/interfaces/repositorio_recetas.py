from abc import ABC, abstractmethod


class LectorRecetas(ABC):
    @abstractmethod
    def listar(self, propietario, texto=None, categoria=None):
        """Devuelve las recetas del propietario filtradas por texto y/o categoría."""

    @abstractmethod
    def obtener_por_id(self, propietario, receta_id):
        """Devuelve la receta si pertenece al propietario; si no, None."""

    @abstractmethod
    def existe_titulo(self, propietario, titulo, excluir_id=None):
        """Indica si el propietario ya tiene otra receta con ese título."""


class EscritorRecetas(ABC):
    @abstractmethod
    def crear(self, propietario, datos):
        """Guarda una receta nueva a nombre del propietario."""

    @abstractmethod
    def actualizar(self, receta, datos):
        """Aplica cambios a una receta existente."""

    @abstractmethod
    def eliminar(self, receta):
        """Elimina la receta."""

    @abstractmethod
    def guardar_foto(self, receta, archivo):
        """Guarda la foto del plato y reemplaza la anterior."""


class RepositorioRecetas(LectorRecetas, EscritorRecetas, ABC):
    """Contrato completo del repositorio de recetas."""