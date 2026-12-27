import { h, svg } from '../base/dom.js';
import { icone } from '../../arte/icones.js';

export const titulo = 'Como jogar';
export const larga = true;

const MINUTO = [
  ['farol', 'Você vigia um estreito', 'Durante 21 dias, cada navio que quer passar depende de você.'],
  ['registro', 'Leia a ficha', 'Compare o que o capitão diz com o que a ficha mostra. Quem mente deixa pista.'],
  ['liberar', 'Decida', 'Liberar rende pedágio. Barrar irrita quem estava em ordem. Na dúvida, inspecione: custa 1 hora a mais.'],
  ['tensao', 'Cuide de três coisas', 'Tensão longe de 100, Povo e relações longe de 0, dinheiro no cofre.'],
  ['lampada', 'À noite, governe', 'Telefone, construa, venda. Apague a luz e o mundo anda mais um dia.'],
];
const DETALHES = [
  ['Onde a mentira aparece', [
    ['registro', 'Registro', 'As letras têm de combinar com a bandeira.'], ['calado', 'Calado', 'Cada unidade de carga afunda o casco 1 marca. Fundo demais é carga escondida. Em dia de tempestade, 1 marca a mais é normal.'],
    ['rota', 'Carga', 'Talássia vende Comida; a Boreal, Energia; a Meridiana, Indústria. Potência vendendo o que não produz é papel falso.'], ['valor', 'Valor', 'Muito abaixo do preço do dia, alguém está fugindo do pedágio.'],
    ['transponder', 'Transponder', 'Desligado é infração.'], ['tripulacao', 'Tripulação', 'Gente demais para o tipo de navio.'],
  ]],
  ['O que fazer com um navio', [
    ['acusar', 'Acusar', 'Toque no campo suspeito da ficha. Acertou: a verdade aparece de graça. Errou: a relação cai 2, e não há segunda chance com esse navio.'],
    ['inspecionar', 'Inspecionar', 'Revela tudo. Custa 1 hora a mais e ofende um pouco quem estava limpo.'],
    ['comprar', 'Comprar a carga', 'Você paga o valor declarado e guarda no armazém. Ótimo contra quem declarou de menos.'],
    ['multar', 'Multar', 'Só depois de revelada a irregularidade. O navio passa e paga.'], ['apreender', 'Apreender', 'Armas e carga escondida ficam com você. A bandeira não gosta nada.'],
  ]],
  ['O mundo', [
    ['energia', 'Reservas', 'Cada potência gasta seus bens toda noite. Quem fica sem culpa você, e a Tensão sobe.'], ['povo', 'Desgaste', 'Toda noite o Povo e as relações caem um pouco, mais a cada ato. O relatório avisa antes.'],
    ['florim', 'Pedágio', '5% agrada, 10% ninguém comenta, 20% irrita.'], ['militar', 'Navios de guerra', 'Encher só um arsenal desequilibra o mar. Diferença grande alimenta a Tensão.'],
    ['alerta', 'Última chance', 'Antes de cada derrota há uma cena de crise. Nada acaba de surpresa.'],
  ]],
  ['Noite e Conselho', [
    ['telefone', 'Velas', 'Telefonema e saída à rua gastam uma vela. Obras, armazém e pedágios não.'], ['obras', 'Obras', 'Uma por noite. Duram até o fim.'],
    ['voto_sim', 'Conselho', 'Nos dias 7 e 14, nove delegados votam. Escolha um lado e jogue cartas para trazer os outros. Empate rejeita.'],
    ['pagina', 'Dia 21', 'Na Conferência você propõe o futuro do Estreito. O que fez até lá decide o que pode propor.'],
  ]],
];
const TECLAS = [['1 a 4', 'escolher o que fazer com o navio'], ['R', 'ler as Ordens do dia'], ['M', 'abrir o mapa'], ['Espaço ou Enter', 'seguir adiante'], ['Tab', 'andar entre os botões'], ['Esc', 'fechar a folha ou pausar']];
const itens = (lista) => h('ul', { classe: 'aju-lista' }, lista.map(([desenho, nome, texto]) => h('li', {}, svg(icone(desenho), 'aju-icone'), h('div', {}, h('strong', {}, nome), h('p', {}, texto)))));

export function montar() {
  return {
    conteudo: [
      h('section', { classe: 'aju-minuto' }, h('h3', {}, 'O essencial, em um minuto'), itens(MINUTO)),
      DETALHES.map(([nome, lista]) => h('details', { classe: 'aju-parte' }, h('summary', {}, nome), itens(lista))),
      matchMedia('(any-pointer: fine)').matches && h('details', { classe: 'aju-parte' }, h('summary', {}, 'Teclado'), h('dl', { classe: 'aju-teclas' }, TECLAS.map(([tecla, faz]) => h('div', {}, h('dt', {}, h('kbd', {}, tecla)), h('dd', {}, faz))))),
    ],
  };
}
