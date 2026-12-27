// Todas as constantes do equilíbrio moram aqui. Dificuldade Diplomata, salvo indicação.
//
// O que mudou em relação ao GDD, medido por ferramentas/robos.mjs com o roteiro completo (as cenas dão bem mais Povo e florins do que o GDD previa):
//   custeio 60/80/100 -> 65/100/140; Tensão diária 1/1,5/2 -> 2/5/7; DESGASTE é novo (perda de Povo e relações toda noite)
//   multa 30% até 120 -> 17% até 80; venda do armazém 95% -> 70% do preço; infrações: metade dos florins e +1 de Tensão
//   Véspera: Tensão x1,3 -> x1,15; perdas x1,15 -> x1,08; custeio +20% -> +10%

export const DIAS = 21;
export const atoDoDia = (dia) => (dia <= 7 ? 1 : dia <= 14 ? 2 : 3);

export const DIFICULDADES = {
  historia: { tensao: 0.6, perdas: 0.75, florins: 300, horas: 9, custeio: 1, destaque: true },
  diplomata: { tensao: 1, perdas: 1, florins: 200, horas: 8, custeio: 1, destaque: false },
  vespera: { tensao: 1.15, perdas: 1.08, florins: 150, horas: 8, custeio: 1.1, destaque: false },
};

export const INICIO = {
  povo: 60, tensao: 15,
  rel: { tal: 50, bor: 50, mer: 50, liv: 50, sem: 35 },
  estoque: 6, arsenal: 3, tarifa: 10, promessas: 1,
};

// O que cada dia ensina
export const DIA_DO_CAMPO = { registro: 2, calado: 2, carga: 3, valor: 4, transponder: 6, tripulacao: 8 };
export const DIA_DA_MENTIRA = { bandeira_falsa: 1, carga_oculta: 2, origem_absurda: 3, valor_baixo: 4, apagado: 6, espiao: 8, sem_pista: 9 };
export const REGRAS_DO_DIA = { 1: ['registro'], 2: ['calado', 'armas'], 3: ['exportacao'], 4: ['valor'], 5: ['guerra'], 6: ['transponder'], 8: ['tripulacao'], 10: ['passe'] };
export const DIA_DO_PAINEL = { obras: 2, mapa: 3, armazem: 4, telefone: 5, rua: 6 };
export const DIA_INSPECIONAR = 2;
export const DIA_COMPRAR = 4;
export const DIA_CHAMAR = 4;
export const DIA_GUERRA = 5;
export const DIA_PASSE = 10;
export const DIA_URGENTE = 6;

// Movimento do Estreito
export const NAVIOS_POR_DIA = [5, 6, 7, 7, 7, 8, 8, 8, 8, 8, 8, 8, 8, 8, 9, 9, 9, 9, 9, 9, 9];
export const MENTIROSOS = { 1: [2, 3], 2: [3, 3], 3: [3, 4] };
export const NAVIOS_DE_GUERRA = { 1: [1, 1], 2: [1, 2], 3: [1, 3] };
export const PESO_DA_MENTIRA = { bandeira_falsa: 3, carga_oculta: 4, origem_absurda: 2, valor_baixo: 3, apagado: 3, espiao: 2, sem_pista: 2 };
export const PESO_DA_CLASSE = { comercio: 62, livre: 16, passageiros: 9, pesca: 7, pesquisa: 6 };
export const QUANTIDADES = { 1: [[1, 25], [2, 45], [3, 30]], 2: [[1, 40], [2, 42], [3, 18]], 3: [[1, 34], [2, 42], [3, 24]] };
export const CHANCE_SEGUNDA_MENTIRA = 0.16;
export const DIA_SEGUNDA_MENTIRA = 9;
export const CHANCE_SUBORNO = 0.45;
export const CHANCE_PASSE = 0.12;
export const CHANCE_URGENTE = 0.35;
export const TRIPULACAO = {
  cargueiro: [12, 26], petroleiro: [16, 28], graneleiro: [14, 26], conteineres: [14, 28], pesqueiro: [4, 11], guerra: [120, 260],
  passageiros: [28, 58], pesquisa: [16, 38], rebocador: [4, 9], veleiro: [2, 9], fantasma: [6, 14],
};
export const TRIPULACAO_MAXIMA = { cargueiro: 30, petroleiro: 30, graneleiro: 30, conteineres: 30, pesqueiro: 12, guerra: 300, passageiros: 60, pesquisa: 40, rebocador: 12, veleiro: 12, fantasma: 30 };
export const FAIXA_HONESTA = [0.92, 1.08];
export const FAIXA_BAIXA = [0.36, 0.62];
export const FAIXA_BAIXA_EVIDENTE = [0.32, 0.42];
export const PESO_DO_CLIMA = {
  1: { limpo: 50, nublado: 35, chuva: 15 },
  2: { limpo: 26, nublado: 28, chuva: 18, nevoa: 14, tempestade: 14 },
  3: { limpo: 20, nublado: 30, chuva: 20, nevoa: 14, tempestade: 16 },
};
export const DIA_DE_TEMPO_RUIM = 9;
export const DIA_TEMPESTADE_CERTA = 12;

