// Ids fechados do contrato e as formas em português que o motor usa para montar frases.
export const POTENCIAS = ['tal', 'bor', 'mer'];
export const FACCOES = ['tal', 'bor', 'mer', 'liv', 'sem'];
export const BENS = ['energia', 'comida', 'industria'];
export const NECESSIDADES = { tal: ['energia', 'industria'], bor: ['comida', 'industria'], mer: ['energia', 'comida'] };
export const EXPORTA = { tal: 'comida', bor: 'energia', mer: 'industria' };
export const COMPRADORAS = { energia: ['tal', 'mer'], comida: ['bor', 'mer'], industria: ['tal', 'bor'] };
export const PREFIXO = { tal: 'TAL', bor: 'BOR', mer: 'MER', liv: 'LIV', sem: 'SEM', ves: 'VES' };
export const EMBAIXADOR = { tal: 'cassandra', bor: 'anatol', mer: 'zaira' };

export const CAMPOS = ['registro', 'calado', 'carga', 'valor', 'transponder', 'tripulacao'];
export const CAMPO_DA_MENTIRA = {
  bandeira_falsa: 'registro', carga_oculta: 'calado', origem_absurda: 'carga', valor_baixo: 'valor',
  apagado: 'transponder', espiao: 'tripulacao', sem_pista: null,
};
export const MENTIRAS = Object.keys(CAMPO_DA_MENTIRA);
export const TIPOS_NAVIO = ['cargueiro', 'petroleiro', 'graneleiro', 'conteineres', 'pesqueiro', 'guerra', 'passageiros', 'pesquisa', 'rebocador', 'veleiro', 'fantasma'];
export const CLIMAS = ['limpo', 'nublado', 'nevoa', 'chuva', 'tempestade'];
export const CARTAS = ['favor', 'segredo', 'ouro', 'promessa'];
export const DELEGADOS_IDS = ['tal', 'bor', 'mer', 'cardume', 'salina', 'pomar', 'vidro', 'coral', 'ves'];
export const FINAIS_IDS = [
  'guerra', 'falencia', 'revolta', 'ocupacao_tal', 'ocupacao_bor', 'ocupacao_mer', 'neutralidade', 'liga',
  'protetorado_tal', 'protetorado_bor', 'protetorado_mer', 'porto_livre', 'mar_fechado', 'partilha',
];

const FORMAS = {
  tal: { nome: 'Talássia', o: 'Talássia', de: 'de Talássia', a: 'a Talássia', com: 'com Talássia', em: 'em Talássia' },
  bor: { nome: 'União Boreal', o: 'a União Boreal', de: 'da União Boreal', a: 'à União Boreal', com: 'com a União Boreal', em: 'na União Boreal' },
  mer: { nome: 'Meridiana', o: 'a Meridiana', de: 'da Meridiana', a: 'à Meridiana', com: 'com a Meridiana', em: 'na Meridiana' },
  liv: { nome: 'Nações Livres', o: 'as Nações Livres', de: 'das Nações Livres', a: 'às Nações Livres', com: 'com as Nações Livres', em: 'nas Nações Livres' },
  sem: { nome: 'Sem-Bandeira', o: 'os Sem-Bandeira', de: 'dos Sem-Bandeira', a: 'aos Sem-Bandeira', com: 'com os Sem-Bandeira', em: 'entre os Sem-Bandeira' },
  ves: { nome: 'Véspera', o: 'Véspera', de: 'de Véspera', a: 'a Véspera', com: 'com Véspera', em: 'em Véspera' },
};
/** falar('bor', 'com') → 'com a União Boreal' */
export const falar = (faccao, forma = 'nome') => FORMAS[faccao]?.[forma] ?? '';
export const NOME_BEM = { energia: 'Energia', comida: 'Comida', industria: 'Indústria', armas: 'Armas' };
export const NOME_TIPO = {
  cargueiro: 'cargueiro', petroleiro: 'petroleiro', graneleiro: 'graneleiro', conteineres: 'porta-contêineres', pesqueiro: 'pesqueiro',
  guerra: 'navio de guerra', passageiros: 'navio de passageiros', pesquisa: 'navio de pesquisa', rebocador: 'rebocador', veleiro: 'veleiro', fantasma: 'cargueiro',
};

export const lista = (x) => (x === undefined || x === null ? [] : Array.isArray(x) ? x : [x]);
export const maiuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const plural = (n, um, varios) => `${n} ${Math.abs(n) === 1 ? um : varios}`;
export const comSinal = (n) => (n < 0 ? `−${-n}` : `+${n}`);
export const florins = (n) => plural(n, 'florim', 'florins');
