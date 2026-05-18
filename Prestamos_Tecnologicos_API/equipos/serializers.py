from rest_framework import serializers

from categorias.serializers import CategoriaSerializer
from .models import Equipo


class EquipoSerializer(serializers.ModelSerializer):
    categoria_nombre = serializers.CharField(source='categoria.nombre', read_only=True)
    categoria_detalle = CategoriaSerializer(source='categoria', read_only=True)

    class Meta:
        model = Equipo
        fields = [
            'id',
            'nombre',
            'codigo_serial',
            'categoria',
            'categoria_nombre',
            'categoria_detalle',
            'estado',
            'descripcion',
            'fecha_registro',
        ]