// Os seis objetos da mesa, desenhados como o resto do jogo: formas chapadas, três tons, luz quente vinda do alto à esquerda.
const quadro = (dentro) => `<svg viewBox="0 0 200 150" aria-hidden="true">${dentro}</svg>`;
const SOMBRA = '#1c0d22';

const telefone = quadro(`
  <path d="M34 128 62 118h104l30 16-22 10H52z" fill="${SOMBRA}" opacity=".5"/>
  <path d="M168 118c22 2 22 14 8 16s-12 10 6 10" fill="none" stroke="#5d2230" stroke-width="4" stroke-linecap="round"/>
  <path d="M46 126c2-34 16-54 30-60h48c14 6 28 26 30 60z" fill="#e2563f"/>
  <path d="M112 66h12c14 6 28 26 30 60h-26c0-28-6-48-16-60z" fill="#a93a3a"/>
  <path d="M46 126c2-34 16-54 30-60h8c-14 10-26 30-28 60z" fill="#ff8f6b"/>
  <path d="M40 124h120v8a4 4 0 0 1-4 4H44a4 4 0 0 1-4-4z" fill="#7d2a35"/><path d="M40 124h120v3H40z" fill="#ff8f6b"/>
  <circle cx="99" cy="97" r="25" fill="#7d2a35"/><circle cx="98" cy="96" r="23" fill="#fff3e2"/><path d="M98 73a23 23 0 0 1 0 46 30 30 0 0 0 0-46z" fill="#e8cfae"/>
  <g fill="#4a2852"><circle cx="98" cy="80" r="3.4"/><circle cx="109.3" cy="84.7" r="3.4"/><circle cx="114" cy="96" r="3.4"/><circle cx="109.3" cy="107.3" r="3.4"/><circle cx="98" cy="112" r="3.4"/><circle cx="86.7" cy="107.3" r="3.4"/><circle cx="82" cy="96" r="3.4"/><circle cx="86.7" cy="84.7" r="3.4"/></g>
  <circle cx="98" cy="96" r="7" fill="#ffb36b"/>
  <path d="M74 66v-10h10v10zm42 0v-10h10v10z" fill="#7d2a35"/>
  <path d="M34 50c0-20 30-30 66-30s66 10 66 30c0 8-6 14-14 14h-12c-6 0-9-4-9-9 0-8-14-11-31-11s-31 3-31 11c0 5-3 9-9 9H48c-8 0-14-6-14-14z" fill="#e2563f"/>
  <path d="M166 50c0 8-6 14-14 14h-12c-6 0-9-4-9-9 0-8-14-11-31-11 24-4 50-2 58-8 5 3 8 8 8 14z" fill="#a93a3a"/>
  <path d="M38 48c2-16 30-24 62-24 24 0 46 5 56 14-14-7-34-10-56-10-32 0-58 8-62 20z" fill="#ffb08a"/>`);

const mapa = quadro(`
  <path d="M22 120 176 126l16 10-20 8L30 136z" fill="${SOMBRA}" opacity=".5"/>
  <path d="m18 44 52-14 54 12 58-12-4 90-54 12-54-12-52 12z" fill="#f7e3c8"/>
  <path d="m70 30 54 12-2 90-52-12z" fill="#fff3e2"/><path d="m18 44 52-14v90l-52 12z" fill="#ead0ab"/><path d="m124 42 58-12-4 90-56 12z" fill="#e8cfae"/>
  <path d="m18 62 52-13 54 12 57-11-2 58-55 12-54-12-52 13z" fill="#1f8089"/><path d="m70 49 54 12v59l-54-12z" fill="#2b98a0"/>
  <path d="M18 62l34-8c4 10-6 14-4 22s-10 12-18 10l-12 4z" fill="#5cc2ea"/><path d="M181 50c0 14-14 12-18 22s6 16 16 14z" fill="#ff7d85"/><path d="M98 114c4-14 18-10 26-16s22-4 34 0l-1 14-33 8z" fill="#ffc44d"/>
  <path d="M84 72c8 2 10 10 18 12s14 2 18 10" fill="none" stroke="#fff3e2" stroke-width="3" stroke-dasharray="5 5" stroke-linecap="round"/>
  <path d="M100 86c-9-12-11-17-11-22a11 11 0 0 1 22 0c0 5-2 10-11 22z" fill="#c22b37"/><path d="M100 53a11 11 0 0 1 11 11c0 5-2 10-11 22 4-12 7-22 0-33z" fill="#8e1f33"/><circle cx="99" cy="64" r="4" fill="#fff3e2"/>`);

