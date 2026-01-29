import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Producto } from '../../../models/producto.model';

@Component({
  selector: 'app-ver-producto-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ver-producto-modal.component.html',
  styleUrl: './ver-producto-modal.component.scss'
})
export class VerProductoModalComponent {

  @Input() showModal = false;
  @Input() producto: Producto | null = null;
  @Output() modalClosed = new EventEmitter<void>();

  cerrarModal(): void {
    this.showModal = false;
    this.modalClosed.emit();
  }

  getStockInfo(stock: number): { class: string; text: string; icon: string } {
    if (stock === 0) {
      return { class: 'danger', text: 'Sin stock', icon: 'exclamation-triangle' };
    } else if (stock <= 5) {
      return { class: 'warning', text: 'Stock bajo', icon: 'exclamation-circle' };
    } else {
      return { class: 'success', text: 'Stock disponible', icon: 'check-circle' };
    }
  }

  getValorTotal(): number {
    if (this.producto?.precio && this.producto?.cantidad) {
      return this.producto.precio * this.producto.cantidad;
    }
    return 0;
  }

}
