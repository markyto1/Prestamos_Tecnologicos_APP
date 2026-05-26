import re

from rest_framework import serializers

from .models import Persona


class PersonaSerializer(serializers.ModelSerializer):
    def validate_identificacion(self, value):
        if not value.isdigit():
            raise serializers.ValidationError('El código debe contener solo números.')
        return value

    def validate_correo(self, value):
        if not re.match(r'^[^\s@]+@[^\s@]+\.[^\s@]+$', value):
            raise serializers.ValidationError('Formato de correo inválido.')
        return value

    def validate_nombre(self, value):
        if not value.strip():
            raise serializers.ValidationError('El nombre no puede estar vacío.')
        return value

    class Meta:
        model = Persona
        fields = '__all__'