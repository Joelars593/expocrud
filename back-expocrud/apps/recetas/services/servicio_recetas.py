from apps.recetas.excepciones import RecetaNoEncontrada, TituloDuplicado
from apps.recetas.interfaces import RepositorioRecetas


class ServicioRecetas:
    def __init__(self, repositorio: RepositorioRecetas):
        self._repositorio = repositorio

    def listar(self, usuario, texto=None, categoria=None):
        texto_limpio = texto.strip() if texto else None
        return self._repositorio.listar(usuario, texto_limpio, categoria)

    def obtener(self, usuario, receta_id):
        receta = self._repositorio.obtener_por_id(usuario, receta_id)
        if receta is None:
            raise RecetaNoEncontrada()
        return receta

    def crear(self, usuario, datos):
        self._validar_titulo_disponible(usuario, datos["titulo"])
        return self._repositorio.crear(usuario, datos)

    def actualizar(self, usuario, receta_id, datos):
        receta = self.obtener(usuario, receta_id)
        if "titulo" in datos:
            self._validar_titulo_disponible(usuario, datos["titulo"], excluir_id=receta.id)
        return self._repositorio.actualizar(receta, datos)

    def eliminar(self, usuario, receta_id):
        self._repositorio.eliminar(self.obtener(usuario, receta_id))

    def subir_foto(self, usuario, receta_id, archivo):
        receta = self.obtener(usuario, receta_id)
        return self._repositorio.guardar_foto(receta, archivo)

    def _validar_titulo_disponible(self, usuario, titulo, excluir_id=None):
        if self._repositorio.existe_titulo(usuario, titulo, excluir_id):
            raise TituloDuplicado()