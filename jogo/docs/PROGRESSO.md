# Progresso

Leia este arquivo antes de continuar o trabalho.

## Pedido

O melhor jogo possível, com tudo decidido sem perguntar, pronto até sábado,
2 de janeiro de 2027 (horário do Brasil). Quando os tokens acabarem e
voltarem, o trabalho continua sem pedir.

## Como rodar

```
cd jogo
npm install
npm run dev      # jogo em http://localhost:5173
npm run lint     # tipos
npm test         # física, capítulos jogados pelo robô
npm run build    # sai em jogo/dist
```

## Estado

| Parte | Estado |
|---|---|
| Documentos (GDD, DESIGN) | prontos |
| Física, câmera, comandos | física pronta |
| Capítulo 1 | física e roteiro prontos, robô termina em 174 s |
| Capítulos 2 a 6 e epílogo | a fazer |
| Desenho 3D (`src/vis`) | a fazer |
| Som (`src/audio`) | a fazer |
| Interface (`src/ui`) | a fazer |
| Publicação | a fazer |

## Decisões que não estão no código

- A trilha usa samples dos pacotes `tonejs-instrument-*-mp3` (CC-BY 3.0). Os
  créditos precisam citar.
- Existe uma única fala com voz no jogo, no fim: "Pode soltar, Tiê. Eu seguro
  daqui."
- `src/sim` não importa nada do navegador: roda em Node nos testes.
