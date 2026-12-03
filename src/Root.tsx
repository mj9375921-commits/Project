import { Composition, Still } from "remotion";
import { CenaTeste } from "./CenaTeste";
import { ErrosUmEmUmMilhao } from "./erros/ErrosUmEmUmMilhao";
import { FotoPerfil } from "./erros/FotoPerfil";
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
      <Still id="FotoPerfilRei" component={FotoPerfil} width={1080} height={1080} defaultProps={{ variante: "rei" as const }} />
      <Still id="FotoPerfilInterrogacao" component={FotoPerfil} width={1080} height={1080} defaultProps={{ variante: "interrogacao" as const }} />
      <Still id="FotoPerfilTexto" component={FotoPerfil} width={1080} height={1080} defaultProps={{ variante: "texto" as const }} />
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
