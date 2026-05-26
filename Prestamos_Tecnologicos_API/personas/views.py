from rest_framework import status
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet

from .models import Persona
from .serializers import PersonaSerializer


class PersonaViewSet(ModelViewSet):
    queryset = Persona.objects.all()
    serializer_class = PersonaSerializer

    def destroy(self, request, *args, **kwargs):
        persona = self.get_object()
        if persona.prestamo_set.exists():
            return Response(
                {'error': 'No se puede eliminar esta persona porque tiene préstamos registrados (activos o históricos).'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return super().destroy(request, *args, **kwargs)