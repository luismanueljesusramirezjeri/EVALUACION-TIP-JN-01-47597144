import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProductoService } from '../../../services/producto.service';
import { ProductoDTO, Producto } from '../../../models/producto.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-editar-producto-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './editar-producto-modal.component.html'
})
export class EditarProductoModalComponent implements OnChanges {

  @Input() showModal = false;
  @Input() editingProduct: Producto | null = null;
  @Output() modalClosed = new EventEmitter<void>();
  @Output() productoActualizado = new EventEmitter<void>();

  productoForm: FormGroup;
  updatingProduct = false;
  error: string | null = null;

  constructor(
    private productoService: ProductoService,
    private fb: FormBuilder
  ) {
    this.productoForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3), Validators.pattern(/^[^0-9]*$/)]],
      descripcion: ['', [Validators.required, Validators.minLength(5)]],
      precio: [1.00, [Validators.required, Validators.min(0.01)]],
      cantidad: [0, [Validators.required, Validators.min(0)]]
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['editingProduct'] && this.editingProduct) {
      this.productoForm.patchValue({
        nombre: this.editingProduct.nombre || '',
        descripcion: this.editingProduct.descripcion || '',
        precio: this.editingProduct.precio || 1.00,
        cantidad: this.editingProduct.cantidad || 0
      });
      this.error = null;
    }
  }

  cerrarModal(): void {
    this.showModal = false;
    this.error = null;
    this.modalClosed.emit();
  }

  async actualizarProducto(): Promise<void> {
    if (this.productoForm.valid && this.editingProduct?.id) {
      const result = await Swal.fire({
        title: '¿Actualizar producto?',
        text: `¿Está seguro de que desea actualizar "${this.editingProduct.nombre}"?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Sí, actualizar',
        cancelButtonText: 'Cancelar'
      });

      if (result.isConfirmed) {
        this.updatingProduct = true;
        this.error = null;
        const productoActualizado: ProductoDTO = this.productoForm.value;
        
        this.productoService.actualizarProducto(this.editingProduct.id, productoActualizado).subscribe({
          next: (producto) => {
            this.cerrarModal();
            this.updatingProduct = false;
            this.productoActualizado.emit();
            
            Swal.fire({
              title: '¡Producto actualizado!',
              text: 'El producto se ha actualizado correctamente',
              icon: 'success',
              timer: 2000,
              timerProgressBar: true,
              showConfirmButton: false
            });
          },
          error: (error) => {
            console.error('Error al actualizar producto:', error);
            this.error = 'Error al actualizar el producto. Verifique su conexión.';
            this.updatingProduct = false;
            
            Swal.fire({
              title: 'Error',
              text: 'No se pudo actualizar el producto. Verifique su conexión.',
              icon: 'error'
            });
          }
        });
      }
    } else {
      Object.keys(this.productoForm.controls).forEach(key => {
        this.productoForm.get(key)?.markAsTouched();
      });
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.productoForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.productoForm.get(fieldName);
    if (field && field.errors) {
      if (field.errors['required']) return 'Este campo es requerido';
      if (field.errors['pattern']) return 'El nombre no debe contener números';
      if (field.errors['minlength']) {
        const requiredLength = field.errors['minlength'].requiredLength;
        const actualLength = field.errors['minlength'].actualLength;
        return `Mínimo ${requiredLength} caracteres (actual: ${actualLength})`;
      }
      if (field.errors['min']) {
        if (fieldName === 'cantidad') return 'La cantidad debe ser 0 o mayor';
        if (fieldName === 'precio') return 'El precio debe ser mayor a S/ 0.00';
        return `Valor mínimo ${field.errors['min'].min}`;
      }
    }
    return '';
  }
}
