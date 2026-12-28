import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import {
  CheckCircleIcon,
  PencilSimpleIcon,
  XCircleIcon,
} from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { AdminTitle } from '../../components/AdminTitle.jsx';
import { Fetched } from '../../components/Feedback.jsx';
import { useFetch } from '../../services/useFetch.js';
import { formatCents } from '../../utils/money.js';

const Thumb = styled.img`
  width: 72px;
  height: 56px;
  object-fit: contain;
`;

const Edit = styled(Link)`
  display: inline-block;
  padding: 8px;
  color: ${({ theme }) => theme.colors.purpleDark};
`;

const Offer = ({ active }) =>
  active ? (
    <CheckCircleIcon size={26} color="#4f8a17" role="img" aria-label="Sim" />
  ) : (
    <XCircleIcon size={26} color="#c62828" role="img" aria-label="Não" />
  );

export function Products() {
  const request = useFetch('/products');
  return (
    <>
      <AdminTitle>Produtos</AdminTitle>
      <Fetched request={request} empty="Nenhum produto cadastrado.">
        {(products) => (
          <TableContainer
            component={Paper}
            sx={{ maxWidth: 1000, mx: 'auto' }}
            tabIndex={0}
            role="region"
            aria-label="Tabela de produtos"
          >
            <Table sx={{ minWidth: 680 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Nome</TableCell>
                  <TableCell>Categoria</TableCell>
                  <TableCell>Preço</TableCell>
                  <TableCell align="center">Produto em oferta</TableCell>
                  <TableCell>Imagem do produto</TableCell>
                  <TableCell>Editar</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {products.map(({ id, name, category, price, offer, url }) => (
                  <TableRow key={id}>
                    <TableCell>{name}</TableCell>
                    <TableCell>{category.name}</TableCell>
                    <TableCell>{formatCents(price)}</TableCell>
                    <TableCell align="center">
                      <Offer active={offer} />
                    </TableCell>
                    <TableCell>
                      <Thumb src={url} alt="" />
                    </TableCell>
                    <TableCell>
                      <Edit
                        to={`/admin/produtos/${id}/editar`}
                        aria-label={`Editar ${name}`}
                      >
                        <PencilSimpleIcon size={22} />
                      </Edit>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Fetched>
    </>
  );
}
