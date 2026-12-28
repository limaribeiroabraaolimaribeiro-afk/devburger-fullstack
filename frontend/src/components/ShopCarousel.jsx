import carousel from 'react-multi-carousel';
import styled from 'styled-components';
import { SectionTitle } from './Section.jsx';

// O pacote é CommonJS; conforme o empacotador, o componente vem em .default.
const Carousel = carousel.default ?? carousel;

const responsive = {
  large: { breakpoint: { max: 4000, min: 1281 }, items: 4 },
  desktop: { breakpoint: { max: 1280, min: 901 }, items: 3 },
  tablet: { breakpoint: { max: 900, min: 561 }, items: 2 },
  mobile: {
    breakpoint: { max: 560, min: 0 },
    items: 1,
    partialVisibilityGutter: 48,
  },
};

const Section = styled.section`
  width: 100%;
  max-width: 1380px;
  margin: 0 auto;
  padding: 40px 16px 8px;

  .react-multi-carousel-list {
    padding: 8px 0 24px;
  }

  .react-multi-carousel-item {
    display: flex;
    padding: 0 12px;
  }

  .react-multiple-carousel__arrow {
    z-index: 2;
    background: rgb(30 30 30 / 75%);
  }

  .react-multiple-carousel__arrow--left {
    left: 8px;
  }

  .react-multiple-carousel__arrow--right {
    right: 8px;
  }
`;

/** react-multi-carousel exige um filho por item, por isso recebemos items + render. */
export const ShopCarousel = ({ title, green, items, renderItem }) => (
  <Section aria-label={title}>
    <SectionTitle $green={green}>{title}</SectionTitle>
    <Carousel responsive={responsive} partialVisible>
      {items.map(renderItem)}
    </Carousel>
  </Section>
);
