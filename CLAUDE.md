# Canal "Entregou a Dama" — manual de produção

Canal de xadrez em português (Brasil), no YouTube e no Instagram. Este repositório é o
estúdio: os vídeos são feitos em Remotion (React), com narração por TTS e efeitos sonoros.
Fale com o dono do canal em português, informal e direto.

## Formatos

| Formato | Tamanho | Duração | Frequência |
|---|---|---|---|
| Short / Reel | 1080x1920, 30 fps | 45–75 s | 7 por semana (1 por dia) |
| Vídeo longo (YouTube) | 1920x1080, 30 fps | 4–7 min | 1 por semana |

- **Shorts:** top 3, "você acharia esse lance?", erro ou lance genial de uma partida famosa, armadilhas.
  Gancho forte nos 2 primeiros segundos, final com pergunta pra comentar.
  **Todo short tem loop:** a última frase fica em aberto ("…porque…") e é completada pela
  primeira frase do vídeo, sem pausa no fim, pra quem assiste emendar e rever sem perceber.
  Pergunta/CTA vem antes da frase de loop.
- **Longos:** histórias e explicações mais complexas (ex.: Fischer x Spassky 1972, Deep Blue x
  Kasparov, a Partida do Século). Divididos em capítulos, com momentos de tabuleiro animado.

Antes de escolher o tema, leia `content/historico.md` (pra não repetir) e `content/ideias.md`.
A cada vídeo novo, acrescente uma linha em `content/metricas.md`. Ao chegar em 30 vídeos postados,
lembre o dono de mandar os números para a análise do que mais deu certo.

## Identidade visual (não mudar sem o dono pedir)

- Fundo escuro quente, vermelho `#FF3B30` e âmbar `#FFB800`; tabuleiro terracota
  (`#F1E4CC` / `#B9693F`); peças cburnett em `public/pecas/`. Cores em `src/erros/estilo.ts`.
- Fontes: Anton (títulos) e Inter (texto), em `public/fontes/`.
- Selo "ENTREGOU A DAMA" no topo; carimbo "??" vermelho nos erros; barra de avaliação; legenda
  karaokê. Tudo reto: o dono não gosta de elementos muito tortos/na diagonal (inclinação leve, no máximo).
- Não copiar o visual do canal "lances 1 em 1 milhão" (roxo, ciano, layout dele).

## Regras de conteúdo (obrigatórias)

1. **Só fatos reais.** Partidas, datas, lugares e jogadores verdadeiros. Nada de citações inventadas.
2. **Todo lance passa no chess.js**: escreva a partida inteira em SAN e confira que todos os lances
   são legais (ver `src/erros/partidas.ts`). Se a sequência não validar, troque de partida.
3. **Afirmações de "erro" ou "lance genial" conferidas no Stockfish** (pacote npm `stockfish`,
   instale numa pasta temporária, motor `single`): mostre a avaliação antes/depois na barra.
4. Se não tiver certeza de um fato, não use. Escolha outro tema.
5. Nada de polêmica sobre trapaça/acusações a jogadores reais.

## Voz e sons

- **Voz padrão: ElevenLabs, voz Brian** (`nPczCjzI2devNBz1zQrb`, modelo `eleven_multilingual_v2`):
  `python3 scripts/gerar_voz_elevenlabs.py nPczCjzI2devNBz1zQrb 1.08 <roteiro.json> <pasta_wav> <duracoes.json>`.
  A chave é injetada pelo proxy (cabeçalho `xi-api-key`); não precisa de variável.
  Escreva casas como fala: "dê dois", "é cinco" (o script troca d2/e5/f2/e3; acrescente outras em `TROCAS`).
- **Créditos:** quando o conector ElevenLabs estiver disponível, confira o saldo real com
  `account_get_usage` (o histórico em `content/elevenlabs-uso.json` é só estimativa e superestima o gasto).
  Quando imprimir "AVISO: créditos do ElevenLabs acabando", avise o dono logo no começo do resumo,
  com quantos restam e a sugestão do plano Starter (~US$ 5/mês, 30 mil créditos).
- Se o ElevenLabs recusar por falta de créditos, use o Kokoro (`scripts/gerar_voz.py`, modelos em
  github.com/thewh1teagle/kokoro-onnx releases `model-files-v1.0`) e **avise o dono** no resumo.
- Efeitos em `public/sfx/` (fahhh, boom = vine boom, trombone, carimbo, whoosh, peca,
  riser, arranhao, bruh). **Não usar o "ai ai ai" (`aiaiai.wav`): o dono não curtiu.** e música em `public/musica/fundo.wav`. Mais memes: www.myinstants.com e
  remotion.media estão liberados na rede. Varie os efeitos entre vídeos.
- Mixagem: voz por cima, música abaixando sob a voz (ver `src/erros/Trilha.tsx`), final em -14 LUFS.

## Como fazer um vídeo novo

1. Ambiente novo: `npm i`. Renderize sempre com
   `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`
   (se esse caminho não existir, procure o headless shell em `/opt/pw-browsers`).
2. Crie a pasta do vídeo `src/videos/<AAAA-MM-DD>-<slug>/` com `roteiro.json`, `partidas.ts`,
   a linha do tempo e o componente; voz em `public/voz/<slug>/`. Reaproveite os componentes de
   `src/erros/` (Tabuleiro, Cenas, Legendas, Trilha), generalizando-os se precisar, sem quebrar o
   vídeo `ErrosXadrez`. Registre uma `<Composition>` nova em `src/Root.tsx`.
3. Gere a voz, confira o visual renderizando quadros soltos (`--frames=...`), depois o vídeo inteiro.
4. Normalize o áudio: `ffmpeg -i bruto.mp4 -af loudnorm=I=-14:TP=-1.5:LRA=11 ...` e remonte sem
   re-renderizar a imagem.
5. Escreva `out/<slug>-postagem.md` com: título do YouTube (até 100 caracteres, com #shorts nos
   shorts), descrição, tags, legenda do Instagram com hashtags, e sugestão de capa.
6. Registre o vídeo em `content/historico.md`, faça commit (o MP4 fica em `out/`, que não vai pro git)
   e envie o MP4 + a postagem pro dono.

## Publicação

**Nunca publique sem um "pode" explícito do dono para aquele vídeo.** Publicar exige o computador
dele conectado (Remote Control) com YouTube Studio e Instagram logados.
