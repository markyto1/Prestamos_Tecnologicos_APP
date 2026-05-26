import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { Equipo } from '../../../core/models/equipo.model';
import { EquiposService } from '../../../core/services/equipos.service';

@Component({
  selector: 'app-equipos-list',
  styleUrls: ['./equipos-list.component.css'],
  template: `
    <section class="surface panel card-principal">
      <div class="toolbar">
        <div><h2 class="section-title">Equipos</h2><div class="helper">Inventario de equipos tecnológicos.</div></div>
        <a class="btn btn-primary" routerLink="/equipos/nuevo">Nuevo equipo</a>
      </div>

      <div style="margin-bottom: 1rem;">
        <input #busqueda type="text" class="input-busqueda" placeholder="Buscar equipos..." (input)="buscar(busqueda.value)" />
      </div>

      <p class="alert alert-success" *ngIf="mensajeExito">{{ mensajeExito }}</p>
      <p class="alert alert-error" *ngIf="mensajeError">{{ mensajeError }}</p>
      <div class="table-wrap" *ngIf="listadoFiltrado.length; else vacio">
        <table>
          <thead><tr><th>Nombre</th><th>Serial</th><th>Categoría</th><th>Stock</th><th>Prestados</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>
            <tr *ngFor="let equipo of listadoFiltrado">
              <td>{{ equipo.nombre }}</td>
              <td>{{ equipo.codigo_serial }}</td>
              <td>{{ equipo.categoria_nombre || 'Sin categoría' }}</td>
              <td>{{ equipo.stock ?? 0 }}</td>
              <td>{{ equipo.prestados ?? 0 }}</td>
              <td><span class="badge" [class.badge-success]="equipo.estado === 'disponible'" [class.badge-warning]="equipo.estado !== 'disponible'">{{ equipo.estado === 'disponible' ? 'Disponible' : equipo.estado === 'prestado' ? 'Prestado' : equipo.estado === 'mantenimiento' ? 'En mantenimiento' : 'Dado de baja' }}</span></td>
              <td><div class="actions acciones-col"><button class="btn btn-secondary btn-accion" (click)="editar(equipo.id!)">Editar</button><button class="btn btn-danger btn-accion" (click)="pedirEliminar(equipo)">Eliminar</button></div></td>
            </tr>
          </tbody>
        </table>
      </div>
      <ng-template #vacio><div class="empty-state">No hay equipos registrados.</div></ng-template>
        <app-confirm-dialog [visible]="confirmVisible" title="Eliminar equipo" [message]="'¿Estás seguro de que deseas eliminar este equipo?'" (confirm)="eliminar()" (cancel)="confirmVisible = false"></app-confirm-dialog>
    </section>
  `,
})
export class EquiposListComponent implements OnInit {
  listadoCompleto: Equipo[] = [];
  listadoFiltrado: Equipo[] = [];
  mensajeExito = '';
  mensajeError = '';
  confirmVisible = false;
  equipoSeleccionado: Equipo | null = null;

  constructor(private readonly service: EquiposService, private readonly router: Router) {}
  ngOnInit(): void { this.cargar(); }
  cargar(): void {
    this.service.listar().subscribe({
      next: (data) => {
        this.listadoCompleto = data;
        this.listadoFiltrado = data;
      },
      error: () => (this.mensajeError = 'No fue posible cargar los equipos.'),
    });
  }

  buscar(termino: string): void {
    const valor = termino.toLowerCase().trim();
    if (!valor) {
      this.listadoFiltrado = this.listadoCompleto;
      return;
    }

    this.listadoFiltrado = this.listadoCompleto.filter((equipo) =>
      [equipo.nombre, equipo.codigo_serial, equipo.estado, equipo.descripcion].some((campo) => String(campo || '').toLowerCase().includes(valor)),
    );
  }
  editar(id: number): void { this.router.navigate(['/equipos', id, 'editar']); }
  pedirEliminar(equipo: Equipo): void { this.equipoSeleccionado = equipo; this.confirmVisible = true; }
  eliminar(): void {
    if (!this.equipoSeleccionado?.id) return;
    this.service.eliminar(this.equipoSeleccionado.id).subscribe({
      next: () => { this.confirmVisible = false; this.mensajeExito = 'Equipo eliminado correctamente.'; this.mensajeError = ''; this.cargar(); },
      error: (err) => {
        if (err.status === 400 && err.error?.error) {
          alert(err.error.error);
          return;
        }
        this.mensajeError = 'No fue posible eliminar el equipo.';
      },
    });
  }
}