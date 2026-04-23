import { useEffect, useState, useRef } from "react";
import { db } from "../db/db";
import { useNavigate } from "react-router-dom";
import html2canvas from "html2canvas";
import "../styles/styles.css";

export default function Visualizar() {
    const [registros, setRegistros] = useState([]);
    const navigate = useNavigate();

    // refs dinámicos para cada tarjeta
    const cardRefs = useRef({});

    // argar registros + pagos
    useEffect(() => {
        const cargar = async () => {
            const regs = await db.registros.toArray();

            const datos = await Promise.all(
                regs.map(async (r) => {
                    let pagos = await db.pagos
                        .where("registroId")
                        .equals(r.id)
                        .toArray();

                    // ordenar pagos por fecha
                    pagos.sort((a, b) => new Date(a.fecha) - new Date(b.fecha));

                    const totalPagado = pagos.reduce((acc, p) => acc + p.monto, 0);
                    const restante = r.precio - totalPagado;

                    const estado =
                        totalPagado === 0
                            ? "pendiente"
                            : restante === 0
                                ? "completo"
                                : "proceso";

                    return {
                        ...r,
                        pagos,
                        totalPagado,
                        restante,
                        estado
                    };
                })
            );

            setRegistros(datos);
        };

        cargar();
    }, []);

    // 📸 descargar tarjeta como imagen
    const descargarImagen = async (id) => {
        const elemento = cardRefs.current[id];
        if (!elemento) return;

        const canvas = await html2canvas(elemento, {
            scale: 6,
            backgroundColor: "#ffffff"
        });

        const link = document.createElement("a");
        link.download = `cliente_${id}.png`;
        link.href = canvas.toDataURL();
        link.click();
    };

    const eliminarRegistro = async (id) => {
        const confirmar = window.confirm("¿Eliminar este registro y todos sus pagos?");
        if (!confirmar) return;

        // eliminar pagos relacionados
        const pagos = await db.pagos
            .where("registroId")
            .equals(id)
            .toArray();

        for (const p of pagos) {
            await db.pagos.delete(p.id);
        }

        // liminar registro
        await db.registros.delete(id);

        // recargar lista
        const nuevos = registros.filter((r) => r.id !== id);
        setRegistros(nuevos);
    };

    return (
        <div className="slider">
            {registros.map((r) => (
                <div key={r.id} className="card-container">

                    {/* SOLO esto se captura */}
                    <div
                        className="card"
                        ref={(el) => (cardRefs.current[r.id] = el)}
                    >
                        {/* ESTADO */}
                        <div className={`estado ${r.estado}`}>
                            {r.estado === "pendiente" && "Pendiente"}
                            {r.estado === "proceso" && "En proceso"}
                            {r.estado === "completo" && "Pagado"}
                        </div>

                        {/* DATOS */}
                        <table>
                            <tbody>
                                <tr className="datos"><td>Cliente:</td><td>{r.nombre}</td></tr>
                                <tr><td>Producto:</td><td>{r.producto}</td></tr>
                                <tr><td>Celular:</td><td>{r.celular || "no registrado"}</td></tr>
                                <tr><td>Direccion:</td><td>{r.direccion || "no registrado"}</td></tr>
                                <tr><td className="precio">Precio:</td><td className="precio">${r.precio}</td></tr>
                                <tr><td className="abonado">Pagado:</td><td className="abonado">${r.totalPagado}</td></tr>
                                <tr><td className="resta">Restante:</td><td className="resta">${r.restante}</td></tr>
                            </tbody>
                        </table>

                        {/* PAGOS */}
                        <div className="mini-pagos">
                            <strong>Pagos:</strong>

                            {r.pagos.length === 0 && <p>Sin pagos</p>}

                            {r.pagos.map((p, index) => (
                                <div key={p.id} className="mini-pago">
                                    {index + 1}. ${p.monto} -{" "}
                                    {new Date(p.fecha)
                                        .toLocaleDateString("es-MX", {
                                            weekday: "long",
                                            day: "numeric",
                                            month: "long",
                                            year: "numeric"
                                        })
                                        .replace(/,/g, "")
                                        .replace(/ de /g, " ")}
                                </div>
                            ))}
                            {/* © COPYRIGHT */}
                            <div className="copyright">
                                © {new Date().getFullYear()} @el.joyboy.de.chignautla
                            </div>
                        </div>
                    </div>

                    {/* BOTONES (FUERA del card) */}
                    <div className="card-buttons">
                        <button onClick={() => navigate(`/editar/${r.id}`)}>
                            Ver / Editar
                        </button>

                        <button onClick={() => descargarImagen(r.id)}>
                            Descargar
                        </button>

                        <button onClick={() => eliminarRegistro(r.id)}>
                            Eliminar
                        </button>
                    </div>

                </div>
            ))}
        </div>
    );
}