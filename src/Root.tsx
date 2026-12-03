import { Composition } from "remotion";
import { CenaTeste } from "./CenaTeste";
import { ErrosUmEmUmMilhao } from "./erros/ErrosUmEmUmMilhao";
import { FPS, LINHA } from "./erros/linhaDoTempo";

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
