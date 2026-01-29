import { Component, ViewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { InventarioProductosComponent } from './components/inventario-productos/inventario-productos.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, InventarioProductosComponent],
  templateUrl: './app.component.html'
})
export class AppComponent {
  
  @ViewChild(InventarioProductosComponent) inventarioComponent!: InventarioProductosComponent;

  abrirModalCrearProducto(): void {
    if (this.inventarioComponent) {
      this.inventarioComponent.abrirModalNuevoProducto();
    }
  }

  abrirModalFiltros(): void {
    if (this.inventarioComponent) {
      this.inventarioComponent.abrirModalFiltros();
    }
  }
}
