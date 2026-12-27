// Tela provisória que joga qualquer passo do motor. Serve enquanto a tela definitiva não existe.
import { h } from './dom.js';
import { botao } from './componentes.js';

export function montar(ctx, inicial) {
  const el = h('section', { classe: 'rola', estilo: { padding: '110px 16px 40px', display: 'block' } });
  const desenha = (p) => {
    const acoes = [];
    const pode = (texto, acao, disponivel = true, motivo = '') => acoes.push(botao({ texto, desativado: !disponivel, motivo, t: `r-${acao.acao ?? acao.tipo}-${acao.indice ?? acao.id ?? ''}`, aoTocar: async () => { const r = ctx.agir(acao); if (r.ok) ctx.avancar(); } }));
    if (p.tipo === 'evento') p.escolhas.forEach((x) => pode(x.texto, { tipo: 'escolha', indice: x.indice }, x.disponivel, x.motivo));
    else if (p.tipo === 'navio') p.opcoes.forEach((x) => pode(`${x.rotulo} ${x.detalhe ?? ''}`, { tipo: 'navio', acao: x.acao }, x.disponivel, x.motivo));
    else if (p.tipo === 'gabinete') pode('Apagar a luz', { tipo: 'dormir' });
    else if (p.tipo === 'conselho') {
      p.projetos?.forEach((x) => pode(x.titulo ?? x.id, { tipo: 'projeto', id: x.id }, x.disponivel ?? true));
      p.argumentos?.forEach((x) => pode(x.titulo ?? x.id, { tipo: 'argumento', id: x.id }));
      ['sim', 'nao'].forEach((lado) => pode(lado, { tipo: 'lado', lado }));
      pode('Votar', { tipo: 'votar' });
    } else if (p.tipo === 'fim') acoes.push(botao({ texto: 'Voltar ao título', aoTocar: () => ctx.encerrar() }));
    else pode('Seguir', { tipo: 'seguir' });
    el.replaceChildren(h('h1', { classe: 't-titulo' }, p.tipo), h('div', { estilo: { display: 'flex', flexWrap: 'wrap', gap: '8px', margin: '16px 0' } }, acoes), h('pre', { estilo: { whiteSpace: 'pre-wrap', font: '13px/1.4 monospace' } }, JSON.stringify(p, null, 1)));
  };
  desenha(inicial);
  return { el, atualizar: desenha };
}
