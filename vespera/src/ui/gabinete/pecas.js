// Peças que as folhas do gabinete dividem.
import { h, svg } from '../base/dom.js';
import { dica } from '../base/componentes.js';
import { icone } from '../../arte/icones.js';
import { vela } from './objetos.js';

export const custoVela = () => h('span', { classe: 'custo-vela' }, svg(vela(true), 'vela-mini'), '1 vela');

/** Linha de decisão num formulário: ícone, o que é, o que acontece e o porquê quando não dá. */
export function linhaAcao({ icone: nome, rotulo, detalhe, disponivel, motivo, t, custo, aoTocar }) {
  const el = h('button', { type: 'button', classe: 'gab-linha', 'aria-disabled': disponivel ? null : 'true', dados: { t }, aoClick: () => { if (disponivel) aoTocar(); else if (motivo) dica(el, motivo); } },
    nome && svg(icone(nome), 'gab-linha-icone'),
    h('span', { classe: 'gab-linha-texto' }, h('strong', {}, rotulo), h('span', {}, detalhe), !disponivel && motivo && h('span', { classe: 'gab-motivo' }, svg(icone('cadeado')), motivo)),
    disponivel && (custo ?? svg(icone('seta'), 'gab-linha-seta')));
  return el;
}

/** Motivo igual em todas as opções aparece uma vez só, no alto. */
export function motivoComum(opcoes) {
  const motivos = new Set(opcoes.map((o) => (o.disponivel ? '' : o.motivo)));
  return motivos.size === 1 ? [...motivos][0] : '';
}
export const avisoDaFolha = (texto) => h('p', { classe: 'gab-aviso' }, svg(icone('alerta')), h('span', {}, texto));
