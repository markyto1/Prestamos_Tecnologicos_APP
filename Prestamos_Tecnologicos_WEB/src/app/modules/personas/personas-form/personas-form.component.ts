import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';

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

      <form #form="ngForm" (ngSubmit)="guardar(form)">
        <div class="form-grid">
          <div class="campo-grupo">
            <label>Código</label>
            <input class="input-campo" [(ngModel)]="modelo.codigo" name="codigo" (keypress)="soloNumeros($event)" (input)="limpiarNoNumericosCodigo($event)" [class.invalido]="intentoGuardar && codigoInvalido()" [class.valido]="!codigoInvalido() && modelo.codigo" required />
            <span class="mensaje-error" *ngIf="intentoGuardar && codigoInvalido()">El código es obligatorio y solo puede contener números.</span>
          </div>
          <div class="campo-grupo">
            <label>Nombre</label>
            <input class="input-campo" [(ngModel)]="modelo.nombre" name="nombre" (keypress)="soloLetras($event)" minlength="2" required [class.invalido]="intentoGuardar && nombreInvalido()" [class.valido]="modelo.nombre.trim().length >= 2" />
            <span class="mensaje-error" *ngIf="intentoGuardar && !modelo.nombre.trim()">El nombre es obligatorio.</span>
            <span class="mensaje-error" *ngIf="intentoGuardar && modelo.nombre.trim() && modelo.nombre.trim().length < 2">El nombre debe tener al menos 2 caracteres.</span>
            <span class="mensaje-error" *ngIf="intentoGuardar && modelo.nombre.trim() && !soloLetrasTexto(modelo.nombre)">El nombre solo puede contener letras y espacios.</span>
          </div>
          <div class="campo-grupo">
            <label>Apellido</label>
            <input class="input-campo" [(ngModel)]="modelo.apellido" name="apellido" (keypress)="soloLetras($event)" minlength="2" required [class.invalido]="intentoGuardar && apellidoInvalido()" [class.valido]="modelo.apellido.trim().length >= 2" />
            <span class="mensaje-error" *ngIf="intentoGuardar && !modelo.apellido.trim()">El apellido es obligatorio.</span>
            <span class="mensaje-error" *ngIf="intentoGuardar && modelo.apellido.trim() && modelo.apellido.trim().length < 2">El apellido debe tener al menos 2 caracteres.</span>
            <span class="mensaje-error" *ngIf="intentoGuardar && modelo.apellido.trim() && !soloLetrasTexto(modelo.apellido)">El apellido solo puede contener letras y espacios.</span>
          </div>
          <div class="campo-grupo">
            <label>Identificación</label>
            <input class="input-campo" [(ngModel)]="modelo.identificacion" name="identificacion" (keypress)="soloNumeros($event)" (input)="limpiarNoNumericos($event)" maxlength="15" placeholder="Ej: 1234567890" required [class.invalido]="intentoGuardar && identificacionInvalida()" [class.valido]="modelo.identificacion.length >= 6 && modelo.identificacion.length <= 15" />
            <span class="mensaje-error" *ngIf="intentoGuardar && !modelo.identificacion">La identificación es obligatoria.</span>
            <span class="mensaje-error" *ngIf="intentoGuardar && modelo.identificacion && modelo.identificacion.length < 6">La identificación debe tener al menos 6 dígitos.</span>
            <span class="mensaje-error" *ngIf="intentoGuardar && modelo.identificacion && modelo.identificacion.length > 15">La identificación no puede superar 15 dígitos.</span>
          </div>
          <div class="campo-grupo">
            <label>Correo electrónico</label>
            <input class="input-campo" [(ngModel)]="modelo.correo" name="correo" type="email" pattern="^[^\s@]+@[^\s@]+\.[^\s@]+$" required [class.invalido]="(modelo.correo && !correoValido(modelo.correo)) || (intentoGuardar && correoInvalido())" [class.valido]="modelo.correo && correoValido(modelo.correo)" placeholder="Ingresa el correo electrónico" />
            <span class="mensaje-error" *ngIf="intentoGuardar && !modelo.correo">El correo es obligatorio.</span>
            <span class="mensaje-error" *ngIf="modelo.correo && !correoValido(modelo.correo)">Ingresa un correo válido. Ej: usuario&#64;dominio.com</span>
          </div>
          <div class="campo-grupo">
            <label>Teléfono</label>
            <input class="input-campo" [(ngModel)]="modelo.telefono" name="telefono" (keypress)="soloNumeros($event)" maxlength="15" [class.invalido]="intentoGuardar && telefonoInvalido()" [class.valido]="!!modelo.telefono && !telefonoInvalido()" placeholder="Ingresa el teléfono" />
            <span class="mensaje-error" *ngIf="intentoGuardar && modelo.telefono && telefonoInvalido()">El teléfono solo puede contener números y hasta 15 dígitos.</span>
          </div>
          <div class="campo-grupo">
            <label>Tipo de persona</label>
            <select class="input-campo" [(ngModel)]="modelo.tipo_persona" name="tipo_persona" required [class.invalido]="intentoGuardar && !modelo.tipo_persona" [class.valido]="!!modelo.tipo_persona">
              <option value="" disabled>-- Selecciona un tipo --</option>
              <option value="estudiante">Estudiante</option>
              <option value="docente">Docente</option>
              <option value="administrativo">Administrativo</option>
            </select>
            <span class="mensaje-error" *ngIf="intentoGuardar && !modelo.tipo_persona">Debes seleccionar un tipo de persona.</span>
          </div>
          <div class="campo-grupo">
            <label>Activo</label>
            <select class="input-campo" [(ngModel)]="modelo.activo" name="activo">
              <option [ngValue]="true">Si</option>
              <option [ngValue]="false">No</option>
            </select>
          </div>
        </div>

        <div class="actions" style="margin-top: 1rem;">
          <button class="btn btn-primary btn-guardar" type="submit" [disabled]="formularioInvalido()">{{ esEdicion ? 'Actualizar' : 'Crear' }}</button>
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
    tipo_persona: '' as Persona['tipo_persona'],
    activo: true,
  };

  esEdicion = false;
  mensajeExito = '';
  mensajeError = '';
  intentoGuardar = false;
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

  guardar(form?: NgForm): void {
    this.intentoGuardar = true;
    if (this.formularioInvalido()) {
      return;
    }

    const peticion = this.esEdicion && this.id ? this.service.actualizar(this.id, this.modelo) : this.service.crear(this.modelo);
    peticion.subscribe({
      next: () => {
        this.mensajeExito = this.esEdicion ? 'Persona actualizada correctamente.' : 'Persona creada correctamente.';
        this.mensajeError = '';
        if (!this.esEdicion) {
          // reset model values
          this.modelo = {
            codigo: '',
            nombre: '',
            apellido: '',
            identificacion: '',
            correo: '',
            telefono: '',
            tipo_persona: '' as Persona['tipo_persona'],
            activo: true,
          };
          // reset form state so fields appear normal (pristine/untouched)
          if (form) {
            form.resetForm(this.modelo);
          }
          // clear intentoGuardar so validation styles disappear
          this.intentoGuardar = false;
        }
      },
      error: () => (this.mensajeError = 'No fue posible guardar la persona.'),
    });
  }

  soloNumeros(event: KeyboardEvent): boolean {
    if (event.key.length > 1) {
      return true;
    }
    return /[0-9]/.test(event.key);
  }

  soloLetras(event: KeyboardEvent): boolean {
    if (event.key.length > 1) {
      return true;
    }
    return /[a-zA-ZáéíóúÁÉÍÓÚñÑ ]/.test(event.key);
  }

  limpiarNoNumericos(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    if (!input) {
      return;
    }
    input.value = input.value.replace(/[^0-9]/g, '');
    this.modelo.identificacion = input.value;
  }

  limpiarNoNumericosCodigo(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    if (!input) {
      return;
    }
    input.value = input.value.replace(/[^0-9]/g, '');
    this.modelo.codigo = input.value;
  }

  formularioInvalido(): boolean {
    return this.nombreInvalido() ||
      this.apellidoInvalido() ||
      this.identificacionInvalida() ||
      this.codigoInvalido() ||
      this.correoInvalido() ||
      this.telefonoInvalido() ||
      !this.modelo.tipo_persona;
  }

  codigoInvalido(): boolean {
    return !this.modelo.codigo || !/^[0-9]+$/.test(this.modelo.codigo);
  }

  nombreInvalido(): boolean {
    return !this.modelo.nombre?.trim() || this.modelo.nombre.trim().length < 2 || !this.soloLetrasTexto(this.modelo.nombre);
  }

  apellidoInvalido(): boolean {
    return !this.modelo.apellido?.trim() || this.modelo.apellido.trim().length < 2 || !this.soloLetrasTexto(this.modelo.apellido);
  }

  identificacionInvalida(): boolean {
    return !this.modelo.identificacion || this.modelo.identificacion.length < 6 || this.modelo.identificacion.length > 15 || !/^[0-9]+$/.test(this.modelo.identificacion);
  }

  correoValido(valor: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor);
  }

  correoInvalido(): boolean {
    return !this.modelo.correo || !this.correoValido(this.modelo.correo);
  }

  telefonoInvalido(): boolean {
    if (!this.modelo.telefono) {
      return false;
    }
    return !/^[0-9]{0,15}$/.test(this.modelo.telefono);
  }

  soloLetrasTexto(valor: string): boolean {
    return /^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]+$/.test(valor.trim());
  }
}