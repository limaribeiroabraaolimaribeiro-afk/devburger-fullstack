import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
  timeout: 20000,
});

export function setToken(token) {
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete api.defaults.headers.common.Authorization;
}

/** Avisa quando a API recusa o token (expirado ou conta removida). */
export function onSessionExpired(callback) {
  const id = api.interceptors.response.use(undefined, (error) => {
    const sentToken = error.config?.headers?.Authorization;
    if (error.response?.status === 401 && sentToken) callback();
    return Promise.reject(error);
  });
  return () => api.interceptors.response.eject(id);
}

export const errorMessage = (error) =>
  error.response?.data?.error ??
  'Não foi possível falar com o servidor. Tente novamente.';
