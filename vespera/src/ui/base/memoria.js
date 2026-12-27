// Guarda no aparelho. Se o navegador não deixar, guarda na memória da página e o jogo segue.
const reserva = new Map();
const PREFIXO = 'vespera.';
let persiste = null;

function temArmazem() {
  if (persiste !== null) return persiste;
  try {
    const teste = `${PREFIXO}teste`;
    localStorage.setItem(teste, '1');
    persiste = localStorage.getItem(teste) === '1';
    localStorage.removeItem(teste);
  } catch {
    persiste = false;
  }
  return persiste;
}

export const guardaNoAparelho = temArmazem;

export function ler(chave, padrao = null) {
  try {
    const bruto = temArmazem() ? localStorage.getItem(PREFIXO + chave) : reserva.get(chave);
    return bruto == null ? padrao : JSON.parse(bruto);
  } catch {
    return padrao;
  }
}

export function gravar(chave, valor) {
  const bruto = JSON.stringify(valor);
  reserva.set(chave, bruto);
  try {
    if (temArmazem()) localStorage.setItem(PREFIXO + chave, bruto);
    return true;
  } catch {
    return false;
  }
}

export function apagar(chave) {
  reserva.delete(chave);
  try {
    if (temArmazem()) localStorage.removeItem(PREFIXO + chave);
  } catch { /* sem armazém, a reserva já foi limpa */ }
}
