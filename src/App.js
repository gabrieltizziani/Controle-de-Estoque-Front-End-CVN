import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar/Sidebar";
import PaginaInicial from "./Componentes/Pagina-Inicial/Pagina-Inicial";
import GerenciarProdutos from "./Componentes/Cadastro-Produto/Gerenciar-Produto";
import GerenciarFuncionario from "./Componentes/Cadastro-Funcionario/GerenciarFuncionario";
import GerenciarFornecedor from "./Componentes/Cadastro-Fornecedor/GerenciarFornecedor";
import QuantidadeProduto from "./Componentes/Quantidade-Produto/QuantidadeProduto";
import RealizarPedido from "./Componentes/Realizar-Pedido/RealizarPedido";
import RegistrarEntrada from "./Componentes/Registrar-Entrada/Registrar-Entrada";
import RegistrarSaida from "./Componentes/Registrar-Saida/Registrar-Saida";
import Relatorio from "./Componentes/Relatorio/Relatorio";
import Login from "./Componentes/Login/Login";
import PrivateRoute from "./PrivateRoute";
import { setAuthToken, setOnTokenExpired } from "./Componentes/Login/axiosInstance";

const AppContent = () => {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [sessionExpired, setSessionExpired] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  // Callback para token expirado
  useEffect(() => {
    setOnTokenExpired(() => {
      setToken(null);           // dispara logout
      setSessionExpired(true);  // exibe alerta
    });
  }, []);

  // Atualiza token e redirecionamento
  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token);
      setAuthToken(token);
      if (location.pathname === "/login") {
        navigate("/");
      }
    } else {
      localStorage.removeItem("token");
      setAuthToken(null);
      if (location.pathname !== "/login") {
        navigate("/login");
      }
    }
  }, [token, location.pathname, navigate]);

  const showSidebar = token && location.pathname !== "/login";

  const handleLoginSuccess = (newToken) => setToken(newToken);
  const handleLogout = () => setToken(null);

  return (
    <div style={{ display: "flex" }}>
      {showSidebar && <Sidebar onLogout={handleLogout} />}

      <div style={{ marginLeft: showSidebar ? "260px" : 0, flex: 1 }}>
        {/* Alerta de sessão expirada */}
        {sessionExpired && (
          <div style={{
            backgroundColor: '#f44336',
            color: 'white',
            padding: '10px',
            textAlign: 'center',
            fontWeight: 'bold'
          }}>
            Sessão expirada! Faça login novamente.
          </div>
        )}

        <Routes>
          <Route path="/login" element={<Login onLoginSuccess={handleLoginSuccess} />} />

          {/* Rotas protegidas */}
          <Route path="/" element={<PrivateRoute><PaginaInicial /></PrivateRoute>} />
          <Route path="/gerenciar-produto" element={<PrivateRoute><GerenciarProdutos /></PrivateRoute>} />
          <Route path="/gerenciar-funcionario" element={<PrivateRoute><GerenciarFuncionario /></PrivateRoute>} />
          <Route path="/gerenciar-fornecedor" element={<PrivateRoute><GerenciarFornecedor /></PrivateRoute>} />
          <Route path="/quantidade-produtos" element={<PrivateRoute><QuantidadeProduto /></PrivateRoute>} />
          <Route path="/realizar-pedido" element={<PrivateRoute><RealizarPedido /></PrivateRoute>} />
          <Route path="/registrar-entrada" element={<PrivateRoute><RegistrarEntrada /></PrivateRoute>} />
          <Route path="/registrar-saida" element={<PrivateRoute><RegistrarSaida /></PrivateRoute>} />
          <Route path="/relatorio" element={<PrivateRoute><Relatorio /></PrivateRoute>} />

          {/* Rota curinga */}
          <Route path="*" element={token ? <Navigate to="/" /> : <Navigate to="/login" />} />
        </Routes>
      </div>
    </div>
  );
};

const App = () => (
  <Router>
    <AppContent />
  </Router>
);

export default App;
