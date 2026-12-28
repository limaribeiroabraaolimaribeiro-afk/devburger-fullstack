import styled, { keyframes } from 'styled-components';
import { Button } from './Button.jsx';

const spin = keyframes`to { transform: rotate(360deg); }`;

const Box = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  width: 100%;
  max-width: 420px;
  margin: 0 auto;
  padding: 40px 20px;
  text-align: center;
`;

const Spinner = styled.span`
  width: 40px;
  height: 40px;
  border: 4px solid ${({ theme }) => theme.colors.line};
  border-top-color: ${({ theme }) => theme.colors.purple};
  border-radius: 50%;
  animation: ${spin} 0.9s linear infinite;
`;

export const Loading = ({ children = 'Carregando...' }) => (
  <Box role="status">
    <Spinner aria-hidden="true" />
    {children}
  </Box>
);

export const ErrorState = ({ children, onRetry }) => (
  <Box role="alert">
    <p>{children}</p>
    <Button type="button" onClick={onRetry}>
      Tentar novamente
    </Button>
  </Box>
);

export const Empty = ({ children }) => <Box>{children}</Box>;

/** Mostra carregando/erro/vazio e só chama children quando há dados. */
export function Fetched({ request, empty, children }) {
  if (request.loading) return <Loading />;
  if (request.error)
    return <ErrorState onRetry={request.retry}>{request.error}</ErrorState>;
  if (empty && request.data.length === 0) return <Empty>{empty}</Empty>;
  return children(request.data);
}
