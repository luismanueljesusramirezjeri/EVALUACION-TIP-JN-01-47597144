import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductoService } from '../../services/producto.service';
import { ProductoDTO, Producto, FiltrosAvanzados, PaginatedResponse } from '../../models/producto.model';
import { CrearProductoModalComponent } from '../modales/crear-producto-modal/crear-producto-modal.component';
import { EditarProductoModalComponent } from '../modales/editar-producto-modal/editar-producto-modal.component';
import { VerProductoModalComponent } from '../modales/ver-producto-modal/ver-producto-modal.component';
import { FiltrosAvanzadosModalComponent } from '../modales/filtros-avanzados-modal/filtros-avanzados-modal.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-inventario-productos',
  standalone: true,
  imports: [CommonModule, FormsModule, CrearProductoModalComponent, EditarProductoModalComponent, VerProductoModalComponent, FiltrosAvanzadosModalComponent],
  templateUrl: './inventario-productos.component.html',
  styleUrl: './inventario-productos.component.scss'
})
export class InventarioProductosComponent implements OnInit {

  productos: Producto[] = [];
  productosFiltrados: Producto[] = [];
  loading = true;
  error: string | null = null;
  
  paginaActual = 0;
  totalPaginas = 0;
  totalElementos = 0;
  pageSize = 10;
  esUltimaPagina = false;
  esPrimeraPagina = true;
  
  terminoBusqueda = '';
  buscando = false;
  
  showCreateModal = false;
  showEditModal = false;
  showViewModal = false;
  showFiltrosModal = false;
  editingProduct: Producto | null = null;
  viewingProduct: Producto | null = null;
  
  filtrosActivados: FiltrosAvanzados = {};
  tienesFiltrosActivos = false;
  
  constructor(private productoService: ProductoService) {}

  ngOnInit(): void {
    this.cargarProductosPaginados();
  }

  cargarProductosPaginados(page: number = 0): void {
    this.loading = true;
    this.error = null;
    
    this.productoService.listarProductosPaginados(page).subscribe({
      next: (response: PaginatedResponse<Producto>) => {
        this.productos = response.content;
        this.productosFiltrados = [...this.productos];
        this.paginaActual = response.currentPage;
        this.totalPaginas = response.totalPages;
        this.totalElementos = response.totalElements;
        this.pageSize = response.size;
        this.esPrimeraPagina = response.first;
        this.esUltimaPagina = response.last;
        this.loading = false;
        
        if (this.tienesFiltrosActivos || this.terminoBusqueda) {
          this.filtrarProductos();
        }
      },
      error: (error) => {
        console.error('Error al cargar productos:', error);
        this.error = 'Error al cargar los productos. Verifique la conexión con el servidor.';
        this.loading = false;
      }
    });
  }

  irAPagina(pagina: number): void {
    if (pagina >= 0 && pagina < this.totalPaginas) {
      this.cargarProductosPaginados(pagina);
    }
  }

  paginaAnterior(): void {
    if (!this.esPrimeraPagina) {
      this.irAPagina(this.paginaActual - 1);
    }
  }

  paginaSiguiente(): void {
    if (!this.esUltimaPagina) {
      this.irAPagina(this.paginaActual + 1);
    }
  }

  getPaginasVisibles(): number[] {
    const paginas: number[] = [];
    const rango = 2;
    
    let inicio = Math.max(0, this.paginaActual - rango);
    let fin = Math.min(this.totalPaginas - 1, this.paginaActual + rango);
    
    if (this.paginaActual - rango < 0) {
      fin = Math.min(this.totalPaginas - 1, fin + (rango - this.paginaActual));
    }
    if (this.paginaActual + rango >= this.totalPaginas) {
      inicio = Math.max(0, inicio - (this.paginaActual + rango - this.totalPaginas + 1));
    }
    
    for (let i = inicio; i <= fin; i++) {
      paginas.push(i);
    }
    
    return paginas;
  }

  cargarProductos(): void {
    this.cargarProductosPaginados(this.paginaActual);
  }


  buscarProductos(): void {
    this.filtrarProductos();

    this.buscando = false;
  }

  limpiarBusqueda(): void {
    this.terminoBusqueda = '';
    this.filtrarProductos();
  }


  abrirModalNuevoProducto(): void {
    this.showCreateModal = true;
  }

  cerrarModalCrear(): void {
    this.showCreateModal = false;
  }

  onProductoCreado(): void {
    this.cargarProductos();
    this.buscarProductos();
  }


  abrirModalEditarProducto(producto: Producto): void {
    this.editingProduct = producto;
    this.showEditModal = true;
  }

  cerrarModalEditar(): void {
    this.showEditModal = false;
    this.editingProduct = null;
  }

  onProductoActualizado(): void {
    this.cargarProductos();
    this.buscarProductos();
  }


  abrirModalVerProducto(producto: Producto): void {
    this.viewingProduct = producto;
    this.showViewModal = true;
  }

