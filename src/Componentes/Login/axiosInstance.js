import axios from 'axios';

const api = axios.create({
  baseURL: "https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com",
  headers: {
    "Content-Type": "application/json",
  },
});

// Função para atualizar o cabeçalho Authorization
export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
};

// Callback para token expirado
let onTokenExpired = null;
export const setOnTokenExpired = (callback) => {
  onTokenExpired = callback;
};

// Interceptor de respostas
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401 || status === 403) {
      // Token expirou ou inválido → limpa token
      localStorage.removeItem('token');
      setAuthToken(null);

      // Chama callback para avisar App
      if (onTokenExpired) onTokenExpired();
    }
    return Promise.reject(error);
  }
);

// Define token do localStorage caso exista
const token = localStorage.getItem('token');
if (token) {
  setAuthToken(token);
}

export default api;
