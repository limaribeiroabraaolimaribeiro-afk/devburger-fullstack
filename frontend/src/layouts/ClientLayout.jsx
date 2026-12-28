import { Suspense } from 'react';
import { Outlet, ScrollRestoration } from 'react-router-dom';
import styled from 'styled-components';
import { Loading } from '../components/Feedback.jsx';
import { Header } from '../components/Header.jsx';

const Page = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100dvh;

  main {
    flex: 1;
    display: flex;
    flex-direction: column;
  }
`;

const Footer = styled.footer`
  padding: 16px;
  color: ${({ theme }) => theme.colors.white};
  background: ${({ theme }) => theme.colors.footer};
  text-align: center;
  font-size: 14px;
`;

export const ClientLayout = () => (
  <Page>
    <Header />
    <main>
      <Suspense fallback={<Loading />}>
        <Outlet />
      </Suspense>
    </main>
    <Footer>DevBurger · Projeto de estudo do DevClub</Footer>
    <ScrollRestoration />
  </Page>
);
