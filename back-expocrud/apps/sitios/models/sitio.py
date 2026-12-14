# apps/sitios/models/sitio.py
import os
import uuid
from django.conf import settings
from django.db import models


def ruta_foto(instancia, nombre_archivo):
    extension = os.path.splitext(nombre_archivo)[1].lower() or ".jpg"
    return f"sitios/{instancia.id}-{uuid.uuid4().hex[:8]}{extension}"


class Sitio(models.Model):
    class Categoria(models.TextChoices):
        IGLESIA = "iglesia", "Iglesia"
        PLAZA = "plaza", "Plaza"
        MUSEO = "museo", "Museo"
        MIRADOR = "mirador", "Mirador"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    propietario = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="sitios"
    )
    nombre = models.CharField(max_length=120)
    descripcion = models.TextField()
    categoria = models.CharField(max_length=20, choices=Categoria.choices)
    latitud = models.FloatField()
    longitud = models.FloatField()
    foto = models.ImageField(upload_to=ruta_foto, null=True, blank=True)
    creado_en = models.DateTimeField(auto_now_add=True)
    actualizado_en = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["nombre"]

    def __str__(self):
        return self.nombre