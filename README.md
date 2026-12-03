# Remotion video

<p align="center">
  <a href="https://github.com/remotion-dev/logo">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://github.com/remotion-dev/logo/raw/main/animated-logo-banner-dark.apng">
      <img alt="Animated Remotion Logo" src="https://github.com/remotion-dev/logo/raw/main/animated-logo-banner-light.gif">
    </picture>
  </a>
</p>

Welcome to your Remotion project!

## Commands

**Install Dependencies**

```console
npm i --loglevel=error
```

**Start Preview**

```console
npm run dev
```

**Render video**

```console
npx remotion render
```

**Upgrade Remotion**

```console
npx remotion upgrade
```

## Docs

Get started with Remotion by reading the [fundamentals page](https://www.remotion.dev/docs/the-fundamentals).

## Help

We provide help on our [Discord server](https://discord.gg/6VzzNDwUwV).

## Issues

Found an issue with Remotion? [File an issue here](https://github.com/remotion-dev/remotion/issues/new).

## License

Note that for some entities a company license is needed. [Read the terms here](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).

## Vídeo "Erros 1 em 1 milhão" (xadrez)

Composição `ErrosXadrez` (1080x1920, ~61 s). Arquivos principais:

- `src/roteiro.json` — falas da narração (`fala` = legenda, `tts` = como a voz pronuncia).
- `src/erros/partidas.ts` — as 3 partidas reais, lance a lance.
- `src/erros/linhaDoTempo.ts` — ordem das cenas, lances, carimbos "??", sons e títulos.
- `public/sfx/` — efeitos. Para usar os sons originais de meme, troque `fahhh.wav` e `aiaiai.wav` por arquivos com o mesmo nome.

Refazer a narração com ElevenLabs (voz Brian): `python3 scripts/gerar_voz_elevenlabs.py [voice_id]`.
Ou com o Kokoro (local, sem chave):

```console
python3 scripts/gerar_voz.py <pasta com kokoro-v1.0.onnx e voices-v1.0.bin>
python3 scripts/gerar_sfx.py   # efeitos e música de fundo
```

Renderizar:

```console
npx remotion render ErrosXadrez out/erros_1_em_1_milhao.mp4
```
