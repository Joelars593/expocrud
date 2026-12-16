import io
import uuid
from types import SimpleNamespace
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import SimpleTestCase
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase
from apps.recetas.excepciones import RecetaNoEncontrada, TituloDuplicado
from apps.recetas.interfaces import RepositorioRecetas
from apps.recetas.services import ServicioRecetas

User = get_user_model()


class RepositorioRecetasMemoria(RepositorioRecetas):
    def __init__(self):
        self.items = []

    def listar(self, propietario, texto=None, categoria=None):
        res = [r for r in self.items if r.propietario_id == propietario.id]
        if texto:
            t = texto.lower()
            res = [r for r in res if t in r.titulo.lower() or t in r.ingredientes.lower()]
        if categoria:
            res = [r for r in res if r.categoria == categoria]
        return res

    def obtener_por_id(self, propietario, receta_id):
        return next((r for r in self.items if r.propietario_id == propietario.id and str(r.id) == str(receta_id)), None)

    def existe_titulo(self, propietario, titulo, excluir_id=None):
        return any(
            r.propietario_id == propietario.id
            and r.titulo.lower() == titulo.lower()
            and str(r.id) != str(excluir_id)
            for r in self.items
        )

    def crear(self, propietario, datos):
        receta = SimpleNamespace(id=uuid.uuid4(), propietario_id=propietario.id, foto=None, **datos)
        self.items.append(receta)
        return receta

    def actualizar(self, receta, datos):
        for k, v in datos.items():
            setattr(receta, k, v)
        return receta

    def eliminar(self, receta):
        self.items = [r for r in self.items if r.id != receta.id]

    def guardar_foto(self, receta, archivo):
        receta.foto = archivo.name
        return receta


class ServicioRecetasUnitTests(SimpleTestCase):
    def setUp(self):
        self.repo = RepositorioRecetasMemoria()
        self.servicio = ServicioRecetas(self.repo)
        self.ana = SimpleNamespace(id=1)
        self.luis = SimpleNamespace(id=2)

    def test_crear_y_evitar_titulo_duplicado(self):
        datos = {
            "titulo": "Locro de Papa",
            "ingredientes": "Papa, queso, aguacate",
            "preparacion": "Hervir y servir caliente.",
            "categoria": "almuerzo",
            "tiempo_minutos": 35,
        }
        creada = self.servicio.crear(self.ana, datos)
        self.assertEqual(creada.titulo, "Locro de Papa")
        with self.assertRaises(TituloDuplicado):
            self.servicio.crear(self.ana, {**datos, "titulo": "locro de papa"})

    def test_aislamiento_entre_usuarios(self):
        receta = self.servicio.crear(
            self.ana,
            {
                "titulo": "Canelazo",
                "ingredientes": "Naranjilla, canela",
                "preparacion": "Hervir ingredientes.",
                "categoria": "bebida",
                "tiempo_minutos": 15,
            },
        )
        with self.assertRaises(RecetaNoEncontrada):
            self.servicio.obtener(self.luis, receta.id)


class RecetasApiTests(APITestCase):
    def setUp(self):
        self.u1 = User.objects.create_user(username="chef1", email="c1@test.ec", password="Clave-Segura-1")
        self.u2 = User.objects.create_user(username="chef2", email="c2@test.ec", password="Clave-Segura-2")

    def _auth(self, user):
        self.client.force_authenticate(user=user)

    def _imagen_prueba(self, formato="JPEG", nombre="plato.jpg", content_type="image/jpeg"):
        buf = io.BytesIO()
        Image.new("RGB", (20, 20), color="orange").save(buf, format=formato)
        return SimpleUploadedFile(nombre, buf.getvalue(), content_type=content_type)

    def test_crud_completo_y_privacidad(self):
        self._auth(self.u1)
        payload = {
            "titulo": "Encebollado",
            "ingredientes": "Albacora, yuca, cebolla",
            "preparacion": "Cocinar el pescado y curtir cebolla.",
            "categoria": "almuerzo",
            "tiempo_minutos": 45,
            "coordenada": {"latitud": -0.31, "longitud": -78.44},
        }
        res_post = self.client.post("/api/recetas/", payload, format="json")
        self.assertEqual(res_post.status_code, status.HTTP_201_CREATED)
        receta_id = res_post.data["id"]

        # Conflicto 409 por título repetido
        res_dup = self.client.post("/api/recetas/", payload, format="json")
        self.assertEqual(res_dup.status_code, status.HTTP_409_CONFLICT)

        # Búsqueda y filtro
        res_list = self.client.get("/api/recetas/?search=yuca&categoria=almuerzo")
        self.assertEqual(res_list.status_code, status.HTTP_200_OK)
        self.assertEqual(res_list.data["count"], 1)

        # Usuario 2 recibe 404 al intentar ver receta de Usuario 1
        self._auth(self.u2)
        res_ajena = self.client.get(f"/api/recetas/{receta_id}/")
        self.assertEqual(res_ajena.status_code, status.HTTP_404_NOT_FOUND)

    def test_subida_foto_valida_y_rechazo_gif(self):
        self._auth(self.u1)
        res = self.client.post(
            "/api/recetas/",
            {
                "titulo": "Espumilla",
                "ingredientes": "Guayaba, claras, azúcar",
                "preparacion": "Batir hasta punto de nieve.",
                "categoria": "postre",
                "tiempo_minutos": 20,
            },
            format="json",
        )
        receta_id = res.data["id"]

        gif = self._imagen_prueba(formato="GIF", nombre="anim.gif", content_type="image/gif")
        res_gif = self.client.post(f"/api/recetas/{receta_id}/foto/", {"foto": gif}, format="multipart")
        self.assertEqual(res_gif.status_code, status.HTTP_400_BAD_REQUEST)

        jpg = self._imagen_prueba()
        res_ok = self.client.post(f"/api/recetas/{receta_id}/foto/", {"foto": jpg}, format="multipart")
        self.assertEqual(res_ok.status_code, status.HTTP_200_OK)
        self.assertIsNotNone(res_ok.data["foto"])