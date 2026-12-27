// Tintas dos navios por facção: casco (quatro variações), faixa, chaminé, fundo e detalhes.
import { mistura, claridade } from '../cor.js';

export const FACCOES = {
  tal: { casco: ['#1f6f9a', '#175a80', '#2f86b2', '#dfe9e8'], faixa: '#fff3e2', super: ['#fbf3e4', '#f3e9da', '#e6eef0', '#fbf3e4'], chamine: '#14688c', chamine2: '#fff3e2', boca: '#12283a', fundo: '#a9483d', detalhe: '#e4b264', conves: '#c79a6c', cor: '#14688c', clara: '#5cc2ea' },
  bor: { casco: ['#b3303c', '#8f2634', '#c94a43', '#ecdcd0'], faixa: '#ffe6cf', super: ['#f7e7d6', '#efd9c6', '#f7ecdf', '#f7e7d6'], chamine: '#3c2233', chamine2: '#d8404a', boca: '#1d0f1a', fundo: '#4d2c40', detalhe: '#f0c9a0', conves: '#ab866c', cor: '#b32634', clara: '#ff7d85' },
  mer: { casco: ['#d99a2c', '#bb7d1f', '#e9b54e', '#f3e4c4'], faixa: '#5a3315', super: ['#fff2dc', '#f8e4c2', '#fff6e6', '#fff2dc'], chamine: '#dd9d2b', chamine2: '#54301a', boca: '#2c1810', fundo: '#8f4033', detalhe: '#7d4e25', conves: '#ba8f60', cor: '#8f5f00', clara: '#ffc44d' },
  liv: { casco: ['#3f8a4c', '#2f7046', '#62a259', '#eef0dd'], faixa: '#fff3e2', super: ['#fdf4e3', '#f3ead2', '#f0f2e0', '#fdf4e3'], chamine: '#3b7136', chamine2: '#fff3e2', boca: '#16301c', fundo: '#a5503c', detalhe: '#dc9450', conves: '#c6a06f', cor: '#3b7136', clara: '#8fd184' },
  sem: { casco: ['#575161', '#454050', '#6c6572', '#8c8188'], faixa: '#948b9c', super: ['#d2c7c1', '#bfb3b0', '#cfc6c4', '#d2c7c1'], chamine: '#3a3542', chamine2: '#b9b0c4', boca: '#17141c', fundo: '#7f4b3b', detalhe: '#8d7f79', conves: '#8c7969', cor: '#4b4453', clara: '#b9b0c4' },
  ves: { casco: ['#6b3d92', '#593280', '#8154a6', '#efe2f2'], faixa: '#ffb36b', super: ['#fff3e2', '#fbe6cf', '#fff3e2', '#fff3e2'], chamine: '#ff7a5c', chamine2: '#fff3e2', boca: '#2a1730', fundo: '#3a2050', detalhe: '#ffb36b', conves: '#c79a6c', cor: '#6b3d92', clara: '#cfa2f0' },
};

export function tintasDoNavio(bandeira, tipo, variante = 0) {
  const f = FACCOES[bandeira] ?? FACCOES.sem, v = ((variante | 0) % 4 + 4) % 4;
  const e = { ...f, casco: f.casco[v], super: f.super[v], escuro: '#2f2438', madeira: '#a9764c' };
  // Casco claro pede faixa na cor da bandeira.
  if (v === 3) e.faixa = f.cor;
  if (tipo === 'guerra') {
    e.casco = mistura('#7f8a93', f.casco[0], v === 3 ? 0.16 : 0.3); e.super = mistura('#a3abb0', f.casco[0], 0.16); e.conves = mistura('#77736f', f.casco[0], 0.12); e.faixa = f.cor; e.fundo = '#6a3438'; e.detalhe = mistura('#5d6670', f.casco[0], 0.15);
  }
  if (tipo === 'passageiros' && v !== 3) { e.casco = mistura(f.casco[0], '#1f1830', v === 1 ? 0.42 : 0.2); }
  if (tipo === 'pesquisa') { e.casco = v === 1 ? f.casco[0] : '#f3ede1'; e.faixa = v === 1 ? '#fff3e2' : f.casco[0]; }
  if (tipo === 'fantasma') { e.casco = mistura(f.casco[1], '#4c4654', 0.52); e.super = mistura(f.super[1], '#8f8590', 0.5); e.faixa = mistura(f.faixa, '#7b7180', 0.55); e.chamine = mistura(f.chamine, '#4a3f4c', 0.45); e.chamine2 = mistura(f.chamine2, '#8a7f8c', 0.4); e.detalhe = '#6d5f63'; e.conves = '#7d6c66'; e.fundo = '#6b4038'; }
  e.marca = claridade(e.casco) > 0.74 ? '#2a1730' : '#fff6e8';
  return e;
}
