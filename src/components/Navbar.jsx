import { Link } from "react-router-dom";
import "../styles/styles.css";

export default function Navbar() {
    return (
        <nav className="navbar">
            <Link to="/">Visualizar</Link>
            <Link to="/agregar">Agregar</Link>
            <Link to="/acerca">Acerca</Link>
        </nav>
    );
}