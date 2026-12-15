package com.fullstack.productos.Controller;

import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.fullstack.productos.Service.AuthService;
import com.fullstack.productos.Service.PedidoService;
import com.fullstack.productos.dto.VentaVendedorDTO;
import com.fullstack.productos.model.DetallePedido;
import com.fullstack.productos.model.Pedido;
import com.fullstack.productos.model.Usuario;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;

// Pedidos (compras finalizadas) con sus detalles. Solo ADMIN y VENDEDOR (lectura).
@Tag(name = "Pedidos", description = "Pedidos y sus detalles (solo lectura, ADMIN y VENDEDOR)")
@SecurityRequirement(name = "bearerAuth")
@RestController
@RequestMapping("/api/v1/pedidos")
public class PedidoController {

    private final PedidoService pedidoService;
    private final AuthService authService;

    public PedidoController(PedidoService pedidoService, AuthService authService) {
        this.pedidoService = pedidoService;
        this.authService = authService;
    }

    @Operation(summary = "Listar todos los pedidos (compras)")
    @GetMapping
    public List<Pedido> listar() {
        return pedidoService.listarPedidos();
    }

    @Operation(summary = "Listar mis ventas confirmadas (vendedor autenticado)")
    @GetMapping("/mis-ventas")
    public List<VentaVendedorDTO> misVentas(Authentication autenticacion) {
        Usuario usuario = authService.entidadActual(autenticacion);
        return pedidoService.listarVentasPorVendedor(usuario.getId().intValue());
    }

    @Operation(summary = "Ver un pedido con sus detalles")
    @GetMapping("/{id}")
    public Pedido buscar(@PathVariable Long id) {
        return pedidoService.buscarPedidoConDetalles(id);
    }

    @Operation(summary = "Ver el detalle de una orden", description = "Los productos y cantidades que forman el pedido")
    @GetMapping("/{id}/detalle")
    public List<DetallePedido> detalle(@PathVariable Long id) {
        return pedidoService.listarDetalle(id);
    }
}
