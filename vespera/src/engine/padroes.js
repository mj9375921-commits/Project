// Reserva mínima para quando uma lista de conteúdo ainda está vazia: o jogo anda do começo ao fim mesmo sem os roteiristas.
export const NOMES = {
  tal: ['Maré Alta', 'Dama de Nereu', 'Terceira Onda', 'Vento Franco', 'Lorde do Cais', 'Boa Bandeira'],
  bor: ['Neve Antiga', 'Urso Manso', 'Longa Noite', 'Fogo Lento', 'Pão Preto', 'Norte Firme'],
  mer: ['Sol a Prazo', 'Dividendo', 'Engrenagem', 'Alta do Dia', 'Zênite II', 'Bom Negócio'],
  liv: ['Cinco Irmãs', 'Peixe Miúdo', 'Voto de Minerva', 'Salineira', 'Pomarola', 'Última Praia'],
  sem: ['Ninguém Viu', 'Sem Recibo', 'Lua Nova', 'Quem Pergunta'],
};
export const CAPITAES = {
  tal: [{ nome: 'Capitão Bruno Quilha', retrato: 'cap_tal1' }, { nome: 'Capitã Dora Marinho', retrato: 'cap_tal2' }],
  bor: [{ nome: 'Capitão Ivo Geleira', retrato: 'cap_bor1' }, { nome: 'Capitã Olga Nevoeiro', retrato: 'cap_bor2' }],
  mer: [{ nome: 'Capitão Plínio Cifra', retrato: 'cap_mer1' }, { nome: 'Capitã Aurora Juros', retrato: 'cap_mer2' }],
  liv: [{ nome: 'Capitão Tomé Rede', retrato: 'cap_liv1' }, { nome: 'Capitã Lina Coral', retrato: 'cap_liv2' }],
  sem: [{ nome: 'Capitão Fulano', retrato: 'cap_sem1' }, { nome: 'Capitã Beltrana', retrato: 'cap_sem2' }],
};
export const FALAS_CAPITAO = {
  honesto: ['Torre, peço passagem. Papéis em ordem.', 'Bom dia, Torre. Carga declarada, gente cansada.', 'Aqui não há surpresa, Torre. Só mar.'],
  guerra: ['Navio de guerra pedindo passagem. Estamos de passeio.'],
  pesca: ['É só peixe, Torre. O cheiro confirma.'],
  passageiros: ['Temos passageiros com pressa e uma criança enjoada, Torre.'],
  suborno: ['Quem sabe a gente se entende, Torre? Tenho um envelope aqui.'],
  passe: ['Passe diplomático, Torre. O senhor sabe o que isso quer dizer.'],
  urgente: ['Carga urgente, Torre. Lá do outro lado estão contando os pães.'],
};
export const CARGAS_TEXTO = {
  comida: ['trigo e cevada', 'arroz em sacas', 'peixe seco'], energia: ['óleo leve', 'carvão', 'gás engarrafado'], industria: ['peças de máquina', 'aço em bobinas', 'motores'],
  lastro: ['nada, só lastro'], pescado: ['sardinha fresca'], passageiros: ['passageiros e malas'], pesquisa: ['instrumentos de pesquisa'], militar: ['tripulação e munição própria'],
};
export const ACHADOS = {
  armas: ['Caixotes de fuzis atrás de um fundo falso.'], mercadoria: ['Mercadoria que ninguém declarou.'], pessoas: ['Famílias escondidas entre os caixotes.'],
  nada: ['Só papelada torta. Nada escondido.'], espiao: ['Metade da tripulação não sabe dar um nó, mas opera rádio muito bem.'], limpo: ['Tudo em ordem. Até o café era honesto.'],
};
export const NOTICIAS = [
  { id: 'reserva_manchete', tipo: 'manchete', repete: true, peso: 1, titulo: 'O Estreito amanhece aberto', linha: 'Três impérios olham para a mesma corrente. Ela range, mas aguenta.' },
  { id: 'reserva_nota_1', tipo: 'nota', repete: true, peso: 1, titulo: 'Maré', linha: 'Sobe de manhã, desce à tarde. Como o humor do governo.' },
  { id: 'reserva_nota_2', tipo: 'nota', repete: true, peso: 1, titulo: 'Achados e perdidos', linha: 'Um guarda-chuva, um tratado e uma luva esquerda.' },
];
export const DELEGADOS = [
  { id: 'tal', nome: 'Cassandra Pelágio', pais: 'Talássia', pot: 'tal', retrato: 'cassandra', gosta: 'segredo', frase: '' },
  { id: 'bor', nome: 'Anatol Geada', pais: 'União Boreal', pot: 'bor', retrato: 'anatol', gosta: 'promessa', frase: '' },
  { id: 'mer', nome: 'Zaira Solano', pais: 'Meridiana', pot: 'mer', retrato: 'zaira', gosta: 'ouro', frase: '' },
  { id: 'cardume', nome: 'Delegada de Cardume', pais: 'Ilhas Cardume', pot: 'liv', retrato: 'cardume', gosta: 'favor', frase: '' },
  { id: 'salina', nome: 'Duque de Salina', pais: 'Ducado de Salina', pot: 'liv', retrato: 'salina', gosta: 'ouro', frase: '' },
  { id: 'pomar', nome: 'Delegada de Pomar', pais: 'República de Pomar', pot: 'liv', retrato: 'pomar', gosta: 'promessa', frase: '' },
  { id: 'vidro', nome: 'Delegado de Vidro', pais: 'Cantão de Vidro', pot: 'liv', retrato: 'vidro', gosta: 'segredo', frase: '' },
  { id: 'coral', nome: 'Delegado de Coral', pais: 'Atol de Coral', pot: 'liv', retrato: 'coral', gosta: 'favor', frase: '' },
  { id: 'ves', nome: 'Otávio Domingos', pais: 'Véspera', pot: 'ves', retrato: 'otavio', gosta: 'favor', frase: '' },
];
export const RESOLUCOES = {
  tonelagem: {
    dia: 7, titulo: 'Limite de Tonelagem', texto: 'No máximo um navio de guerra por dia no Estreito, somando todas as bandeiras.',
    vies: { tal: -2, bor: 1, mer: 0, cardume: 1, salina: -1, pomar: 2, vidro: -1, coral: 1, ves: 0 },
    sim: { efeitos: {}, falas: [] }, nao: { efeitos: { tensao: 5 }, falas: [] },
  },
  forca_paz: {
    dia: 14, titulo: 'Força Internacional de Paz', texto: 'Soldados das três potências passam a dormir em Véspera. Para nossa segurança, dizem.',
    vies: { tal: 2, bor: 1, mer: 2, cardume: -1, salina: 0, pomar: -2, vidro: 1, coral: -1, ves: 0 },
    sim: { efeitos: { tensao: -15, povo: -8 }, falas: [] }, nao: { efeitos: { tensao: 5, povo: 5 }, falas: [] },
  },
};
const PROTETORADO = (pot) => Object.fromEntries(['tal', 'bor', 'mer'].map((p) => [p, p === pot ? 3 : -2]));
export const PROJETOS = {
  neutralidade: { titulo: 'Renovar o tratado', texto: 'Mais cinquenta anos de Corrente, café e má vontade.', vies: { tal: -1, bor: -1, mer: -1, cardume: 1, salina: 0, pomar: 1, vidro: 0, coral: 1, ves: 1 } },
  liga: { titulo: 'Liga dos Estreitos', texto: 'Ler o Protocolo Crepúsculo em voz alta e entregar o canal a todos.', vies: { tal: -2, bor: -2, mer: -2, cardume: 2, salina: 1, pomar: 2, vidro: 0, coral: 3, ves: 0 } },
  protetorado_tal: { titulo: 'Protetorado de Talássia', texto: 'A bandeira azul na Torre.', vies: { ...PROTETORADO('tal'), cardume: 0, salina: 1, pomar: -1, vidro: 0, coral: 0, ves: 0 } },
  protetorado_bor: { titulo: 'Protetorado da União Boreal', texto: 'A bandeira carmim na Torre.', vies: { ...PROTETORADO('bor'), cardume: 0, salina: 0, pomar: 0, vidro: 0, coral: 0, ves: 0 } },
  protetorado_mer: { titulo: 'Protetorado da Meridiana', texto: 'A bandeira dourada na Torre, em doze parcelas.', vies: { ...PROTETORADO('mer'), cardume: 0, salina: 1, pomar: -1, vidro: 1, coral: 0, ves: 0 } },
  porto_livre: { titulo: 'Porto sem bandeira', texto: 'Nenhum dono, nenhuma pergunta, todos os navios.', vies: { tal: -1, bor: -1, mer: 0, cardume: 1, salina: 1, pomar: 0, vidro: 1, coral: 1, ves: 0 } },
  mar_fechado: { titulo: 'Fechar o canal para sempre', texto: 'Há cargas no fundo. Basta um gesto.', vies: {} },
};
export const ARGUMENTOS = [
  { id: 'medo', titulo: 'Medo', texto: 'Lembrar a todos do que há no fundo do canal.', forte: 'O salão fica em silêncio. Todos olham para a janela.', fraco: 'Ninguém parece assustado o bastante.' },
  { id: 'interesse', titulo: 'Interesse', texto: 'Mostrar quanto custa um dia de canal fechado.', forte: 'Os lápis correm. As contas fecham.', fraco: 'Alguém boceja na segunda planilha.' },
  { id: 'principio', titulo: 'Princípio', texto: 'Falar do povo de Véspera e da palavra dada.', forte: 'Alguém enxuga os olhos com o crachá.', fraco: 'Princípios, murmuram, com um sorriso.' },
];
