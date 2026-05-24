import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { Categoria } from '../../../core/models/categoria.model';
import { CategoriasService } from '../../../core/services/categorias.service';

@Component({
  selector: 'app-categorias-form',
  template: `
    <section class="surface panel">
      <div class="toolbar">
        <div><h2 class="section-title">{{ esEdicion ? 'Editar categoria' : 'Nueva categoria' }}</h2></div>
        <a class="btn btn-ghost" routerLink="/categorias">Volver</a>
      </div>
      <p class="alert alert-success" *ngIf="mensajeExito">{{ mensajeExito }}</p>
      <p class="alert alert-error" *ngIf="mensajeError">{{ mensajeError }}</p>
      <form (ngSubmit)="guardar()">
        <div class="form-grid">
          <div class="field"><label>Nombre</label><input [(ngModel)]="modelo.nombre" name="nombre" required></div>
          <div class="field"><label>Descripcion</label><textarea [(ngModel)]="modelo.descripcion" name="descripcion" rows="4"></textarea></div>
        </div>
        <div class="actions" style="margin-top: 1rem;"><button class="btn btn-primary" type="submit">{{ esEdicion ? 'Actualizar' : 'Crear' }}</button></div>
      </form>
    </section>
  `,
})
export class CategoriasFormComponent implements OnInit {
  modelo: Categoria = { nombre: '', descripcion: '' };
  esEdicion = false;
  mensajeExito = '';
  mensajeError = '';
  private id?: number;

  constructor(private readonly service: CategoriasService, private readonly route: ActivatedRoute, private readonly router: Router) {}
  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.esEdicion = true; this.id = Number(idParam);
      this.service.obtener(this.id).subscribe({ next: (categoria) => (this.modelo = categoria), error: () => (this.mensajeError = 'No fue posible cargar la categoria.') });
    }
  }
  guardar(): void {
    const peticion = this.esEdicion && this.id ? this.service.actualizar(this.id, this.modelo) : this.service.crear(this.modelo);
    peticion.subscribe({ next: () => (this.mensajeExito = this.esEdicion ? 'Categoria actualizada correctamente.' : 'Categoria creada correctamente.'), error: () => (this.mensajeError = 'No fue posible guardar la categoria.') });
  }
}