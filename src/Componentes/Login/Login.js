import React, { useState } from 'react';
import './Login.css';
import api, { setAuthToken } from './axiosInstance';
import { FaUser, FaLock } from 'react-icons/fa'; // Ícones



const Login = ({ onLoginSuccess }) => {
  const [login, setLogin] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');

const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    const response = await api.post('/login', { login, senha });
    const token = response.data.token;

    if (token) {
      localStorage.setItem('token', token); // salva localmente
      setAuthToken(token);                  // atualiza axios
      onLoginSuccess(token);                // callback para o app
    } else {
      setErro('Resposta inválida: token não encontrado.');
    }
  } catch (err) {
    if (err.response?.data?.message) {
      setErro(err.response.data.message);
    } else {
      setErro('Login ou senha inválidos. Tente novamente.');
    }
  }
};


  return (
    <div className="tela-login">
      <div className= "logo">
        <h1>Gtech Software</h1>
      </div>

      <div className="login-container">
        <h2>Login</h2>
        {erro && <p className="erro-login">{erro}</p>}
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <FaUser className="icon" />
            <input
              type="text"
              placeholder="Login"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              required
            />
          </div>
          <div className="input-group">
            <FaLock className="icon" />
            <input
              type="password"
              placeholder="Senha"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
            />
          </div>
          <button type="submit">Entrar</button>
        </form>
      </div>
    </div>
  );
};

export default Login;
