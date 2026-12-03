import { CurrencyPipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { MercadoService } from './mercado.service';
import { Producto } from './models/producto.model';
import {
  nombreCategoriaEnEspanol,
  nombreProductoEnEspanol,
} from './producto-traducciones';

type ResultadoDetalle =
  | { kind: 'success'; producto: Producto }
  | { kind: 'error'; mensaje: string };

@Component({
  selector: 'app-producto-detalle',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './producto-detalle.component.html',
  styleUrl: './producto-detalle.component.css',
})
export class ProductoDetalleComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly mercado = inject(MercadoService);

  readonly cargando = signal(true);
  readonly producto = signal<Producto | null>(null);
  readonly error = signal<string | null>(null);
  readonly nombreProducto = nombreProductoEnEspanol;
  readonly nombreCategoria = nombreCategoriaEnEspanol;

  constructor() {
    this.route.paramMap
      .pipe(
        map((parametros) => Number(parametros.get('id'))),
        tap(() => {
          this.cargando.set(true);
          this.producto.set(null);
          this.error.set(null);
        }),
        switchMap((id) => {
          if (!Number.isInteger(id) || id < 1) {
            return of<ResultadoDetalle>({
              kind: 'error',
              mensaje: 'El identificador del producto no es válido.',
            });
          }

          return this.mercado.obtenerProducto(id).pipe(
            map(
              (producto): ResultadoDetalle => ({ kind: 'success', producto }),
            ),
            catchError((error: unknown) =>
              of<ResultadoDetalle>({
                kind: 'error',
                mensaje: this.mercado.mensajeDeError(error),
              }),
            ),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((resultado) => {
        this.cargando.set(false);
        if (resultado.kind === 'success') {
          this.producto.set(resultado.producto);
        } else {
          this.error.set(resultado.mensaje);
        }
      });
  }
}
