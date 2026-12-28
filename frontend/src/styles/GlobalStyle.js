import { createGlobalStyle } from 'styled-components';

export const GlobalStyle = createGlobalStyle`
  *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }

  body, button, input { font-family: ${({ theme }) => theme.fonts.body}; }

  body {
    color: ${({ theme }) => theme.colors.black};
    background: ${({ theme }) => theme.colors.background};
    -webkit-font-smoothing: antialiased;
  }

  /* Repetir a classe vence o padrão (Roboto) do Material UI. */
  .MuiTableCell-root.MuiTableCell-root { font-family: inherit; }

  button { cursor: pointer; border: 0; }
  button:disabled { cursor: not-allowed; }
  a { text-decoration: none; color: inherit; }
  img { display: block; max-width: 100%; }
  ul { list-style: none; }

  :focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.lime};
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    * { transition: none !important; animation-duration: 0.01ms !important; }
  }
`;
