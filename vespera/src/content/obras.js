export const OBRAS = [
  { id: 'holofotes', nome: 'Holofotes do Canal', area: 'Porto', custo: 220, exige: null, texto: 'Navio passa até no escuro. Mais 1 hora por dia.' },
  { id: 'rebocador', nome: 'Segundo Rebocador', area: 'Porto', custo: 320, exige: 'holofotes', texto: 'O primeiro vivia cansado. Mais 1 hora por dia.' },
  { id: 'armazem2', nome: 'Armazém Alfandegado', area: 'Porto', custo: 180, exige: null, texto: 'Guarda 6 unidades em vez de 3. Quem compra aqui paga 10% a mais e agradece.' },
  { id: 'regua', nome: 'Régua Eletrônica', area: 'Torre', custo: 150, exige: null, texto: 'Mede o casco e apita. Calado fora do normal aparece marcado na ficha.' },
  { id: 'radar', nome: 'Radar de Vigia', area: 'Torre', custo: 340, exige: 'regua', texto: 'Arma escondida devolve um eco metálico, mesmo com os papéis perfeitos.' },
  { id: 'escuta', nome: 'Sala de Escuta', area: 'Torre', custo: 260, exige: null, texto: 'Dois fones e muita paciência. Uma inspeção por dia sem gastar hora.' },
  { id: 'refeitorio', nome: 'Refeitório das Docas', area: 'Cidade', custo: 160, exige: null, texto: 'Sopa quente às seis. O Povo sobe 1 por dia.' },
  { id: 'hospital', nome: 'Hospital do Porto', area: 'Cidade', custo: 280, exige: 'refeitorio', texto: 'As perdas de apoio do Povo caem pela metade.' },
  { id: 'escola', nome: 'Escola Náutica Livre', area: 'Cidade', custo: 200, exige: null, texto: 'Bolsas para os países pequenos. Nações Livres sobem 1 por dia; 1 carta Favor por semana.' },
  { id: 'linha_direta', nome: 'Linha Direta', area: 'Diplomacia', custo: 240, exige: null, texto: 'Um telefone que ninguém deixa tocar três vezes. Mais 1 ação por noite.' },
  { id: 'arquivo', nome: 'Arquivo Diplomático', area: 'Diplomacia', custo: 220, exige: null, texto: 'Quem guarda recibo, guarda poder. Mais 1 jogada no Conselho; carta Segredo vale 1 a mais.' },
  { id: 'bateria', nome: 'Bateria Costeira', area: 'Defesa', custo: 360, exige: null, texto: 'Nunca atirou. É esse o truque. Relações caem 25% menos; Tensão sobe 1 a menos por noite.' },
];