// Decisões
export const PRECO_BASE = { comida: 80, energia: 100, industria: 120 };
export const TARIFAS = { 5: 1, 10: 0, 20: -2 };
export const APERTO = 4;
export const FALTA = 1;
export const EFEITO = {
  honesto: { flag: 1, destino: 1 },
  barrarHonesto: { flag: -4, destino: -2 },
  barrarIrregular: -1,
  barrarArmas: -1,
  inspecionarHonesto: -1,
  acusarErrado: -2,
  multar: -2,
  apreender: -6,
  apreenderArmas: -2,
  comprar: -1, comprarBarato: -3,
  guerraLiberado: 1, guerraBarrado: -6, guerraExcesso: 4,
  armas: { tensao: 4, outras: -2 },
  fila: -1, filaGuerra: -3,
  vistaGrossa: 2,
  passe: { inspecionar: -4, barrar: -4 },
  urgente: { liberar: 2, barrar: -3 },
  embargo: { tesouro: -25, tensao: 3, outras: -2, barrar: -2 },
};
export const INFRACAO = {
  bandeira_falsa: { tesouro: -12, tensao: 3 },
  origem_absurda: { tesouro: -12, tensao: 2 },
  carga_oculta: { tesouro: -10, tensao: 1 },
  apagado: { tesouro: -8, tensao: 3 },
  espiao: { tensao: 2, 'cartas.segredo': -1 },
  sem_pista: {},
};
export const MULTA = { fracao: 0.17, min: 20, max: 80 };
export const VALOR_DA_ARMA = 150;
export const ACOLHER = { povoComPao: 3, povoSemPao: -2, origem: -3, sem: 2, precoDoPao: 100 };

// A virada da noite
export const CONSUMO = 1;
export const CUSTEIO = { 1: 65, 2: 100, 3: 140 };
export const TENSAO_DIARIA = { 1: 2, 2: 5, 3: 7 };
/** A espera cansa todo mundo: perda por noite, por ato. `folga` é a fração extra perdida do que passa de `conforto`. */
export const DESGASTE = { povo: { 1: 3, 2: 6, 3: 8 }, rel: { 1: 1, 2: 3, 3: 4.5 }, conforto: 60, folga: 0.08 };
export const EM_FALTA = { rel: -3, tensao: 1.5 };
export const ARSENAL_DESIGUAL = [[5, 3], [3, 1]];
export const POVO_NOITE = { refeitorio: 1, precoAlto: 110, caro: -1, vermelho: -2 };
export const NOITES_NO_VERMELHO = 3;

// Gabinete
export const ACOES_POR_NOITE = 2;
export const TELEFONE = {
  cortesia: { primeira: 4, repetida: 2, dias: 7 },
  acalmar: { tensao: -5, repetida: -2, dias: 3, exige: 40 },
  credito: { florins: 200, devolver: { tal: 260, bor: 260, mer: 240 }, prazo: 5, calote: { rel: -15, tensao: 3 } },
  segredo: { rival: -3, tensao: 1 },
  promessa: { dias: 2, cumpriu: 10, quebrou: -12 },
};
export const ARMAZEM = {
  capacidade: 3, ampliada: 6, venda: 0.7, bonus: 0.1,
  vender: 1, doar: 4, doarEmFalta: 7, distribuir: 4, distribuirPorNoite: 2,
  armas: { destruirTensao: -2, destruirPovo: 1, preco: 150, rel: 5, tensao: 3 },
};
export const RUA = {
  festa: { florins: -80, povo: 7, dias: 3 },
  sussurro: { florins: -30, navios: 2 },
  hora_extra: { florins: -40, povo: -2, horas: 1 },
};
export const ESCOLA = { rel: 1, favorACada: 7 };

// Conselho e Conferência
export const JOGADAS = { conselho: 4, conferencia: 6 };
export const CARTA = {
  favor: { base: 1, livres: 2 },
  segredo: { base: 2, rel: -5 },
  ouro: { base: 1, florins: 60 },
  promessa: { base: 2, dias: 4, rel: -6, perdoa: 60 },
  preferida: 1,
};

// Crises e ritmo das cenas
export const LIMIAR = { tensao: 85, povo: 12, rel: 12 };
export const CHANCE_AVULSO = { manha: 0.55, turno: 0.75, noite: 0.8 };
export const MAX_HISTORIA_POR_MOMENTO = 2;
