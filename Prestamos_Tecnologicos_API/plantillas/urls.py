from rest_framework.routers import DefaultRouter

from .views import PlantillaPrestamoViewSet

router = DefaultRouter()
router.register(r'plantillas', PlantillaPrestamoViewSet, basename='plantillas')

urlpatterns = router.urls