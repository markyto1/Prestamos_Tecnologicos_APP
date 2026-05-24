import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { Prestamo } from '../../../core/models/prestamo.model';
import { PrestamosService } from '../../../core/services/prestamos.service';

@Component({
  selector: 'app-prestamos-list',
  styleUrls: ['./prestamos-list.component.css'],
  template: `
    <section class="surface panel card-principal">
      <div class="toolbar">
        <div>
          <h2 class="section-title">Prestamos</h2>
          <div class="helper">Registro central de prestamos activos y cerrados.</div>
        </div>
        <a class="btn btn-primary" routerLink="/prestamos/nuevo">Nuevo prestamo</a>
      </div>

      <div style="margin-bottom: 1rem;">
        <input #busqueda type="text" class="input-busqueda" placeholder="Buscar prestamos..." (input)="buscar(busqueda.value)" />
      </div>

      <p class="alert alert-success" *ngIf="mensajeExito">{{ mensajeExito }}</p>
      <p class="alert alert-error" *ngIf="mensajeError">{{ mensajeError }}</p>

      <div class="table-wrap" *ngIf="listadoFiltrado.length; else vacio">
        <table>
          <thead>
            <tr>
              <th>Persona</th>
              <th>Equipo</th>
              <th>Prestamo</th>
              <th>Devolucion esperada</th>
              <th>Devolucion real</th>
              <th>Estado</th>
              <th class="actions-cell">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let prestamo of listadoFiltrado">
              <td>{{ nombrePersona(prestamo) }}</td>
              <td>{{ nombreEquipo(prestamo) }}</td>
              <td>{{ prestamo.fecha_prestamo | date:'shortDate' }}</td>
              <td>{{ prestamo.fecha_devolucion_esperada | date:'shortDate' }}</td>
              <td>{{ prestamo.fecha_devolucion_real ? (prestamo.fecha_devolucion_real | date:'shortDate') : 'Pendiente' }}</td>
              <td><span class="badge" [ngClass]="claseEstado(prestamo)">{{ estadoVisible(prestamo) }}</span></td>
              <td class="actions-cell">
                <div class="actions">
                  <button
                    type="button"
                    class="btn btn-secondary btn-accion"
                    [disabled]="!puedeEditar(prestamo)"
                    [class.btn-disabled]="!puedeEditar(prestamo)"
                    (click)="puedeEditar(prestamo) && editar(prestamo.id!)"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    class="btn btn-secondary btn-accion"
                    [disabled]="!puedeRegistrarDevolucion(prestamo)"
                    [class.btn-disabled]="!puedeRegistrarDevolucion(prestamo)"
                    (click)="puedeRegistrarDevolucion(prestamo) && pedirDevolucion(prestamo)"
                  >
                    Devolución
                  </button>
                  <button type="button" class="btn btn-secondary btn-accion" (click)="descargarComprobante(prestamo.id!)">Comprobante</button>
                  <button
                    type="button"
                    class="btn btn-danger btn-accion"
                    [disabled]="!puedeEliminar(prestamo)"
                    [class.btn-disabled]="!puedeEliminar(prestamo)"
                    (click)="puedeEliminar(prestamo) && pedirEliminar(prestamo)"
                  >
                    Eliminar
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <ng-template #vacio><div class="empty-state">No hay prestamos registrados.</div></ng-template>

      <app-confirm-dialog [visible]="confirmVisible" title="Eliminar prestamo" confirmLabel="Eliminar" [message]="'¿Deseas eliminar el prestamo #' + prestamoSeleccionado?.id + '?'" (confirm)="eliminar()" (cancel)="confirmVisible = false"></app-confirm-dialog>
      <app-confirm-dialog [visible]="confirmVisibleDevolucion" title="Registrar devolucion" confirmLabel="Registrar devolución" [message]="mensajeConfirmacionDevolucion" (confirm)="confirmarDevolucion()" (cancel)="confirmVisibleDevolucion = false"></app-confirm-dialog>
    </section>
  `,
})
export class PrestamosListComponent implements OnInit {
  listadoCompleto: Prestamo[] = [];
  listadoFiltrado: Prestamo[] = [];
  mensajeExito = '';
  mensajeError = '';
  confirmVisible = false;
  confirmVisibleDevolucion = false;
  prestamoSeleccionado: Prestamo | null = null;
  prestamoDevolucionSeleccionado: Prestamo | null = null;

