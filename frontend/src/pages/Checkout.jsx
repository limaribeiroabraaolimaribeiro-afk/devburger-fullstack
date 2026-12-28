import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from '@stripe/react-stripe-js';
import { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { Button } from '../components/Button.jsx';
import { Empty, ErrorState, Loading } from '../components/Feedback.jsx';
import { SectionTitle } from '../components/Section.jsx';
import { Summary } from '../components/Summary.jsx';
import { getStripe, stripeReady } from '../config/stripe.js';
import { theme } from '../styles/theme.js';
import { formatCents } from '../utils/money.js';

const Page = styled.div`
  width: 100%;
  min-height: 70dvh;
  flex: 1;
  background: #fff;
  padding: 36px 16px 56px;
`;

const Columns = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  align-items: start;
  gap: 32px;
  max-width: 1000px;
  margin: 28px auto 0;

  @media (max-width: 860px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const Card = styled.form`
  padding: 28px;
  border-radius: 12px;
  background: ${({ theme: { colors } }) => colors.white};
  box-shadow: 0 4px 18px rgb(0 0 0 / 10%);

  button {
    margin-top: 24px;
  }

  p {
    margin-top: 16px;
    color: ${({ theme: { colors } }) => colors.red};
  }

  ${({ theme: { mobile } }) => mobile} {
    padding: 18px;
  }
`;

const ItemList = styled.ul`
  padding: 0 4px;

  li {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 6px 0;
    font-size: 15px;
  }
`;

const appearance = {
  theme: 'stripe',
  variables: {
    colorPrimary: theme.colors.purple,
    fontFamily: 'Poppins, sans-serif',
  },
};

function PaymentForm({ orderId, total }) {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [paying, setPaying] = useState(false);
  const [ready, setReady] = useState(false);

  const returnPath = `/pagamento/retorno?pedido=${orderId}`;

  async function pay(event) {
    event.preventDefault();
    setPaying(true);
    setMessage('');
    try {
      // O número do cartão vai do iframe direto para o Stripe; nem este código
      // nem a nossa API têm acesso a ele.
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          // O router já soma o caminho base; a URL dada ao Stripe precisa somar também.
          return_url: new URL(
            import.meta.env.BASE_URL + returnPath.slice(1),
            window.location.origin,
          ).href,
        },
        redirect: 'if_required',
      });
      if (!error) return navigate(returnPath, { replace: true });
      setMessage(error.message ?? 'Não foi possível concluir o pagamento.');
    } catch {
      setMessage('Não foi possível falar com o Stripe. Tente novamente.');
    }
    return setPaying(false);
  }

  return (
    <Card onSubmit={pay}>
      <PaymentElement
        onReady={() => setReady(true)}
        onLoadError={() =>
          setMessage('Não foi possível carregar o formulário de pagamento.')
        }
      />
      {message && <p role="alert">{message}</p>}
      <Button type="submit" disabled={!stripe || !ready || paying}>
        {paying ? 'Processando...' : `Pagar ${formatCents(total)}`}
      </Button>
    </Card>
  );
}

function StripeForm({ clientSecret, order }) {
  const [stripe, setStripe] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getStripe()
      .then((loaded) => active && setStripe(loaded))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [attempt]);

  if (failed)
    return (
      <ErrorState
        onRetry={() => {
          setFailed(false);
          setAttempt((value) => value + 1);
        }}
      >
        Não foi possível carregar o Stripe. Verifique sua conexão.
      </ErrorState>
    );
  if (!stripe) return <Loading>Carregando pagamento seguro...</Loading>;

  return (
    <Elements stripe={stripe} options={{ clientSecret, appearance }}>
      <PaymentForm orderId={order.id} total={order.total} />
    </Elements>
  );
}

export function Checkout() {
  // O pedido vem do carrinho pelo estado da rota, que sobrevive ao recarregar.
  const { order, clientSecret } = useLocation().state ?? {};
  if (!order || !clientSecret) return <Navigate to="/carrinho" replace />;

  return (
    <Page>
      <SectionTitle as="h1" $green>
        Pagamento
      </SectionTitle>
      <Columns>
        {stripeReady ? (
          <StripeForm clientSecret={clientSecret} order={order} />
        ) : (
          <Empty>
            Pagamento indisponível: configure VITE_STRIPE_PUBLISHABLE_KEY com
            uma chave de teste (pk_test_...).
          </Empty>
        )}
        <Summary subtotal={order.subtotal} deliveryFee={order.deliveryFee}>
          <ItemList>
            {order.products.map(({ id, name, price, quantity }) => (
              <li key={id}>
                <span>
                  {quantity}x {name}
                </span>
                <span>{formatCents(price * quantity)}</span>
              </li>
            ))}
          </ItemList>
        </Summary>
      </Columns>
    </Page>
  );
}
