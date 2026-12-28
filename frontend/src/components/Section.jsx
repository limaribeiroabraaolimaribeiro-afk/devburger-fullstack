import styled from 'styled-components';
import pattern from '../assets/pattern-light.webp';

export const Patterned = styled.div`
  flex: 1;
  background:
    linear-gradient(rgb(255 255 255 / 55%), rgb(255 255 255 / 55%)),
    #f7f7f7 url(${pattern}) top center / 200px repeat;
`;

export const SectionTitle = styled.h2`
  padding-bottom: 10px;
  color: ${({ theme, $green }) =>
    $green ? theme.colors.green : theme.colors.purple};
  font-size: 30px;
  font-weight: 700;
  text-align: center;

  &::after {
    content: '';
    display: block;
    width: 56px;
    height: 4px;
    margin: 8px auto 0;
    background: currentColor;
  }

  ${({ theme }) => theme.mobile} {
    font-size: 24px;
  }
`;
