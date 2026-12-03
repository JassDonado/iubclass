import { HttpClient, HttpErrorResponse, HttpParams, httpResource } from '@angular/common/http';
import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { Observable, catchError, map, tap, throwError } from 'rxjs';
import {
  Producto,
  ProductoEliminado,
  ProductosResponse,
} from './models/producto.model';
import { PRECIOS_ABARROTES_COP } from './precios-abarrotes-cop';
import { terminoBusquedaEnApi } from './producto-traducciones';

@Injectable({ providedIn: 'root' })
export class MercadoService {
  private readonly http = inject(HttpClient);
  private readonly BASE_URL = 'https://dummyjson.com/products';

  readonly productos = signal<Producto[]>([]);
  readonly productosPorReponer = computed(
    () => this.productos().filter((producto) => producto.stock < 10).length,
  );

  readonly cargaInicial = httpResource<ProductosResponse>(
    () => `${this.BASE_URL}/category/groceries?limit=0&select=title,price,stock`,
  );

  constructor() {
    effect(() => {
      if (this.cargaInicial.hasValue()) {
        this.productos.set(
          this.cargaInicial.value().products.map((producto) =>
            this.asignarPrecioCop(producto),
          ),
        );
      }
    });
  }

  buscarProductos(termino: string): Observable<ProductosResponse> {
    const params = new HttpParams().set('q', terminoBusquedaEnApi(termino));
    return this.http
      .get<ProductosResponse>(`${this.BASE_URL}/search`, { params })
      .pipe(
        map((respuesta) => this.asignarPreciosCop(respuesta)),
        catchError((error: HttpErrorResponse) => this.manejarError(error)),
      );
  }

  ordenarPorPrecio(limite: number): Observable<ProductosResponse> {
    const params = new HttpParams()
      .set('sortBy', 'price')
      .set('order', 'desc')
      .set('limit', limite);
    return this.http
      .get<ProductosResponse>(`${this.BASE_URL}/category/groceries`, { params })
      .pipe(
        map((respuesta) => this.asignarPreciosCop(respuesta)),
        catchError((error: HttpErrorResponse) => this.manejarError(error)),
      );
  }

  obtenerProducto(id: number): Observable<Producto> {
    return this.http
      .get<Producto>(`${this.BASE_URL}/${id}`)
      .pipe(
        map((producto) => this.asignarPrecioCop(producto)),
        catchError((error: HttpErrorResponse) => this.manejarError(error)),
      );
  }

  crearProducto(
    datos: Pick<Producto, 'title' | 'price' | 'stock'>,
  ): Observable<Producto> {
    const body = { ...datos, category: 'groceries' };
    return this.http.post<Producto>(`${this.BASE_URL}/add`, body).pipe(
      catchError((error: HttpErrorResponse) => this.manejarError(error)),
      tap((producto) => {
        this.productos.update((lista) => [producto, ...lista]);
      }),
    );
  }

  actualizarProducto(
    id: number,
    cambios: Partial<Pick<Producto, 'stock' | 'price'>>,
  ): Observable<Producto> {
    return this.http.patch<Producto>(`${this.BASE_URL}/${id}`, cambios).pipe(
      catchError((error: HttpErrorResponse) => this.manejarError(error)),
      tap((actualizado) => {
        this.productos.update((lista) =>
          lista.map((producto) =>
            producto.id === id
              ? { ...producto, ...actualizado, price: cambios.price ?? producto.price }
              : producto,
          ),
        );
      }),
    );
  }

  eliminarProducto(id: number): Observable<ProductoEliminado> {
    return this.http
      .delete<ProductoEliminado>(`${this.BASE_URL}/${id}`)
      .pipe(
        catchError((error: HttpErrorResponse) => this.manejarError(error)),
        tap((eliminado) => {
          if (eliminado.isDeleted) {
            this.productos.update((lista) =>
              lista.filter((producto) => producto.id !== id),
            );
          }
        }),
      );
  }

  recargarListado(): void {
    void this.cargaInicial.reload();
  }

  private asignarPreciosCop(respuesta: ProductosResponse): ProductosResponse {
    return {
      ...respuesta,
      products: respuesta.products.map((producto) =>
        this.asignarPrecioCop(producto),
      ),
    };
  }

  private asignarPrecioCop(producto: Producto): Producto {
    const precioCop = PRECIOS_ABARROTES_COP[producto.id];
    return precioCop === undefined ? producto : { ...producto, price: precioCop };
  }

  mensajeDeError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return 'No hay conexión o el servidor no está disponible. Inténtalo de nuevo.';
      }

      if (error.status === 404) {
        const body: unknown = error.error;
        if (
          typeof body === 'object' &&
          body !== null &&
          'message' in body &&
          typeof body.message === 'string'
        ) {
          return body.message;
        }
        return 'No se encontró el producto solicitado.';
      }

      if (error.status >= 500) {
        return 'Ocurrió un error interno del servidor. Inténtalo más tarde.';
      }
    }

    return error instanceof Error
      ? error.message
      : 'Ocurrió un error inesperado. Inténtalo de nuevo.';
  }

  private manejarError(error: HttpErrorResponse): Observable<never> {
    return throwError(() => new Error(this.mensajeDeError(error)));
  }
}
