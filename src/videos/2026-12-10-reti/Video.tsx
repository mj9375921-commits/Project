import React from "react";
import { Faixas, VideoDoCanal } from "../../erros/VideoDoCanal";
import { LINHA_RETI } from "./linha";

export const VideoReti: React.FC<{ faixas: Faixas }> = ({ faixas }) => <VideoDoCanal linha={LINHA_RETI} faixas={faixas} />;
