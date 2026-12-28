import { BasketIcon } from '@phosphor-icons/react';
import { toast } from 'react-toastify';
import styled from 'styled-components';
import { useCart } from '../contexts/CartContext.jsx';
import { MAX_QUANTITY } from '../utils/cart.js';
import { formatCents } from '../utils/money.js';
import { Button } from './Button.jsx';

const Card = styled.article`
  display: flex;
  flex-direction: column;
  width: 100%;
  margin-top: 60px;
  padding: 0 16px 16px;
  border-radius: 14px;
  background: ${({ theme }) => theme.colors.white};
  box-shadow: 0 6px 18px rgb(0 0 0 / 12%);

  img {
    width: 100%;
    height: 130px;
    margin-top: -60px;
    object-fit: contain;
    pointer-events: none;
  }

  h3 {
    margin-top: 14px;
    color: ${({ theme }) => theme.colors.orange};
    font-size: 17px;
    font-weight: 700;
    overflow-wrap: anywhere;
  }

  strong {
    margin: 2px 0 18px;
    font-size: 20px;
  }

  button {
    margin-top: auto;
  }
`;

export function ProductCard({ product }) {
  const { items, dispatch } = useCart();

  function add() {
    const inCart = items.find((item) => item.id === product.id);
    if (inCart?.quantity >= MAX_QUANTITY) {
      toast.info(`O limite é de ${MAX_QUANTITY} unidades por produto.`);
      return;
    }
    dispatch({ type: 'add', product });
    toast.success(`${product.name} no carrinho!`, { autoClose: 1200 });
  }

  return (
    <Card>
      <img src={product.url} alt="" loading="lazy" />
      <h3>{product.name}</h3>
      <strong>{formatCents(product.price)}</strong>
      <Button
        type="button"
        aria-label={`Adicionar ${product.name} ao carrinho`}
        onClick={add}
      >
        <BasketIcon size={26} aria-hidden="true" />
      </Button>
    </Card>
  );
}
