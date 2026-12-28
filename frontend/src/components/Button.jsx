import styled from 'styled-components';

export const Button = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  min-height: 48px;
  padding: 8px 24px;
  border-radius: 5px;
  color: ${({ theme }) => theme.colors.white};
  background: ${({ theme }) => theme.colors.purple};
  font-family: ${({ theme }) => theme.fonts.title};
  font-size: 26px;
  line-height: 1;
  transition: background 0.2s;

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.purpleDark};
  }

  &:disabled {
    opacity: 0.6;
  }
`;
