import { CheckCircleIcon, ClockIcon, XCircleIcon } from '@phosphor-icons/react';
import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import styled from 'styled-components';
import { Button } from '../components/Button.jsx';
import { ErrorState, Loading } from '../components/Feedback.jsx';
import { useCart } from '../contexts/CartContext.jsx';
import { api, errorMessage } from '../services/api.js';
import { formatCents } from '../utils/money.js';
import { consumeOrder } from '../utils/pendingOrder.js';

const Page = styled.div`
  display: flex;
  align-items: center;
  flex: 1;
  min-height: 70dvh;
  background: #fff;
`;

const Card = styled.section`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  width: calc(100% - 32px);
  max-width: 520px;
  margin: 56px auto;
  padding: 36px 28px;
  border-radius: 12px;
  background: ${({ theme }) => theme.colors.white};
  box-shadow: 0 4px 18px rgb(0 0 0 / 10%);
  text-align: center;

  h1 {
    font-size: 24px;
    font-weight: 500;
  }

  dl {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 10px;
    width: 100%;
    padding: 16px 0;
    border: solid ${({ theme }) => theme.colors.line};
    border-width: 1px 0;
    text-align: left;
  }

  dt {
    font-weight: 700;
  }

  dd {
    overflow-wrap: anywhere;
    text-align: right;
  }
`;

const VIEWS = {
  paid: {
    icon: <CheckCircleIcon size={64} weight="fill" color="#4f8a17" />,
    title: 'Pagamento efetuado com sucesso!',
    text: 'Obrigado! Seu pedido já foi para a cozinha.',
    label: 'Aprovado',
  },
  processing: {
    icon: <ClockIcon size={64} weight="fill" color="#b85c00" />,
    title: 'Pagamento em processamento',
    text: 'Assim que o Stripe confirmar, seu pedido entra na fila.',
    label: 'Em processamento',
  },
  failed: {
    icon: <XCircleIcon size={64} weight="fill" color="#c62828" />,
    title: 'O pagamento não foi concluído',
    text: 'Nada foi cobrado. Seu carrinho continua salvo.',
    label: 'Não concluído',
  },
};

const POLL_MS = 3000;
const MAX_POLLS = 10;

export function PaymentReturn() {
  const [params] = useSearchParams();
  const id = params.get('pedido');
  const { dispatch } = useCart();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [polls, setPolls] = useState(0);

  // Os parâmetros que o Stripe coloca na URL são ignorados de propósito:
  // quem confirma o pagamento é a API, consultando o Stripe.
  const verify = useCallback(async () => {
    try {
      const { data } = await api.post(`/orders/${id}/verify-payment`);
      setError('');
      setOrder(data);
      if (data.payment.status === 'paid' && consumeOrder(id))
        dispatch({ type: 'clear' });
    } catch (failure) {
      setError(errorMessage(failure));
    }
  }, [id, dispatch]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- busca inicial assíncrona
    if (id) verify();
  }, [id, verify]);

  const processing = order?.payment.status === 'processing';
  useEffect(() => {
    if (!processing || polls >= MAX_POLLS) return undefined;
    const timer = setTimeout(async () => {
      await verify();
      setPolls((value) => value + 1);
    }, POLL_MS);
    return () => clearTimeout(timer);
  }, [processing, polls, verify]);

  if (!id) return <Navigate to="/" replace />;
  if (error) return <ErrorState onRetry={verify}>{error}</ErrorState>;
  if (!order) return <Loading>Confirmando pagamento...</Loading>;

  const { status } = order.payment;
  const view = VIEWS[status] ?? VIEWS.failed;

  return (
    <Page>
      <Card role="status">
        {view.icon}
        <h1>{view.title}</h1>
        <p>{view.text}</p>
        <dl>
          <dt>Pedido</dt>
          <dd>{order.id}</dd>
          <dt>Pagamento</dt>
          <dd>{view.label}</dd>
          <dt>Total</dt>
          <dd>{formatCents(order.total)}</dd>
        </dl>
        {processing && (
          <Button type="button" onClick={verify}>
            Verificar novamente
          </Button>
        )}
        <Button
          as={Link}
          to={status === 'paid' || processing ? '/' : '/carrinho'}
        >
          {status === 'paid' || processing
            ? 'Voltar para a loja'
            : 'Voltar ao carrinho'}
        </Button>
      </Card>
    </Page>
  );
}
