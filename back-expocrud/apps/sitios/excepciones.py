# apps/sitios/excepciones.py
from apps.nucleo.excepciones import Conflicto, NoEncontrado


class SitioNoEncontrado(NoEncontrado):
    mensaje = "El sitio solicitado no existe."


class NombreDuplicado(Conflicto):
    mensaje = "Ya existe un sitio con ese nombre."