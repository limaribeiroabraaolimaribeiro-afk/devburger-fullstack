import { Link, useSearchParams } from 'react-router-dom';
import styled from 'styled-components';
import { Banner } from '../components/Banner.jsx';
import { Empty, Fetched } from '../components/Feedback.jsx';
import { ProductCard } from '../components/ProductCard.jsx';
import { Patterned } from '../components/Section.jsx';
import { useFetch } from '../services/useFetch.js';
import { orderCategories } from '../utils/categories.js';

const Filters = styled.nav`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px 32px;
  padding: 28px 16px 8px;

  a {
    padding: 6px 2px;
    border-bottom: 3px solid transparent;
    color: ${({ theme }) => theme.colors.textMuted};
    font-size: 18px;

    &[aria-current] {
      border-color: currentColor;
      color: ${({ theme }) => theme.colors.purpleDark};
      font-weight: 500;
    }
  }

  ${({ theme }) => theme.mobile} {
    gap: 4px 20px;

    a {
      font-size: 16px;
    }
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
  gap: 24px 40px;
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px 24px 48px;
`;

export function Menu() {
  // O filtro vive na URL: dá para compartilhar o link e usar o botão voltar.
  const [params] = useSearchParams();
  const selected = params.get('categoria');
  const categories = useFetch('/categories');
  const products = useFetch('/products');

  const current = (id) => (selected === id ? 'page' : undefined);

  return (
    <>
      <Banner>
        <div>
          <h1>O melhor hambúrguer está aqui!</h1>
          <p>Este cardápio está irresistível!</p>
        </div>
      </Banner>
      <Patterned>
        <Filters aria-label="Categorias">
          <Link to="/cardapio" aria-current={current(null)} preventScrollReset>
            Todas
          </Link>
          {orderCategories(categories.data ?? []).map(({ id, name }) => (
            <Link
              key={id}
              to={`/cardapio?categoria=${id}`}
              aria-current={current(String(id))}
              preventScrollReset
            >
              {name}
            </Link>
          ))}
        </Filters>
        <Fetched request={products}>
          {(items) => {
            const visible = selected
              ? items.filter(({ category }) => String(category.id) === selected)
              : items;
            if (visible.length === 0)
              return <Empty>Nenhum produto nesta categoria.</Empty>;
            return (
              <Grid>
                {visible.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </Grid>
            );
          }}
        </Fetched>
      </Patterned>
    </>
  );
}
