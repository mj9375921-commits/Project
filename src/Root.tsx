import { Composition } from "remotion";
import { CenaTeste } from "./CenaTeste";
import { AberturaVideo, duracaoTotal } from "./aberturas/AberturaVideo";
import { CONTRA_PASTOR, GAMBITO_RECUSADO, ITALIANA, LONDRES } from "./aberturas/dados";

const FPS = 30;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="CenaTeste"
        component={CenaTeste}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Italiana"
        component={AberturaVideo}
        durationInFrames={duracaoTotal(ITALIANA, FPS)}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ abertura: ITALIANA }}
      />
      <Composition
        id="Londres"
        component={AberturaVideo}
        durationInFrames={duracaoTotal(LONDRES, FPS)}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ abertura: LONDRES }}
      />
      <Composition
        id="ContraMatePastor"
        component={AberturaVideo}
        durationInFrames={duracaoTotal(CONTRA_PASTOR, FPS)}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ abertura: CONTRA_PASTOR }}
      />
      <Composition
        id="GambitoDamaRecusado"
        component={AberturaVideo}
        durationInFrames={duracaoTotal(GAMBITO_RECUSADO, FPS)}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ abertura: GAMBITO_RECUSADO }}
      />
    </>
  );
};
