from django.core.validators import RegexValidator
from django.db import models


class Persona(models.Model):
    TIPO_ESTUDIANTE = 'estudiante'
    TIPO_DOCENTE = 'docente'
    TIPO_ADMINISTRATIVO = 'administrativo'

    TIPO_CHOICES = [
        (TIPO_ESTUDIANTE, 'Estudiante'),
        (TIPO_DOCENTE, 'Docente'),
        (TIPO_ADMINISTRATIVO, 'Administrativo'),
    ]

    codigo = models.CharField(max_length=20, unique=True)
    nombre = models.CharField(max_length=100)
    apellido = models.CharField(max_length=100)
    identificacion = models.CharField(
        max_length=20,
        unique=True,
        validators=[RegexValidator(r'^\d+$', 'Solo se permiten números')],
    )
    correo = models.EmailField(unique=True)
    telefono = models.CharField(max_length=20, blank=True, null=True)
    tipo_persona = models.CharField(max_length=20, choices=TIPO_CHOICES)
    activo = models.BooleanField(default=True)
    fecha_registro = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'personas'
        ordering = ['apellido', 'nombre']

    def __str__(self):
        return f'{self.apellido}, {self.nombre}'