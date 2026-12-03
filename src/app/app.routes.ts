import { Routes } from '@angular/router';
import { Tablero } from './tablero/tablero';
import { Acerca } from './acerca/acerca';
import { S03 } from './s03/s03';
import { Frutas } from './frutas/frutas.component';
import { Taller02 } from './taller02/taller02';
import { Pedido } from './taller03/pedido';

export const routes: Routes = [
  { path: '', redirectTo: 'mercado', pathMatch: 'full' },
  {
    path: 'mercado',
    loadChildren: () =>
      import('./mercado/mercado.routes').then((module) => module.MERCADO_ROUTES),
  },
  { path: 'tablero', component: Tablero },
  { path: 'taller01', component: Frutas },
  { path: 'taller02', component: Taller02 },
  { path: 'taller03', component: Pedido },
  { path: 's03', component: S03 },
  { path: 'acerca', component: Acerca },
  { path: '**', redirectTo: 'mercado' },
];
