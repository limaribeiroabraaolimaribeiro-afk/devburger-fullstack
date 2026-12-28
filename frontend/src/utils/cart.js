export const MAX_QUANTITY = 99;

/** Regras do carrinho como funções puras: fáceis de testar sem React. */
export function cartReducer(items, action) {
  switch (action.type) {
    case 'add': {
      const { id, name, price, url } = action.product;
      const exists = items.some((item) => item.id === id);
      if (!exists) return [...items, { id, name, price, url, quantity: 1 }];
      return cartReducer(items, { type: 'change', id, by: 1 });
    }
    case 'change':
      return items.map((item) =>
        item.id === action.id
          ? {
              ...item,
              quantity: Math.min(
                MAX_QUANTITY,
                Math.max(1, item.quantity + action.by),
              ),
            }
          : item,
      );
    case 'remove':
      return items.filter((item) => item.id !== action.id);
    // Atualiza preços que mudaram desde que o item foi adicionado.
    case 'sync': {
      const current = new Map(action.products.map((item) => [item.id, item]));
      return items
        .filter((item) => current.has(item.id))
        .map((item) => {
          const { name, price, url } = current.get(item.id);
          return { ...item, name, price, url };
        });
    }
    case 'clear':
      return [];
    default:
      return items;
  }
}

export const cartSubtotal = (items) =>
  items.reduce((sum, item) => sum + item.price * item.quantity, 0);

export const cartCount = (items) =>
  items.reduce((sum, item) => sum + item.quantity, 0);
