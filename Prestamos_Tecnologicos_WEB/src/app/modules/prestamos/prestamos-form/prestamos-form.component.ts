import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { forkJoin } from 'rxjs';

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
      <div class="toolbar"><div><h2 class="section-title">{{ esEdicion ? 'Editar préstamo' : 'Nuevo préstamo' }}</h2><div class="helper">{{ esEdicion ? 'Solo se pueden modificar la fecha esperada de devolución y las observaciones.' : 'Complete la persona, el equipo y la fecha esperada de devolución.' }}</div></div><a class="btn btn-ghost" routerLink="/prestamos">Volver</a></div>
      <p class="alert alert-success" *ngIf="mensajeExito">{{ mensajeExito }}</p>
      <p class="alert alert-error" *ngIf="mensajeError">{{ mensajeError }}</p>
      <form #form="ngForm" (ngSubmit)="guardar(form)">
        <div class="form-grid">
          <ng-container *ngIf="!esEdicion; else edicionPrestamo">
            <div class="campo-grupo"><label>Persona (código)</label>
              <div class="campo-autocomplete">
                <input type="text" class="input-autocomplete" [(ngModel)]="terminoPersona" name="terminoPersona" (focus)="abrirDropdownPersonas()" (click)="abrirDropdownPersonas()" (input)="filtrarPersonas($any($event.target).value)" (blur)="cerrarDropdownPersona()" placeholder="Escribe el código de la persona..." autocomplete="off" />
                <ul class="dropdown-lista" *ngIf="personasFiltradas.length > 0 && mostrarDropdownPersona">
                  <li *ngFor="let p of personasFiltradas" (mousedown)="seleccionarPersona(p)" class="dropdown-item">{{ p.codigo }} — {{ p.nombre }} {{ p.apellido }}</li>
                </ul>
              </div>
              <small class="mensaje-error" *ngIf="intentoGuardar && !personaSeleccionada">Debes seleccionar una persona válida.</small>
            </div>

            <div class="campo-grupo"><label>Nombre completo</label>
              <input type="text" class="input-readonly" [value]="personaSeleccionada ? (personaSeleccionada.nombre + ' ' + personaSeleccionada.apellido) : ''" readonly />
            </div>

            <div class="campo-grupo"><label>Equipo</label>
              <div class="campo-autocomplete">
                <input type="text" class="input-autocomplete" [(ngModel)]="terminoEquipo" name="terminoEquipo" (focus)="abrirDropdownEquipos()" (click)="abrirDropdownEquipos()" (input)="filtrarEquipos($any($event.target).value)" (blur)="cerrarDropdownEquipo()" placeholder="Escribe el nombre o serial del equipo..." autocomplete="off" />
                <ul class="dropdown-lista" *ngIf="equiposFiltrados.length > 0 && mostrarDropdownEquipo">
                  <li *ngFor="let e of equiposFiltrados" (mousedown)="seleccionarEquipo(e)" class="dropdown-item">{{ e.nombre }} ({{ e.codigo_serial }})</li>
                </ul>
              </div>
              <small class="mensaje-error" *ngIf="intentoGuardar && !equipoSeleccionado">Debes seleccionar un equipo disponible.</small>
            </div>

            <div class="campo-grupo"><label>Código serial del equipo</label>
              <input type="text" class="input-readonly" [value]="equipoSeleccionado ? equipoSeleccionado.codigo_serial : ''" readonly />
            </div>

            <div class="campo-grupo"><label>Fecha de devolución esperada</label><input class="input-campo" [(ngModel)]="modelo.fecha_devolucion_esperada" name="fecha_devolucion_esperada" type="date" [min]="hoy" required [class.invalido]="intentoGuardar && fechaDevolucionInvalida()" [class.valido]="!!modelo.fecha_devolucion_esperada && !fechaDevolucionInvalida()" />
              <small class="mensaje-error" *ngIf="intentoGuardar && fechaDevolucionInvalida()">La fecha de devolución no puede ser anterior a hoy.</small>
            </div>
            <div class="campo-grupo"><label>Observaciones</label><textarea class="input-campo" [(ngModel)]="modelo.observaciones" name="observaciones" rows="4" placeholder="Ingresa observaciones (opcional)"></textarea></div>
          </ng-container>
          <ng-template #edicionPrestamo>
            <div class="campo-grupo"><label>Persona</label><div class="readonly-value">{{ nombrePersona() }}</div></div>
            <div class="campo-grupo"><label>Equipo</label><div class="readonly-value">{{ nombreEquipo() }}</div></div>
            <div class="campo-grupo"><label>Fecha del préstamo</label><div class="readonly-value">{{ modelo.fecha_prestamo | date:'shortDate' }}</div></div>
            <div class="campo-grupo"><label>Estado</label><div class="readonly-value">{{ modelo.estado }}</div></div>
            <div class="campo-grupo"><label>Fecha real de devolución</label><div class="readonly-value">{{ modelo.fecha_devolucion_real ? (modelo.fecha_devolucion_real | date:'shortDate') : 'Pendiente' }}</div></div>
            <div class="campo-grupo"><label>Fecha de devolución esperada</label><input class="input-campo" [(ngModel)]="modelo.fecha_devolucion_esperada" name="fecha_devolucion_esperada" type="date" [min]="hoy" required [class.invalido]="intentoGuardar && fechaDevolucionInvalida()" [class.valido]="!!modelo.fecha_devolucion_esperada && !fechaDevolucionInvalida()" />
              <small class="mensaje-error" *ngIf="intentoGuardar && fechaDevolucionInvalida()">La fecha de devolución no puede ser anterior a hoy.</small>
            </div>
            <div class="campo-grupo"><label>Observaciones</label><textarea class="input-campo" [(ngModel)]="modelo.observaciones" name="observaciones" rows="4" placeholder="Ingresa observaciones (opcional)"></textarea></div>
          </ng-template>
        </div>
        <div class="actions" style="margin-top: 1rem;"><button class="btn btn-primary btn-guardar" type="submit" [disabled]="prestamoInvalido()">{{ esEdicion ? 'Actualizar' : 'Crear' }}</button></div>
      </form>
    </section>
  `,
})
export class PrestamosFormComponent implements OnInit {
  modelo: Prestamo = { persona: 0, equipo: 0, fecha_devolucion_esperada: '', fecha_devolucion_real: null, estado: 'activo', observaciones: '' };
  hoy: string = new Date().toISOString().split('T')[0];
  intentoGuardar = false;

  // All data
  todasLasPersonas: Persona[] = [];
  todosLosEquipos: Equipo[] = [];

  // Autocomplete persona
  personasFiltradas: Persona[] = [];
  personaSeleccionada: Persona | null = null;
  terminoPersona: string = '';
  mostrarDropdownPersona = false;

  // Autocomplete equipo
  equiposFiltrados: Equipo[] = [];
  equipoSeleccionado: Equipo | null = null;
  terminoEquipo: string = '';
  mostrarDropdownEquipo = false;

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
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.esEdicion = true;
      this.id = Number(idParam);
    }

    forkJoin({
      personas: this.personasService.listar(),
      equipos: this.equiposService.listar(),
    }).subscribe({
      next: ({ personas, equipos }) => {
        this.todasLasPersonas = personas;
        this.todosLosEquipos = equipos;

        if (this.esEdicion && this.id) {
          this.service.obtener(this.id).subscribe({
            next: (prestamo) => {
              this.modelo = prestamo;
              this.modelo.fecha_devolucion_esperada = this.formatearFecha(prestamo.fecha_devolucion_esperada);
              // preload selected persona/equipo
              if (this.modelo.persona) {
                const p = this.todasLasPersonas.find(x => x.id === this.modelo.persona);
                if (p) { this.personaSeleccionada = p; this.terminoPersona = p.codigo; }
              }
              if (this.modelo.equipo) {
                const e = this.todosLosEquipos.find(x => x.id === this.modelo.equipo);
                if (e) { this.equipoSeleccionado = e; this.terminoEquipo = e.nombre; }
              }
            },
            error: () => (this.mensajeError = 'No fue posible cargar el préstamo.'),
          });
        }
      },
      error: () => (this.mensajeError = 'No fue posible cargar personas o equipos.'),
    });
  }

  filtrarPersonas(termino: string) {
    this.personaSeleccionada = null;
    this.mostrarDropdownPersona = true;
    const t = termino.trim();
    this.personasFiltradas = !t ? [...this.todasLasPersonas] : this.todasLasPersonas.filter(p => (p.codigo ?? '').includes(t));
  }

  abrirDropdownPersonas() {
    this.mostrarDropdownPersona = true;
    this.filtrarPersonas(this.terminoPersona);
  }

  seleccionarPersona(persona: Persona) {
    this.personaSeleccionada = persona;
    this.terminoPersona = persona.codigo;
    this.personasFiltradas = [];
    this.mostrarDropdownPersona = false;
    this.modelo.persona = persona.id ?? 0;
    this.modelo.persona_detalle = persona;
  }

  cerrarDropdownPersona() {
    setTimeout(() => { this.mostrarDropdownPersona = false; }, 150);
    if (!this.personaSeleccionada) { this.terminoPersona = ''; }
  }

  filtrarEquipos(termino: string) {
    this.equipoSeleccionado = null;
    this.mostrarDropdownEquipo = true;
    const t = termino.toLowerCase().trim();
    this.equiposFiltrados = this.todosLosEquipos
      .filter(e => e.estado === 'disponible')
      .filter(e => !t || (e.nombre ?? '').toLowerCase().includes(t) || (e.codigo_serial ?? '').toLowerCase().includes(t));
  }

  abrirDropdownEquipos() {
    this.mostrarDropdownEquipo = true;
    this.filtrarEquipos(this.terminoEquipo);
  }

  seleccionarEquipo(equipo: Equipo) {
    this.equipoSeleccionado = equipo;
    this.terminoEquipo = equipo.nombre;
    this.equiposFiltrados = [];
    this.mostrarDropdownEquipo = false;
    this.modelo.equipo = equipo.id ?? 0;
    this.modelo.equipo_detalle = equipo;
  }

  cerrarDropdownEquipo() {
    setTimeout(() => { this.mostrarDropdownEquipo = false; }, 150);
    if (!this.equipoSeleccionado) { this.terminoEquipo = ''; }
  }

  guardar(form?: NgForm): void {
    this.intentoGuardar = true;

    if (!this.esEdicion) {
      if (!this.personaSeleccionada) { this.mensajeError = 'Debes seleccionar una persona válida.'; return; }
      if (!this.equipoSeleccionado) { this.mensajeError = 'Debes seleccionar un equipo disponible.'; return; }
      if (this.fechaDevolucionInvalida()) { this.mensajeError = 'La fecha de devolución no puede ser anterior a hoy.'; return; }
    } else if (this.fechaDevolucionInvalida()) {
      this.mensajeError = 'La fecha de devolución no puede ser anterior a hoy.';
      return;
    }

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
        this.mensajeExito = this.esEdicion ? 'Préstamo actualizado correctamente.' : 'Préstamo registrado correctamente.';
        this.mensajeError = '';
        if (!this.esEdicion) {
          this.modelo = { persona: 0, equipo: 0, fecha_devolucion_esperada: '', fecha_devolucion_real: null, estado: 'activo', observaciones: '' };
          this.personaSeleccionada = null; this.equipoSeleccionado = null; this.terminoPersona = ''; this.terminoEquipo = '';
          if (form) {
            form.resetForm(this.modelo);
          }
          this.intentoGuardar = false;
        }
      },
      error: () => (this.mensajeError = 'No fue posible guardar el préstamo.'),
    });
  }

  fechaDevolucionInvalida(): boolean {
    if (!this.modelo.fecha_devolucion_esperada) {
      return true;
    }
    return this.fechaEsAnteriorAHoy(this.modelo.fecha_devolucion_esperada);
  }

  prestamoInvalido(): boolean {
    if (this.esEdicion) {
      return this.fechaDevolucionInvalida();
    }

    return !this.personaSeleccionada ||
      !this.equipoSeleccionado ||
      !this.modelo.fecha_devolucion_esperada ||
      this.fechaEsAnteriorAHoy(this.modelo.fecha_devolucion_esperada);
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
    if (!valor) { return ''; }
    return String(valor).substring(0, 10);
  }

  private fechaEsAnteriorAHoy(valor: string): boolean {
    const fechaValor = new Date(`${valor}T00:00:00`);
    const fechaHoy = new Date(`${this.hoy}T00:00:00`);
    return fechaValor < fechaHoy;
  }
}