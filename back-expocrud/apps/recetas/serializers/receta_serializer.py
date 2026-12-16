from django.conf import settings
from rest_framework import serializers
from apps.recetas.models import Receta

TIPOS_FOTO_PERMITIDOS = ("image/jpeg", "image/png")


class CoordenadaSerializer(serializers.Serializer):
    latitud = serializers.FloatField(min_value=-90, max_value=90, required=False, allow_null=True)
    longitud = serializers.FloatField(min_value=-180, max_value=180, required=False, allow_null=True)

    def to_representation(self, instance):
        if instance.latitud is None or instance.longitud is None:
            return None
        return {"latitud": instance.latitud, "longitud": instance.longitud}

    def to_internal_value(self, data):
        if data is None:
            return {"latitud": None, "longitud": None}
        return super().to_internal_value(data)


class RecetaSerializer(serializers.ModelSerializer):
    coordenada = CoordenadaSerializer(source="*", required=False, allow_null=True)
    foto = serializers.ImageField(read_only=True)
    tiempo_minutos = serializers.IntegerField(min_value=1, max_value=1440, default=15)

    class Meta:
        model = Receta
        fields = [
            "id",
            "titulo",
            "ingredientes",
            "preparacion",
            "categoria",
            "tiempo_minutos",
            "coordenada",
            "foto",
        ]
        read_only_fields = ["id"]


class FotoSerializer(serializers.Serializer):
    foto = serializers.ImageField()

    def validate_foto(self, archivo):
        if archivo.size > settings.FOTO_MAX_BYTES:
            limite_mb = settings.FOTO_MAX_BYTES // (1024 * 1024)
            raise serializers.ValidationError(f"La foto no puede superar {limite_mb} MB.")
        if getattr(archivo, "content_type", None) not in TIPOS_FOTO_PERMITIDOS:
            raise serializers.ValidationError("Solo se aceptan fotos JPG o PNG.")
        return archivo