// Conquistas. As secretas aparecem fechadas até acontecerem.

const c = (id, titulo, texto, quando, secreta = false) => ({ id, titulo, texto, quando, secreta });

export const CONQUISTAS = [
  // Ofício
  c('primeira_mentira', 'Isso não é um peixe', 'Pegou a primeira mentira de um capitão.', { min: { 'estat.acusacoesCertas': 1 } }),
  c('olho_de_farol', 'Olho de farol', 'Acertou 30 acusações numa partida.', { min: { 'estat.acusacoesCertas': 30 } }),
  c('cem_navios', 'Cem navios e uma cadeira', 'Atendeu 100 navios. A mola da cadeira também contou.', { min: { 'estat.navios': 100 } }),
  c('desculpe_capitao', 'Peço desculpas, foi a letra', 'Errou 5 acusações na mesma partida. Os capitães se lembram.', { min: { 'estat.acusacoesErradas': 5 } }),
  c('balcao', 'Loja aberta', 'Comprou 5 cargas inteiras.', { min: { 'estat.comprados': 5 } }),
  c('cofre_cheio', 'O cofre não fecha', 'Juntou 1.500 florins. O Ministério já ligou para dar parabéns.', { min: { tesouro: 1500 } }),
  c('mestre_de_obras', 'Segurem a escada', 'Construiu 6 obras.', { min: { 'estat.obras': 6 } }),
  c('telefonista', 'Todas as linhas ocupadas', 'Fez 15 ligações. O fio já conhece a sua voz.', { min: { 'estat.ligacoes': 15 } }),

  // Gente
  c('cidade_acordada', 'Eles acendem a luz', 'Levou o apoio do Povo ao máximo.', { min: { povo: 100 } }),
  c('porta_aberta', 'O próximo é aqui', 'Acolheu quem os outros portos mandaram seguir.', { flag: 'refugiados_acolhidos' }),
  c('salva_vidas', 'Vocês vêm?', 'Participou de 4 resgates.', { min: { 'estat.resgates': 4 } }),
  c('palavra_dada', 'Palavra não afunda', 'Cumpriu uma promessa feita por telefone.', { flag: 'promessa_cumprida' }),
  c('noite_em_claro', 'E acordados ficaremos', 'Passou a vigília com a cidade inteira.', { flag: 'vigilia' }),
  c('panela', 'Emil. Não mexer.', 'Deu destino à panela do Paciência.', { ou: [{ flag: 'panela_devolvida' }, { flag: 'panela_no_cais' }] }, true),
  c('confissao', 'Em pé, no meio do cais', 'Contou à cidade o que já tinha aceitado calar.', { flag: 'suborno_confessado' }, true),

  // Diplomacia
  c('equilibrista', 'Três xícaras numa bandeja', 'Do dia 14 em diante, teve as três potências com relação 60 ou mais.', { diaMin: 14, min: { 'rel.tal': 60, 'rel.bor': 60, 'rel.mer': 60 } }),
  c('cinco_pequenos', 'Cinco pequenos em pé', 'Levou a relação com as Nações Livres a 85.', { min: { 'rel.liv': 85 } }),
  c('beira', 'Quase', 'Viu a Tensão passar de 85 e trouxe de volta para menos de 50.', { viu: 'crise_tensao', max: { tensao: 49 } }),

  // Mistério
  c('elisa', 'Elisa', 'Achou uma sopa quente e ninguém para tomar.', { flag: 'fantasma_1_visto' }, true),
  c('ilesa', 'Ilesa', 'Outra sopa. Outro nome. As mesmas letras.', { flag: 'fantasma_2_visto' }, true),
  c('alise', 'Alise', 'Faltava uma torre no tabuleiro.', { flag: 'fantasma_3_visto' }, true),
  c('elias', 'Mesa para dois', 'Leu as cinco letras na ordem certa e bateu à porta.', { flag: 'elias_encontrado' }, true),
  c('protocolo', 'Protocolo Crepúsculo', 'Reuniu as cinco páginas.', { min: { paginas: 5 } }),

  // Fim
  c('sem_dono', 'O mar não assina', 'Terminou com o Estreito aberto e sem dono.', { ou: [{ flag: 'fim_neutralidade' }, { flag: 'fim_liga' }, { flag: 'fim_porto_livre' }] }),
];
