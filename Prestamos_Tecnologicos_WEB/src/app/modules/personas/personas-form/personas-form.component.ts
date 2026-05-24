import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { Persona } from '../../../core/models/persona.model';
import { PersonasService } from '../../../core/services/personas.service';

@Component({
  selector: 'app-personas-form',
  template: `
    <section class="surface panel">
      <div class="toolbar">
        <div>
          <h2 class="section-title">{{ esEdicion ? 'Editar persona' : 'Nueva persona' }}</h2>
          <div class="helper">Formulario reutilizable para crear y actualizar registros.</div>
        </div>
        <a class="btn btn-ghost" routerLink="/personas">Volver</a>
      </div>

      <p class="alert alert-success" *ngIf="mensajeExito">{{ mensajeExito }}</p>
      <p class="alert alert-error" *ngIf="mensajeError">{{ mensajeError }}</p>

      <form (ngSubmit)="guardar()">
        <div class="form-grid">
          <div class="field"><label>Codigo</label><input [(ngModel)]="modelo.codigo" name="codigo" required></div>
          <div class="field"><label>Nombre</label><input [(ngModel)]="modelo.nombre" name="nombre" required></div>
          <div class="field"><label>Apellido</label><input [(ngModel)]="modelo.apellido" name="apellido" required></div>
          <div class="field"><label>Identificacion</label><input [(ngModel)]="modelo.identificacion" name="identificacion" required></div>
          <div class="field"><label>Correo</label><input [(ngModel)]="modelo.correo" name="correo" type="email" required></div>
          <div class="field"><label>Telefono</label><input [(ngModel)]="modelo.telefono" name="telefono"></div>
          <div class="field"><label>Tipo de persona</label>
            <select [(ngModel)]="modelo.tipo_persona" name="tipo_persona" required>
              <option value="estudiante">Estudiante</option>
              <option value="docente">Docente</option>
              <option value="administrativo">Administrativo</option>
            </select>
          </div>
          <div class="field"><label>Activo</label>
            <select [(ngModel)]="modelo.activo" name="activo">
              <option [ngValue]="true">Si</option>
              <option [ngValue]="false">No</option>
            </select>
          </div>
        </div>

        <div class="actions" style="margin-top: 1rem;">
          <button class="btn btn-primary" type="submit">{{ esEdicion ? 'Actualizar' : 'Crear' }}</button>
        </div>
      </form>
    </section>
  `,
})
export class PersonasFormComponent implements OnInit {
  modelo: Persona = {
    codigo: '',
    nombre: '',
    apellido: '',
    identificacion: '',
    correo: '',
    telefono: '',
    tipo_persona: 'estudiante',
    activo: true,
  };

  esEdicion = false;
  mensajeExito = '';
  mensajeError = '';
  private id?: number;

  constructor(
    private readonly service: PersonasService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.esEdicion = true;
      this.id = Number(idParam);
      this.service.obtener(this.id).subscribe({
        next: (persona) => (this.modelo = persona),
        error: () => (this.mensajeError = 'No fue posible cargar la persona.'),
      });
    }
  }

  guardar(): void {
    const peticion = this.esEdicion && this.id ? this.service.actualizar(this.id, this.modelo) : this.service.crear(this.modelo);
    peticion.subscribe({
      next: () => {
        this.mensajeExito = this.esEdicion ? 'Persona actualizada correctamente.' : 'Persona creada correctamente.';
        this.mensajeError = '';
        if (!this.esEdicion) {
          this.modelo = {
            codigo: '',
            nombre: '',
            apellido: '',
            identificacion: '',
            correo: '',
            telefono: '',
            tipo_persona: 'estudiante',
            activo: true,
          };
        }
      },
      error: () => (this.mensajeError = 'No fue posible guardar la persona.'),
    });
  }
}