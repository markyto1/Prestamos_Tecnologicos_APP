import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../../shared/shared.module';
import { PersonasFormComponent } from './personas-form/personas-form.component';
import { PersonasListComponent } from './personas-list/personas-list.component';

const routes: Routes = [
  { path: '', component: PersonasListComponent },
  { path: 'nuevo', component: PersonasFormComponent },
  { path: ':id/editar', component: PersonasFormComponent },
];

@NgModule({
  declarations: [PersonasListComponent, PersonasFormComponent],
  imports: [CommonModule, FormsModule, SharedModule, RouterModule.forChild(routes)],
})
export class PersonasModule {}