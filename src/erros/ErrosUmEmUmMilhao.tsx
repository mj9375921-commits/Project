import React from "react";
import { LINHA } from "./linhaDoTempo";
import { Faixas, VideoDoCanal } from "./VideoDoCanal";

export type PropsErros = { faixas: Faixas };

export const ErrosUmEmUmMilhao: React.FC<PropsErros> = ({ faixas }) => <VideoDoCanal linha={LINHA} faixas={faixas} />;
