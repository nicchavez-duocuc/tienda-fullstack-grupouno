package com.fullstack.productos.Controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.fullstack.productos.Service.ProductoService;
import com.fullstack.productos.model.Producto;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@Tag(name = "Productos", description = "Cat?logo de productos: lectura p?blica, gesti?n solo ADMIN")
@SecurityRequirement(name = "bearerAuth")
@RestController
@RequestMapping("/api/v1/productos")
public class ProductoController {

    private final ProductoService productoService;

    public ProductoController(ProductoService productoService) {
        this.productoService = productoService;
    }

    @Operation(summary = "Listar todos los productos (p?blico)")
    @GetMapping
    public List<Producto> listar() {
        return productoService.listarProductos();
    }

    @Operation(summary = "Buscar producto por c?digo (p?blico)")
    @GetMapping("/{codigo}")
    public ResponseEntity<Producto> buscar(@PathVariable String codigo) {
        return productoService.buscarPorCodigo(codigo)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @Operation(summary = "Crear producto (solo ADMIN)", description = "400 si el c?digo ya existe o la categor?a no existe")
    @PostMapping
    public ResponseEntity<Producto> crear(@Valid @RequestBody Producto producto) {
        return productoService.guardarProducto(producto)
                .map(p -> ResponseEntity.status(HttpStatus.CREATED).body(p))
                .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(
                        HttpStatus.CONFLICT, "El c?digo " + producto.getCodigo() + " ya existe."));
    }

    @Operation(summary = "Actualizar producto por c?digo (solo ADMIN)")
    @PutMapping("/{codigo}")
    public Producto actualizar(@PathVariable String codigo, @Valid @RequestBody Producto datos) {
        return productoService.actualizarProducto(codigo, datos);
    }

    @Operation(summary = "Eliminar producto por c?digo (solo ADMIN)", description = "Devuelve 409 si el producto est? en pedidos o rese?as")
    @DeleteMapping("/{codigo}")
    public ResponseEntity<Void> eliminar(@PathVariable String codigo) {
        productoService.eliminarProductoPorCodigo(codigo);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }
}
