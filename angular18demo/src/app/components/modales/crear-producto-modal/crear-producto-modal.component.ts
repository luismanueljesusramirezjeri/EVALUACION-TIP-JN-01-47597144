import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProductoService } from '../../../services/producto.service';
import { ProductoDTO } from '../../../models/producto.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-crear-producto-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './crear-producto-modal.component.html'
})
export class CrearProductoModalComponent {

  @Input() showModal = false;
  @Output() modalClosed = new EventEmitter<void>();
  @Output() productoCreado = new EventEmitter<void>();

  productoForm: FormGroup;
  savingProduct = false;
  error: string | null = null;

  constructor(
    private productoService: ProductoService,
    private fb: FormBuilder
  ) {
    this.productoForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3), Validators.pattern(/^[^0-9]*$/)]],
      descripcion: ['', [Validators.required, Validators.minLength(5)]],
      precio: [1.00, [Validators.required, Validators.min(0.01)]],
      cantidad: [1, [Validators.required, Validators.min(1)]]
    });
  }

  cerrarModal(): void {
    this.showModal = false;
    this.productoForm.reset({
      nombre: '',
      descripcion: '',
      precio: 1.00,
      cantidad: 1
    });
    this.error = null;
    this.modalClosed.emit();
  }

  async agregarProducto(): Promise<void> {
    if (this.productoForm.valid) {
      const result = await Swal.fire({
        title: '¿Crear nuevo producto?',
        text: `¿Está seguro de que desea crear el producto "${this.productoForm.get('nombre')?.value}"?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#28a745',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Sí, crear',
        cancelButtonText: 'Cancelar'
      });

      if (result.isConfirmed) {
        this.savingProduct = true;
        this.error = null;
        const nuevoProducto: ProductoDTO = this.productoForm.value;
        
        this.productoService.crearProducto(nuevoProducto).subscribe({
          next: (productoCreado) => {
            this.cerrarModal();
            this.savingProduct = false;
            this.productoCreado.emit();
            
            Swal.fire({
              title: '¡Producto creado!',
              text: 'El producto se ha creado correctamente',
              icon: 'success',
              timer: 2000,
              timerProgressBar: true,
              showConfirmButton: false
            });
          },
          error: (error) => {
            console.error('Error al crear producto:', error);
            this.error = 'Error al crear el producto. Verifique su conexión.';
            this.savingProduct = false;
            
            Swal.fire({
              title: 'Error',
              text: 'No se pudo crear el producto. Verifique su conexión.',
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
        if (fieldName === 'cantidad') return 'La cantidad debe ser mayor a 0';
        if (fieldName === 'precio') return 'El precio debe ser mayor a S/ 0.00';
        return `Valor mínimo ${field.errors['min'].min}`;
      }
    }
    return '';
  }
}
