from django.db import models

from categorias.models import Categoria


class Equipo(models.Model):
    ESTADO_DISPONIBLE = 'disponible'
    ESTADO_PRESTADO = 'prestado'
    ESTADO_MANTENIMIENTO = 'mantenimiento'
    ESTADO_DADO_DE_BAJA = 'dado_de_baja'

    ESTADO_CHOICES = [
        (ESTADO_DISPONIBLE, 'Disponible'),
        (ESTADO_PRESTADO, 'Prestado'),
        (ESTADO_MANTENIMIENTO, 'Mantenimiento'),
        (ESTADO_DADO_DE_BAJA, 'Dado de baja'),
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