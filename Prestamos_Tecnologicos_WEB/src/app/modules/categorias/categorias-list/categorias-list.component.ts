import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { Categoria } from '../../../core/models/categoria.model';
import { CategoriasService } from '../../../core/services/categorias.service';

@Component({
  selector: 'app-categorias-list',
  styleUrls: ['./categorias-list.component.css'],
  template: `
    <section class="surface panel card-principal">
      <div class="toolbar">
        <div>
          <h2 class="section-title">Categorías</h2>
          <div class="helper">Administración de categorías.</div>
        </div>
        <a class="btn btn-primary" routerLink="/categorias/nuevo">Nueva categoría</a>
      </div>

      <div style="margin-bottom: 1rem;">
        <input #busqueda type="text" class="input-busqueda" placeholder="Buscar categorías..." (input)="buscar(busqueda.value)" />
      </div>

      <p class="alert alert-success" *ngIf="mensajeExito">{{ mensajeExito }}</p>
      <p class="alert alert-error" *ngIf="mensajeError">{{ mensajeError }}</p>
      <div class="table-wrap" *ngIf="listadoFiltrado.length; else vacio">
        <table>
          <thead><tr><th>Nombre</th><th>Descripción</th><th>Acciones</th></tr></thead>
          <tbody>
            <tr *ngFor="let categoria of listadoFiltrado">
              <td>{{ categoria.nombre }}</td>
              <td>{{ categoria.descripcion || 'Sin descripción' }}</td>
              <td>
                <div class="actions acciones-col">
                  <button class="btn btn-secondary btn-accion" (click)="editar(categoria.id!)">Editar</button>
                  <button class="btn btn-danger btn-accion" (click)="pedirEliminar(categoria)">Eliminar</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <ng-template #vacio><div class="empty-state">No hay categorías registradas.</div></ng-template>
      <app-confirm-dialog [visible]="confirmVisible" title="Eliminar categoría" [message]="'¿Estás seguro de que deseas eliminar esta categoría?'" (confirm)="eliminar()" (cancel)="confirmVisible = false"></app-confirm-dialog>
    </section>
  `,
})
export class CategoriasListComponent implements OnInit {
  listadoCompleto: Categoria[] = [];
  listadoFiltrado: Categoria[] = [];
  mensajeExito = '';
  mensajeError = '';
  confirmVisible = false;
  categoriaSeleccionada: Categoria | null = null;

  constructor(private readonly service: CategoriasService, private readonly router: Router) {}

  ngOnInit(): void { this.cargar(); }
  cargar(): void {
    this.service.listar().subscribe({
      next: (data) => {
        this.listadoCompleto = data;
        this.listadoFiltrado = data;
      },
      error: () => (this.mensajeError = 'No fue posible cargar las categorías.'),
    });
  }

  buscar(termino: string): void {
    const valor = termino.toLowerCase().trim();
    if (!valor) {
      this.listadoFiltrado = this.listadoCompleto;
      return;
    }

    this.listadoFiltrado = this.listadoCompleto.filter((categoria) =>
      [categoria.nombre, categoria.descripcion].some((campo) => String(campo || '').toLowerCase().includes(valor)),
    );
  }
  editar(id: number): void { this.router.navigate(['/categorias', id, 'editar']); }
  pedirEliminar(categoria: Categoria): void { this.categoriaSeleccionada = categoria; this.confirmVisible = true; }
  eliminar(): void {
    if (!this.categoriaSeleccionada?.id) return;
    this.service.eliminar(this.categoriaSeleccionada.id).subscribe({
      next: () => { this.confirmVisible = false; this.mensajeExito = 'Categoría eliminada correctamente.'; this.cargar(); },
      error: () => (this.mensajeError = 'No fue posible eliminar la categoría.'),
    });
  }
}