'use strict';

// Skins: só mudam o visual, nunca a força.
//   tipo: arma | tiro | fora | mira        rar: comum | raro | epico | lendario
//   ganha: exclusiva (não sai em baú). { de: total em conquistas.js, meta, texto }
//   so: skin de arma que só serve em uma arma
// arma: base = cor do corpo, detalhe = cor dos enfeites, faixas = cores próprias, anima = muda com o tempo (função em skins.js)
// tiro: rgb = cor do clarão, da faísca e do rastro       fora: glifos = o que voa quando alguém leva um fora
JACKIE.dados.skins = {
  // ---------- armas ----------
  grafite:  { tipo: 'arma', nome: 'Grafite de Banheiro', rar: 'comum', base: '#86a832', detalhe: '#ff5cf0' },
  menta:    { tipo: 'arma', nome: 'Bala de Menta', rar: 'comum', base: '#5fc9a0', detalhe: '#ffffff' },
  vinho:    { tipo: 'arma', nome: 'Vinho de Ressaca', rar: 'comum', base: '#8e2444', detalhe: '#ffb3c8' },
  marfim:   { tipo: 'arma', nome: 'Marfim Encardido', rar: 'comum', base: '#cfc3a4', detalhe: '#8a6b3a' },
  ferrugem: { tipo: 'arma', nome: 'Ferrugem Sentimental', rar: 'comum', base: '#a5592a', detalhe: '#ffd29b' },
  karaoke:  { tipo: 'arma', nome: 'Neon de Karaokê', rar: 'raro', base: '#d62f9b', detalhe: '#4ff3ff' },
  lagrimas: { tipo: 'arma', nome: 'Mar de Lágrimas', rar: 'raro', base: '#2f76c9', detalhe: '#bfe8ff' },
  zebra:    { tipo: 'arma', nome: 'Sofá de Zebra', rar: 'raro', base: '#777777', detalhe: '#ff5cf0', faixas: ['#111', '#e8e8e8', '#111', '#e8e8e8', '#111', '#e8e8e8', '#111'] },
  climao:   { tipo: 'arma', nome: 'Climão', rar: 'epico', base: '#c23a12', detalhe: '#ffd24a', anima: 'lava' },
  gelo:     { tipo: 'arma', nome: 'Gelo no Contatinho', rar: 'epico', base: '#8fd3ea', detalhe: '#ffffff', faixas: ['#2d6f95', '#d8f6ff', '#7cc4e0', '#ffffff', '#7cc4e0', '#d8f6ff', '#2d6f95'] },
  holo:     { tipo: 'arma', nome: 'Holográfica', rar: 'lendario', base: '#b48cff', detalhe: '#ffffff', anima: 'holo' },
  dourada:  { tipo: 'arma', nome: 'M16 Dourada', rar: 'lendario', so: 'm16', base: '#e0a92a', detalhe: '#fff3b0', faixas: ['#5e3c05', '#d89a1c', '#fff0a8', '#d89a1c', '#5e3c05'], ganha: { de: 'cabecas', meta: 500, texto: '500 tiros na cabeça' } },
  outroLado:{ tipo: 'arma', nome: 'Roxo do Outro Lado', rar: 'lendario', base: '#7a2fd0', detalhe: '#ff9bf5', anima: 'portal', ganha: { de: 'onda', meta: 30, texto: 'chegar à onda 30 do infinito' } },
  // ---------- efeito de tiro ----------
  fosforo:  { tipo: 'tiro', nome: 'Fósforo Azul', rar: 'comum', rgb: '90,170,255' },
  limao:    { tipo: 'tiro', nome: 'Limão Azedo', rar: 'comum', rgb: '170,255,70' },
  chiclete: { tipo: 'tiro', nome: 'Chiclete', rar: 'comum', rgb: '255,120,210' },
  pimenta:  { tipo: 'tiro', nome: 'Pimenta', rar: 'raro', rgb: '255,60,40' },
  ametista: { tipo: 'tiro', nome: 'Ametista', rar: 'raro', rgb: '180,90,255' },
  flashEx:  { tipo: 'tiro', nome: 'Flash na Foto da Ex', rar: 'epico', rgb: '240,245,255' },
  globo:    { tipo: 'tiro', nome: 'Globo de Balada', rar: 'lendario', rgb: 'gira' },
  // ---------- efeito de fora ----------
  chuva:    { tipo: 'fora', nome: 'Chuva de Corações', rar: 'comum', glifos: ['💜', '💔', '💗'] },
  confete:  { tipo: 'fora', nome: 'Festa de Divórcio', rar: 'comum', glifos: ['🎉', '🎊', '🎈'] },
  petalas:  { tipo: 'fora', nome: 'Buquê Despedaçado', rar: 'raro', glifos: ['🌸', '🌹', '🌷'] },
  notas:    { tipo: 'fora', nome: 'Trilha de Sofrência', rar: 'raro', glifos: ['🎵', '🎶', '🎸'] },
  raioRoxo: { tipo: 'fora', nome: 'Raio Roxo', rar: 'epico', glifos: ['⚡', '🔮', '✨'], raio: true },
  caveiras: { tipo: 'fora', nome: 'Cemitério de Namoro', rar: 'epico', glifos: ['💀', '🦴', '⚰️'] },
  alianca:  { tipo: 'fora', nome: 'Aliança Quebrada', rar: 'lendario', glifos: ['💍', '💔', '✨'], raio: true, ganha: { de: 'zerou', meta: 1, texto: 'zerar a fase 25' } },
  // ---------- mira ----------
  ponto:    { tipo: 'mira', nome: 'Ponto Final', rar: 'comum', cor: '#ffffff' },
  xis:      { tipo: 'mira', nome: 'Xis no Calendário', rar: 'comum', cor: '#ff6b6b' },
  carente:  { tipo: 'mira', nome: 'Mira Carente', rar: 'raro', cor: '#ff8cf5' },
  estrela:  { tipo: 'mira', nome: 'Cinco Estrelas', rar: 'epico', cor: '#ffe06b' },
  olho:     { tipo: 'mira', nome: 'Olho Gordo', rar: 'lendario', cor: '#9dffcf' },
  compromisso: { tipo: 'mira', nome: 'Mira do Compromisso', rar: 'lendario', cor: '#ffcf4d', ganha: { de: 'serie', meta: 7, texto: '7 desafios diários seguidos' } },
};
