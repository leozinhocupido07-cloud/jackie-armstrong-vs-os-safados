'use strict';

// Melhorias da loja (balas, arma e Energia). Pode editar nomes, níveis e preços.
JACKIE.dados.melhorias = {
  balas: [
    { id: 'dano', nome: 'Munição pesada', desc: '+35% de dano · AUMENTA o recuo', max: 12, custo: 250 },
    { id: 'perfura', nome: 'Bala perfurante', desc: 'atravessa +1 alvo (Sniper e Buquê: +10% de dano)', max: 3, custo: 900 },
    { id: 'calibre', nome: 'Calibre grosso', desc: 'mais fácil acertar', max: 4, custo: 350 },
  ],
  arma: [
    { id: 'cadencia', nome: 'Gatilho leve', desc: '+12% de cadência · AUMENTA recuo e espalhamento', max: 8, custo: 300 },
    { id: 'freio', nome: 'Compensador', desc: '-15% de recuo', max: 4, custo: 350 },
    { id: 'precisao', nome: 'Cano de precisão', desc: 'tiros 18% menos espalhados', max: 4, custo: 350 },
    { id: 'pente', nome: 'Pente estendido', desc: '+15 balas no pente', max: 8, custo: 200 },
    { id: 'recarga', nome: 'Mão rápida', desc: 'recarga 15% mais rápida', max: 4, custo: 300 },
  ],
  paranormal: [
    { id: 'sangue', nome: 'ENERGIA · Descarga', desc: 'tiros explodem em área', max: 5, custo: 200, cor: '#c04bff' },
    { id: 'morte', nome: 'ENERGIA · Distorção', desc: 'tiros deixam o alvo lento', max: 5, custo: 180, cor: '#8f6bff' },
    { id: 'conhecimento', nome: 'ENERGIA · Sobrecarga', desc: 'chance de dano triplo', max: 5, custo: 180, cor: '#e58bff' },
    { id: 'energia', nome: 'ENERGIA · Corrente', desc: 'raio pula para outro alvo', max: 5, custo: 250, cor: '#a24bff' },
  ],
  // pagas com dinheiro; o efeito está em stats() (partida.js)
  bullet: [
    { id: 'bt_duracao', nome: 'Bullet Time · Duração', desc: '+1 segundo de Bullet Time', max: 5, custo: 300 },
    { id: 'bt_carga', nome: 'Bullet Time · Carga', desc: 'a barra enche 20% mais rápido', max: 5, custo: 300 },
    { id: 'bt_parar', nome: 'Bullet Time · Tempo parado', desc: 'inimigos cada vez mais lentos (no máximo, quase parados)', max: 4, custo: 600 },
  ],
  // preenchida em dados/habilidades.js
  habilidades: [],
};
// quanto o preço cresce a cada nível comprado: dinheiro e Energia (fragmentos)
JACKIE.dados.altaDePreco = { dinheiro: 1.42, energia: 1.8 };
JACKIE.dados.precoDe = (m, n) => Math.round(m.custo * Math.pow(m.cor ? JACKIE.dados.altaDePreco.energia : JACKIE.dados.altaDePreco.dinheiro, n) / 5) * 5;

