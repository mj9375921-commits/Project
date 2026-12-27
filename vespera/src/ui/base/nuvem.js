// Partida guardada na conta: começa no celular, continua no computador.
// Só existe quando o jogo roda publicado no Claude, com sessão aberta. Fora dali, nada aqui faz efeito.
let doc = null;
let enviando = false;
let pendente = null;

/** Liga e devolve o que está guardado ({ jogo, perfil, quando }) ou null. */
export async function ligar() {
  try {
    const usar = window.claude?.use;
    if (!usar) return null;
    const [db, pessoa] = await Promise.all([usar('db'), usar('user')]);
    const id = await pessoa?.id();
    if (!db || !id) return null;
    const alvo = db.doc(`data/users/${id}/vespera`);
    const foto = await alvo.get();
    // Resposta não confirmada: melhor ficar só no aparelho do que gravar por cima de algo mais novo.
    if (foto.metadata?.fromCache) return null;
    doc = alvo;
    return abrir(foto);
  } catch (erro) {
    console.info('Partida só neste aparelho:', erro?.message ?? erro);
    return null;
  }
}

/** Confere de novo o que está guardado (outro aparelho pode ter jogado). */
export async function buscar() {
  try { return doc && abrir(await doc.get()); } catch { return null; }
}

function abrir(foto) {
  if (!foto.exists) return null;
  const { jogo, perfil, quando } = foto.data();
  return { jogo: JSON.parse(jogo), perfil: JSON.parse(perfil), quando };
}

/** Guarda uma cópia. Uma escrita por vez; se chegarem várias, só a última importa. */
export async function subir({ jogo, perfil, quando }) {
  if (!doc) return;
  pendente = { jogo: JSON.stringify(jogo ?? null), perfil: JSON.stringify(perfil), quando };
  if (enviando) return;
  enviando = true;
  while (doc && pendente) {
    const dados = pendente;
    pendente = null;
    try { await doc.set(dados); } catch (erro) {
      if (erro?.code !== 'unavailable' && erro?.code !== 'resource_exhausted') doc = null;
      break;
    }
  }
  enviando = false;
}
