export function criarCena() {
  const pronto = () => Promise.resolve();
  const nada = () => {};
  return { definir: nada, fila: nada, chegar: pronto, animar: pronto, pular: nada, modo: nada, enquadrar: nada, iniciar: nada, parar: nada, redimensionar: nada, destruir: nada };
}
export function miniaturaNavio() {
  return '<svg viewBox="0 0 64 32" aria-hidden="true"><path d="M4 20h56l-8 8H12z" fill="currentColor"/></svg>';
}
