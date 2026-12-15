// PÁGINA: CarritoPage
// La página completa del carrito. Conecta el carrito (useCarrito) y el modal
// (useModalConfirmacion) con las piezas visuales. Acá viven las dos
// decisiones propias de esta página: qué pasa al "Vaciar Carrito" y qué pasa
// al "Proceder al Pago" (reemplazan a vaciarCarrito() y procederPago() del
// script original).

import { useCarrito } from "../hooks/useCarrito.jsx";
import { useModalConfirmacion } from "../hooks/useModalConfirmacion.jsx";
import PlantillaCarrito from "../components/templates/PlantillaCarrito.jsx";
import EncabezadoCarrito from "../components/organisms/EncabezadoCarrito.jsx";
import ListaCarrito from "../components/organisms/ListaCarrito.jsx";
import ResumenCarrito from "../components/organisms/ResumenCarrito.jsx";
import ModalConfirmacion from "../components/organisms/ModalConfirmacion.jsx";

export default function CarritoPage() {
    const { items, total, esDuoc, sinSesion, aumentarCantidad, disminuirCantidad, eliminarDelCarrito, limpiarCarrito, finalizarCompra } =
        useCarrito();
    const { modal, abrirModal, cerrarModal, confirmarModal } = useModalConfirmacion();

    function vaciarCarrito() {
        if (items.length === 0) {
            abrirModal({
                mensaje: "Tu carrito ya está vacío. ¡Ve a la tienda a buscar algo genial!",
                icono: "🛒",
                textoBoton: "Entendido",
                colorFondo: "#1E90FF",
                colorTexto: "white",
                esAlerta: true,
                accion: null
            });
            return;
        }

        abrirModal({
            mensaje: "¿Confirmas que quieres vaciar tu carro de compras?",
            icono: "⚠️",
            textoBoton: "Vaciar Carrito",
            colorFondo: "#ff3333",
            colorTexto: "white",
            esAlerta: false,
            accion: limpiarCarrito
        });
    }

    function procederPago() {
        if (items.length === 0) {
            abrirModal({
                mensaje: "No tienes productos en tu carrito. Agrega algunos antes de comprar.",
                icono: "??",
                textoBoton: "Entendido",
                colorFondo: "#1E90FF",
                colorTexto: "white",
                esAlerta: true,
                accion: null
            });
            return;
        }

        abrirModal({
            mensaje: "?Confirmas que deseas finalizar la compra de tus productos?",
            icono: "??",
            textoBoton: "Confirmar compra",
            colorFondo: "#39FF14",
            colorTexto: "black",
            esAlerta: false,
            accion: async () => {
                try {
                    const pedido = await finalizarCompra();
                    const totalConfirmado = Number(pedido?.total ?? total).toLocaleString("es-CL");
                    const idPedido = pedido?.id ? ` #${pedido.id}` : "";
                    abrirModal({
                        mensaje: `Pedido confirmado${idPedido}. Total registrado: $${totalConfirmado} CLP. Gracias por elegir LEVEL-UP GAMER.`,
                        icono: "?",
                        textoBoton: "Genial",
                        colorFondo: "#39FF14",
                        colorTexto: "black",
                        esAlerta: true,
                        accion: null
                    });
                } catch (error) {
                    alert(error.mensaje || "No se pudo procesar la compra.");
                }
            }
        });
    }

    return (
        <PlantillaCarrito
            encabezado={<EncabezadoCarrito />}
            titulo="Tu Carrito de Compras 🛒"
            lista={
                <>
                    {/* Sin sesión el carrito de la BD no es accesible: decirlo
                        en vez de mostrar el "carrito vacío" de siempre */}
                    {sinSesion && (
                        <p style={{ textAlign: "center", padding: 20, fontWeight: "bold" }}>
                            Inicia sesión para ver tu carrito de compras.{" "}
                            <a href="../Login/Inicio_Sesion.html">Ir a iniciar sesión</a>
                        </p>
                    )}
                    <ListaCarrito
                        items={items}
                        esDuoc={esDuoc}
                        onAumentar={aumentarCantidad}
                        onDisminuir={disminuirCantidad}
                        onEliminar={eliminarDelCarrito}
                    />
                </>
            }
            resumen={<ResumenCarrito total={total} onVaciar={vaciarCarrito} onPagar={procederPago} />}
            modal={<ModalConfirmacion modal={modal} onCerrar={cerrarModal} onConfirmar={confirmarModal} />}
        />
    );
}
