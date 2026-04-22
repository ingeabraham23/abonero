import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import AgregarRegistro from "./components/AgregarRegistro";
import EditarRegistro from "./components/EditarRegistro";
import Visualizar from "./components/Visualizar";
import Acerca from "./components/Acerca";

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Visualizar />} />
        <Route path="/agregar" element={<AgregarRegistro />} />
        <Route path="/editar/:id" element={<EditarRegistro />} />
        <Route path="/acerca" element={<Acerca />} />
      </Routes>
    </Router>
  );
}

export default App;