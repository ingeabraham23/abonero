import Dexie from "dexie";

export const db = new Dexie("AbonosDB");

db.version(1).stores({
    registros: "++id, nombre, celular, direccion, producto, precio, enganche",
    pagos: "++id, registroId, monto, fecha"
});