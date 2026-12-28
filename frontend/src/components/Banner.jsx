import styled from 'styled-components';
import hero from '../assets/hero.webp';

export const Banner = styled.section`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-height: ${({ $tall }) => ($tall ? '420px' : '320px')};
  padding: 32px max(24px, calc((100vw - 1280px) / 2));
  color: ${({ theme }) => theme.colors.white};
  background:
    linear-gradient(270deg, rgb(20 20 20 / 65%), transparent 60%),
    url(${hero}) 25% center / cover #1e1e1e;

  h1 {
    max-width: 520px;
    font-family: ${({ theme }) => theme.fonts.title};
    font-size: clamp(48px, 7vw, 88px);
    font-weight: 400;
    line-height: 1;
  }

  p {
    margin-top: 12px;
    font-size: 18px;
  }

  ${({ theme }) => theme.mobile} {
    align-items: flex-start;
    justify-content: flex-start;
    min-height: 260px;
    background:
      linear-gradient(rgb(20 20 20 / 75%), transparent 75%),
      url(${hero}) 25% center / cover #1e1e1e;
  }
`;
