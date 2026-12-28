// A API trabalha em centavos (inteiros) para não acumular erro de arredondamento.
const formatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export const formatCents = (cents) => formatter.format(cents / 100);

/** "1.234,56", "29,9", "29.90" ou "29" -> centavos; NaN quando inválido. */
export function parseToCents(text) {
  const value = String(text ?? '')
    .replace(/R\$|\s/g, '')
    .trim();
  const brazilian = /^(\d{1,3}(\.\d{3})+|\d+)(,\d{1,2})?$/;
  const plain = /^\d+\.\d{1,2}$/;
  if (plain.test(value)) return Math.round(Number(value) * 100);
  if (!brazilian.test(value)) return Number.NaN;
  return Math.round(Number(value.replaceAll('.', '').replace(',', '.')) * 100);
}

export const centsToInput = (cents) =>
  (cents / 100).toFixed(2).replace('.', ',');
