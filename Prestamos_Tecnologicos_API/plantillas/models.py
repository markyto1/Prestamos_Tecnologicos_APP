from django.db import models

from equipos.models import Equipo
from personas.models import Persona


class PlantillaPrestamo(models.Model):
    nombre = models.CharField(max_length=100)
    persona = models.ForeignKey(Persona, on_delete=models.SET_NULL, null=True, blank=True)
    equipo = models.ForeignKey(Equipo, on_delete=models.SET_NULL, null=True, blank=True)
    dias_prestamo = models.IntegerField(default=3)
    observaciones = models.TextField(blank=True, null=True)

    class Meta:
        db_table = 'plantillas_prestamo'
        ordering = ['nombre']

    def __str__(self):
        return self.nombre