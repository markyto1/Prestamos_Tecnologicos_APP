import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../../shared/shared.module';
import { CategoriasFormComponent } from './categorias-form/categorias-form.component';
import { CategoriasListComponent } from './categorias-list/categorias-list.component';

const routes: Routes = [
  { path: '', component: CategoriasListComponent },
  { path: 'nuevo', component: CategoriasFormComponent },
  { path: ':id/editar', component: CategoriasFormComponent },
];

@NgModule({
  declarations: [CategoriasListComponent, CategoriasFormComponent],
  imports: [CommonModule, FormsModule, SharedModule, RouterModule.forChild(routes)],
})
export class CategoriasModule {}