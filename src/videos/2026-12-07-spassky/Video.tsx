import React from "react";
import { Faixas, VideoDoCanal } from "../../erros/VideoDoCanal";
import { LINHA_SPASSKY } from "./linha";

export const VideoSpassky: React.FC<{ faixas: Faixas }> = ({ faixas }) => <VideoDoCanal linha={LINHA_SPASSKY} faixas={faixas} />;
