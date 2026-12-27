import { h, svg } from '../base/dom.js';
import { dica, folha } from '../base/componentes.js';
import { icone } from '../../arte/icones.js';
import { ALMANAQUE } from '../../content/almanaque.js';
import { PAGINAS } from '../../content/personagens.js';

export const titulo = 'Almanaque';
export const larga = true;

const DICAS = {
  pedagio: 'Cobre o seu primeiro pedágio.', compra: 'Compre a carga de um navio pelo preço que o capitão declarou.', corrente: 'Barre um navio, ou pergunte a Íris sobre a Torre.',
  montreux: 'Receba um navio de guerra.', passagem: 'Chegue ao segundo dia.', mare_liberum: 'Chegue ao oitavo dia.', ormuz: 'Deixe alguém ficar sem Energia.', malaca: 'Chegue ao oitavo dia.',
  suez: 'Chegue ao terceiro ato.', encalhe: 'Um navio pode atravessar no canal. Esteja lá.', seca: 'Um dia o canal vai ter água de menos.', mar_vermelho: 'Ouça quem anda dando a volta mais longa.',
  frota_fantasma: 'Acuse o transponder de quem navega apagado.', bandeira: 'Acuse um registro que não combina com a bandeira.', calado: 'Acuse um casco fundo demais.',
  cabos: 'Descubra quem mexe no fundo do mar.', minas: 'Alguém conhece o fundo do canal melhor que você.', bloqueio: 'Veja a Tensão chegar a 75, ou ouça falar de embargo.',
  telefone: 'Use o telefone do gabinete.', graos: 'Deixe alguém ficar sem Comida.', greve: 'Ouça as docas quando elas pararem.', arrendamento: 'Peça dinheiro emprestado a quem sorri muito.',
  nao_alinhados: 'Receba os pequenos no cais.', equilibrio: 'Participe do primeiro Conselho.', navio_espiao: 'Descubra um navio com gente e antenas demais.', neutralidade: 'Participe do segundo Conselho.',
  resgate: 'Atenda quem pede socorro no mar.', farol: 'Converse com Nina pelo rádio.', seguro: 'Veja a Tensão chegar a 50.', conteiner: 'Deixe alguém ficar sem Indústria.',
  lagosta: 'Alguém vai brigar por lagosta. Dê ouvidos.', bacalhau: 'Pescadores também fazem guerra. Preste atenção nas redes.', portos_1808: 'Um dia alguém vai lembrar quando os portos se abriram.',
};

function abrirVerbete(ctx, v) {
  ctx.audio.sfx('pagina');
  folha({ titulo: v.titulo, classe: 'folha-verbete', t: 'folha-verbete', conteudo: [
    h('p', { classe: 'alm-local' }, v.local), h('p', { classe: 'alm-texto' }, v.texto),
    h('div', { classe: 'alm-jogo' }, h('strong', {}, 'No jogo'), h('p', {}, v.jogo)),
    h('div', { classe: 'alm-fontes' }, h('h3', {}, 'Para saber mais'), h('ul', {}, v.fontes.map((f) => h('li', {}, h('a', { href: f.url, target: '_blank', rel: 'noopener' }, f.nome))))),
  ] });
}

export function montar(ctx) {
  const abertos = { ...ctx.perfil.almanaque, ...(ctx.jogo?.vistos.almanaque ?? {}) };
  const tem = (v) => v.id in abertos;
  const paginas = PAGINAS.filter((x) => ctx.jogo?.paginas.includes(x.n));
  const cartao = (v) => {
    const b = h('button', { type: 'button', classe: `alm-ficha ${tem(v) ? '' : 'fechada'}`.trim(), dados: { t: `verbete-${v.id}` }, aoClick: () => (tem(v) ? abrirVerbete(ctx, v) : dica(b, DICAS[v.id] ?? 'Continue jogando para descobrir.')) },
      tem(v) ? [h('strong', {}, v.titulo), h('span', {}, v.local)] : [h('strong', {}, svg(icone('cadeado')), 'Ainda por descobrir'), h('span', {}, DICAS[v.id])]);
    return b;
  };
  const vistos = ALMANAQUE.filter(tem);
  return {
    conteudo: [
      h('p', { classe: 'men-intro' }, 'Aqui nada é inventado: são histórias reais de estreitos, canais e gente teimosa, com fonte.'),
      h('p', { classe: 'men-conta' }, `${vistos.length} de ${ALMANAQUE.length} descobertas`),
      paginas.length > 0 && h('section', { classe: 'alm-protocolo' }, h('h3', {}, `O Protocolo, ${paginas.length} de 5 páginas`), h('ol', {}, paginas.map((x) => h('li', { value: x.n }, h('strong', {}, x.titulo), h('p', {}, x.texto))))),
      h('div', { classe: 'alm-grade' }, vistos.map(cartao), ALMANAQUE.filter((v) => !tem(v)).map(cartao)),
    ],
  };
}
