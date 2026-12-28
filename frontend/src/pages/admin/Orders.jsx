import {
  Collapse,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import { CaretDownIcon, CaretUpIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import Select from 'react-select';
import { toast } from 'react-toastify';
import styled from 'styled-components';
import { AdminTitle } from '../../components/AdminTitle.jsx';
import { Empty, Fetched } from '../../components/Feedback.jsx';
import { api, errorMessage } from '../../services/api.js';
import { useFetch } from '../../services/useFetch.js';
import { formatDate } from '../../utils/date.js';
import { formatCents } from '../../utils/money.js';

const STATUS = [
  'Pedido Realizado',
  'Em Preparação',
  'Pedido Pronto',
  'Pedido a Caminho',
  'Entregue',
];
const options = STATUS.map((value) => ({ value, label: value }));

const Filters = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px 28px;
  margin-bottom: 20px;

  button {
    padding: 6px 0;
    border-bottom: 2px solid transparent;
    color: ${({ theme }) => theme.colors.textMuted};
    background: none;
    font-size: 15px;

    &[aria-pressed='true'] {
      border-color: currentColor;
      color: ${({ theme }) => theme.colors.purpleDark};
      font-weight: 500;
    }
  }
`;

const Thumb = styled.img`
  width: 56px;
  height: 44px;
  object-fit: contain;
`;

function OrderRow({ order, onChange }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  async function changeStatus({ value }) {
    if (value === order.status) return;
    setSaving(true);
    try {
      const { data } = await api.patch(`/orders/${order.id}/status`, {
        status: value,
      });
      toast.success('Situação atualizada.');
      onChange(data);
    } catch (error) {
      toast.error(errorMessage(error));
    }
    setSaving(false);
  }

  return (
    <>
      <TableRow data-testid="order-row">
        <TableCell sx={{ width: 48 }}>
          <IconButton
            size="small"
            aria-expanded={open}
            aria-label={`${open ? 'Ocultar' : 'Ver'} itens do pedido ${order.id}`}
            onClick={() => setOpen(!open)}
          >
            {open ? <CaretUpIcon /> : <CaretDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell>{order.id}</TableCell>
        <TableCell>{order.user.name}</TableCell>
        <TableCell>{formatDate(order.createdAt)}</TableCell>
        <TableCell sx={{ minWidth: 210 }}>
          <Select
            options={options}
            value={options.find(({ value }) => value === order.status)}
            onChange={changeStatus}
            isDisabled={saving}
            isLoading={saving}
            isSearchable={false}
            aria-label={`Situação do pedido ${order.id}`}
            // Fora da tabela, para não ser cortado pela rolagem horizontal.
            menuPortalTarget={document.body}
          />
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell colSpan={5} sx={{ py: 0 }}>
          <Collapse in={open} unmountOnExit>
            <Table size="small" aria-label="Itens do pedido" sx={{ my: 1 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Quantidade</TableCell>
                  <TableCell>Produto</TableCell>
                  <TableCell>Categoria</TableCell>
                  <TableCell>Imagem do produto</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {order.products.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>{product.quantity}</TableCell>
                    <TableCell>{product.name}</TableCell>
                    <TableCell>{product.category}</TableCell>
                    <TableCell>
                      <Thumb src={product.url} alt="" />
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow>
                  <TableCell colSpan={4} align="right">
                    <strong>
                      Total com entrega: {formatCents(order.total)}
                    </strong>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
}

function OrdersTable({ initial }) {
  const [orders, setOrders] = useState(initial);
  const [filter, setFilter] = useState(null);
  const visible = filter
    ? orders.filter(({ status }) => status === filter)
    : orders;

  const replace = (updated) =>
    setOrders((current) =>
      current.map((item) => (item.id === updated.id ? updated : item)),
    );

  return (
    <>
      <Filters role="group" aria-label="Filtrar por situação">
        {[null, ...STATUS].map((status) => (
          <button
            key={status ?? 'todos'}
            type="button"
            aria-pressed={filter === status}
            onClick={() => setFilter(status)}
          >
            {status ?? 'Todos'}
          </button>
        ))}
      </Filters>
      {visible.length === 0 ? (
        <Empty>Nenhum pedido nesta situação.</Empty>
      ) : (
        <TableContainer
          component={Paper}
          sx={{ maxWidth: 1000, mx: 'auto' }}
          tabIndex={0}
          role="region"
          aria-label="Tabela de pedidos"
        >
          <Table sx={{ minWidth: 760 }}>
            <TableHead>
              <TableRow>
                <TableCell />
                <TableCell>Pedido</TableCell>
                <TableCell>Cliente</TableCell>
                <TableCell>Data do pedido</TableCell>
                <TableCell>Situação</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {visible.map((order) => (
                <OrderRow key={order.id} order={order} onChange={replace} />
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </>
  );
}

export function Orders() {
  const request = useFetch('/orders');
  return (
    <>
      <AdminTitle>Pedidos</AdminTitle>
      <Fetched request={request} empty="Nenhum pedido pago ainda.">
        {(orders) => <OrdersTable initial={orders} />}
      </Fetched>
    </>
  );
}
