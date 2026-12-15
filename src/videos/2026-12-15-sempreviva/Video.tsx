import React from "react";
import { Faixas, VideoDoCanal } from "../../erros/VideoDoCanal";
import { LINHA_SEMPREVIVA } from "./linha";

export const VideoSempreViva: React.FC<{ faixas: Faixas }> = ({ faixas }) => <VideoDoCanal linha={LINHA_SEMPREVIVA} faixas={faixas} />;
