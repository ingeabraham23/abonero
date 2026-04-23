import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { db } from "../db/db";
import "../styles/styles.css";

export default function EditarRegistro() {
    const { id } = useParams();

    const [registro, setRegistro] = useState(null);
    const [pagos, setPagos] = useState([]);
    const [nuevoPago, setNuevoPago] = useState("");
    const [fechasEditadas, setFechasEditadas] = useState({});

    // 🔥 CARGAR DATOS
    const cargar = async () => {
        const reg = await db.registros.get(Number(id));

        let pagosDB = await db.pagos
            .where("registroId")
            .equals(Number(id))
            .toArray();

        // ordenar por fecha
        pagosDB.sort((a, b) => new Date(a.fecha) - new Date(b.fecha));

        setRegistro(reg);
        setPagos(pagosDB);
    };

    useEffect(() => {
        const init = async () => {
            await cargar();
        };
        init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    // 🔥 cálculos
    const totalPagado = pagos.reduce((acc, p) => acc + p.monto, 0);
    const restante = registro ? registro.precio - totalPagado : 0;

    const estado =
        totalPagado === 0
            ? "pendiente"
            : restante === 0
                ? "completo"
                : "proceso";

    // 🔥 agregar pago
    const agregarPago = async () => {
        if (!nuevoPago) return;

        if (Number(nuevoPago) > restante) {
            alert("El pago excede lo restante");
            return;
        }

        await db.pagos.add({
            registroId: Number(id),
            monto: Number(nuevoPago),
            fecha: new Date()
        });

        setNuevoPago("");
        await cargar();
    };

    // 🔥 manejar cambio de fecha (sin guardar aún)
    const handleFechaChange = (idPago, nuevaFecha) => {
        setFechasEditadas({
            ...fechasEditadas,
            [idPago]: nuevaFecha
        });
    };

    // 🔥 guardar fecha
    const guardarFecha = async (idPago) => {
        const nuevaFecha = fechasEditadas[idPago];
        if (!nuevaFecha) return;

        await db.pagos.update(idPago, {
            fecha: new Date(nuevaFecha)
        });

        // limpiar estado de edición
        setFechasEditadas((prev) => {
            const copia = { ...prev };
            delete copia[idPago];
            return copia;
        });

        await cargar();
    };

    // 🔥 eliminar pago
    const eliminarPago = async (idPago) => {
        if (!window.confirm("¿Eliminar pago?")) return;

        await db.pagos.delete(idPago);
        await cargar();
    };

    if (!registro) return <div>Cargando...</div>;

    return (
        <div className="form">
            <h2>{registro.nombre}</h2>

            {/* 🎨 ESTADO */}
            <div className={`estado ${estado}`}>
                {estado === "pendiente" && "Pendiente"}
                {estado === "proceso" && "En proceso"}
                {estado === "completo" && "Pagado"}
            </div>

            <p><strong>Producto:</strong> {registro.producto}</p>
            <p><strong>Total:</strong> ${registro.precio}</p>
            <p><strong>Pagado:</strong> ${totalPagado}</p>
            <p><strong>Restante:</strong> ${restante}</p>

            {/* 💰 NUEVO PAGO */}
            <input
                type="number"
                placeholder="Nuevo pago"
                value={nuevoPago}
                onChange={(e) => setNuevoPago(e.target.value)}
            />

            <button onClick={agregarPago}>Agregar Pago</button>

            {/* 📜 HISTORIAL */}
            <h3>Historial de pagos</h3>

            <table className="tabla-pagos">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Monto</th>
                        <th>Fecha</th>
                        <th>Acciones</th>
                    </tr>
                </thead>

                <tbody>
                    {pagos.map((p, index) => (
                        <tr key={p.id}>
                            <td>{index + 1}</td>

                            <td>${p.monto}</td>

                            <td>
                                <input
                                    type="datetime-local"
                                    value={
                                        fechasEditadas[p.id] ??
                                        new Date(p.fecha).toISOString().slice(0, 16)
                                    }
                                    onChange={(e) =>
                                        handleFechaChange(p.id, e.target.value)
                                    }
                                />
                            </td>

                            <td>
                                <button className="boton-guardar"  onClick={() => guardarFecha(p.id)}>
                                    Guardar
                                </button>

                                <button className="boton-eliminar" onClick={() => eliminarPago(p.id)}>
                                    Eliminar
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}