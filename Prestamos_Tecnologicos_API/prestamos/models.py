from django.db import models

from equipos.models import Equipo
from personas.models import Persona


class Prestamo(models.Model):
    ESTADO_ACTIVO = 'activo'
    ESTADO_DEVUELTO = 'devuelto'
    ESTADO_VENCIDO = 'vencido'

    ESTADO_CHOICES = [
        (ESTADO_ACTIVO, 'Activo'),
        (ESTADO_DEVUELTO, 'Devuelto'),
        (ESTADO_VENCIDO, 'Vencido'),
    ]

    persona = models.ForeignKey(Persona, on_delete=models.RESTRICT)
    equipo = models.ForeignKey(Equipo, on_delete=models.RESTRICT)
    fecha_prestamo = models.DateTimeField(auto_now_add=True)
    fecha_devolucion_esperada = models.DateField()
    fecha_devolucion_real = models.DateField(blank=True, null=True)
    estado = models.CharField(max_length=20, choices=ESTADO_CHOICES, default=ESTADO_ACTIVO)
    observaciones = models.TextField(blank=True, null=True)

    class Meta:
        db_table = 'prestamos'
        ordering = ['-fecha_prestamo']

    def __str__(self):
        return f'Prestamo #{self.id}'