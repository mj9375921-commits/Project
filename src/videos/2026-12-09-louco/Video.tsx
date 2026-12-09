import React from "react";
import { Faixas, VideoDoCanal } from "../../erros/VideoDoCanal";
import { LINHA_LOUCO } from "./linha";

export const VideoLouco: React.FC<{ faixas: Faixas }> = ({ faixas }) => <VideoDoCanal linha={LINHA_LOUCO} faixas={faixas} />;
