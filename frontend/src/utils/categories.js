// Ordem visual das categorias registrada na referência do DevBurger.
const referenceOrder = ['Entradas', 'Hambúrgueres', 'Bebidas', 'Sobremesas'];

export function orderCategories(categories = []) {
  const rank = (name) => {
    const index = referenceOrder.indexOf(name);
    return index === -1 ? referenceOrder.length : index;
  };
  return [...categories].sort((a, b) => rank(a.name) - rank(b.name));
}
