# Trilha sonora de *A Chama de Lumen*: referências e como foram aplicadas

Toda a música e todos os efeitos foram **compostos por nós** e são sintetizados em tempo real por
`game/js/audio.js`. Nenhuma melodia, linha de baixo ou progressão foi copiada de outro jogo.
A pesquisa abaixo serviu para aprender **técnicas** (como os compositores de 8/16 bits escreviam
com poucos canais) e **linguagem** (modos, leitmotiv, variação), não para pegar notas emprestadas.

> **Como a pesquisa foi feita:** nesta sessão só a busca na web funcionou. O acesso direto às
> páginas (WebFetch) foi bloqueado pela rede do ambiente (nesdev.org, web.dev etc. não liberados).
> Por isso o que está abaixo vem dos trechos e resumos que a busca devolveu, não da leitura
> completa de cada página. Também não foi possível *ouvir* gravações: o que se aprendeu sobre as
> trilhas famosas vem de textos e análises.

## 1. Hardware e técnica chiptune (NES / 2A03)

| Referência | O que ensinou | Como apliquei |
|---|---|---|
| Manning, *Classic Game Programming on the NES*, cap. 15: <https://www.manning.com/preview/classic-game-programming-on-the-nes/chapter-15> | Um "instrumento" de driver de NES é um conjunto de envelopes de **duty, volume, pitch e arpejo** atualizados a cada quadro. | `INSTR` em `audio.js`: cada instrumento tem duty, envelope ADSR, vibrato e velocidade de arpejo; tudo vira automação calculada a **60 Hz** (`FRAME = 1/60`), como num driver de NES. |
| LANDR, *How to make chiptune music*: <https://blog.landr.com/how-to-make-chiptune-music> · eMastered: <https://emastered.com/blog/how-to-make-chiptune-music> · MusicRadar: <https://www.musicradar.com/tutorials/many-games-were-replete-with-quirky-arpeggios-an-abundance-of-pulse-wave-based-lead-melodies-and-generally-frantic-delivery-exploring-the-retro-video-game-inspired-chiptune-universe> | Papéis dos canais: 2 pulsos para melodia/harmonia, **triângulo para o baixo**, ruído para bateria; **arpejo rápido = acorde** num canal monofônico; "deixe o baixo sugerir a harmonia e saia do caminho". | p1 = melodia, p2 = arpejo/contracanto/ostinato, `tri` = baixo, `noi` = bateria em todas as faixas. Tokens de arpejo (`D4:m/16`) com 1, 2 ou 4 quadros por nota (`arpfast`, `arp`, `arpslow`). |
| NESdev Wiki, APU Noise: <https://nesdev.org/wiki/APU_Noise> · APU Triangle: <https://nesdev.org/wiki/APU_Triangle> · referência do APU: <https://www.nesdev.org/apu_ref.txt> · Wikipedia, Ricoh 2A03: <https://en.wikipedia.org/wiki/Ricoh_2A03> | Ruído = registrador de deslocamento (LFSR) de 15 bits com **bit de modo** (realimentação no bit 1 ou no bit 6); 16 frequências; triângulo sem controle de volume. | `makeNoise()` implementa o LFSR de 15 bits nos dois modos; `waveCoeffs('tri')` decompõe por DFT um **triângulo de 32 degraus** (o timbre "granulado" do 2A03). O baixo (`bass`) tem volume fixo, como no NES. |
| Manual do Furnace tracker, NES: <https://www.mintlify.com/tildearrow/furnace/chips/console/nes> | Duty do pulso: 12,5 %, 25 %, 50 % (75 % soa como 25 % invertido); ruído curto = sequência de **93 passos**, som metálico. | Três tabelas de pulso (`p125`, `p250`, `p500`); buffer de ruído curto com 93 amostras, usado na "gota" (`d`) da Gruta e no `boss_hit`. |
| MusicRadar, *A–Z of chiptune*: <https://www.musicradar.com/news/tech/a-z-of-chiptune-252264> · fórum Renoise, *90s composer tricks: echoes*: <https://forum.renoise.com/t/90s-composer-tricks-echos-etc/46181> · itch.io: <https://itch.io/post/11188800> | **Eco falso**: copiar a frase atrasada e mais baixa noutro canal, repetindo e baixando o volume a cada repetição. | Campo `echo` das seções: `[[atraso em passos, volume], ...]`. A Gruta usa 2 repetições (6 e 12 passos, 40 % e 16 %) para soar como uma caverna; o compilador ainda "dá a volta" nas caudas de eco que passam do fim do loop para a emenda não ter buraco. |

