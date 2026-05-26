import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';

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
      <form #form="ngForm" (ngSubmit)="guardar(form)">
        <div class="form-grid">
          <div class="campo-grupo">
            <label>Nombre del equipo</label>
            <input class="input-campo" [(ngModel)]="modelo.nombre" name="nombre" minlength="3" required [class.invalido]="intentoGuardar && nombreInvalido()" [class.valido]="modelo.nombre.trim().length >= 3" />
            <span class="mensaje-error" *ngIf="intentoGuardar && !modelo.nombre.trim()">El nombre del equipo es obligatorio.</span>
            <span class="mensaje-error" *ngIf="intentoGuardar && modelo.nombre.trim() && modelo.nombre.trim().length < 3">Mínimo 3 caracteres.</span>
          </div>
          <div class="campo-grupo">
            <label>Código serial</label>
            <input class="input-campo" [(ngModel)]="modelo.codigo_serial" name="codigo_serial" (blur)="validarSerial()" (input)="serialDuplicado = false" required [class.invalido]="intentoGuardar && serialInvalido()" [class.valido]="!serialInvalido() && !!modelo.codigo_serial" />
            <span class="mensaje-error" *ngIf="intentoGuardar && !modelo.codigo_serial">El código serial es obligatorio.</span>
            <span class="mensaje-error" *ngIf="modelo.codigo_serial && serialFormatoInvalido()">El serial solo puede contener letras, números y guiones.</span>
            <small class="error-texto" *ngIf="serialDuplicado">Este serial ya está registrado en otro equipo.</small>
          </div>
          <div class="campo-grupo"><label>Categoría</label>
            <div class="campo-autocomplete">
              <input type="text" class="input-autocomplete" [(ngModel)]="terminoCategoria" name="terminoCategoria" (focus)="abrirDropdownCategorias()" (click)="abrirDropdownCategorias()" (input)="filtrarCategorias($any($event.target).value)" (blur)="cerrarDropdown()" placeholder="Escribe para buscar una categoría..." autocomplete="off" />
              <ul class="dropdown-lista" *ngIf="categoriasFiltradas.length > 0 && mostrarDropdownCat">
                <li *ngFor="let cat of categoriasFiltradas" (mousedown)="seleccionarCategoria(cat)" class="dropdown-item">{{ cat.nombre }}</li>
              </ul>
              <small class="texto-seleccionado" *ngIf="categoriaSeleccionada">Seleccionada: {{ categoriaSeleccionada.nombre }}</small>
              <small class="error-texto" *ngIf="(intentoGuardar && !categoriaSeleccionada) || (terminoCategoria && !categoriaSeleccionada)">Debes seleccionar una categoría válida de la lista.</small>
            </div>
          </div>
          <div class="campo-grupo"><label>Estado</label>
            <input class="input-campo" [value]="textoEstado()" readonly />
            <small class="helper">Se calcula automáticamente: si el stock es 0, el estado será No disponible.</small>
          </div>
          <div class="campo-grupo" style="grid-column: 1 / -1;"><label>Descripción</label><textarea class="input-campo" [(ngModel)]="modelo.descripcion" name="descripcion" rows="4" placeholder="Ingresa una descripción (opcional)"></textarea></div>
            <div class="campo-grupo">
              <label>Stock</label>
              <input class="input-campo" type="number" min="0" [(ngModel)]="modelo.stock" name="stock" (ngModelChange)="actualizarEstadoPorStock()" />
              <small class="helper">Cantidad total disponible en inventario.</small>
            </div>
        </div>
        <div class="actions" style="margin-top: 1rem;"><button class="btn btn-primary btn-guardar" type="submit" [disabled]="equipoInvalido()">{{ esEdicion ? 'Actualizar' : 'Crear' }}</button></div>
      </form>
    </section>
  `,
})
export class EquiposFormComponent implements OnInit {
  modelo: Equipo = { nombre: '', codigo_serial: '', categoria: null, estado: 'disponible', descripcion: '', stock: 1 };
  categorias: Categoria[] = [];

  // Autocomplete state
  todasLasCategorias: Categoria[] = [];
  categoriasFiltradas: Categoria[] = [];
  categoriaSeleccionada: Categoria | null = null;
  terminoCategoria: string = '';
  mostrarDropdownCat = false;

  // Serial validation
  serialDuplicado = false;

  esEdicion = false;
  mensajeExito = '';
  mensajeError = '';
  intentoGuardar = false;
  private id?: number;

  constructor(private readonly service: EquiposService, private readonly categoriasService: CategoriasService, private readonly route: ActivatedRoute, private readonly router: Router) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.esEdicion = true; this.id = Number(idParam);
    }

    this.categoriasService.listar().subscribe({
      next: (data) => {
        this.todasLasCategorias = data;
        this.categorias = data;
        // If editing, load equipo after categories so we can map selection
        if (this.esEdicion && this.id) {
          this.service.obtener(this.id).subscribe({
            next: (equipo) => {
              this.modelo = equipo;
              this.actualizarEstadoPorStock();
              if (equipo.categoria) {
                const found = this.todasLasCategorias.find(c => c.id === equipo.categoria);
                if (found) {
                  this.categoriaSeleccionada = found;
                  this.terminoCategoria = found.nombre;
                }
              }
            },
            error: () => (this.mensajeError = 'No fue posible cargar el equipo.'),
          });
        }
      },
      error: () => (this.mensajeError = 'No fue posible cargar las categorías.'),
    });
  }

  filtrarCategorias(termino: string) {
    this.categoriaSeleccionada = null;
    this.mostrarDropdownCat = true;
    const t = termino.toLowerCase().trim();
    this.categoriasFiltradas = !t ? [...this.todasLasCategorias] : this.todasLasCategorias.filter(c => c.nombre.toLowerCase().includes(t));
  }

  abrirDropdownCategorias() {
    this.mostrarDropdownCat = true;
    this.filtrarCategorias(this.terminoCategoria);
  }

  seleccionarCategoria(cat: Categoria) {
    this.categoriaSeleccionada = cat;
    this.terminoCategoria = cat.nombre;
    this.categoriasFiltradas = [];
    this.mostrarDropdownCat = false;
    this.modelo.categoria = cat.id ?? null;
  }

  cerrarDropdown() {
    setTimeout(() => { this.mostrarDropdownCat = false; }, 150);
    if (!this.categoriaSeleccionada) {
      this.terminoCategoria = '';
    }
  }

  validarSerial() {
    if (!this.modelo.codigo_serial) return;
    this.service.verificarSerial(this.modelo.codigo_serial, this.id).subscribe({ next: (existe) => (this.serialDuplicado = existe), error: () => (this.serialDuplicado = false) });
  }

  guardar(form?: NgForm): void {
    this.intentoGuardar = true;
    this.actualizarEstadoPorStock();

    if (this.serialDuplicado) {
      this.mensajeError = 'Corrige el serial antes de guardar.';
      return;
    }

    if (this.equipoInvalido()) {
      this.mensajeError = this.categoriaSeleccionada ? 'Corrige los campos del equipo antes de guardar.' : 'Debes seleccionar una categoría válida.';
      return;
    }

    const peticion = this.esEdicion && this.id ? this.service.actualizar(this.id, this.modelo) : this.service.crear(this.modelo);
    peticion.subscribe({
      next: () => {
        this.mensajeExito = this.esEdicion ? 'Equipo actualizado correctamente.' : 'Equipo creado correctamente.';
        this.mensajeError = '';
        if (!this.esEdicion && form) {
          this.modelo = { nombre: '', codigo_serial: '', categoria: null, estado: 'disponible', descripcion: '', stock: 1 };
          this.categoriaSeleccionada = null;
          this.terminoCategoria = '';
          form.resetForm(this.modelo);
          this.intentoGuardar = false;
        }
      },
      error: (err) => {
        // Backend duplicate serial capture
        const msg = err?.error && typeof err.error === 'object' ? JSON.stringify(err.error) : String(err?.message ?? err);
        if (msg && msg.includes('codigo_serial')) {
          this.mensajeError = 'El serial ingresado ya existe. Por favor usa uno diferente.';
        } else {
          this.mensajeError = 'No fue posible guardar el equipo.';
        }
      },
    });
  }

  nombreInvalido(): boolean {
    return !this.modelo.nombre?.trim() || this.modelo.nombre.trim().length < 3;
  }

  serialFormatoInvalido(): boolean {
    return !!this.modelo.codigo_serial && !/^[a-zA-Z0-9\-]+$/.test(this.modelo.codigo_serial);
  }

  serialInvalido(): boolean {
    return !this.modelo.codigo_serial || this.serialFormatoInvalido() || this.serialDuplicado;
  }

  equipoInvalido(): boolean {
    return this.nombreInvalido() ||
      !this.modelo.codigo_serial ||
      this.serialFormatoInvalido() ||
      this.serialDuplicado ||
      !this.categoriaSeleccionada ||
      (this.modelo.stock == null || this.modelo.stock < 0);
  }

  actualizarEstadoPorStock(): void {
    this.modelo.estado = (this.modelo.stock ?? 0) > 0 ? 'disponible' : 'no_disponible';
  }

  textoEstado(): string {
    return this.modelo.estado === 'disponible' ? 'Disponible' : 'No disponible';
  }
}