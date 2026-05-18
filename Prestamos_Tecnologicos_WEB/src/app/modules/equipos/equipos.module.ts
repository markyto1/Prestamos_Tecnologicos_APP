import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../../shared/shared.module';
import { EquiposFormComponent } from './equipos-form/equipos-form.component';
import { EquiposListComponent } from './equipos-list/equipos-list.component';

const routes: Routes = [
  { path: '', component: EquiposListComponent },
  { path: 'nuevo', component: EquiposFormComponent },
  { path: ':id/editar', component: EquiposFormComponent },
];

@NgModule({
  declarations: [EquiposListComponent, EquiposFormComponent],
  imports: [CommonModule, FormsModule, SharedModule, RouterModule.forChild(routes)],
})
export class EquiposModule {}