const obras = quadro(`
  <path d="M20 122h140l28 12-20 10H34z" fill="${SOMBRA}" opacity=".5"/>
  <path d="m14 46 138-16 24 88-140 18z" fill="#1f6a9c"/><path d="m14 46 138-16 3 11L17 57z" fill="#3b8bbd"/><path d="m30 105 142-6 4 19-140 18z" fill="#174f78"/>
  <g fill="none" stroke="#dcebf3" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="m62 114 7-50 22-3 10 48z"/><path d="m66 64-3-10 30-4 1 11M70 54l7-14 9 12"/><path d="M69 80l25-3M66 96l31-4" stroke-width="1.5"/><path d="M116 106c10-22 32-24 44-4M124 72l22-2v14l-22 3z" stroke-dasharray="4 4"/></g>
  <path d="M152 30c10-3 18 0 20 8s-3 11-8 11z" fill="#dcebf3"/><path d="M152 30c6 4 11 11 12 19l12 69c8-1 12-6 10-14l-14-66c-2-8-10-11-20-8z" fill="#8fbad3"/>
  <path d="m44 134 62-46 8 9-60 46-14 4z" fill="#ffb36b"/><path d="m47.5 138.5 63-46 3.5 4.5-60 46z" fill="#d97a3a"/><path d="m106 88 7-5c4-3 11 6 7 9l-6 5z" fill="#b83b5e"/><path d="m44 134-4 13 14-4z" fill="#fff3e2"/><path d="m40 147 5-2-3.5-4.500z" fill="#2a1730"/>`);

const armazem = quadro(`
  <path d="M40 126h122l30 10-26 10H46z" fill="${SOMBRA}" opacity=".5"/>
  <path d="m34 46 92-10 40 14-92 14z" fill="#e9a866"/><path d="m46 47 78-8 28 10-78 11z" fill="#6b3a1f"/>
  <path d="M34 46 74 64v72L34 116z" fill="#c67a3d"/><path d="m74 64 92-14v68l-92 18z" fill="#a35c2c"/>
  <path d="m74 64 92-14v13L74 78zm0 57 92-17v14l-92 18z" fill="#c67a3d"/><path d="M34 46 74 64v14L34 59zm0 57 40 19v14l-40-20z" fill="#f0b878"/>
  <path d="m74 64 12-2v72l-12 2zm80-12 12-2v68l-12 2z" fill="#8a4a24"/><path d="M34 46l9 4v71l-9-5z" fill="#ffcf98"/>
  <path d="M60 40c4-14 14-18 22-14s6 12 2 18l-20 6z" fill="#8fd184"/><path d="M76 26c10 0 10 10 6 18l-8 2c6-6 6-14 2-20z" fill="#3b7136"/>
  <path d="M92 43c-2-16 8-24 18-20s10 14 8 20l-18 4z" fill="#ffc44d"/><path d="M108 23c10 3 11 14 9 20l-9 2c4-8 4-16 0-22z" fill="#c98a18"/>
  <g fill="none" stroke="#ffe0b8" stroke-width="4" stroke-linecap="round"><circle cx="120" cy="80" r="4.5"/><path d="M120 85v26M108 90l24-4M104 98c2 10 10 13 16 13s15-6 17-19"/></g>`);

