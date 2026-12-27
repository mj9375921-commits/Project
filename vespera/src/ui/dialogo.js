export { montar } from './base/rascunho.js';

// Provisório: a versão definitiva mantém esta assinatura.
export function mostrarFalas(ctx, falas = []) {
  const promessa = Promise.resolve(falas);
  promessa.fechar = () => {};
  return promessa;
}
