import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../../shared/shared.module';
import { PrestamosFormComponent } from './prestamos-form/prestamos-form.component';
import { PrestamosListComponent } from './prestamos-list/prestamos-list.component';

const routes: Routes = [
  { path: '', component: PrestamosListComponent },
  { path: 'nuevo', component: PrestamosFormComponent },
  { path: ':id/editar', component: PrestamosFormComponent },
];

@NgModule({
  declarations: [PrestamosListComponent, PrestamosFormComponent],
  imports: [CommonModule, FormsModule, SharedModule, RouterModule.forChild(routes)],
})
export class PrestamosModule {}