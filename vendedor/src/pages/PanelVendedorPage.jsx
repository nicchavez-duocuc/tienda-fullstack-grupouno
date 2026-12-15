import { useEffect, useMemo, useState } from "react";
import {
    peticionVendedor,
    ErrorSesionVendedor,
    redirigirLoginVendedor,
    obtenerTokenVendedor,
    obtenerUsuarioVendedor,
    cerrarSesionVendedor
} from "../VendedorApi.jsx";

export default function PanelVendedorPage() {
    const [usuario, setUsuario] = useState(null);
    const [pestana, setPestana] = useState("productos");
    const [productos, setProductos] = useState([]);
    const [ventas, setVentas] = useState([]);
    const [filtro, setFiltro] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const token = obtenerTokenVendedor();
        const user = obtenerUsuarioVendedor();

        if (!token || !user || (user.rol !== "VENDEDOR" && user.rol !== "ADMIN")) {
            redirigirLoginVendedor("Acceso restringido. Inicia sesi?n con una cuenta de rol VENDEDOR.");
            return;
        }

        setUsuario(user);
        cargarDatosVendedor();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    async function cargarDatosVendedor() {
        // VENDEDOR: solo consulta (feedback 2.2). No se env?an IDs por URL;
        // el backend identifica al vendedor por el JWT (feedback 2.3).
        const [resProd, resVentas] = await Promise.allSettled([
            peticionVendedor("/productos"),
            peticionVendedor("/pedidos/mis-ventas")
        ]);

        for (const res of [resProd, resVentas]) {
            if (res.status === "rejected" && res.reason instanceof ErrorSesionVendedor) {
                redirigirLoginVendedor("Tu sesi?n expir? o tu rol ya no tiene permisos de VENDEDOR.");
                return;
            }
        }

        if (resProd.status === "fulfilled") {
            setProductos(resProd.value || []);
        } else {
            setError("Error cargando productos: " + (resProd.reason?.message || ""));
        }

        if (resVentas.status === "fulfilled") {
            setVentas(resVentas.value || []);
        } else {
            // Si el rol no tiene ventas asociadas o el endpoint responde vac?o, no bloquear la vista.
            setVentas([]);
        }
    }

    const productosFiltrados = useMemo(() => {
        const q = filtro.toLowerCase();
        return productos.filter(
            (p) =>
                (p.nombre || "").toLowerCase().includes(q) ||
                (p.codigo || "").toLowerCase().includes(q)
        );
    }, [productos, filtro]);

    const ventasFiltradas = useMemo(() => {
        const q = filtro.toLowerCase();
        return ventas.filter(
            (v) =>
                (v.productoNombre || "").toLowerCase().includes(q) ||
                (v.compradorNombre || "").toLowerCase().includes(q) ||
                (v.compradorCorreo || "").toLowerCase().includes(q)
        );
    }, [ventas, filtro]);

    const totalIngresos = useMemo(() => {
        return ventas.reduce((acc, v) => acc + Number(v.precioUnitario) * Number(v.cantidad), 0);
    }, [ventas]);

    if (!usuario) return null;

    return (
        <>
            <div className="container">
                <div className="topbar">
                    <div>
                        <h1>Panel de Vendedor</h1>
                        <small>
                            Conectado como <b>{usuario.apodo || usuario.nombre}</b> ({usuario.correo}) - Rol:{" "}
                            <b>{usuario.rol}</b>
                        </small>
                        <p style={{ marginTop: "8px", color: "#555" }}>
                            Vista de consulta: puedes revisar productos y las compras realizadas por clientes.
                        </p>
                    </div>
                    <div className="topbar-actions">
                        <button
                            className="btn btn-secondary"
                            onClick={() => (window.location.href = "../visualizacion_productos/index.html")}
                        >
                            Ir a la Tienda
                        </button>
                        <button className="btn btn-danger" onClick={cerrarSesionVendedor}>
                            Cerrar Sesi?n
                        </button>
                    </div>
                </div>

                <div className="resumen-grid">
                    <div className="resumen-card">
                        <span>Productos disponibles (cat?logo)</span>
                        <strong>{productos.length}</strong>
                    </div>
                    <div className="resumen-card">
                        <span>Compras de clientes</span>
                        <strong>{ventas.length}</strong>
                    </div>
                    <div className="resumen-card">
                        <span>Total vendido</span>
                        <strong>${totalIngresos.toLocaleString("es-CL")}</strong>
                    </div>
                </div>

                <div className="tabs">
                    <button
                        className={`tab-btn ${pestana === "productos" ? "active" : ""}`}
                        onClick={() => {
                            setPestana("productos");
                            setFiltro("");
                        }}
                    >
                        Productos ({productos.length})
                    </button>
                    <button
                        className={`tab-btn ${pestana === "ventas" ? "active" : ""}`}
                        onClick={() => {
                            setPestana("ventas");
                            setFiltro("");
                        }}
                    >
                        Compras de clientes ({ventas.length})
                    </button>
                </div>

                {error && <p style={{ color: "#dc3545", fontWeight: "bold" }}>{error}</p>}

                <div
                    style={{
                        marginBottom: "15px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "10px"
                    }}
                >
                    <input
                        type="text"
                        value={filtro}
                        onChange={(e) => setFiltro(e.target.value)}
                        placeholder={
                            pestana === "productos"
                                ? "Buscar producto por nombre o c?digo..."
                                : "Buscar por producto, cliente o correo..."
                        }
                        style={{ width: "350px", margin: 0 }}
                    />
                </div>

                {pestana === "productos" && (
                    <table>
                        <thead>
                            <tr>
                                <th>C?digo</th>
                                <th>Imagen</th>
                                <th>Nombre</th>
                                <th>Categor?a</th>
                                <th>Precio</th>
                                <th>Stock</th>
                                <th>Estado</th>
                            </tr>
                        </thead>
                        <tbody>
                            {productosFiltrados.length === 0 ? (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: "center", padding: "20px" }}>
                                        No hay productos para mostrar.
                                    </td>
                                </tr>
                            ) : (
                                productosFiltrados.map((p) => (
                                    <tr key={p.codigo}>
                                        <td><b>{p.codigo}</b></td>
                                        <td>
                                            <img
                                                src={p.imagen}
                                                alt={p.nombre}
                                                onError={(e) => {
                                                    e.currentTarget.src = "https://via.placeholder.com/45";
                                                }}
                                            />
                                        </td>
                                        <td>{p.nombre}</td>
                                        <td>{p.categoria ? p.categoria.nombre : "-"}</td>
                                        <td>${Number(p.precio).toLocaleString("es-CL")}</td>
                                        <td>{p.stock}</td>
                                        <td>{p.estado || "DISPONIBLE"}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}

                {pestana === "ventas" && (
                    <table>
                        <thead>
                            <tr>
                                <th>Pedido #</th>
                                <th>Fecha</th>
                                <th>Producto comprado</th>
                                <th>Cantidad</th>
                                <th>Total</th>
                                <th>Cliente</th>
                                <th>Correo cliente</th>
                                <th>Estado pedido</th>
                            </tr>
                        </thead>
                        <tbody>
                            {ventasFiltradas.length === 0 ? (
                                <tr>
                                    <td colSpan="8" style={{ textAlign: "center", padding: "20px" }}>
                                        A?n no hay compras registradas.
                                    </td>
                                </tr>
                            ) : (
                                ventasFiltradas.map((v, idx) => (
                                    <tr key={`${v.pedidoId}-${v.productoCodigo}-${idx}`}>
                                        <td><b>#{v.pedidoId}</b></td>
                                        <td>{v.fechaCompra ? new Date(v.fechaCompra).toLocaleString("es-CL") : "-"}</td>
                                        <td>{v.productoNombre} <small>({v.productoCodigo})</small></td>
                                        <td>{v.cantidad}</td>
                                        <td><b>${(Number(v.precioUnitario) * Number(v.cantidad)).toLocaleString("es-CL")}</b></td>
                                        <td>{v.compradorNombre}</td>
                                        <td>{v.compradorCorreo}</td>
                                        <td>{v.estadoPedido}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </>
    );
}
