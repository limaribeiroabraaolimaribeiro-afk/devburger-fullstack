import { MinusIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import styled from 'styled-components';
import background from '../assets/auth-hero.webp';
import logo from '../assets/logo.webp';
import { Button } from '../components/Button.jsx';
import { Empty } from '../components/Feedback.jsx';
import { Patterned, SectionTitle } from '../components/Section.jsx';
import { Summary } from '../components/Summary.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useCart } from '../contexts/CartContext.jsx';
import { api, errorMessage } from '../services/api.js';
import { useFetch } from '../services/useFetch.js';
import { MAX_QUANTITY } from '../utils/cart.js';
import { formatCents } from '../utils/money.js';
import { rememberOrder } from '../utils/pendingOrder.js';

const Top = styled.div`
  display: grid;
  place-items: center;
  height: 130px;
  background: url(${background}) center / cover;

  img {
    height: 106px;
  }
`;

const Body = styled(Patterned)`
  padding: 28px 16px 56px;
`;

const Columns = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  align-items: start;
  gap: 32px;
  max-width: 1120px;
  margin: 28px auto 0;

  @media (max-width: 960px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const Items = styled.table`
  width: 100%;
  overflow: hidden;
  border-collapse: collapse;
  border-radius: 20px;
  background: ${({ theme }) => theme.colors.white};

  th {
    padding: 14px 10px;
    color: ${({ theme }) => theme.colors.white};
    background: ${({ theme }) => theme.colors.gray};
    font-size: 15px;
    font-weight: 500;
    text-align: left;
  }

  td {
    padding: 12px 10px;
    border-bottom: 1px solid ${({ theme }) => theme.colors.line};
    overflow-wrap: anywhere;
  }

  tr:last-child td {
    border-bottom: 0;
  }

  img {
    width: 76px;
    height: 64px;
    object-fit: contain;
  }

  ${({ theme }) => theme.mobile} {
    thead {
      display: none;
    }

    tr {
      display: grid;
      grid-template-columns: 76px minmax(0, 1fr) auto;
      align-items: center;
      padding: 10px 6px;
      border-bottom: 1px solid ${({ theme }) => theme.colors.line};
    }

    td {
      padding: 4px 6px;
      border: 0;
    }

    td:nth-child(1) {
      grid-row: span 2;
    }

    /* Preço unitário: no celular basta o total da linha. */
    td:nth-child(3) {
      display: none;
    }

    td:nth-child(2) {
      grid-column: 2;
    }

    td:nth-child(4) {
      grid-area: 2 / 2;
    }

    td:nth-child(5) {
      grid-area: 2 / 3;
    }

    td:nth-child(6) {
      grid-area: 1 / 3;
      text-align: right;
    }
  }
`;

const More = styled(Link)`
  display: block;
  width: fit-content;
  margin: 16px 8px 0 auto;
  color: ${({ theme }) => theme.colors.purpleDark};
  font-weight: 500;
  text-decoration: underline;
`;

const Quantity = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;

  span {
    min-width: 20px;
    text-align: center;
  }

  button {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 5px;
    color: ${({ theme }) => theme.colors.white};
    background: ${({ theme }) => theme.colors.purple};

    &:disabled {
      opacity: 0.45;
    }
  }
`;

const Remove = styled.button`
  padding: 8px;
  color: ${({ theme }) => theme.colors.red};
  background: none;
`;

export function Cart() {
  const { items, subtotal, dispatch } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const products = useFetch('/products');
  const fee = useFetch('/delivery-fee');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (products.data) dispatch({ type: 'sync', products: products.data });
  }, [products.data, dispatch]);

  async function finish() {
    if (!user) {
      toast.info('Entre na sua conta para finalizar o pedido.');
      navigate('/login', { state: { from: { pathname: '/carrinho' } } });
      return;
    }
    setSubmitting(true);
    try {
      // Só vão ids e quantidades: preço e total são calculados pela API.
      const { data } = await api.post('/orders', {
        products: items.map(({ id, quantity }) => ({ id, quantity })),
      });
      rememberOrder(data.order.id);
      navigate('/checkout', { state: data });
    } catch (error) {
      toast.error(errorMessage(error));
      setSubmitting(false);
    }
  }

  return (
    <>
      <Top>
        <img src={logo} alt="" />
      </Top>
      <Body>
        <SectionTitle as="h1" $green>
          Checkout - Pedido
        </SectionTitle>
        {items.length === 0 ? (
          <Empty>
            <p>Seu carrinho está vazio.</p>
            <Button as={Link} to="/cardapio">
              Ver cardápio
            </Button>
          </Empty>
        ) : (
          <Columns>
            <div>
              <Items>
                <thead>
                  <tr>
                    <th aria-label="Imagem" />
                    <th>Itens</th>
                    <th>Preço</th>
                    <th>Quantidade</th>
                    <th>Total</th>
                    <th aria-label="Remover" />
                  </tr>
                </thead>
                <tbody>
                  {items.map(({ id, name, price, url, quantity }) => (
                    <tr key={id}>
                      <td>
                        <img src={url} alt="" />
                      </td>
                      <td>{name}</td>
                      <td>{formatCents(price)}</td>
                      <td>
                        <Quantity>
                          <button
                            type="button"
                            aria-label={`Diminuir ${name}`}
                            disabled={quantity === 1}
                            onClick={() =>
                              dispatch({ type: 'change', id, by: -1 })
                            }
                          >
                            <MinusIcon weight="bold" />
                          </button>
                          <span
                            aria-label={`Quantidade de ${name}`}
                            role="status"
                          >
                            {quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Aumentar ${name}`}
                            disabled={quantity === MAX_QUANTITY}
                            onClick={() =>
                              dispatch({ type: 'change', id, by: 1 })
                            }
                          >
                            <PlusIcon weight="bold" />
                          </button>
                        </Quantity>
                      </td>
                      <td>
                        <strong>{formatCents(price * quantity)}</strong>
                      </td>
                      <td>
                        <Remove
                          type="button"
                          aria-label={`Remover ${name}`}
                          onClick={() => dispatch({ type: 'remove', id })}
                        >
                          <TrashIcon size={22} />
                        </Remove>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Items>
              <More to="/cardapio">&lt; Adicionar mais produtos</More>
            </div>
            <Summary subtotal={subtotal} deliveryFee={fee.data?.deliveryFee}>
              <Button type="button" onClick={finish} disabled={submitting}>
                {submitting ? 'Enviando...' : 'Finalizar pedido'}
              </Button>
            </Summary>
          </Columns>
        )}
      </Body>
    </>
  );
}
