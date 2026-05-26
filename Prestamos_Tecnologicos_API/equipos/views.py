from rest_framework import status
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet

from .models import Equipo
from .serializers import EquipoSerializer


class EquipoViewSet(ModelViewSet):
    queryset = Equipo.objects.select_related('categoria').all()
    serializer_class = EquipoSerializer

    def destroy(self, request, *args, **kwargs):
        equipo = self.get_object()
        if equipo.prestamo_set.exists():
            return Response(
                {'error': 'No se puede eliminar este equipo porque tiene préstamos registrados (activos o históricos).'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return super().destroy(request, *args, **kwargs)