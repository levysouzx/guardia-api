import { BrowserRouter, Routes, Route } from "react-router-dom";
import { PrivateRoute } from "./PrivateRoute";
import Login from "../pages/Login/Login";
import ChamadosList from "../pages/Chamados/Listagem";
import ChamadoNovo from "../pages/Chamados/Add";
import ChamadoDetalhe from "../pages/Chamados/Detalhe";
export const AppRoutes = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Login />} />
      <Route element={<PrivateRoute />}>
        <Route path="/chamados" element={<ChamadosList />} />
        <Route path="/chamados/novo" element={<ChamadoNovo />} />
        <Route path="/chamados/:id" element={<ChamadoDetalhe />} />
        <Route
          path="/atendimentos"
          element={<div>Listagem de Atendimentos</div>}
        />
        <Route
          path="/atendimentos/novo"
          element={<div>Novo Atendimento</div>}
        />
        <Route
          path="/atendimentos/:id"
          element={<div>Detalhe Atendimento</div>}
        />
      </Route>
    </Routes>
  </BrowserRouter>
);
