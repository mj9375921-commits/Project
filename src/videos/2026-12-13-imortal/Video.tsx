import React from "react";
import { Faixas, VideoDoCanal } from "../../erros/VideoDoCanal";
import { LINHA_IMORTAL } from "./linha";

export const VideoImortal: React.FC<{ faixas: Faixas }> = ({ faixas }) => <VideoDoCanal linha={LINHA_IMORTAL} faixas={faixas} />;