const rua = quadro(`
  <path d="M26 122h130l34 12-26 12H36z" fill="${SOMBRA}" opacity=".5"/>
  <ellipse cx="98" cy="112" rx="84" ry="20" fill="#5b3a78"/><path d="M14 112c0-11 38-20 84-20 20 0 40 2 54 5-20-2-34-2-54-1-42 1-74 8-80 20z" fill="#9b6fbd"/><path d="M182 112c0 11-38 20-84 20-30 0-58-4-72-10 40 8 120 8 156-10z" fill="#3c2451"/>
  <path d="M46 104c0-34 4-58 16-68 10-8 20 2 34 0s24-10 38-2c14 8 16 40 16 70-20 8-80 10-104 0z" fill="#6f4a92"/>
  <path d="M118 30c6-1 10 0 16 4 14 8 16 40 16 70-8 3-20 5-32 6 8-30 8-60 0-80z" fill="#452a5e"/><path d="M46 104c0-34 4-58 16-68 4-3 8-4 12-3-14 12-18 36-18 74-4-1-8-2-10-3z" fill="#9b6fbd"/>
  <path d="M46 96c26 10 80 9 104 0v10c-24 10-80 10-104 0z" fill="#ff7a5c"/><path d="M122 102c12-1 22-3 28-6v10c-6 3-16 5-28 6z" fill="#b83b5e"/>
  <path d="M74 36c8 8 30 10 46 0-10 14-36 14-46 0z" fill="#3c2451"/>
  <path d="m136 100 16-46 9 4-13 46z" fill="#ffe0a6"/><path d="M142 62l12-4 2 6-12 4z" fill="#b83b5e"/>
  <g fill="none" stroke="#ffc44d" stroke-width="5" stroke-linecap="round"><circle cx="34" cy="126" r="9"/><path d="m43 128 30 7m-10-2-2 7m-7-9-2 7"/></g>`);

const lampada = quadro(`
  <path d="M60 128h86l36 8-24 10H70z" fill="${SOMBRA}" opacity=".5"/>
  <path class="obj-luz" d="M46 66h108l40 70H6z" fill="#ffe0a6" opacity=".34"/>
  <ellipse cx="100" cy="130" rx="38" ry="9" fill="#8f5a0a"/><path d="M62 128c0-5 17-9 38-9s38 4 38 9c-10-3-22-4-38-4s-28 1-38 4z" fill="#ffc44d"/>
  <path d="M95 60h10v62H95z" fill="#c98a18"/><path d="M95 60h3.500v62H95z" fill="#ffe0a6"/>
  <path d="M42 68c4-30 24-48 58-48s54 18 58 48z" fill="#17795a"/><path d="M120 23c22 6 35 22 38 45h-30c2-18 0-34-8-45z" fill="#0d5240"/><path d="M42 68c4-30 24-48 58-48 4 0 8 0 11 1-28 2-46 18-52 47z" fill="#4db38b"/>
  <path d="M40 66h120v6H40z" fill="#ffc44d"/><path class="obj-luz" d="M50 72h100l-6 6H56z" fill="#fff3e2"/>
  <circle cx="100" cy="18" r="5" fill="#ffc44d"/><path d="M134 72v24" stroke="#ffe0a6" stroke-width="2"/><circle cx="134" cy="99" r="4" fill="#ffc44d"/>`);

export const OBJETOS = { telefone, mapa, obras, armazem, rua, lampada };

/** Vela da noite: acesa vale uma ação; apagada solta um fio de fumaça. */
export const vela = (acesa) => `<svg viewBox="0 0 24 56" aria-hidden="true">
  <path d="M2 50h20l-3 5H5z" fill="#c98a18"/><path d="M2 50h20l-.6 1.400H2.600z" fill="#ffe0a6"/>
  <path d="M7 ${acesa ? 24 : 32}h10v26H7z" fill="${acesa ? '#fff3e2' : '#cdb3c4'}"/><path d="M13 ${acesa ? 24 : 32}h4v26h-4z" fill="${acesa ? '#e8cfae' : '#a78ba6'}"/>
  <path d="M12 ${acesa ? 24 : 32}v-4" stroke="#2a1730" stroke-width="1.8" stroke-linecap="round"/>
  ${acesa ? '<g class="chama"><path d="M12 4c5 6 6 9 6 12a6 6 0 0 1-12 0c0-3 1-6 6-12z" fill="#ff7a5c"/><path d="M12 10c3 4 3.5 5 3.5 7a3.5 3.5 0 0 1-7 0c0-2 .5-3 3.5-7z" fill="#ffe0a6"/></g>' : '<path d="M12 26c-4-4 4-7 0-12s3-7 1-10" fill="none" stroke="#cdb3c4" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>'}
</svg>`;
