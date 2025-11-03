import axios from 'axios';

const api = axios.create({
  baseURL: "https://controle-de-estoque-cvn-d45c794fd681.herokuapp.com",
  headers: {
    "Content-Type": "application/json",
  },
});

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
};

let onTokenExpired = null;
export const setOnTokenExpired = (callback) => {
  onTokenExpired = callback;
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401 || status === 403) {
      localStorage.removeItem('token');
      setAuthToken(null);

      if (onTokenExpired) onTokenExpired();
    }
    return Promise.reject(error);
  }
);

const token = localStorage.getItem('token');
if (token) {
  setAuthToken(token);
}

export default api;
