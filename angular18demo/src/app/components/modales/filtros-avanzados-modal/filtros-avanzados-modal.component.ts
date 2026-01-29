import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { FiltrosAvanzados } from '../../../models/producto.model';

@Component({
  selector: 'app-filtros-avanzados-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './filtros-avanzados-modal.component.html',
  styleUrl: './filtros-avanzados-modal.component.scss'
})
export class FiltrosAvanzadosModalComponent implements OnChanges {

  @Input() showModal = false;
  @Output() modalClosed = new EventEmitter<void>();
  @Output() filtrosAplicados = new EventEmitter<FiltrosAvanzados>();

  filtrosForm: FormGroup;
  filtrosActivos = false;

  constructor(private fb: FormBuilder) {
    this.filtrosForm = this.fb.group({
      id: [''],
      nombre: [''],
      descripcion: [''],
      precioMin: [null],
      precioMax: [null],
      stockMin: [null],
      stockMax: [null],
      estado: ['']
    });

    this.filtrosForm.valueChanges.subscribe(() => {
      this.verificarFiltrosActivos();
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['showModal'] && this.showModal) {
      this.verificarFiltrosActivos();
    }
  }

  cerrarModal(): void {
    this.showModal = false;
    this.modalClosed.emit();
  }

  aplicarFiltros(): void {
    const filtros: FiltrosAvanzados = this.filtrosForm.value;
    Object.keys(filtros).forEach(key => {
      if (filtros[key as keyof FiltrosAvanzados] === '' || filtros[key as keyof FiltrosAvanzados] === null) {
        delete filtros[key as keyof FiltrosAvanzados];
      }
    });
    
    this.filtrosAplicados.emit(filtros);
    this.cerrarModal();
  }

  limpiarFiltros(): void {
    this.filtrosForm.reset();
    this.verificarFiltrosActivos();
    this.filtrosAplicados.emit({});
  }

  private verificarFiltrosActivos(): void {
    const valores = this.filtrosForm.value;
    this.filtrosActivos = Object.values(valores).some(valor => 
      valor !== null && valor !== undefined && valor !== ''
    );
  }

  validarRangoPrecio(): boolean {
    const min = this.filtrosForm.get('precioMin')?.value;
    const max = this.filtrosForm.get('precioMax')?.value;
    return !min || !max || min <= max;
  }

  validarRangoStock(): boolean {
    const min = this.filtrosForm.get('stockMin')?.value;
    const max = this.filtrosForm.get('stockMax')?.value;
    return !min || !max || min <= max;
  }

  obtenerConteoFiltros(): number {
    const valores = this.filtrosForm.value;
    return Object.values(valores).filter(valor => 
      valor !== null && valor !== undefined && valor !== ''
    ).length;
  }
}
