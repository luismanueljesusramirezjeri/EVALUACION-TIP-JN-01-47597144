package productoLuis.demo.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import productoLuis.demo.dtos.PaginatedResponse;
import productoLuis.demo.dtos.ProductoDTO;
import productoLuis.demo.exception.BusinessException;
import productoLuis.demo.models.Producto;
import productoLuis.demo.pagination.PaginacionService;
import productoLuis.demo.repository.ProductoRepository;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductoService {

    private final ProductoRepository productoRepository;
    private final PaginacionService paginacionService;

    public List<ProductoDTO> listarTodosLosProductos() {
        return productoRepository.findAll()
                .stream()
                .map(this::convertirProductoADTO)
                .collect(Collectors.toList());
    }

    public PaginatedResponse<ProductoDTO> listarProductosPaginados(Integer page) {
        Pageable pageable = paginacionService.crearPageable(page);
        Page<Producto> productosPage = productoRepository.findAll(pageable);

        List<ProductoDTO> productosDTO = productosPage.getContent()
                .stream()
                .map(this::convertirProductoADTO)
                .collect(Collectors.toList());

        return new PaginatedResponse<>(
                productosDTO,
                productosPage.getNumber(),
                productosPage.getTotalPages(),
                productosPage.getTotalElements(),
                productosPage.getSize(),
                productosPage.isFirst(),
                productosPage.isLast()
        );
    }


    public ProductoDTO guardarNuevoProducto(ProductoDTO productoDTO) {
        validarProducto(productoDTO);

        Producto nuevoProducto = new Producto(
                productoDTO.getNombre(),
                productoDTO.getDescripcion(),
                productoDTO.getCantidad(),
                productoDTO.getPrecio()
        );

        return convertirProductoADTO(productoRepository.save(nuevoProducto));
    }

    public ProductoDTO actualizarProductoExistente(Long id, ProductoDTO productoDTO) {
        if (id == null || id <= 0) {
            throw new BusinessException("El ID del producto debe ser un número positivo");
        }

        validarProducto(productoDTO);

        Producto productoExistente = productoRepository.findById(id)
                .orElseThrow(() -> new BusinessException("Producto no encontrado con ID: " + id));

        productoExistente.setNombre(productoDTO.getNombre());
        productoExistente.setDescripcion(productoDTO.getDescripcion());
        productoExistente.setCantidad(productoDTO.getCantidad());
        productoExistente.setPrecio(productoDTO.getPrecio());

        return convertirProductoADTO(productoRepository.save(productoExistente));
    }

    public void eliminarProducto(Long id) {
        if (id == null || id <= 0) {
            throw new BusinessException("El ID del producto debe ser un número positivo");
        }

        if (!productoRepository.existsById(id)) {
            throw new BusinessException("No se puede eliminar: Producto no encontrado con ID: " + id);
        }
        productoRepository.deleteById(id);
    }

    private void validarProducto(ProductoDTO productoDTO) {
        if (productoDTO == null) {
            throw new BusinessException("Los datos del producto no pueden ser nulos");
        }

        if (productoDTO.getNombre() == null || productoDTO.getNombre().trim().isEmpty()) {
            throw new BusinessException("El nombre del producto es obligatorio");
        }

        if (productoDTO.getDescripcion() == null || productoDTO.getDescripcion().trim().isEmpty()) {
            throw new BusinessException("La descripción del producto es obligatoria");
        }

        if (productoDTO.getCantidad() == null || productoDTO.getCantidad() < 0) {
            throw new BusinessException("La cantidad debe ser mayor o igual a 0");
        }

        if (productoDTO.getPrecio() == null || productoDTO.getPrecio() <= 0) {
            throw new BusinessException("El precio debe ser mayor a 0");
        }
    }

    private ProductoDTO convertirProductoADTO(Producto producto) {
        return new ProductoDTO(
                producto.getId(),
                producto.getNombre(),
                producto.getDescripcion(),
                producto.getCantidad(),
                producto.getPrecio()
        );
    }

    private Producto convertirDTOAProducto(ProductoDTO productoDTO) {
        return productoDTO.getId() != null
                ? new Producto(
                    productoDTO.getId(),
                    productoDTO.getNombre(),
                    productoDTO.getDescripcion(),
                    productoDTO.getCantidad(),
                    productoDTO.getPrecio()
                )
                : new Producto(
                    productoDTO.getNombre(),
                    productoDTO.getDescripcion(),
                    productoDTO.getCantidad(),
                    productoDTO.getPrecio()
                );
    }
}
