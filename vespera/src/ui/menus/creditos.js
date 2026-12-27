import { h, svg } from '../base/dom.js';
import { logo } from '../../arte/logo.js';

export const titulo = 'Créditos';

const FONTES = [['Limelight', 'https://fonts.google.com/specimen/Limelight'], ['Barlow e Barlow Condensed', 'https://fonts.google.com/specimen/Barlow']];

export function montar() {
  const parte = (nome, ...corpo) => h('section', { classe: 'cre-parte' }, h('h3', {}, nome), corpo);
  return {
    conteudo: h('div', { classe: 'cre' },
      svg(logo({ compacto: true }), 'cre-logo'),
      h('p', { classe: 'men-intro' }, 'Um jogo sobre um estreito que não existe, feito de histórias de estreitos que existem.'),
      parte('Tudo feito em código', h('p', {}, 'Navios, retratos, mapa, mar, sons e música são desenhados e tocados pelo próprio jogo, na hora. Não há uma foto nem uma gravação aqui dentro.')),
      parte('Letras', h('ul', {}, FONTES.map(([nome, url]) => h('li', {}, h('a', { href: url, target: '_blank', rel: 'noopener' }, nome)))), h('p', {}, 'Usadas sob a SIL Open Font License 1.1.')),
      parte('Devemos inspiração a', h('p', {}, 'Papers, Please, de Lucas Pope, pela dignidade da burocracia. Reigns, pela política em gestos curtos. Suzerain, pelo peso das decisões. Twilight Struggle, pela Tensão. E às cidades que vivem de ver navio passar.')),
      parte('A história de verdade', h('p', {}, 'Cada verbete do Almanaque traz suas fontes. Os países do jogo são inventados; qualquer semelhança é culpa da geografia.'))),
  };
}
