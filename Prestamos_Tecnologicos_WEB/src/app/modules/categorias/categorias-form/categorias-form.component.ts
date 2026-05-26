import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';

import { Categoria } from '../../../core/models/categoria.model';
import { CategoriasService } from '../../../core/services/categorias.service';

@Component({
  selector: 'app-categorias-form',
  template: `
    <section class="surface panel">
      <div class="toolbar">
        <div><h2 class="section-title">{{ esEdicion ? 'Editar categoría' : 'Nueva categoría' }}</h2></div>
        <a class="btn btn-ghost" routerLink="/categorias">Volver</a>
      </div>
      <p class="alert alert-success" *ngIf="mensajeExito">{{ mensajeExito }}</p>
      <p class="alert alert-error" *ngIf="mensajeError">{{ mensajeError }}</p>
      <form #form="ngForm" (ngSubmit)="guardar(form)">
        <div class="form-grid">
          <div class="field"><label>Nombre</label><input [(ngModel)]="modelo.nombre" name="nombre" required></div>
          <div class="field"><label>Descripción</label><textarea [(ngModel)]="modelo.descripcion" name="descripcion" rows="4" placeholder="Ingresa una descripción (opcional)"></textarea></div>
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
      this.service.obtener(this.id).subscribe({ next: (categoria) => (this.modelo = categoria), error: () => (this.mensajeError = 'No fue posible cargar la categoría.') });
    }
  }
  guardar(form?: NgForm): void {
    const peticion = this.esEdicion && this.id ? this.service.actualizar(this.id, this.modelo) : this.service.crear(this.modelo);
    peticion.subscribe({
      next: () => {
        this.mensajeExito = this.esEdicion ? 'Categoría actualizada correctamente.' : 'Categoría creada correctamente.';
        this.mensajeError = '';
        if (!this.esEdicion && form) {
          this.modelo = { nombre: '', descripcion: '' };
          form.resetForm(this.modelo);
        }
      },
      error: () => (this.mensajeError = 'No fue posible guardar la categoría.'),
    });
  }
}