import styled from 'styled-components';
import hero from '../assets/hero.webp';
import heroMobile from '../assets/hero-mobile.webp';
import menu from '../assets/menu-hero.webp';
import menuMobile from '../assets/menu-hero-mobile.webp';

export const Banner = styled.section`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-height: ${({ $tall }) => ($tall ? '420px' : '320px')};
  padding: 32px max(24px, calc((100vw - 1280px) / 2));
  color: ${({ theme }) => theme.colors.white};
  background:
    linear-gradient(270deg, rgb(12 12 12 / 45%), transparent 58%),
    url(${({ $tall }) => ($tall ? hero : menu)}) center / cover #141212;

  h1 {
    max-width: 480px;
    font-family: ${({ theme }) => theme.fonts.title};
    font-size: clamp(48px, 7vw, 88px);
    font-weight: 400;
    line-height: 0.95;
    text-transform: ({$tall}) => ($tall ? 'none': 'uppercase');
  }

  p {
    margin-top: 12px;
    font-size: 18px;
  }

  ${({ theme }) => theme.mobile} {
    align-items: flex-start;
    justify-content: flex-start;
    min-height: ${({ $tall }) => ($tall ? '260px' : '270px')};
    padding: 24px 18px;
    background:
      linear-gradient(180deg, rgb(12 12 12 / 42%), transparent 70%),
      url(${({ $tall }) => ($tall ? heroMobile : menuMobile)}) center / cover
        #141212;

    h1 {
      max-width: ${({ $tall }) => ($tall ? '100%' : '59%')};
      font-size: ${({ $tall }) => ($tall ? 'clamp(44px, 9vw, 56px)' : 'clamp(36px, 8vw, 52px)')};
      text-shadow: 0 2px 6px rgb(0 0 0 / 65%);
    }

    p {
      max-width: 47%;
      margin-top: 8px;
      font-size: 12px;
      text-shadow: 0 1px 4px #000;
    }
  }
`;
