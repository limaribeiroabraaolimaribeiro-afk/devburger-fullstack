import { lazy } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { ClientLayout } from '../layouts/ClientLayout.jsx';
import { Cart } from '../pages/Cart.jsx';
import { Crash } from '../pages/Crash.jsx';
import { Home } from '../pages/Home.jsx';
import { Login } from '../pages/Login.jsx';
import { Menu } from '../pages/Menu.jsx';
import { NotFound } from '../pages/NotFound.jsx';
import { Register } from '../pages/Register.jsx';
import { RequireAdmin, RequireUser } from './guards.jsx';

// Carregados sob demanda: o cliente comum não baixa o painel nem a tabela do MUI.
const named = (load, name) =>
  lazy(() => load().then((module) => ({ default: module[name] })));
const Checkout = named(() => import('../pages/Checkout.jsx'), 'Checkout');
const PaymentReturn = named(
  () => import('../pages/PaymentReturn.jsx'),
  'PaymentReturn',
);
const AdminLayout = named(
  () => import('../layouts/AdminLayout.jsx'),
  'AdminLayout',
);
const Orders = named(() => import('../pages/admin/Orders.jsx'), 'Orders');
const Products = named(() => import('../pages/admin/Products.jsx'), 'Products');
const NewProduct = named(
  () => import('../pages/admin/NewProduct.jsx'),
  'NewProduct',
);
const EditProduct = named(
  () => import('../pages/admin/EditProduct.jsx'),
  'EditProduct',
);

export const router = createBrowserRouter(
  [
    {
      errorElement: <Crash />,
      children: [
        { path: '/login', element: <Login /> },
        { path: '/cadastro', element: <Register /> },
        {
          element: <ClientLayout />,
          children: [
            { path: '/', element: <Home /> },
            { path: '/cardapio', element: <Menu /> },
            { path: '/carrinho', element: <Cart /> },
            {
              element: <RequireUser />,
              children: [
                { path: '/checkout', element: <Checkout /> },
                { path: '/pagamento/retorno', element: <PaymentReturn /> },
              ],
            },
            { path: '*', element: <NotFound /> },
          ],
        },
        {
          path: '/admin',
          element: <RequireAdmin />,
          children: [
            {
              element: <AdminLayout />,
              children: [
                { index: true, element: <Navigate to="pedidos" replace /> },
                { path: 'pedidos', element: <Orders /> },
                { path: 'produtos', element: <Products /> },
                { path: 'produtos/novo', element: <NewProduct /> },
                { path: 'produtos/:id/editar', element: <EditProduct /> },
              ],
            },
          ],
        },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
);
