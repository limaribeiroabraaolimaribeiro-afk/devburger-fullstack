import { ErrorState } from '../components/Feedback.jsx';

/** Última barreira: um erro inesperado não deixa a tela em branco. */
export const Crash = () => (
  <ErrorState onRetry={() => window.location.reload()}>
    Algo deu errado ao abrir esta página.
  </ErrorState>
);
