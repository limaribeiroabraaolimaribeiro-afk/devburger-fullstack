import {
  ListBulletsIcon,
  PlusCircleIcon,
  ReceiptIcon,
  SignOutIcon,
} from '@phosphor-icons/react';
import { NavLink, Outlet } from 'react-router-dom';
import styled from 'styled-components';
import logo from '../assets/logo.webp';
import { useAuth } from '../contexts/AuthContext.jsx';

const Page = styled.div`
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  min-height: 100dvh;

  ${({ theme }) => theme.mobile} {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto 1fr;
  }
`;

const Side = styled.aside`
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  height: 100dvh;
  color: ${({ theme }) => theme.colors.white};
  background: ${({ theme }) => theme.colors.sidebar};

  img {
    width: 150px;
    margin: 24px auto 32px;
  }

  nav {
    display: flex;
    flex: 1;
    flex-direction: column;
  }

  a,
  button {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 13px 18px;
    color: inherit;
    background: none;
    font-size: 15px;
    font-weight: 500;
    text-align: left;

    &:hover {
      background: rgb(255 255 255 / 10%);
    }

    &.active {
      background: ${({ theme }) => theme.colors.purple};
    }

    &:focus-visible {
      outline-offset: -3px;
    }
  }

  button {
    margin: auto 0 16px;
  }

  ${({ theme }) => theme.mobile} {
    position: static;
    height: auto;

    img {
      width: 70px;
      margin: 8px auto;
    }

    nav {
      flex-direction: row;
    }

    a,
    button {
      flex: 1;
      margin: 0;
      flex-direction: column;
      justify-content: center;
      gap: 2px;
      padding: 8px 4px;
      font-size: 12px;
      text-align: center;
    }
  }
`;

const Content = styled.main`
  padding: 32px 24px;

  ${({ theme }) => theme.mobile} {
    padding: 20px 12px;
  }
`;

export function AdminLayout() {
  const { signOut } = useAuth();
  return (
    <Page>
      <Side>
        <img src={logo} alt="DevBurger" />
        <nav aria-label="Administração">
          <NavLink to="/admin/pedidos">
            <ReceiptIcon size={20} aria-hidden="true" /> Pedidos
          </NavLink>
          <NavLink to="/admin/produtos" end>
            <ListBulletsIcon size={20} aria-hidden="true" /> Produtos
          </NavLink>
          <NavLink to="/admin/produtos/novo">
            <PlusCircleIcon size={20} aria-hidden="true" /> Adicionar produto
          </NavLink>
          <button type="button" onClick={signOut}>
            <SignOutIcon size={20} aria-hidden="true" /> Sair
          </button>
        </nav>
      </Side>
      <Content>
        <Outlet />
      </Content>
    </Page>
  );
}
