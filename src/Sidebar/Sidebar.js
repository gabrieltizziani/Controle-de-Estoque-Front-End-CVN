import { Link } from 'react-router-dom';
import { FaHome, FaBox, FaUser, FaTruck, FaSignInAlt, FaSignOutAlt, FaFileAlt, FaList, FaShoppingCart, FaPowerOff } from 'react-icons/fa';
import './Sidebar.css'
const Sidebar = ({ onLogout }) => {
  return (
    <div className="sidebar">
      <h2>Menu</h2>
      <ul>
        <li><Link to="/"><FaHome /> Página Inicial</Link></li>
        <li><Link to="/gerenciar-produto"><FaBox /> Gerenciar Produtos</Link></li>
        <li><Link to="/gerenciar-funcionario"><FaUser /> Gerenciar Funcionários</Link></li>
        <li><Link to="/gerenciar-fornecedor"><FaTruck /> Gerenciar Fornecedores</Link></li>
        <li><Link to="/registrar-entrada"><FaSignInAlt /> Registrar Entrada</Link></li>
        <li><Link to="/registrar-saida"><FaSignOutAlt /> Registrar Saída</Link></li>
        <li><Link to="/relatorio"><FaFileAlt /> Relatório</Link></li>
        <li><Link to="/quantidade-produtos"><FaList /> Quantidade de Produtos</Link></li>
        <li><Link to="/realizar-pedido"><FaShoppingCart />Baixo estoque</Link></li>
        <li><Link to="/login" onClick={onLogout} ><FaPowerOff /> Sair do aplicativo </Link></li>
      </ul>
    </div>
  );
};

export default Sidebar;
