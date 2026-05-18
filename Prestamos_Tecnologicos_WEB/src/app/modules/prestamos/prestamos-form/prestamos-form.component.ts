import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { Equipo } from '../../../core/models/equipo.model';
import { Persona } from '../../../core/models/persona.model';
import { Prestamo } from '../../../core/models/prestamo.model';
import { EquiposService } from '../../../core/services/equipos.service';
import { PersonasService } from '../../../core/services/personas.service';
import { PrestamosService } from '../../../core/services/prestamos.service';

@Component({
  selector: 'app-prestamos-form',
  template: `
    <section class="surface panel">
      <div class="toolbar"><div><h2 class="section-title">{{ esEdicion ? 'Editar prestamo' : 'Nuevo prestamo' }}</h2><div class="helper">{{ esEdicion ? 'Solo se pueden modificar la fecha esperada de devolucion y las observaciones.' : 'Complete la persona, el equipo y la fecha esperada de devolucion.' }}</div></div><a class="btn btn-ghost" routerLink="/prestamos">Volver</a></div>
      <p class="alert alert-success" *ngIf="mensajeExito">{{ mensajeExito }}</p>
      <p class="alert alert-error" *ngIf="mensajeError">{{ mensajeError }}</p>
      <form (ngSubmit)="guardar()">
        <div class="form-grid">
          <ng-container *ngIf="!esEdicion; else edicionPrestamo">
            <div class="field"><label>Persona</label>
              <select [(ngModel)]="modelo.persona" name="persona" required>
                <option [ngValue]="0" disabled>Seleccione una persona</option>
                <option *ngFor="let persona of personas" [ngValue]="persona.id">{{ persona.nombre }} {{ persona.apellido }}</option>
              </select>
            </div>
            <div class="field"><label>Equipo</label>
              <select [(ngModel)]="modelo.equipo" name="equipo" required>
                <option [ngValue]="0" disabled>Seleccione un equipo</option>
                <option *ngFor="let equipo of equipos" [ngValue]="equipo.id">{{ equipo.nombre }}{{ equipo.codigo_serial ? ' (' + equipo.codigo_serial + ')' : '' }}</option>
              </select>
            </div>
            <div class="field"><label>Fecha devolucion esperada</label><input [(ngModel)]="modelo.fecha_devolucion_esperada" name="fecha_devolucion_esperada" type="date" required></div>
            <div class="field"><label>Observaciones</label><textarea [(ngModel)]="modelo.observaciones" name="observaciones" rows="4"></textarea></div>
          </ng-container>
          <ng-template #edicionPrestamo>
            <div class="field"><label>Persona</label><div class="readonly-value">{{ nombrePersona() }}</div></div>
            <div class="field"><label>Equipo</label><div class="readonly-value">{{ nombreEquipo() }}</div></div>
            <div class="field"><label>Fecha de prestamo</label><div class="readonly-value">{{ modelo.fecha_prestamo | date:'shortDate' }}</div></div>
            <div class="field"><label>Estado</label><div class="readonly-value">{{ modelo.estado }}</div></div>
            <div class="field"><label>Fecha devolucion real</label><div class="readonly-value">{{ modelo.fecha_devolucion_real ? (modelo.fecha_devolucion_real | date:'shortDate') : 'Pendiente' }}</div></div>
            <div class="field"><label>Fecha devolucion esperada</label><input [(ngModel)]="modelo.fecha_devolucion_esperada" name="fecha_devolucion_esperada" type="date" required></div>
            <div class="field"><label>Observaciones</label><textarea [(ngModel)]="modelo.observaciones" name="observaciones" rows="4"></textarea></div>
          </ng-template>
        </div>
        <div class="actions" style="margin-top: 1rem;"><button class="btn btn-primary" type="submit">{{ esEdicion ? 'Actualizar' : 'Crear' }}</button></div>
      </form>
    </section>
  `,
})
export class PrestamosFormComponent implements OnInit {
  modelo: Prestamo = { persona: 0, equipo: 0, fecha_devolucion_esperada: '', fecha_devolucion_real: null, estado: 'activo', observaciones: '' };
  personas: Persona[] = [];
  equipos: Equipo[] = [];
  esEdicion = false;
  mensajeExito = '';
  mensajeError = '';
  private id?: number;

  constructor(
    private readonly service: PrestamosService,
    private readonly personasService: PersonasService,
    private readonly equiposService: EquiposService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.personasService.listar().subscribe({ next: (data) => (this.personas = data) });
    this.equiposService.listar().subscribe({ next: (data) => (this.equipos = data) });

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.esEdicion = true;
      this.id = Number(idParam);
      this.service.obtener(this.id).subscribe({
        next: (prestamo) => {
          this.modelo = prestamo;
          this.modelo.fecha_devolucion_esperada = this.formatearFecha(prestamo.fecha_devolucion_esperada);
        },
        error: () => (this.mensajeError = 'No fue posible cargar el prestamo.'),
      });
    }
  }

  guardar(): void {
    const peticion = this.esEdicion && this.id
      ? this.service.actualizar(this.id, {
          fecha_devolucion_esperada: this.modelo.fecha_devolucion_esperada,
          observaciones: this.modelo.observaciones,
        })
      : this.service.crear({
          persona: Number(this.modelo.persona),
          equipo: Number(this.modelo.equipo),
          fecha_devolucion_esperada: this.modelo.fecha_devolucion_esperada,
          fecha_devolucion_real: null,
          estado: 'activo',
          observaciones: this.modelo.observaciones,
        });
    peticion.subscribe({
      next: () => {
        this.mensajeExito = this.esEdicion ? 'Prestamo actualizado correctamente.' : 'Prestamo creado correctamente.';
        this.mensajeError = '';
        if (!this.esEdicion) {
          this.modelo = { persona: 0, equipo: 0, fecha_devolucion_esperada: '', fecha_devolucion_real: null, estado: 'activo', observaciones: '' };
        }
      },
      error: () => (this.mensajeError = 'No fue posible guardar el prestamo.'),
    });
  }

  nombrePersona(): string {
    return `${this.modelo.persona_detalle?.nombre ?? this.modelo.persona_nombre ?? ''} ${this.modelo.persona_detalle?.apellido ?? this.modelo.persona_apellido ?? ''}`.trim();
  }

  nombreEquipo(): string {
    const nombre = this.modelo.equipo_detalle?.nombre ?? this.modelo.equipo_nombre ?? 'Sin equipo';
    const serial = this.modelo.equipo_detalle?.codigo_serial ? ` (${this.modelo.equipo_detalle.codigo_serial})` : '';
    return `${nombre}${serial}`;
  }

  private formatearFecha(valor: string | undefined): string {
    if (!valor) {
      return '';
    }
    return String(valor).substring(0, 10);
  }
}