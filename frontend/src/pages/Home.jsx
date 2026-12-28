import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { Banner } from '../components/Banner.jsx';
import { Fetched } from '../components/Feedback.jsx';
import { ProductCard } from '../components/ProductCard.jsx';
import { Patterned } from '../components/Section.jsx';
import { ShopCarousel } from '../components/ShopCarousel.jsx';
import { useFetch } from '../services/useFetch.js';

const CategoryLink = styled(Link)`
  display: flex;
  align-items: flex-end;
  width: 100%;
  height: 260px;
  padding: 24px 14px;
  border-radius: 20px;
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
`;

export function Home() {
  const categories = useFetch('/categories');
  const products = useFetch('/products');

  return (
    <>
      <Banner $tall>
        <h1>Bem-vindo(a)!</h1>
      </Banner>
      <Patterned>
        <Fetched request={categories} empty="Nenhuma categoria cadastrada.">
          {(items) => (
            <ShopCarousel
              title="Categorias"
              items={items}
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
