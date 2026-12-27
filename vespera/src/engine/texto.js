import { DIAS } from './numeros.js';

/** Resolve `{masculino|feminino}`, `{nome}`, `{dia}`, `{faltam}`, `{navio}` e o que vier em `ctx`. */
export function texto(str, e, ctx = {}) {
  if (typeof str !== 'string') return '';
  const feminino = e?.genero === 'f';
  return str.replace(/\{([^{}]*)\}/g, (_, miolo) => {
    if (miolo.includes('|')) return miolo.split('|')[feminino ? 1 : 0];
    if (miolo in ctx) return String(ctx[miolo] ?? '');
    if (miolo === 'nome') return e?.nome || (feminino ? 'Guardiã' : 'Guardião');
    if (miolo === 'dia') return String(e?.dia ?? 1);
    if (miolo === 'faltam') return String(DIAS - (e?.dia ?? 1));
    return miolo === 'navio' ? 'navio' : miolo;
  });
}