  get mensajeConfirmacionDevolucion(): string {
    if (!this.prestamoDevolucionSeleccionado) {
      return '';
    }

    return `¿Confirmar devolución del equipo ${this.nombreEquipo(this.prestamoDevolucionSeleccionado)} prestado a ${this.nombrePersona(this.prestamoDevolucionSeleccionado)}?`;
  }

  constructor(private readonly service: PrestamosService, private readonly router: Router) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.service.listar().subscribe({
      next: (data) => {
        this.listadoCompleto = data;
        this.listadoFiltrado = data;
      },
      error: () => (this.mensajeError = 'No fue posible cargar los prestamos.'),
    });
  }

  buscar(termino: string): void {
    const valor = termino.toLowerCase().trim();
    if (!valor) {
      this.listadoFiltrado = this.listadoCompleto;
      return;
    }

    this.listadoFiltrado = this.listadoCompleto.filter((prestamo) =>
      [this.nombrePersona(prestamo), this.nombreEquipo(prestamo), this.estadoVisible(prestamo), prestamo.observaciones]
        .map((campo) => String(campo || '').toLowerCase())
        .some((campo) => campo.includes(valor)),
    );
  }

  editar(id: number): void {
    this.router.navigate(['/prestamos', id, 'editar']);
  }

  puedeEditar(prestamo: Prestamo): boolean {
    return this.estadoVisible(prestamo) !== 'devuelto';
  }

  puedeRegistrarDevolucion(prestamo: Prestamo): boolean {
    return this.estadoVisible(prestamo) !== 'devuelto';
  }

  puedeEliminar(prestamo: Prestamo): boolean {
    return this.estadoVisible(prestamo) !== 'devuelto';
  }

  pedirEliminar(prestamo: Prestamo): void {
    this.prestamoSeleccionado = prestamo;
    this.confirmVisible = true;
  }

  pedirDevolucion(prestamo: Prestamo): void {
    this.prestamoDevolucionSeleccionado = prestamo;
    this.confirmVisibleDevolucion = true;
  }

  confirmarDevolucion(): void {
    if (!this.prestamoDevolucionSeleccionado?.id) {
      return;
    }

    this.service.devolver(this.prestamoDevolucionSeleccionado.id).subscribe({
      next: () => {
        this.confirmVisibleDevolucion = false;
        this.prestamoDevolucionSeleccionado = null;
        this.mensajeExito = 'Devolución registrada correctamente';
        this.mensajeError = '';
        this.cargar();
      },
      error: () => (this.mensajeError = 'No fue posible registrar la devolución.'),
    });
  }

  descargarComprobante(id: number): void {
    this.service.generarComprobante(id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const enlace = document.createElement('a');
        enlace.href = url;
        enlace.download = `comprobante_prestamo_${id}.pdf`;
        document.body.appendChild(enlace);
        enlace.click();
        enlace.remove();
        window.setTimeout(() => window.URL.revokeObjectURL(url), 0);
      },
      error: () => (this.mensajeError = 'No fue posible generar el comprobante.'),
    });
  }

  estadoVisible(prestamo: Prestamo): 'activo' | 'devuelto' | 'vencido' {
    return prestamo.estado_calculado ?? prestamo.estado;
  }

  claseEstado(prestamo: Prestamo): string {
    return `badge-${this.estadoVisible(prestamo)}`;
  }

  nombrePersona(prestamo: Prestamo): string {
    return `${prestamo.persona_detalle?.nombre ?? prestamo.persona_nombre ?? ''} ${prestamo.persona_detalle?.apellido ?? prestamo.persona_apellido ?? ''}`.trim();
  }

  nombreEquipo(prestamo: Prestamo): string {
    const nombre = prestamo.equipo_detalle?.nombre ?? prestamo.equipo_nombre ?? 'Sin equipo';
    const serial = prestamo.equipo_detalle?.codigo_serial ? ` (${prestamo.equipo_detalle.codigo_serial})` : '';
    return `${nombre}${serial}`;
  }

  eliminar(): void {
    if (!this.prestamoSeleccionado?.id) {
      return;
    }

    this.service.eliminar(this.prestamoSeleccionado.id).subscribe({
      next: () => {
        this.confirmVisible = false;
        this.mensajeExito = 'Prestamo eliminado correctamente.';
        this.mensajeError = '';
        this.cargar();
      },
      error: () => (this.mensajeError = 'No fue posible eliminar el prestamo.'),
    });
  }
}