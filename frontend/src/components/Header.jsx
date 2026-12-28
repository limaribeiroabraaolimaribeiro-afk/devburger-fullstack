import { ShoppingCartIcon, UserCircleIcon } from '@phosphor-icons/react';
import { Link, NavLink } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useCart } from '../contexts/CartContext.jsx';

const Bar = styled.header`
  position: sticky;
  top: 0;
  z-index: 10;
  color: ${({ theme }) => theme.colors.white};
  background: ${({ theme }) => theme.colors.black};
`;

const Content = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  max-width: 1280px;
  min-height: 72px;
  margin: 0 auto;
  padding: 8px 24px;

  ${({ theme }) => theme.mobile} {
    min-height: 60px;
    padding: 8px 12px;
    font-size: 14px;
  }
`;

const Nav = styled.nav`
  display: flex;
  align-items: center;

  a {
    padding: 10px 20px;
    font-weight: 500;
    transition: color 0.2s;

    &:first-child {
      padding-left: 0;
    }

    & + a {
      border-left: 1px solid #626262;
    }

    &.active,
    &:hover {
      color: #c98ad8;
    }
  }

  ${({ theme }) => theme.mobile} {
    a {
      padding: 10px;
    }
  }
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 24px;
  min-width: 0;

  ${({ theme }) => theme.mobile} {
    gap: 12px;
  }
`;

const Profile = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  line-height: 1.3;

  > svg {
    flex-shrink: 0;
  }

  > div {
    min-width: 0;
  }

  p {
    max-width: 180px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  strong {
    color: #c98ad8;
  }

  button {
    padding: 2px 0;
    color: #ff6b57;
    background: none;
    font-weight: 700;
  }

  ${({ theme }) => theme.mobile} {
    > svg {
      display: none;
    }

    p {
      max-width: 84px;
    }
  }
`;

const CartLink = styled(Link)`
  position: relative;
  flex-shrink: 0;
  padding: 8px;

  span {
    position: absolute;
    top: 0;
    right: -2px;
    min-width: 20px;
    padding: 0 5px;
    border-radius: 10px;
    background: ${({ theme }) => theme.colors.red};
    font-size: 12px;
    font-weight: 700;
    line-height: 20px;
    text-align: center;
  }
`;

export function Header() {
  const { user, signOut } = useAuth();
  const { count } = useCart();

  return (
    <Bar>
      <Content>
        <Nav aria-label="Principal">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/cardapio">Cardápio</NavLink>
          {user?.admin && <NavLink to="/admin/pedidos">Admin</NavLink>}
        </Nav>
        <Actions>
          <Profile>
            <UserCircleIcon size={28} aria-hidden="true" />
            {user ? (
              <div>
                <p>
                  Olá, <strong>{user.name}</strong>
                </p>
                <button type="button" onClick={signOut}>
                  Sair
                </button>
              </div>
            ) : (
              <Link to="/login">
                <strong>Entrar</strong>
              </Link>
            )}
          </Profile>
          <CartLink
            to="/carrinho"
            aria-label={`Carrinho, ${count} ${count === 1 ? 'item' : 'itens'}`}
          >
            <ShoppingCartIcon size={28} aria-hidden="true" />
            {count > 0 && <span aria-hidden="true">{count}</span>}
          </CartLink>
        </Actions>
      </Content>
    </Bar>
  );
}
