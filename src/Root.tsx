import { Composition, Still } from "remotion";
import { CenaTeste } from "./CenaTeste";
import { ErrosUmEmUmMilhao } from "./erros/ErrosUmEmUmMilhao";
import { FotoPerfil } from "./erros/FotoPerfil";
import { FPS, LINHA } from "./erros/linhaDoTempo";
import { LINHA_LASKER } from "./videos/2026-12-04-lasker/linha";
import { VideoLasker } from "./videos/2026-12-04-lasker/Video";
import { REIS } from "./videos/2026-12-05-reis/linha";
import { VideoReis } from "./videos/2026-12-05-reis/Video";
import { LINHA_LEGAL } from "./videos/2026-12-06-legal/linha";
import { VideoLegal } from "./videos/2026-12-06-legal/Video";
import { LINHA_FISCHER } from "./videos/2026-12-07-fischer/linha";
import { VideoFischer } from "./videos/2026-12-07-fischer/Video";
import { LINHA_SPASSKY } from "./videos/2026-12-07-spassky/linha";
import { VideoSpassky } from "./videos/2026-12-07-spassky/Video";
import { DEEPBLUE } from "./videos/2026-12-08-deepblue/linha";
import { VideoDeepBlue } from "./videos/2026-12-08-deepblue/Video";
import { LINHA_LOUCO } from "./videos/2026-12-09-louco/linha";
import { VideoLouco } from "./videos/2026-12-09-louco/Video";
import { LINHA_RETI } from "./videos/2026-12-10-reti/linha";
import { VideoReti } from "./videos/2026-12-10-reti/Video";
import { SINDAROV } from "./videos/2026-12-11-sindarov/linha";
import { VideoSindarov } from "./videos/2026-12-11-sindarov/Video";
import { LINHA_PASTOR } from "./videos/2026-12-12-pastor/linha";
import { VideoPastor } from "./videos/2026-12-12-pastor/Video";
import { LINHA_IMORTAL } from "./videos/2026-12-13-imortal/linha";
import { VideoImortal } from "./videos/2026-12-13-imortal/Video";
import { LINHA_OPERA } from "./videos/2026-12-14-opera/linha";
import { VideoOpera } from "./videos/2026-12-14-opera/Video";
import { LINHA_SEMPREVIVA } from "./videos/2026-12-15-sempreviva/linha";
import { VideoSempreViva } from "./videos/2026-12-15-sempreviva/Video";
import { VALORES } from "./videos/2026-12-16-valores/linha";
import { VideoValores } from "./videos/2026-12-16-valores/Video";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ErrosXadrez"
        component={ErrosUmEmUmMilhao}
        durationInFrames={LINHA.total}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ faixas: "tudo" as const }}
      />
      <Composition
        id="LaskerCacaAoRei"
        component={VideoLasker}
        durationInFrames={LINHA_LASKER.total}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ faixas: "tudo" as const }}
      />
      <Composition
        id="ReisDoXadrez"
        component={VideoReis}
        durationInFrames={REIS.linha.total}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ faixas: "tudo" as const }}
      />
      <Composition
        id="ArmadilhaLegal"
        component={VideoLegal}
        durationInFrames={LINHA_LEGAL.total}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ faixas: "tudo" as const }}
      />
      <Composition
        id="FischerPartidaDoSeculo"
        component={VideoFischer}
        durationInFrames={LINHA_FISCHER.total}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ faixas: "tudo" as const }}
      />
      <Composition
        id="FischerErroQueNaoEra"
        component={VideoSpassky}
        durationInFrames={LINHA_SPASSKY.total}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ faixas: "tudo" as const }}
      />
      <Composition
        id="LongoDeepBlue"
        component={VideoDeepBlue}
        durationInFrames={DEEPBLUE.linha.total}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{ faixas: "tudo" as const }}
      />
      <Composition
        id="MateDoLouco"
        component={VideoLouco}
        durationInFrames={LINHA_LOUCO.total}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ faixas: "tudo" as const }}
      />
      <Composition
        id="VoceAchariaReti"
        component={VideoReti}
        durationInFrames={LINHA_RETI.total}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ faixas: "tudo" as const }}
      />
      <Composition
        id="NovoCampeaoSindarov"
        component={VideoSindarov}
        durationInFrames={SINDAROV.linha.total}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ faixas: "tudo" as const }}
      />
      <Composition
        id="MateDoPastor"
        component={VideoPastor}
        durationInFrames={LINHA_PASTOR.total}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ faixas: "tudo" as const }}
      />
      <Composition
        id="PartidaImortal"
        component={VideoImortal}
        durationInFrames={LINHA_IMORTAL.total}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ faixas: "tudo" as const }}
      />
      <Composition
        id="PartidaDaOpera"
        component={VideoOpera}
        durationInFrames={LINHA_OPERA.total}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ faixas: "tudo" as const }}
      />
      <Composition
        id="PartidaSempreViva"
        component={VideoSempreViva}
        durationInFrames={LINHA_SEMPREVIVA.total}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ faixas: "tudo" as const }}
      />
      <Composition
        id="QuantoValeCadaPeca"
        component={VideoValores}
        durationInFrames={VALORES.linha.total}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ faixas: "tudo" as const }}
      />
      <Still id="FotoPerfilDama" component={FotoPerfil} width={1080} height={1080} defaultProps={{ variante: "dama" as const }} />
      <Still id="FotoPerfilRei" component={FotoPerfil} width={1080} height={1080} defaultProps={{ variante: "rei" as const }} />
      <Still id="FotoPerfilCavalo" component={FotoPerfil} width={1080} height={1080} defaultProps={{ variante: "cavalo" as const }} />
      <Still id="FotoPerfilTabuleiro" component={FotoPerfil} width={1080} height={1080} defaultProps={{ variante: "tabuleiro" as const }} />
      <Composition
        id="CenaTeste"
        component={CenaTeste}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