  cerrarModalVer(): void {
    this.showViewModal = false;
    this.viewingProduct = null;
  }

  async eliminarProducto(producto: Producto): Promise<void> {
    const result = await Swal.fire({
      title: '¿Eliminar producto?',
      text: `¿Está seguro de que desea eliminar "${producto.nombre}"? Esta acción no se puede deshacer.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed && producto.id) {
      this.productoService.eliminarProducto(producto.id).subscribe({
        next: () => {
          this.cargarProductos();
          this.buscarProductos();
          
          Swal.fire({
            title: '¡Producto eliminado!',
            text: 'El producto se ha eliminado correctamente',
            icon: 'success',
            timer: 2000,
            timerProgressBar: true,
            showConfirmButton: false
          });
        },
        error: (error) => {
          console.error('Error al eliminar producto:', error);
          this.error = 'Error al eliminar el producto.';
          
          Swal.fire({
            title: 'Error',
            text: 'No se pudo eliminar el producto. Verifique su conexión.',
            icon: 'error'
          });
        }
      });
    }
  }

  getStockClass(stock: number): string {
    if (stock === 0) return 'text-danger fw-bold';
    if (stock <= 5) return 'text-warning fw-bold';
    return 'text-success';
  }

  getTotalProductos(): number {
    return this.productosFiltrados.length;
  }

  getProductosStockBajo(): number {
    return this.productosFiltrados.filter(p => (p.cantidad && p.cantidad <= 5 && p.cantidad > 0)).length;
  }

  getProductosSinStock(): number {
    return this.productosFiltrados.filter(p => !p.cantidad || p.cantidad === 0).length;
  }

  abrirModalFiltros(): void {
    this.showFiltrosModal = true;
  }

  cerrarModalFiltros(): void {
    this.showFiltrosModal = false;
  }

  aplicarFiltrosAvanzados(filtros: FiltrosAvanzados): void {
    this.filtrosActivados = filtros;
    this.tienesFiltrosActivos = Object.keys(filtros).length > 0;
    this.filtrarProductos();
    
    if (this.tienesFiltrosActivos) {
      Swal.fire({
        title: 'Filtros Aplicados',
        text: `Se aplicaron ${Object.keys(filtros).length} filtro(s). Mostrando ${this.productosFiltrados.length} producto(s).`,
        icon: 'success',
        timer: 2000,
        showConfirmButton: false,
        position: 'top-end',
        toast: true
      });
    }
  }

  private filtrarProductos(): void {
    let productosFiltrados = [...this.productos];

    if (this.terminoBusqueda) {
      const termino = this.terminoBusqueda.toLowerCase();
      productosFiltrados = productosFiltrados.filter(producto =>
        producto.nombre.toLowerCase().includes(termino)
      );
    }

    if (this.tienesFiltrosActivos) {
      productosFiltrados = this.aplicarFiltrosAvanzadosInternos(productosFiltrados);
    }

    this.productosFiltrados = productosFiltrados;
  }

  private aplicarFiltrosAvanzadosInternos(productos: Producto[]): Producto[] {
    return productos.filter(producto => {
      if (this.filtrosActivados.id) {
        if (!producto.id || producto.id.toString() !== this.filtrosActivados.id) return false;
      }

      if (this.filtrosActivados.nombre) {
        if (!producto.nombre.toLowerCase().includes(this.filtrosActivados.nombre.toLowerCase())) {
          return false;
        }
      }

      if (this.filtrosActivados.descripcion) {
        if (!producto.descripcion || !producto.descripcion.toLowerCase().includes(this.filtrosActivados.descripcion.toLowerCase())) {
          return false;
        }
      }


      if (this.filtrosActivados.precioMin !== undefined && this.filtrosActivados.precioMin !== null) {
        if (producto.precio < this.filtrosActivados.precioMin) return false;
      }

  
      if (this.filtrosActivados.precioMax !== undefined && this.filtrosActivados.precioMax !== null) {
        if (producto.precio > this.filtrosActivados.precioMax) return false;
      }


      if (this.filtrosActivados.stockMin !== undefined && this.filtrosActivados.stockMin !== null) {
        if (!producto.cantidad || producto.cantidad < this.filtrosActivados.stockMin) return false;
      }

      if (this.filtrosActivados.stockMax !== undefined && this.filtrosActivados.stockMax !== null) {
        if (!producto.cantidad || producto.cantidad > this.filtrosActivados.stockMax) return false;
      }

      return true;
    });
  }

  limpiarFiltrosAvanzados(): void {
    this.filtrosActivados = {};
    this.tienesFiltrosActivos = false;
    this.filtrarProductos();
    
    Swal.fire({
      title: 'Filtros Limpiados',
      text: 'Se han limpiado todos los filtros avanzados.',
      icon: 'info',
      timer: 1500,
      showConfirmButton: false,
      position: 'top-end',
      toast: true
    });
  }

  getContadorFiltrosActivos(): number {
    return Object.keys(this.filtrosActivados).length;
  }
}
