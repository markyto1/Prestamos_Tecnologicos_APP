from rest_framework import serializers

from equipos.serializers import EquipoSerializer
from personas.serializers import PersonaSerializer
from .models import PlantillaPrestamo


class PlantillaPrestamoSerializer(serializers.ModelSerializer):
    persona_nombre = serializers.CharField(source='persona.nombre', read_only=True)
    equipo_nombre = serializers.CharField(source='equipo.nombre', read_only=True)
    persona_detalle = PersonaSerializer(source='persona', read_only=True)
    equipo_detalle = EquipoSerializer(source='equipo', read_only=True)

    class Meta:
        model = PlantillaPrestamo
        fields = [
            'id',
            'nombre',
            'persona',
            'persona_nombre',
            'persona_detalle',
            'equipo',
            'equipo_nombre',
            'equipo_detalle',
            'dias_prestamo',
            'observaciones',
        ]