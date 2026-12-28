import { readStorage, writeStorage } from './storage.js';

const KEY = 'devburger:pending-order';

export const rememberOrder = (id) => writeStorage(KEY, id);

/**
 * Diz se este pedido é o que saiu do carrinho atual e esquece o registro.
 * Assim, recarregar a confirmação depois não apaga um carrinho novo.
 */
export function consumeOrder(id) {
  if (readStorage(KEY, null) !== id) return false;
  writeStorage(KEY, null);
  return true;
}
