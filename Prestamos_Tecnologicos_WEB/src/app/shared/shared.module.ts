import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { ConfirmDialogComponent } from './components/confirm-dialog/confirm-dialog.component';
import { NavbarComponent } from './components/navbar/navbar.component';

@NgModule({
  declarations: [NavbarComponent, ConfirmDialogComponent],
  imports: [CommonModule, RouterModule],
  exports: [NavbarComponent, ConfirmDialogComponent],
})
export class SharedModule {}