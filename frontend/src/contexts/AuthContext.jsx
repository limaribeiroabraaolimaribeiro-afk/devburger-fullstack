import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { toast } from 'react-toastify';
import { api, onSessionExpired, setToken } from '../services/api.js';
import { readStorage, writeStorage } from '../utils/storage.js';

const KEY = 'devburger:user';
const AuthContext = createContext(null);

function restore() {
  const user = readStorage(KEY, null);
  setToken(user?.token);
  return user?.token ? user : null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(restore);

  // Quem clica em Sair não quer voltar à mesma página no próximo login (que pode
  // ser de outra pessoa); quem teve a sessão expirada, sim.
  const [signedOut, setSignedOut] = useState(false);

  const save = useCallback((next) => {
    setToken(next?.token);
    writeStorage(KEY, next);
    setUser(next);
  }, []);

  const signIn = useCallback(
    async (credentials) => {
      const { data } = await api.post('/sessions', credentials);
      save(data);
      setSignedOut(false);
      return data;
    },
    [save],
  );

  const signOut = useCallback(() => {
    setSignedOut(true);
    save(null);
  }, [save]);

  useEffect(
    () =>
      onSessionExpired(() => {
        save(null);
        toast.info('Sua sessão expirou. Entre novamente.', {
          toastId: 'expired',
        });
      }),
    [save],
  );

  const value = useMemo(
    () => ({ user, signedOut, signIn, signOut }),
    [user, signedOut, signIn, signOut],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
