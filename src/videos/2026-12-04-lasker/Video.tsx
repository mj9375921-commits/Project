import React from "react";
import { Faixas, VideoDoCanal } from "../../erros/VideoDoCanal";
import { LINHA_LASKER } from "./linha";

export const VideoLasker: React.FC<{ faixas: Faixas }> = ({ faixas }) => <VideoDoCanal linha={LINHA_LASKER} faixas={faixas} />;
