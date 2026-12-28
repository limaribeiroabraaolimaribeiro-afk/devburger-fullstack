import styled from 'styled-components';
import background from '../assets/auth-dark.webp';
import hero from '../assets/auth-hero.webp';
import logo from '../assets/logo.webp';

const Page = styled.main`
  display: grid;
  grid-template-columns: 60% 40%;
  min-height: 100dvh;
  color: ${({ theme }) => theme.colors.white};
  background: ${({ theme }) => theme.colors.black};

  ${({ theme }) => theme.mobile} {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr;
  }
`;

const Brand = styled.div`
  display: grid;
  place-items: center;
  padding: 32px;
  background: url(${hero}) center / cover;

  img {
    width: min(86%, 550px);
  }

  ${({ theme }) => theme.mobile} {
    padding: 10px;

    img {
      width: 108px;
    }
  }
`;

const Panel = styled.section`
  display: grid;
  place-items: center;
  padding: 32px 24px;
  background: url(${background}) center / 220px;

  ${({ theme }) => theme.mobile} {
    place-items: start center;
    padding: 16px 24px;
  }
`;

const Content = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  width: 100%;
  max-width: 360px;

  h1 {
    font-family: ${({ theme }) => theme.fonts.title};
    font-size: clamp(28px, 3vw, 38px);
    font-weight: 400;
    line-height: 1.2;
    text-align: center;

    span {
      color: #c98ad8;
    }
  }

  form {
    width: 100%;
  }

  form button {
    margin-top: 8px;
  }

  ${({ theme }) => theme.mobile} {
    gap: 12px;
  }

  p a {
    text-decoration: underline;
    font-weight: 500;
  }
`;

export const AuthLayout = ({ children }) => (
  <Page>
    <Brand>
      <img src={logo} alt="DevBurger" />
    </Brand>
    <Panel>
      <Content>{children}</Content>
    </Panel>
  </Page>
);
