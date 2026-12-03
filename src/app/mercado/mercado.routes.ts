import { Routes } from '@angular/router';

export const MERCADO_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./mercado.component').then((module) => module.MercadoComponent),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./producto-detalle.component').then(
        (module) => module.ProductoDetalleComponent,
      ),
  },
];
