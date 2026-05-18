from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('personas.urls')), 
    path('api/', include('equipos.urls')),
    path('api/', include('categorias.urls')),
    path('api/', include('prestamos.urls')),
]