## 2. Web Audio: agendamento preciso

| Referência | O que ensinou | Como apliquei |
|---|---|---|
| Chris Wilson, *A Tale of Two Clocks* (web.dev): <https://web.dev/articles/audio-scheduling> · IRCAM, *Timing and scheduling*: <https://ircam-ismm.github.io/webaudio-tutorials/scheduling/timing-and-scheduling.html> | O relógio confiável é `AudioContext.currentTime`; temporizadores de JS só servem para **acordar o agendador**, que marca no relógio de áudio tudo o que cai na janela de *lookahead*. O período do timer tem de ser menor que a janela. | `schedule()`: timer de 25 ms, janela de 250 ms; cada nota é marcada com `start(at)`/`stop()` e automações `setValueAtTime`/`linearRampToValueAtTime` no tempo exato. Loops sem emenda: a próxima volta é agendada somando a duração do loop ao relógio, não reiniciando nada. Aba escondida: o contexto é suspenso (o tempo da música para junto). |
| Artigo "Alternatives to Lookahead Audio Scheduling" (Georgia Tech): <https://repository.gatech.edu/entities/publication/ac112129-16e6-44b3-872b-ed063a32a5df> | A técnica de *lookahead* depende da thread principal; o pré-render via `OfflineAudioContext` é a alternativa. | Usei o `OfflineAudioContext` no **teste**: `_renderOffline()` toca as faixas com o mesmo código do player e o teste compara com o render do Node. |

## 3. Trilhas de RPG 8/16 bits muito elogiadas: leitmotiv e narrativa

| Referência | O que ensinou | Como apliquei |
|---|---|---|
| Dissertação *Press Start: Narrative Integration in 16-bit Video Game Music* (UMKC, 2015), com *Chrono Trigger* como caso central: <https://core.ac.uk/download/62782896.pdf> · TV Tropes, Chrono Trigger: <https://tvtropes.org/pmwiki/pmwiki.php/AwesomeMusic/ChronoTrigger> · USgamer: <https://www.usgamer.net/articles/the-top-25-rpgs-of-all-time-1-chrono-trigger> | Em *Chrono Trigger* (Mitsuda), os **leitmotivs dão coerência** à trilha e "contam a história melhor que os diálogos". | Um **tema principal** (o da chama/Lia) e um **motivo de Vesper** que voltam transformados. Veja o mapa de motivos abaixo. |
| Game Informer, *Appreciating the music of Secret of Mana*: <https://gameinformer.com/b/features/archive/2012/08/02/appreciating-the-music-of-secret-of-mana> · RPGFan: <https://www.rpgfan.com/feature/patrick-ganns-top-25-rpg-soundtracks/> | Kikuta mistura melodias assombradas, percussão "tribal" e cores folk; a trilha vai do **melancólico ao triunfante** no mesmo jogo. | Cada área tem uma cor própria (valsa folk na vila, percussão nas Ruínas, sinos e eco na Gruta); o arco emocional vai de `title`/`sad` (melancolia) a `ending` (o mesmo tema, triunfante). |
| TV Tropes, *Boss Remix*: <https://www.tvtropes.org/pmwiki/pmwiki.php/Main/BossRemix> · *Dark Reprise*: <https://tvtropes.org/pmwiki/pmwiki.php/DarkReprise/VideoGames> · *Theme and Variations Soundtrack*: <https://tvtropes.org/pmwiki/pmwiki.php/Main/ThemeAndVariationsSoundtrack> | Temas de chefe costumam **remixar o tema principal** (mais rápido, mais denso) e **fundi-lo ao leitmotiv do vilão**; reprises escuras/lentas para derrota. | `boss`: seção A = tema principal em **diminuição** (138 bpm, sincopado); seção B = motivo de Vesper; ponte T = tema aumentado com a descida de Vesper fundida. `gameover` = cabeça do tema que cai e se resigna (reprise escura). |
| Game Developer, leitmotivs em *Undertale*: <https://gamedeveloper.com/audio/an-examination-of-leitmotifs-and-their-use-to-shape-narrative-in-undertale---part-1-of-2> · *Themes & repetition in game music*: <https://gamedeveloper.com/audio/game-composers-and-the-importance-of-themes-repetition-in-game-music-pt-2-> · Medium, *What makes a great melody? Lessons from Undertale*: <https://medium.com/the-sound-of-ai/what-makes-a-great-melody-7-lessons-learned-from-undertale-75c776054445> | O motivo deve ser **curto, memorável e maleável**; repetir **com variação** (trocar notas, ritmo, modo), não em loop idêntico. | O tema cabe em 5 notas reconhecíveis (A–D–A–G–F: duas quintas subindo = feixe de luz; descida por grau = a luz se apagando). Ele aparece em menor, em maior, diminuído, aumentado, transposto para Lá menor (Gruta) e Mi menor (Torre). |
| Splice, *How to develop a melody*: <https://splice.com/blog/how-to-develop-a-melody/> · Kotaku, *How to compose a great town theme* (Animal Crossing): <https://kotaku.com/how-to-compose-a-great-town-theme-in-animal-crossing-n-563100960> | Pensar a melodia como **forma** (contorno); frase-pergunta / frase-resposta. | O tema é pergunta (Ré menor, termina na dominante) + resposta (sobe a Fá maior: a esperança). A valsa da vila tem contorno em arco a cada 2 compassos. |

