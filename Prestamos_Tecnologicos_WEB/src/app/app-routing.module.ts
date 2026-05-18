import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'personas' },
  {
    path: 'personas',
    loadChildren: () => import('./modules/personas/personas.module').then((m) => m.PersonasModule),
  },
  {
    path: 'categorias',
    loadChildren: () => import('./modules/categorias/categorias.module').then((m) => m.CategoriasModule),
  },
  {
    path: 'equipos',
    loadChildren: () => import('./modules/equipos/equipos.module').then((m) => m.EquiposModule),
  },
  {
    path: 'prestamos',
    loadChildren: () => import('./modules/prestamos/prestamos.module').then((m) => m.PrestamosModule),
  },
  { path: '**', redirectTo: 'personas' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { useHash: false })],
  exports: [RouterModule],
})
export class AppRoutingModule {}