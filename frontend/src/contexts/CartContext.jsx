import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react';
import { cartCount, cartReducer, cartSubtotal } from '../utils/cart.js';
import { readStorage, writeStorage } from '../utils/storage.js';

const KEY = 'devburger:cart';
const CartContext = createContext(null);

const restore = () => {
  const items = readStorage(KEY, []);
  return Array.isArray(items) ? items : [];
};

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, null, restore);

  useEffect(() => writeStorage(KEY, items), [items]);

  const value = useMemo(
    () => ({
      items,
      count: cartCount(items),
      subtotal: cartSubtotal(items),
      dispatch,
    }),
    [items],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
