from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient
from apps.sitios.excepciones import NombreDuplicado, SitioNoEncontrado
from apps.sitios.services import ServicioSitios

Usuario = get_user_model()


class RepositorioMemoria:
    def __init__(self):
        self.datos = []

    def listar(self, propietario, texto=None, categoria=None):
        return [s for s in self.datos if s["propietario"] == propietario]

    def obtener_por_id(self, propietario, sitio_id):
        return next((s for s in self.datos if s["propietario"] == propietario and s["id"] == sitio_id), None)

    def existe_nombre(self, propietario, nombre, excluir_id=None):
        return any(
            s["propietario"] == propietario and s["nombre"].lower() == nombre.lower() and s["id"] != excluir_id
            for s in self.datos
        )

    def crear(self, propietario, datos):
        sitio = {"id": "11111111-1111-1111-1111-111111111111", "propietario": propietario, **datos}
        self.datos.append(sitio)
        return sitio


class PruebasServicioSitios(TestCase):
    def setUp(self):
        self.servicio = ServicioSitios(RepositorioMemoria())
        self.u1 = Usuario.objects.create_user("ana", "ana@test.ec", "ClaveSegura99")
        self.u2 = Usuario.objects.create_user("luis", "luis@test.ec", "ClaveSegura99")

    def test_no_permite_nombre_repetido_mismo_usuario(self):
        datos = {"nombre": "Plaza Grande", "descripcion": "Centro", "categoria": "plaza", "latitud": -0.22, "longitud": -78.51}
        self.servicio.crear(self.u1, datos)
        with self.assertRaises(NombreDuplicado):
            self.servicio.crear(self.u1, datos)

    def test_aislamiento_entre_usuarios(self):
        sitio = self.servicio.crear(self.u1, {"nombre": "Panecillo", "descripcion": "Mirador", "categoria": "mirador", "latitud": -0.23, "longitud": -78.51})
        with self.assertRaises(SitioNoEncontrado):
            self.servicio.obtener(self.u2, sitio["id"])


class PruebasApiSitios(TestCase):
    def setUp(self):
        self.cliente = APIClient()
        self.usuario = Usuario.objects.create_user("joel", "joel@test.ec", "ClaveSegura99")

    def test_requiere_autenticacion(self):
        resp = self.cliente.get("/api/sitios/")
        self.assertEqual(resp.status_code, 401)

    def test_crud_autenticado(self):
        self.cliente.force_authenticate(user=self.usuario)
        creado = self.cliente.post(
            "/api/sitios/",
            {"nombre": "La Compañía", "descripcion": "Iglesia", "categoria": "iglesia", "coordenada": {"latitud": -0.22, "longitud": -78.51}},
            format="json",
        )
        self.assertEqual(creado.status_code, 201)
        listado = self.cliente.get("/api/sitios/")
        self.assertEqual(listado.data["count"], 1)