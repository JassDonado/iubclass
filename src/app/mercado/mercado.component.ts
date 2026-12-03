import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MercadoService } from './mercado.service';
import { Producto } from './models/producto.model';
import { nombreProductoEnEspanol } from './producto-traducciones';

@Component({
  selector: 'app-mercado',
  imports: [CurrencyPipe, FormsModule, RouterLink],
  templateUrl: './mercado.component.html',
  styleUrl: './mercado.component.css',
})
export class MercadoComponent {
  readonly mercado = inject(MercadoService);
  readonly modo = signal<'all' | 'search' | 'top'>('all');
  readonly resultadosRemotos = signal<Producto[] | null>(null);
  readonly productosVisibles = computed(
    () => this.resultadosRemotos() ?? this.mercado.productos(),
  );
  readonly cargandoLectura = signal(false);
  readonly errorLectura = signal<string | null>(null);
  readonly mensajeAccion = signal<string | null>(null);
  readonly errorAccion = signal<string | null>(null);

  terminoBusqueda = '';
  nuevoProducto = { title: '', price: 0, stock: 0 };

  nombreProducto = nombreProductoEnEspanol;

  readonly errorCargaInicial = computed(() => {
    const error = this.mercado.cargaInicial.error();
    return error ? this.mercado.mensajeDeError(error) : null;
  });

  buscar(): void {
    const termino = this.terminoBusqueda.trim();
    if (!termino) {
      this.cargarListadoCompleto();
      return;
    }

    this.iniciarLectura();
    this.mercado.buscarProductos(termino).subscribe({
      next: (respuesta) => {
        this.resultadosRemotos.set(respuesta.products);
        this.modo.set('search');
        this.cargandoLectura.set(false);
      },
      error: (error: unknown) => this.finalizarLecturaConError(error),
    });
  }

  mostrarTopTres(): void {
    this.iniciarLectura();
    this.mercado.ordenarPorPrecio(3).subscribe({
      next: (respuesta) => {
        this.resultadosRemotos.set(respuesta.products);
        this.modo.set('top');
        this.cargandoLectura.set(false);
      },
      error: (error: unknown) => this.finalizarLecturaConError(error),
    });
  }

  cargarListadoCompleto(): void {
    this.resultadosRemotos.set(null);
    this.modo.set('all');
    this.terminoBusqueda = '';
    this.errorLectura.set(null);
    this.mensajeAccion.set(null);
    this.errorAccion.set(null);
    this.mercado.recargarListado();
  }

  crearProducto(): void {
    this.errorAccion.set(null);
    this.mensajeAccion.set(null);
    this.mercado.crearProducto(this.nuevoProducto).subscribe({
      next: (producto) => {
        this.nuevoProducto = { title: '', price: 0, stock: 0 };
        this.terminoBusqueda = '';
        this.resultadosRemotos.set(null);
        this.modo.set('all');
        this.mensajeAccion.set(
          `"${this.nombreProducto(producto.title)}" se agregó al mercado.`,
        );
      },
      error: (error: unknown) =>
        this.errorAccion.set(this.mercado.mensajeDeError(error)),
    });
  }

  actualizarStock(producto: Producto, valor: string): void {
    const stock = Number(valor);
    if (!Number.isInteger(stock) || stock < 0) {
      this.errorAccion.set('El stock debe ser un número entero igual o mayor que cero.');
      return;
    }

    this.errorAccion.set(null);
    this.mensajeAccion.set(null);
    this.mercado.actualizarProducto(producto.id, { stock }).subscribe({
      next: (actualizado) => {
        this.actualizarResultadoRemoto(actualizado);
        this.mensajeAccion.set(
          `Stock de "${this.nombreProducto(actualizado.title)}" actualizado.`,
        );
      },
      error: (error: unknown) =>
        this.errorAccion.set(this.mercado.mensajeDeError(error)),
    });
  }

  eliminar(producto: Producto): void {
    this.errorAccion.set(null);
    this.mensajeAccion.set(null);
    this.mercado.eliminarProducto(producto.id).subscribe({
      next: (eliminado) => {
        if (eliminado.isDeleted) {
          this.resultadosRemotos.update((lista) =>
            lista?.filter((item) => item.id !== producto.id) ?? null,
          );
          this.mensajeAccion.set(
            `"${this.nombreProducto(producto.title)}" se eliminó del mercado.`,
          );
        }
      },
      error: (error: unknown) =>
        this.errorAccion.set(this.mercado.mensajeDeError(error)),
    });
  }

  private iniciarLectura(): void {
    this.cargandoLectura.set(true);
    this.errorLectura.set(null);
    this.errorAccion.set(null);
    this.mensajeAccion.set(null);
  }

  private finalizarLecturaConError(error: unknown): void {
    this.cargandoLectura.set(false);
    this.errorLectura.set(this.mercado.mensajeDeError(error));
  }

  private actualizarResultadoRemoto(producto: Producto): void {
    this.resultadosRemotos.update((lista) =>
      lista?.map((item) => (item.id === producto.id ? producto : item)) ?? null,
    );
  }
}
