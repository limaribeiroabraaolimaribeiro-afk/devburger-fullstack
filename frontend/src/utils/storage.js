/** localStorage pode estar corrompido ou bloqueado; a loja deve abrir mesmo assim. */
export function readStorage(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sem armazenamento, os dados valem só enquanto a aba estiver aberta.
  }
}
