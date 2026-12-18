'use strict';

// Comportamento dos inimigos comuns desenhados em código (valores em dados/inimigos.js).
const TIPOS = JACKIE.dados.inimigos;
const ALTURA_PULO = 92, TEMPO_PULO = 0.62, TEMPO_CHAO = 0.34;

// sorteia o tipo com o gerador do próprio inimigo, para não mexer no resto da partida
function sortearTipo(e) {
  const abertos = Object.keys(TIPOS).filter(id => J.infinito ? J.onda >= TIPOS[id].onda : J.fase >= TIPOS[id].fase);
  if (!abertos.length) return;
  const x = e.r() / JACKIE.dados.chanceInimigoNovo;
  if (x >= abertos.length) return;
  const id = abertos[Math.floor(x)], t = TIPOS[id];
  e.comum = id;
  e.variante = Math.floor(e.r() * 3);   // combinação de cores
  e.sprite = t.imagem || '';
  e.hp = e.max = e.max * t.vida;
  e.vel *= t.vel;
  e.relogio = e.r() * TEMPO_CHAO;
  e.beijos = 0;
}

// roda a cada passo e devolve o multiplicador de avanço
function agirComum(e, dt) {
  if (e.comum === 'saltitante') {
    e.relogio += dt;
    const ciclo = TEMPO_PULO + TEMPO_CHAO;
    if (e.relogio >= ciclo) { e.relogio -= ciclo; e.vx = (e.r() - 0.5) * 1.5; }
    const u = (e.relogio - TEMPO_CHAO) / TEMPO_PULO;
    if (u > 0 && !e.pulo) tocar('pulo', { vol: 1.2 - e.z });
    e.pulo = u > 0 ? 4 * ALTURA_PULO * u * (1 - u) : 0;
    return u > 0 ? 1.5 : 0.1;
  }
  if (e.comum === 'beijo') {
    e.pose = Math.max(0, (e.pose || 0) - dt);
    if (e.z > 0.66 || e.beijos >= 2) return 1;   // chega perto, manda dois beijos e desiste da distância
    e.relogio += dt;
    if (e.relogio > 2.3) {
      e.relogio = 0; e.beijos++; e.pose = 0.55;
      lancar(e, 'beijo');
      tocar('beijo');
    }
    return 0.12;
  }
  return 1;
}

// medidas para o tiro bater com o desenho
const alturaDe = e => e.comum && !e.sprite ? TIPOS[e.comum].alt : e.sprite ? 240 : 190;
const larguraDe = e => e.comum ? TIPOS[e.comum].larg : e.tipo && e.tipo.figura ? 1.6 : 1;
const cabecaDe = e => e.comum && !e.sprite ? TIPOS[e.comum].cabeca : e.sprite ? 0.21 : 0.31;
