import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { Categoria } from '../../../core/models/categoria.model';
import { Equipo } from '../../../core/models/equipo.model';
import { CategoriasService } from '../../../core/services/categorias.service';
import { EquiposService } from '../../../core/services/equipos.service';

@Component({
  selector: 'app-equipos-form',
  template: `
    <section class="surface panel">
      <div class="toolbar"><div><h2 class="section-title">{{ esEdicion ? 'Editar equipo' : 'Nuevo equipo' }}</h2></div><a class="btn btn-ghost" routerLink="/equipos">Volver</a></div>
      <p class="alert alert-success" *ngIf="mensajeExito">{{ mensajeExito }}</p>
      <p class="alert alert-error" *ngIf="mensajeError">{{ mensajeError }}</p>
      <form (ngSubmit)="guardar()">
        <div class="form-grid">
          <div class="field"><label>Nombre</label><input [(ngModel)]="modelo.nombre" name="nombre" required></div>
          <div class="field"><label>Serial</label><input [(ngModel)]="modelo.codigo_serial" name="codigo_serial" required></div>
          <div class="field"><label>Categoria</label>
            <select [(ngModel)]="modelo.categoria" name="categoria">
              <option [ngValue]="null">Sin categoria</option>
              <option *ngFor="let categoria of categorias" [ngValue]="categoria.id">{{ categoria.nombre }}</option>
            </select>
          </div>
          <div class="field"><label>Estado</label>
            <select [(ngModel)]="modelo.estado" name="estado" required>
              <option value="disponible">Disponible</option>
              <option value="prestado">Prestado</option>
              <option value="mantenimiento">Mantenimiento</option>
              <option value="dado_de_baja">Dado de baja</option>
            </select>
          </div>
          <div class="field" style="grid-column: 1 / -1;"><label>Descripcion</label><textarea [(ngModel)]="modelo.descripcion" name="descripcion" rows="4"></textarea></div>
        </div>
        <div class="actions" style="margin-top: 1rem;"><button class="btn btn-primary" type="submit">{{ esEdicion ? 'Actualizar' : 'Crear' }}</button></div>
      </form>
    </section>
  `,
})
export class EquiposFormComponent implements OnInit {
  modelo: Equipo = { nombre: '', codigo_serial: '', categoria: null, estado: 'disponible', descripcion: '' };
  categorias: Categoria[] = [];
  esEdicion = false;
  mensajeExito = '';
  mensajeError = '';
  private id?: number;

  constructor(private readonly service: EquiposService, private readonly categoriasService: CategoriasService, private readonly route: ActivatedRoute, private readonly router: Router) {}
  ngOnInit(): void {
    this.categoriasService.listar().subscribe({ next: (data) => (this.categorias = data) });
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.esEdicion = true; this.id = Number(idParam);
      this.service.obtener(this.id).subscribe({ next: (equipo) => (this.modelo = equipo), error: () => (this.mensajeError = 'No fue posible cargar el equipo.') });
    }
  }
  guardar(): void {
    const peticion = this.esEdicion && this.id ? this.service.actualizar(this.id, this.modelo) : this.service.crear(this.modelo);
    peticion.subscribe({ next: () => (this.mensajeExito = this.esEdicion ? 'Equipo actualizado correctamente.' : 'Equipo creado correctamente.'), error: () => (this.mensajeError = 'No fue posible guardar el equipo.') });
  }
}