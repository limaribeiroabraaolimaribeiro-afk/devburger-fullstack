import { Suspense } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Loading } from '../components/Feedback.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';

// Estes guardas só melhoram a navegação. A segurança real está na API,
// que confere o token e o perfil em cada requisição.

function ToLogin() {
  const { signedOut } = useAuth();
  const from = useLocation();
  return <Navigate to="/login" state={signedOut ? null : { from }} replace />;
}

export function RequireUser() {
  const { user } = useAuth();
  return user ? <Outlet /> : <ToLogin />;
}

export function RequireAdmin() {
  const { user } = useAuth();
  if (!user) return <ToLogin />;
  if (!user.admin) return <Navigate to="/" replace />;
  return (
    <Suspense fallback={<Loading />}>
      <Outlet />
    </Suspense>
  );
}
