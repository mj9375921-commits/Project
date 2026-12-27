import { h, svg } from '../base/dom.js';
import { icone } from '../../arte/icones.js';

export const titulo = 'Ajustes';

export function montar(ctx, { aoFechar }) {
  const { ler, mudar } = ctx.ajustes;
  const volume = (chave, nome) => {
    const valor = h('output', {}, `${Math.round(ler(chave) * 100)}`);
    const campo = h('input', { type: 'range', min: '0', max: '100', step: '5', id: `aj-${chave}`, dados: { t: `volume-${chave}` } });
    const pintar = () => { valor.textContent = campo.value; campo.style.setProperty('--parte', `${campo.value}%`); };
    campo.value = String(Math.round(ler(chave) * 100));
    campo.addEventListener('input', () => { pintar(); mudar({ [chave]: Number(campo.value) / 100 }); });
    // Ao soltar, uma amostra do que acabou de mudar.
    campo.addEventListener('change', () => { if (chave !== 'musica') ctx.audio.sfx(chave === 'vozes' ? 'papel' : 'carimbo'); });
    pintar();
    return h('div', { classe: 'aj-volume' }, h('label', { for: campo.id }, nome), campo, valor);
  };
  const escolha = (nome, chave, opcoes, atual = ler(chave)) => {
    const botoes = opcoes.map(([valor, rotulo]) => h('button', { type: 'button', classe: 'aj-opcao', 'aria-pressed': String(valor === atual), dados: { t: `${chave}-${valor}` }, aoClick: (ev) => {
      botoes.forEach((b) => b.setAttribute('aria-pressed', String(b === ev.currentTarget)));
      mudar({ [chave]: valor });
      ctx.audio.sfx('toque');
      if (chave === 'vibrar' && valor) ctx.vibrar(40);
    } }, rotulo));
    return h('div', { classe: 'aj-linha', role: 'group', 'aria-label': nome }, h('span', {}, nome), h('div', { classe: 'aj-opcoes' }, botoes));
  };
  const mudo = h('button', { type: 'button', classe: 'aj-mudo', dados: { t: 'mudo' }, aoClick: () => { mudar({ mudo: !ler('mudo') }); if (!ler('mudo')) ctx.audio.sfx('toque'); } });
  const pintarMudo = () => { const m = ler('mudo'); mudo.setAttribute('aria-pressed', String(m)); mudo.replaceChildren(svg(icone(m ? 'som_mudo' : 'som')), h('span', {}, m ? 'Som desligado. Ligar' : 'Som ligado. Desligar')); };
  pintarMudo();
  aoFechar(ctx.ajustes.aoMudar(pintarMudo));

  return {
    conteudo: [
      h('section', { classe: 'aj-parte' }, h('h3', {}, 'Som'), mudo, volume('geral', 'Geral'), volume('musica', 'Música'), volume('efeitos', 'Efeitos'), volume('vozes', 'Vozes')),
      h('section', { classe: 'aj-parte' }, h('h3', {}, 'Leitura'),
        escolha('Tamanho do texto', 'texto', [['normal', 'Normal'], ['grande', 'Grande'], ['enorme', 'Enorme']]),
        escolha('Velocidade das falas', 'velocidade', [['normal', 'Normal'], ['rapida', 'Rápida'], ['instantanea', 'Na hora']])),
      h('section', { classe: 'aj-parte' }, h('h3', {}, 'Conforto'),
        escolha('Movimento', 'menosMovimento', [[false, 'Completo'], [true, 'Reduzido']], ctx.ajustes.menosMovimento()),
        'vibrate' in navigator && escolha('Vibração', 'vibrar', [[true, 'Ligada'], [false, 'Desligada']])),
    ],
  };
}
