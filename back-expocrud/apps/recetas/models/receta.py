import os
import uuid
from django.conf import settings
from django.db import models


def ruta_foto(instancia, nombre_archivo):
    extension = os.path.splitext(nombre_archivo)[1].lower() or ".jpg"
    return f"recetas/{instancia.id}-{uuid.uuid4().hex[:8]}{extension}"


class Receta(models.Model):
    class Categoria(models.TextChoices):
        DESAYUNO = "desayuno", "Desayuno"
        ALMUERZO = "almuerzo", "Almuerzo"
        POSTRE = "postre", "Postre"
        BEBIDA = "bebida", "Bebida"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    propietario = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="recetas"
    )
    titulo = models.CharField(max_length=120)
    ingredientes = models.TextField()
    preparacion = models.TextField()
    categoria = models.CharField(max_length=20, choices=Categoria.choices)
    tiempo_minutos = models.PositiveIntegerField(default=15)
    latitud = models.FloatField(null=True, blank=True)
    longitud = models.FloatField(null=True, blank=True)
    foto = models.ImageField(upload_to=ruta_foto, null=True, blank=True)
    creado_en = models.DateTimeField(auto_now_add=True)
    actualizado_en = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["titulo"]

    def __str__(self):
        return self.titulo