## 4. Modos e cor de cada área

| Referência | O que ensinou | Como apliquei |
|---|---|---|
| Thinkspace, *A lesson in modes from The Legend of Zelda*: <https://thinkspace.ac.uk/blog/a-lesson-in-modes-from-the-legend-of-zelda/> · Splice, Dórico: <https://splice.com/blog/music-modes-dorian> · Lídio: <https://splice.com/blog/music-modes-lydian> · Splice, modos: <https://splice.com/blog/music-modes/> | **Dórico** = menor com 6ª maior (mistério sem tristeza); **Lídio** = maior com 4ª aumentada (maravilha, estranheza); modos são muito usados em jogos porque evocam climas específicos. | `forest` em **Mi dórico** (o acorde de Lá maior, IV maior, é a "luz entre as árvores"); a seção B de `cave` em **Fá lídio** (o Si natural dá o brilho frio de cristal). |
| Wikipedia, escala frígia dominante / Hijaz: <https://www.wikipedia.org/wiki/Hejaz_scale> · Splice, Frígio: <https://splice.com/blog/music-modes-phrygian> · Hooktheory, "Desert Heat" (Sakuraba) em Mi frígio dominante: <https://www.hooktheory.com/theorytab/view/motoi-sakuraba/desert-heat> · itch.io (game jam): <https://itch.io/post/5578770> | **Frígio dominante** = 5º modo da menor harmônica; b2 + 3ª maior; associado a deserto, intensidade, "outro lugar". | `ruins` em **Mi frígio dominante** (E F G# A B C D), com cadência F→E (b2→1), "reed" com vibrato rápido e percussão de darbuka (bumbo, tom, caixa). |

## 5. Mapa dos motivos (o que o analisador confere)

- **Leitmotiv "Chama de Lumen"** (intervalos +5, +7, −2): `title` A (Ré menor), `cave` C (Lá menor: uma brasa brilha na gruta),
  `tower` B (Mi menor: o farol está perto), `boss` A (diminuído) e T (aumentado), `gameover` (cai e se resigna),
  `ending` A e A2 (Ré **maior**: o farol reacende), `fanfare` (cabeça em maior, arpejada).
- **Motivo de Vesper** (−1, −2, −1: F–E–D–C#, depois o suspiro Bb→A): `sad` A, `boss` B e B2, `ending` B (redimido em maior: F#–E–D–C#).
- A memória de **Aurora** é o tema em Fá maior como canção de ninar (`sad` B). A **valsa da vila** volta em festa no `ending` C.

## 6. Verificação (porque não posso ouvir)

Não há como eu escutar o resultado, então tudo é conferido por máquina:
`analyze.js` (teoria e estrutura), `render.js` (render offline em Node com a mesma síntese: duração, pico, silêncio, emenda)
e `browser_test.js` (Chromium real: API inteira, fanfarra, mute, loop real passando da emenda, e o render do Web Audio
comparado com o do Node). Os WAVs ficam em `out/` (ignorados pelo git) para quem quiser ouvir.
