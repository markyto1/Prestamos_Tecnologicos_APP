import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  template: `
    <div class="modal-backdrop" *ngIf="visible">
      <div class="modal-card">
        <h3 class="section-title">{{ title }}</h3>
        <p class="helper">{{ message }}</p>
        <div class="actions" style="justify-content: flex-end; margin-top: 1rem;">
          <button type="button" class="btn btn-ghost" (click)="cancel.emit()">Cancelar</button>
          <button type="button" class="btn btn-danger" (click)="confirm.emit()">{{ confirmLabel }}</button>
        </div>
      </div>
    </div>
  `,
})
export class ConfirmDialogComponent {
  @Input() visible = false;
  @Input() title = 'Confirmar acción';
  @Input() message = '¿Deseas continuar?';
  @Input() confirmLabel = 'Aceptar';

  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
}