'use strict';

// Ícones do jogo (cartas, árvore, conquistas, regras do desafio e habilidades), em um estilo só.
// Cada ícone é uma lista de camadas [caminho SVG, cor], em uma grade de -32 a 32. São pintados uma vez e guardados.
const _c = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;   // círculo
const _r = (x, y, w, h, q = 3) => `M${x + q} ${y}h${w - 2 * q}a${q} ${q} 0 0 1 ${q} ${q}v${h - 2 * q}a${q} ${q} 0 0 1 ${-q} ${q}h${-(w - 2 * q)}a${q} ${q} 0 0 1 ${-q} ${-q}v${-(h - 2 * q)}a${q} ${q} 0 0 1 ${q} ${-q}Z`;
const _h = (x, y, r) => `M${x} ${y + r}C${x - r * 1.7} ${y - r * 0.2} ${x - r * 0.75} ${y - r * 1.35} ${x} ${y - r * 0.4}C${x + r * 0.75} ${y - r * 1.35} ${x + r * 1.7} ${y - r * 0.2} ${x} ${y + r}Z`;
const _estrela = (x, y, a, b, n) => Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? b : a, t = i * Math.PI / n - Math.PI / 2; return `${i ? 'L' : 'M'}${(x + Math.cos(t) * r).toFixed(1)} ${(y + Math.sin(t) * r).toFixed(1)}`; }).join('') + 'Z';
const ROXO = '#a24bff', LILAS = '#d9b3ff', OURO = '#ffc93d', ROSA = '#ff5c9a', AZUL = '#4db8ff', VERDE = '#4fd18b', BRANCO = '#f5eefe', CINZA = '#9aa0b8', NOITE = '#3b2560', MARROM = '#a0643a', VERM = '#f0424e';
const _raio = 'M6-28L-16 4H-2L-8 28L18-8H3L12-28Z';
const _escudo = 'M0-28L24-19V2C24 16 12 25 0 30C-12 25-24 16-24 2V-19Z';
const _drone = (x, y, k) => [[`M${x - 22 * k} ${y - 8 * k}h${44 * k}v${4 * k}h${-44 * k}Z`, CINZA], [`M${x - 30 * k} ${y - 14 * k}h${18 * k}v${5 * k}h${-18 * k}ZM${x + 12 * k} ${y - 14 * k}h${18 * k}v${5 * k}h${-18 * k}Z`, LILAS], [_c(x, y, 13 * k), ROXO], [_h(x, y, 7 * k), ROSA]];

