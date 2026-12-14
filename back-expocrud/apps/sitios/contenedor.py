from apps.sitios.repositories import RepositorioSitiosDjango
from apps.sitios.services import ServicioSitios


def construir_servicio_sitios():
    return ServicioSitios(RepositorioSitiosDjango())