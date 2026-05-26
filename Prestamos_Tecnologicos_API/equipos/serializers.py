import re

from rest_framework import serializers

from categorias.serializers import CategoriaSerializer
from .models import Equipo


class EquipoSerializer(serializers.ModelSerializer):
    categoria_nombre = serializers.CharField(source='categoria.nombre', read_only=True)
    categoria_detalle = CategoriaSerializer(source='categoria', read_only=True)
    prestados = serializers.SerializerMethodField()

    class Meta:
        model = Equipo
        fields = [
            'id',
            'nombre',
            'codigo_serial',
            'categoria',
            'categoria_nombre',
            'categoria_detalle',
            'stock',
            'prestados',
            'estado',
            'descripcion',
            'fecha_registro',
        ]

    def validate_codigo_serial(self, value):
        if not re.match(r'^[a-zA-Z0-9\-]+$', value):
            raise serializers.ValidationError('El serial solo puede contener letras, números y guiones.')
        return value

    def create(self, validated_data):
        validated_data['estado'] = Equipo.ESTADO_DISPONIBLE if (validated_data.get('stock', 0) or 0) > 0 else Equipo.ESTADO_NO_DISPONIBLE
        return super().create(validated_data)

    def update(self, instance, validated_data):
        stock = validated_data.get('stock', instance.stock)
        validated_data['estado'] = Equipo.ESTADO_DISPONIBLE if (stock or 0) > 0 else Equipo.ESTADO_NO_DISPONIBLE
        return super().update(instance, validated_data)

    def get_prestados(self, obj):
        # Count active loans for this equipment
        from prestamos.models import Prestamo
        return Prestamo.objects.filter(equipo=obj, estado=Prestamo.ESTADO_ACTIVO).count()