const ICONES = {
  // cartas
  dano: [[_estrela(0, 0, 30, 15, 9), '#ff8a3d'], [_estrela(0, 0, 18, 9, 8), OURO], [_c(0, 0, 6), BRANCO]],
  cadencia: [['M-28-20L-6 0L-28 20V8L-16 0L-28-8Z', LILAS], ['M-8-20L14 0L-8 20V8L4 0L-8-8Z', ROXO], ['M12-20L34 0L12 20V8L24 0L12-8Z', ROSA]],
  pente: [['M-12-22H12L16 26Q0 32-12 26Z', '#565d78'], ['M-8-20V-27Q-4-34 0-27V-20ZM2-20V-27Q6-34 10-27V-20Z', OURO], ['M-6-10H9L10-5H-6ZM-6 2H10L11 7H-6ZM-6 14H11L12 19H-6Z', LILAS]],
  recarga: [['M-26 2A26 26 0 0 1 18-19L24-27L27-4L5-6L11-13A17 17 0 0 0-17 2Z', ROXO], ['M26-2A26 26 0 0 1-18 19L-24 27L-27 4L-5 6L-11 13A17 17 0 0 0 17-2Z', LILAS]],
  calibre: [[_c(0, 0, 28), VERM], [_c(0, 0, 20), BRANCO], [_c(0, 0, 12.5), VERM], [_c(0, 0, 5), OURO]],
  precisao: [['M-14 28C-22 18-28 8-28 2C-26-3-21-2-18 3L-16 5V-18C-15-24-9-24-8-18V-4V-26C-7-32 0-32 1-26V-4L3-24C4-29 10-29 10-23V-2L14-16C16-21 21-19 21-14L19 12C18 22 12 28 8 30Z', '#f0b48c'], ['M-14 22H10V32H-14Z', ROXO]],
  vida: [[_escudo, ROXO], ['M0-21L17-14V1C17 11 9 18 0 22Z', '#7a2fd0'], [_h(0, 1, 12), ROSA]],
  cura: [['M-28 0H28C28 18 16 26 0 26C-16 26-28 18-28 0Z', VERM], ['M-30-4H30V3H-30Z', BRANCO], ['M-20-4C-20-16-10-16-8-8C-6-18 6-18 7-8C10-16 20-15 20-4Z', OURO], ['M6-30L10-30L4-6H0ZM18-28L22-26L11-6H7Z', MARROM]],
  perfura: [[_c(-14, 0, 13), ROXO], [_c(12, 0, 13), LILAS], ['M-32-3H18V-11L33 0L18 11V3H-32Z', OURO]],
  cabeca: [['M-20-4C-20-24 20-24 20-4C20 8 16 12 14 22H-14C-16 12-20 8-20-4Z', '#f0b48c'], ['M-21-8C-18-26 18-26 21-8L21-1Q0-12-21-1Z', BRANCO], ['M4-18h5v4h4v5h-4v4h-5v-4h-4v-5h4Z', VERM], ['M-11 4h7v3h-7ZM5 4h7v3h-7ZM-6 14Q0 9 7 14L5 17Q0 13-4 17Z', NOITE]],
  sangue: [[_c(0, 0, 28), '#5a1fa0'], [_estrela(0, 0, 26, 13, 7), ROXO], [_c(0, 0, 11), ROSA], [_c(-3, -3, 4), BRANCO]],
  morte: [[_c(0, 0, 28), '#4a1f86'], ['M0-24A24 24 0 1 1-22 10L-15 7A16 16 0 1 0 0-16ZM0-11A12 12 0 1 1-11 5L-5 2A6 6 0 1 0 0-4Z', LILAS]],
  conhecimento: [['M-18 18H18L23 30H-23Z', MARROM], [_c(0, -5, 25), ROXO], ['M-15-6C-8-18 2-2 15-10C12 6-2 12-15-6Z', LILAS], [_estrela(7, -17, 7, 2.5, 4), BRANCO]],
  energia: [[_raio, OURO]],
  btDuracao: [['M-20-30H20V-23H-20ZM-20 23H20V30H-20Z', OURO], ['M-16-23H16C16-9 5-5 5 0C5 5 16 9 16 23H-16C-16 9-5 5-5 0C-5-5-16-9-16-23Z', '#cfe9ff'], ['M-10-14H10C8-7 3-4 0 0C-3-4-8-7-10-14ZM-13 23C-12 15-4 12 0 8C4 12 12 15 13 23Z', ROXO]],
  btCarga: [[_r(-28, -15, 50, 30, 5), '#565d78'], ['M22-7H30V7H22Z', CINZA], ['M-23-10H-13V10H-23ZM-10-10H0V10H-10Z', VERDE], ['M12-13L2 2H8L5 13L17-3H10L14-13Z', OURO]],
  moeda: [[_c(8, 8, 20), '#c9871a'], [_c(-6, -6, 21), OURO], [_c(-6, -6, 14.5), '#e8a526'], ['M-8-17H-4V-14C1-13 1-8-3-8H-8C-10-7-9-5-7-5H-5C3-5 3 4-4 5V8H-8V5C-13 4-12-1-8 0H-4C-3-1-4-2-6-2H-7C-14-2-14-12-8-14Z', BRANCO]],
  fantasma: [['M-22 28V-6C-22-36 22-36 22-6V28L14 20L7 28L0 20L-7 28L-14 20Z', '#e9e2ff'], [_c(-8, -6, 4.5), NOITE], [_c(9, -6, 4.5), NOITE], [_h(0, 8, 6), ROSA]],
  nota: [['M-20-28H12L22-18V28H-20Z', BRANCO], ['M12-28V-18H22Z', CINZA], ['M-13-12H13V-8H-13ZM-13-3H15V1H-13ZM-13 6H9V10H-13Z', ROXO], [_h(10, 18, 7), VERM]],
  dedoQ: [[_r(-26, -24, 52, 52, 9), '#6a39a8'], [_r(-21, -26, 42, 42, 7), LILAS], ['M0-20A15 15 0 1 0 8 7L12 11L16 7L12 3A15 15 0 0 0 0-20ZM0-12A7 7 0 1 1 0 3A7 7 0 0 1 0-12Z', NOITE]],
  ricochete: [['M-32 22H32V30H-32Z', '#565d78'], ['M-30-24L-24-28L2 8L18-12L11-17L32-26L30-3L23-8L2 20Z', ROXO], [_estrela(2, 18, 10, 4, 6), OURO]],
  divide: [['M-4 30V8L-20-12L-27-6L-29-29L-7-25L-13-19L0-3L13-19L7-25L29-29L27-6L20-12L4 8V30Z', ROXO], [_c(0, 12, 6), OURO]],
  drone: _drone(0, 2, 1),
  coracoes: [['M-30 4C-30-8 30-16 30-4C30 8-30 16-30 4ZM-24 4C-24 10 24 4 24-3C24-9-24-4-24 4Z', LILAS], [_h(0, 0, 17), ROXO], [_h(-26, 6, 6), ROSA], [_h(26, -5, 6), ROSA]],
  embalo: [['M2-31C6-18 24-12 22 8C21 22 12 30 0 30C-13 30-22 21-22 8C-22-2-15-7-13-16C-8-13-7-9-6-6C0-12 2-20 2-31Z', '#ff6a2b'], ['M1-8C4 0 13 4 12 14C11 23 6 27 0 27C-7 27-12 22-12 14C-12 8-7 6-6 0C-3 2-2 4-2 6C0 2 1-3 1-8Z', OURO], [_c(0, 18, 5), BRANCO]],
  tempestade: [['M-20 4C-34 2-30-16-18-15C-16-30 8-32 12-19C26-22 32-2 18 4Z', '#8a5cd6'], ['M-18 0C-28-2-26-12-16-11C-12-22 4-24 8-14Z', LILAS], ['M4-2L-12 15H-2L-8 32L14 8H3L10-2Z', OURO]],
  pausa: [[_c(0, 0, 29), OURO], [_c(0, 0, 23), NOITE], ['M-11-13H-3V13H-11ZM3-13H11V13H3Z', BRANCO]],
  esquadrao: [..._drone(0, -15, 0.62), ..._drone(-17, 14, 0.5), ..._drone(17, 14, 0.5)],
  blindado: [[_h(0, 0, 27), OURO], [_h(0, 0, 20), '#8a5cd6'], ['M-20-5L20-5V0H-20ZM-3-14H3V21H-3Z', OURO], [_c(0, -2, 5), BRANCO]],
  rancor: [[_c(0, 2, 27), VERM], ['M-17-9L-3-2L-5 4L-18-3ZM17-9L3-2L5 4L18-3Z', NOITE], [_c(-9, 4, 3.5), BRANCO], [_c(9, 4, 3.5), BRANCO], ['M-12 20Q0 8 12 20L9 23Q0 15-9 23Z', NOITE], ['M-20-20L-28-31L-11-25ZM20-20L28-31L11-25Z', '#a01a2c']],
  acumulador: [['M-27-10L0-20L27-10V20L0 31L-27 20Z', MARROM], ['M-27-10L0 0L27-10L0-20Z', '#d69a64'], ['M0 0V31L27 20V-10Z', '#7a4526'], ['M-6-18L20-7V3L12 6V-4L-13-15Z', OURO]],
  cafeina: [['M-22-8H16V12C16 24 8 28-3 28C-14 28-22 24-22 12Z', BRANCO], ['M16-4H22C33-4 32 16 15 15V9C24 10 24 2 16 2Z', BRANCO], ['M-18-8H12V-2H-18Z', MARROM], ['M-12-13C-18-20-6-22-12-31L-8-31C-1-22-14-20-8-13ZM2-13C-4-20 8-22 2-31L6-31C13-22 0-20 6-13Z', LILAS], [_h(-3, 10, 7), VERM]],
  agiota: [['M-30-15H24V15H-30Z', '#2f9e62'], ['M-25-10H19V10H-25Z', '#7fe0a8'], [_c(-3, 0, 8), '#2f9e62'], ['M10 2L32 8L26 14L32 22L24 28L17 21L10 28Z', VERM]],
  indeciso: [[_c(0, 0, 29), '#7a3fd0'], ['M-13-9C-13-24 14-25 14-8C14 2 4 2 4 10H-5C-5-2 4-3 4-9C4-14-4-14-4-8ZM-5 14H4V22H-5Z', BRANCO]],
  // árvore
  coracao: [[_h(0, 0, 25), ROSA], ['M-18-8C-20-20-8-22-5-14C-12-14-14-8-13-2Z', '#ffc2d8']],
  coracaoDuro: [[_h(0, 0, 26), '#4a4560'], [_h(0, 0, 18), '#6d6690'], ['M-12-12L-4-4L-9 2L2 12L-1 2L4-4L-3-12Z', LILAS]],
  lua: [['M6-28A28 28 0 1 0 28 10A23 23 0 0 1 6-28Z', OURO], ['M10-22H26V-17L17-8H26V-3H9V-8L18-17H10ZM22 2H32V5L27 10H32V13H22V10L27 5H22Z', LILAS]],
  volta: [['M-27 2A27 27 0 1 1 12 25L9 17A18 18 0 1 0-18 2H-9L-23 18L-36 2Z', ROXO], [_h(0, 1, 10), ROSA]],
  trevo: [['M-3 4C0 14-2 22-9 30L-3 31C4 24 5 14 3 4Z', '#2f9e62'], [_h(0, -15, 12) + 'M-3-3C-16-20-32-10-24 0C-32 10-16 18-3 3ZM3-3C16-20 32-10 24 0C32 10 16 18 3 3Z', VERDE]],
  caixao: [['M-11-31H11L21-12L12 31H-12L-21-12Z', '#6b3f26'], ['M-8-26H8L16-11L9 26H-9L-16-11Z', '#8d5836'], [_h(0, -6, 10), ROXO]],
  cartas: [['M-27-18L-6-25L8 18L-13 25Z', '#7a3fd0'], ['M-11-27H12V20H-11Z', BRANCO], [_h(0, -3, 10), ROSA], ['M14-20L30-9L10 24L4 20H12Z', OURO]],
  bau: [['M-28-2H28V26H-28Z', '#6b3f92'], ['M-28-2C-28-28 28-28 28-2Z', '#8f55c4'], ['M-19-18H-12V26H-19ZM12-18H19V26H12ZM-28-5H28V1H-28Z', OURO], [_r(-7, -8, 14, 16, 3), OURO], [_h(0, 0, 4.5), NOITE]],
  dado: [['M0-30L26-16V14L0 30L-26 14V-16Z', BRANCO], ['M0 0L26-16V14L0 30Z', '#b9a2dd'], ['M0 0L-26-16V14L0 30Z', '#dccdf2'], [_c(0, -15, 4.5), ROXO], [_c(-18, -3, 3.5) + _c(-8, 15, 3.5), ROXO], [_c(13, 8, 3.5) + _c(20, -5, 3) + _c(7, 20, 3), ROXO]],
  dados: [['M-12-26L10-20L4 2L-18-4Z', LILAS], [_c(-10, -18, 3) + _c(-4, -12, 3) + _c(2, -6, 3), NOITE], ['M2-4L26 2L20 27L-5 20Z', BRANCO], [_c(6, 2, 3) + _c(19, 7, 3) + _c(1, 15, 3) + _c(14, 20, 3), ROXO]],
  carta: [['M-19-29H19V29H-19Z', '#5b2a86'], ['M-14-24H14V24H-14Z', ROXO], [_h(0, 0, 11), LILAS], [_estrela(16, -22, 11, 4, 5), OURO]],
  caneca: [['M14-8H22C33-8 32 18 14 17V10C24 11 24-1 14-1Z', BRANCO], ['M-22-14H15V28H-22Z', OURO], ['M-16-6H-11V22H-16ZM-6-6H-1V22H-6ZM4-6H9V22H4Z', '#d98a1a'], ['M-25-12C-32-24-18-30-12-24C-8-33 6-32 8-24C18-29 24-16 17-11C12-6 8-10 4-9C-2-4-8-10-12-8C-18-5-22-8-25-12Z', BRANCO]],
  despertador: [['M-18 18L-26 29L-19 31L-11 23ZM18 18L26 29L19 31L11 23Z', CINZA], ['M-28-14A13 13 0 0 1-9-27ZM28-14A13 13 0 0 0 9-27Z', ROSA], [_c(0, 1, 25), ROXO], [_c(0, 1, 18), BRANCO], ['M-2-12H2V1L11 8L8 11L-2 3Z', NOITE]],
  livro: [['M-30-19Q-14-26 0-17V25Q-14 16-30 22Z', LILAS], ['M30-19Q14-26 0-17V25Q14 16 30 22Z', BRANCO], ['M-24-10Q-14-14-6-9V-5Q-14-10-24-6ZM-24 1Q-14-3-6 2V6Q-14 1-24 5ZM7-9Q14-14 24-10V-6Q14-10 7-5Z', ROXO], ['M14-22L21-21V2L17-3L14 2Z', ROSA]],
  // conquistas e regras
  coracaoPartido: [['M-3 25C-44-2-22-31-2-15L-8-5L3 3L-5 11Z', ROSA], ['M3 25C44-2 22-31 4-15L-2-6L9 3L1 12Z', '#d62a66']],
  onda: [['M-31 25C-31-8-8-30 14-24C25-21 30-11 27-2C22-10 13-11 9-5C4 3 13 11 31 10V25Z', AZUL], ['M-31 25C-25 5-8-8 4-10C-2 2 6 16 31 17V25Z', '#2a7fd0'], [_c(17, -23, 3.5) + _c(26, -16, 3) + _c(28, -5, 2.5), BRANCO]],
  coroa: [['M-28 20L-30-16L-13-1L0-25L13-1L30-16L28 20Z', OURO], ['M-28 14H28V24H-28Z', '#d98a1a'], [_c(0, -25, 4.5) + _c(-30, -16, 4) + _c(30, -16, 4), ROSA], [_h(0, 6, 7), ROXO]],
  bandeira: [['M-22-30H-16V31H-22Z', CINZA], ['M-16-28Q0-36 10-28T30-27V2Q18 8 8 1T-16 3Z', ROXO], [_h(7, -14, 9), BRANCO]],
  arma: [['M-30-14H28V-2H6L2 8H-8L-14 26H-27L-22 2H-30Z', '#565d78'], ['M-30-14H28V-9H-30Z', CINZA], ['M-19 4H-11L-17 23H-24Z', MARROM], [_estrela(29, -8, 8, 3, 5), OURO]],
  trofeu: [['M-17-28H17V-10C17 4 8 10 0 10C-8 10-17 4-17-10Z', OURO], ['M-17-24H-30C-30-6-22 0-14-1L-16-7C-22-7-24-12-24-18H-17ZM17-24H30C30-6 22 0 14-1L16-7C22-7 24-12 24-18H17Z', '#d98a1a'], ['M-4 9H4V18H-4ZM-14 18H14V28H-14Z', '#8a5cd6'], [_h(0, -11, 8), ROSA]],
  paleta: [['M2-27C-17-28-31-14-29 3C-27 20-11 30 1 26C9 23 1 14 7 8C13 3 30 12 30-4C30-18 18-26 2-27Z', '#e0b483'], [_c(-15, -8, 5), VERM], [_c(-2, -17, 5), OURO], [_c(14, -14, 5), AZUL], [_c(-16, 8, 5), ROXO]],
  calendario: [[_r(-27, -22, 54, 50, 5), BRANCO], ['M-27-18Q-27-23-22-23H22Q27-23 27-18V-9H-27Z', VERM], ['M-17-30H-11V-17H-17ZM11-30H17V-17H11Z', CINZA], [_h(0, 10, 13), ROXO]],
  semRelogio: [[_c(0, 0, 26), CINZA], [_c(0, 0, 19), BRANCO], ['M-2-13H2V0L10 7L7 10L-2 2Z', NOITE], ['M-25 19L19-25L25-19L-19 25Z', VERM]],
  diabo: [['M-19-14L-29-31L-6-22ZM19-14L29-31L6-22Z', '#a01a2c'], [_c(0, 3, 25), '#b026d0'], ['M-16-6L-4 1L-13 6ZM16-6L4 1L13 6Z', OURO], ['M-14 12Q0 18 14 12Q8 24 0 24Q-8 24-14 12Z', NOITE], ['M-8 14L-4 15L-6 19ZM8 14L4 15L6 19Z', BRANCO]],
  medalha: [['M-18-31H-5L4-6L-6-3ZM18-31H5L-4-6L6-3Z', ROXO], [_c(0, 10, 19), OURO], [_c(0, 10, 13), '#e8a526'], [_estrela(0, 10, 10, 4.5, 5), BRANCO]],
  somLigado: [['M-28-9H-15L2-23V23L-15 9H-28Z', LILAS], ['M9-12Q18 0 9 12L14 16Q26 0 14-16ZM19-21Q34 0 19 21L24 25Q43 0 24-25Z', ROXO]],
  somDesligado: [['M-28-9H-15L2-23V23L-15 9H-28Z', LILAS], ['M10-10L14-14L20-6L26-14L30-10L24 0L30 10L26 14L20 6L14 14L10 10L16 0Z', VERM]],
  // habilidades do Q
  bloquear: [[_escudo, AZUL], ['M-12-8L-5-15L0-8L5-15L12-8L5 0L12 8L5 15L0 8L-5 15L-12 8L-5 0Z', BRANCO]],
  ligacao: [[_r(-16, -30, 32, 60, 6), '#4a4560'], ['M-11-23H11V17H-11Z', ROSA], [_c(0, 23, 3.5), BRANCO], ['M-7-13C-9 2 1 11 8 8L9 2L4 0L1 2C-2 0-3-4-2-7L0-9L-1-14Z', BRANCO]],
  furia: [[_estrela(0, 0, 31, 21, 10), VERM], [_raio, OURO]],
  oculos: [['M-31-11H31V-5H-31Z', '#4a4560'], ['M-29-9H-3C-3 11-9 15-17 15C-26 15-29 6-29-9ZM29-9H3C3 11 9 15 17 15C26 15 29 6 29-9Z', NOITE], ['M-24-5H-15L-23 6ZM8-5H17L9 6Z', LILAS]],
  visualizou: [['M-32 2L-26-4L-15 7L6-16L12-10L-15 18Z', AZUL], ['M-8 2L-4-2L3 5L24-16L30-10L3 18L-6 9Z', '#8fdcff']],
  granada: [['M-9-28H9V-17H-9Z', CINZA], ['M8-25H20C27-22 26-14 24-5L19-6C20-14 20-19 16-19H8Z', OURO], [_c(0, 8, 22), '#d0459a'], ['M-19 1L-12-10L-5-3ZM4-9L14-8L7 1ZM-12 12L-3 9L-5 19ZM8 8L18 11L10 20Z', OURO], [_c(-7, 3, 3) + _c(3, 22, 3), BRANCO]],
};

