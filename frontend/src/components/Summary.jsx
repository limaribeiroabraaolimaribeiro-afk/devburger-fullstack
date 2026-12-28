import styled from 'styled-components';
import { formatCents } from '../utils/money.js';

const Box = styled.section`
  overflow: hidden;
  margin-bottom: 16px;
  border-radius: 20px;
  background: ${({ theme }) => theme.colors.white};

  h2 {
    padding: 14px;
    color: ${({ theme }) => theme.colors.white};
    background: ${({ theme }) => theme.colors.gray};
    font-size: 18px;
    text-align: center;
  }

  dl {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 10px;
    padding: 24px 20px;
  }

  dd {
    text-align: right;
  }

  .total {
    margin-top: 18px;
    font-size: 19px;
    font-weight: 700;
  }
`;

const money = (cents) => (cents === undefined ? '—' : formatCents(cents));

export const Summary = ({ subtotal, deliveryFee, children }) => (
  <div>
    <Box>
      <h2>Resumo do pedido</h2>
      <dl>
        <dt>Itens</dt>
        <dd>{money(subtotal)}</dd>
        <dt>Taxa de entrega</dt>
        <dd>{money(deliveryFee)}</dd>
        <dt className="total">Total</dt>
        <dd className="total">
          {money(
            deliveryFee === undefined ? undefined : subtotal + deliveryFee,
          )}
        </dd>
      </dl>
    </Box>
    {children}
  </div>
);
