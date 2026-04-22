import { useState } from "react";
import { db } from "../db/db";

export default function AgregarRegistro() {
    const [form, setForm] = useState({
        nombre: "",
        celular: "",
        direccion: "",
        producto: "",
        precio: "",
        enganche: ""
    });

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const guardar = async () => {
        const id = await db.registros.add({
            ...form,
            precio: Number(form.precio),
            enganche: Number(form.enganche)
        });

        // guardar enganche como primer pago
        await db.pagos.add({
            registroId: id,
            monto: Number(form.enganche),
            fecha: new Date()
        });

        alert("Registro guardado");
    };

    return (
        <div className="form">
            <h2>Nuevo Registro</h2>

            <input name="nombre" placeholder="Nombre" onChange={handleChange} />
            <input name="celular" placeholder="Celular" onChange={handleChange} />
            <input name="direccion" placeholder="Dirección" onChange={handleChange} />
            <input name="producto" placeholder="Producto" onChange={handleChange} />
            <input name="precio" placeholder="Precio" onChange={handleChange} />
            <input name="enganche" placeholder="Enganche" onChange={handleChange} />

            <button onClick={guardar}>Guardar</button>
        </div>
    );
}