const ICONES_PRONTOS = {};
function iconePronto(nome) {
  if (ICONES_PRONTOS[nome]) return ICONES_PRONTOS[nome];
  const c = document.createElement('canvas'), k = c.getContext('2d');
  c.width = c.height = 152; k.scale(2, 2); k.translate(38, 38);
  k.lineJoin = k.lineCap = 'round';
  const camadas = ICONES[nome].map(([d, cor]) => [new Path2D(d), cor]);
  k.strokeStyle = '#140a22'; k.lineWidth = 7; for (const [p] of camadas) k.stroke(p);   // contorno de fora
  for (const [p, cor] of camadas) {
    k.lineWidth = 2.4; k.stroke(p);
    const l = k.createLinearGradient(-10, -30, 12, 32);
    l.addColorStop(0, tom(cor, 1.32)); l.addColorStop(0.45, cor); l.addColorStop(1, tom(cor, 0.68));
    k.fillStyle = l; k.fill(p, 'evenodd');
  }
  k.globalCompositeOperation = 'source-atop';   // brilho no alto
  k.fillStyle = 'rgba(255,255,255,0.14)'; k.beginPath(); k.ellipse(-8, -24, 40, 24, -0.25, 0, 7); k.fill();
  return (ICONES_PRONTOS[nome] = c);
}

// centrado em (x, y); tam = largura. apagado = ainda não liberado
function icone(nome, x, y, tam, apagado = false) {
  const c = iconePronto(nome), t = tam * 152 / 128;
  if (apagado) { ctx.save(); ctx.globalAlpha *= 0.3; }
  ctx.drawImage(c, x - t / 2, y - t / 2, t, t);
  if (apagado) ctx.restore();
}
