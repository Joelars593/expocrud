from apps.recetas.repositories import RepositorioRecetasDjango
from apps.recetas.services import ServicioRecetas


def construir_servicio_recetas():
    return ServicioRecetas(RepositorioRecetasDjango())