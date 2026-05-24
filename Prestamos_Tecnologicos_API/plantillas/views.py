from datetime import timedelta

from django.utils import timezone
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet

from .models import PlantillaPrestamo
from .serializers import PlantillaPrestamoSerializer


class PlantillaPrestamoViewSet(ModelViewSet):
    queryset = PlantillaPrestamo.objects.select_related('persona', 'equipo').all()
    serializer_class = PlantillaPrestamoSerializer

    @action(detail=True, methods=['post'])
    def aplicar(self, request, pk=None):
        plantilla = self.get_object()
        fecha_prestamo = timezone.now().date()
        fecha_devolucion_esperada = fecha_prestamo + timedelta(days=plantilla.dias_prestamo)
        return Response(
            {
                'persona': plantilla.persona_id,
                'equipo': plantilla.equipo_id,
                'fecha_prestamo': fecha_prestamo,
                'fecha_devolucion_esperada': fecha_devolucion_esperada,
                'estado': 'activo',
                'observaciones': plantilla.observaciones,
                'plantilla': PlantillaPrestamoSerializer(plantilla).data,
            }
        )