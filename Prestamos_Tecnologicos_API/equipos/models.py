from django.db import models

from categorias.models import Categoria


class Equipo(models.Model):
    ESTADO_DISPONIBLE = 'disponible'
    ESTADO_NO_DISPONIBLE = 'no_disponible'

    ESTADO_CHOICES = [
        (ESTADO_DISPONIBLE, 'Disponible'),
        (ESTADO_NO_DISPONIBLE, 'No disponible'),
    ]

    nombre = models.CharField(max_length=100)
    codigo_serial = models.CharField(max_length=80, unique=True)
    categoria = models.ForeignKey(Categoria, on_delete=models.SET_NULL, null=True, blank=True)
    estado = models.CharField(max_length=20, choices=ESTADO_CHOICES, default=ESTADO_DISPONIBLE)
    descripcion = models.TextField(blank=True, null=True)
    stock = models.PositiveIntegerField(default=1)
    fecha_registro = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'equipos'
        ordering = ['nombre']

    def __str__(self):
        return f'{self.nombre} ({self.codigo_serial})'