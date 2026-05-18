from rest_framework.viewsets import ModelViewSet

from .models import Equipo
from .serializers import EquipoSerializer


class EquipoViewSet(ModelViewSet):
    queryset = Equipo.objects.select_related('categoria').all()
    serializer_class = EquipoSerializer