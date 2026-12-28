import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { Banner } from '../components/Banner.jsx';
import { Fetched } from '../components/Feedback.jsx';
import { ProductCard } from '../components/ProductCard.jsx';
import { Patterned } from '../components/Section.jsx';
import { ShopCarousel } from '../components/ShopCarousel.jsx';
import { useFetch } from '../services/useFetch.js';
import { orderCategories } from '../utils/categories.js';

const CategoryLink = styled(Link)`
  display: flex;
  align-items: center;
  width: 100%;
  height: 240px;
  padding: 24px 14px;
  border-radius: 12px;
  background: ${({ theme }) => theme.colors.gray}
    url('${({ $image }) => $image}') center / cover;

  span {
    padding: 8px 20px;
    border-radius: 24px;
    color: ${({ theme }) => theme.colors.white};
    background: rgb(0 0 0 / 65%);
    font-size: 20px;
    font-weight: 500;
  }

  ${({ theme }) => theme.mobile} {
    height: 210px;
    padding: 16px 12px;
  }
`;

export function Home() {
  const categories = useFetch('/categories');
  const products = useFetch('/products');

  return (
    <>
      <Banner $tall>
        <h1>Bem-vindo!</h1>
      </Banner>
      <Patterned>
        <Fetched request={categories} empty="Nenhuma categoria cadastrada.">
          {(items) => (
            <ShopCarousel
              title="Categorias"
              items={orderCategories(items)}
              renderItem={({ id, name, url }) => (
                <CategoryLink
                  key={id}
                  to={`/cardapio?categoria=${id}`}
                  $image={url}
                  draggable={false}
                >
                  <span>{name}</span>
                </CategoryLink>
              )}
            />
          )}
        </Fetched>
        <Fetched request={products}>
          {(items) => {
            const offers = items.filter((product) => product.offer);
            return (
              offers.length > 0 && (
                <ShopCarousel
                  title="Ofertas do dia"
                  green
                  items={offers}
                  renderItem={(product) => (
                    <ProductCard key={product.id} product={product} />
                  )}
                />
              )
            );
          }}
        </Fetched>
      </Patterned>
    </>
  );
}
