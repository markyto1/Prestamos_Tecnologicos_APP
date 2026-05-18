from rest_framework import serializers

from equipos.serializers import EquipoSerializer
from personas.serializers import PersonaSerializer
from .models import Prestamo


class PrestamoSerializer(serializers.ModelSerializer):
    persona_nombre = serializers.CharField(source='persona.nombre', read_only=True)
    persona_apellido = serializers.CharField(source='persona.apellido', read_only=True)
    equipo_nombre = serializers.CharField(source='equipo.nombre', read_only=True)
    equipo_detalle = EquipoSerializer(source='equipo', read_only=True)
    persona_detalle = PersonaSerializer(source='persona', read_only=True)

    class Meta:
        model = Prestamo
        fields = [
            'id',
            'persona',
            'persona_nombre',
            'persona_apellido',
            'persona_detalle',
            'equipo',
            'equipo_nombre',
            'equipo_detalle',
            'fecha_prestamo',
            'fecha_devolucion_esperada',
            'fecha_devolucion_real',
            'estado',
            'observaciones',
        ]


class PrestamoUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Prestamo
        fields = [
            'fecha_devolucion_esperada',
            'observaciones',
        ]