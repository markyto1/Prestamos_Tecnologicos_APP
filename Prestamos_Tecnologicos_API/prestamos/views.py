from datetime import date
from io import BytesIO
from xml.sax.saxutils import escape

from django.http import HttpResponse
from django.db import transaction
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import HRFlowable, Paragraph, SimpleDocTemplate, Spacer
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet

from .models import Prestamo
from .serializers import PrestamoSerializer, PrestamoUpdateSerializer
from equipos.models import Equipo


class PrestamoViewSet(ModelViewSet):
    queryset = Prestamo.objects.select_related('persona', 'equipo', 'equipo__categoria').all()
    serializer_class = PrestamoSerializer

    def get_serializer_class(self):
        if self.action in {'update', 'partial_update'}:
            return PrestamoUpdateSerializer
        return PrestamoSerializer

    def list(self, request, *args, **kwargs):
        self._sincronizar_estados(self.get_queryset())
        return super().list(request, *args, **kwargs)

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        self._sincronizar_estados([instance])
        instance.refresh_from_db()
        serializer = self.get_serializer(instance)
        return Response(serializer.data)

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=False)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        self._sincronizar_estado(serializer.instance)
        serializer.instance.refresh_from_db()
        return Response(self.get_serializer(serializer.instance).data)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        equipo_val = serializer.validated_data.get('equipo')
        with transaction.atomic():
            # validated_data may contain the Equipo instance or the PK
            if isinstance(equipo_val, Equipo):
                equipo = Equipo.objects.select_for_update().get(pk=equipo_val.pk)
            else:
                equipo = Equipo.objects.select_for_update().get(pk=equipo_val)
            if getattr(equipo, 'stock', 0) <= 0:
                return Response({'detail': 'No hay stock disponible para este equipo.'}, status=status.HTTP_400_BAD_REQUEST)

            # create prestamo
            prestamo = serializer.save()

            # decrement stock and update estado
            equipo.stock = max(0, equipo.stock - 1)
            equipo.estado = equipo.ESTADO_NO_DISPONIBLE if equipo.stock == 0 else equipo.ESTADO_DISPONIBLE
            equipo.save(update_fields=['stock', 'estado'])

        return Response(self.get_serializer(prestamo).data, status=status.HTTP_201_CREATED)

    def partial_update(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        self._sincronizar_estado(serializer.instance)
        serializer.instance.refresh_from_db()
        return Response(self.get_serializer(serializer.instance).data)

    @action(detail=True, methods=['post'], url_path='devolver')
    def devolver(self, request, pk=None):
        prestamo = self.get_object()
        if prestamo.estado == Prestamo.ESTADO_DEVUELTO:
            return Response({'detail': 'El préstamo ya fue devuelto.'}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            prestamo.fecha_devolucion_real = date.today()
            prestamo.estado = Prestamo.ESTADO_DEVUELTO
            prestamo.save(update_fields=['fecha_devolucion_real', 'estado'])

            equipo = prestamo.equipo
            # increment stock and update estado
            equipo.stock = (equipo.stock or 0) + 1
            equipo.estado = equipo.ESTADO_DISPONIBLE if equipo.stock > 0 else equipo.ESTADO_NO_DISPONIBLE
            equipo.save(update_fields=['stock', 'estado'])

        prestamo.refresh_from_db()
        serializer = self.get_serializer(prestamo)
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=True, methods=['get'], url_path='comprobante')
    def comprobante(self, request, pk=None):
        prestamo = self.get_queryset().select_related('persona', 'equipo', 'equipo__categoria').get(pk=pk)

        buffer = BytesIO()
        document = SimpleDocTemplate(
            buffer,
            pagesize=letter,
            leftMargin=0.75 * inch,
            rightMargin=0.75 * inch,
            topMargin=0.75 * inch,
            bottomMargin=0.75 * inch,
        )

        styles = getSampleStyleSheet()
        title_style = ParagraphStyle(
            'ComprobanteTitle',
            parent=styles['Title'],
            fontName='Helvetica-Bold',
            fontSize=18,
            leading=22,
            textColor=colors.HexColor('#12304a'),
            spaceAfter=10,
        )
        subtitle_style = ParagraphStyle(
            'ComprobanteSubtitle',
            parent=styles['Heading2'],
            fontName='Helvetica',
            fontSize=11,
            textColor=colors.HexColor('#5a6675'),
            spaceAfter=8,
        )
        section_style = ParagraphStyle(
            'ComprobanteSection',
            parent=styles['Heading3'],
            fontName='Helvetica-Bold',
            fontSize=12,
            textColor=colors.HexColor('#12304a'),
            spaceBefore=10,
            spaceAfter=6,
        )
        body_style = ParagraphStyle(
            'ComprobanteBody',
            parent=styles['BodyText'],
            fontName='Helvetica',
            fontSize=10,
            leading=14,
            spaceAfter=3,
        )

        def formato_fecha(valor):
            if not valor:
                return 'Pendiente'
            if hasattr(valor, 'date'):
                valor = valor.date()
            return valor.strftime('%d/%m/%Y')

        def texto_seguro(valor):
            return valor or 'Sin observaciones.'

        def texto_parrafo(valor):
            return escape(str(valor))

        persona = prestamo.persona
        equipo = prestamo.equipo
        categoria = equipo.categoria.nombre if equipo.categoria else 'Sin categoría'

        story = [
            Paragraph('COMPROBANTE DE PRÉSTAMO TECNOLÓGICO', title_style),
            Paragraph('Institución Educativa', subtitle_style),
            HRFlowable(width='100%', thickness=1, color=colors.HexColor('#d5d9de')),
            Spacer(1, 0.16 * inch),
            Paragraph('DATOS DEL PRÉSTAMO', section_style),
            Paragraph(texto_parrafo(f'Número de préstamo: {prestamo.id}'), body_style),
            Paragraph(texto_parrafo(f'Estado: {prestamo.estado}'), body_style),
            Paragraph(texto_parrafo(f'Fecha del préstamo: {formato_fecha(prestamo.fecha_prestamo)}'), body_style),
            Paragraph(texto_parrafo(f'Fecha esperada de devolución: {formato_fecha(prestamo.fecha_devolucion_esperada)}'), body_style),
            Paragraph(texto_parrafo(f'Fecha real de devolución: {formato_fecha(prestamo.fecha_devolucion_real)}'), body_style),
            Paragraph('DATOS DE LA PERSONA', section_style),
            Paragraph(texto_parrafo(f'Nombre completo: {persona.nombre} {persona.apellido}'), body_style),
            Paragraph(texto_parrafo(f'Código de identificación: {persona.identificacion}'), body_style),
            Paragraph(texto_parrafo(f'Tipo de persona: {persona.tipo_persona}'), body_style),
            Paragraph(texto_parrafo(f'Correo: {persona.correo}'), body_style),
            Paragraph(texto_parrafo(f'Teléfono: {persona.telefono or "Sin teléfono"}'), body_style),
            Paragraph('DATOS DEL EQUIPO', section_style),
            Paragraph(texto_parrafo(f'Nombre del equipo: {equipo.nombre}'), body_style),
            Paragraph(texto_parrafo(f'Código serial: {equipo.codigo_serial}'), body_style),
            Paragraph(texto_parrafo(f'Categoría: {categoria}'), body_style),
            Paragraph(texto_parrafo(f'Estado del equipo: {equipo.estado}'), body_style),
            Paragraph('OBSERVACIONES', section_style),
            Paragraph(texto_parrafo(texto_seguro(prestamo.observaciones)), body_style),
            Spacer(1, 0.35 * inch),
            Paragraph('Firma del responsable: ________________________', body_style),
            Spacer(1, 0.2 * inch),
            Paragraph(texto_parrafo(f'Documento generado el {date.today().strftime("%d/%m/%Y")}'), body_style),
        ]

        document.build(story)
        pdf = buffer.getvalue()
        buffer.close()

        response = HttpResponse(pdf, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="comprobante_prestamo_{prestamo.id}.pdf"'
        return response

    def _sincronizar_estados(self, prestamos):
        hoy = date.today()
        for prestamo in prestamos:
            self._sincronizar_estado(prestamo, hoy=hoy)

    def _sincronizar_estado(self, prestamo, hoy=None):
        if prestamo.estado == Prestamo.ESTADO_DEVUELTO:
            return

        if hoy is None:
            hoy = date.today()

        estado_esperado = Prestamo.ESTADO_VENCIDO if prestamo.fecha_devolucion_esperada < hoy else Prestamo.ESTADO_ACTIVO
        if prestamo.estado != estado_esperado:
            prestamo.estado = estado_esperado
            prestamo.save(update_fields=['estado'])