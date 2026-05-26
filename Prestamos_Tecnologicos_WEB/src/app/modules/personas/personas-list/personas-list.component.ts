import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { PersonasService } from '../../../core/services/personas.service';
import { Persona } from '../../../core/models/persona.model';

@Component({
  selector: 'app-personas-list',
  styleUrls: ['./personas-list.component.css'],
  template: `
    <section class="surface panel card-principal">
      <div class="toolbar">
        <div>
          <h2 class="section-title">Personas</h2>
          <div class="helper">Estudiantes, docentes y administrativos registrados en el sistema.</div>
        </div>
        <div class="actions">
          <a class="btn btn-primary" routerLink="/personas/nuevo">Nueva persona</a>
        </div>
      </div>

      <div style="margin-bottom: 1rem;">
        <input #busqueda type="text" class="input-busqueda" placeholder="Buscar personas..." (input)="buscar(busqueda.value)" />
      </div>

      <p class="alert alert-success" *ngIf="mensajeExito">{{ mensajeExito }}</p>
      <p class="alert alert-error" *ngIf="mensajeError">{{ mensajeError }}</p>

      <div class="table-wrap" *ngIf="listadoFiltrado.length; else emptyState">
        <table>
          <thead>
            <tr>
              <th>Código</th>
              <th>Nombre</th>
              <th>Identificación</th>
              <th>Correo</th>
              <th>Teléfono</th>
              <th>Tipo</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let persona of listadoFiltrado">
              <td>{{ persona.codigo }}</td>
              <td>{{ persona.nombre }} {{ persona.apellido }}</td>
              <td>{{ persona.identificacion }}</td>
              <td>{{ persona.correo }}</td>
              <td>{{ persona.telefono || 'N/A' }}</td>
              <td><span class="badge badge-info">{{ persona.tipo_persona }}</span></td>
              <td>
                <span class="badge" [class.badge-success]="persona.activo" [class.badge-warning]="!persona.activo">
                  {{ persona.activo ? 'Activo' : 'Inactivo' }}
                </span>
              </td>
              <td>
                <div class="actions acciones-col">
                  <button type="button" class="btn btn-secondary btn-accion" (click)="editar(persona.id!)">Editar</button>
                  <button type="button" class="btn btn-danger btn-accion" (click)="pedirEliminar(persona)">Eliminar</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <ng-template #emptyState>
        <div class="empty-state">No hay personas registradas.</div>
      </ng-template>

      <app-confirm-dialog
        [visible]="confirmVisible"
        [title]="'Eliminar persona'"
        [message]="'¿Estás seguro de que deseas eliminar esta persona?'"
        (confirm)="eliminar()"
        (cancel)="confirmVisible = false"
      ></app-confirm-dialog>
    </section>
  `,
})
export class PersonasListComponent implements OnInit {
  listadoCompleto: Persona[] = [];
  listadoFiltrado: Persona[] = [];
  mensajeExito = '';
  mensajeError = '';
  confirmVisible = false;
  personaSeleccionada: Persona | null = null;

  constructor(private readonly service: PersonasService, private readonly router: Router) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.service.listar().subscribe({
      next: (data) => {
        this.listadoCompleto = data;
        this.listadoFiltrado = data;
      },
      error: () => (this.mensajeError = 'No fue posible cargar las personas.'),
    });
  }

  buscar(termino: string): void {
    const valor = termino.toLowerCase().trim();
    if (!valor) {
      this.listadoFiltrado = this.listadoCompleto;
      return;
    }

    this.listadoFiltrado = this.listadoCompleto.filter((persona) =>
      [persona.codigo, persona.nombre, persona.apellido, persona.identificacion, persona.correo, persona.tipo_persona].some((campo) => String(campo).toLowerCase().includes(valor)),
    );
  }

  editar(id: number): void {
    this.router.navigate(['/personas', id, 'editar']);
  }

  pedirEliminar(persona: Persona): void {
    this.personaSeleccionada = persona;
    this.confirmVisible = true;
  }

  eliminar(): void {
    if (!this.personaSeleccionada?.id) {
      return;
    }
    this.service.eliminar(this.personaSeleccionada.id).subscribe({
      next: () => {
        this.confirmVisible = false;
        this.mensajeExito = 'Persona eliminada correctamente.';
        this.mensajeError = '';
        this.cargar();
      },
      error: (err) => {
        if (err.status === 400 && err.error?.error) {
          alert(err.error.error);
          return;
        }
        this.mensajeError = 'No fue posible eliminar la persona.';
      },
    });
  }
}