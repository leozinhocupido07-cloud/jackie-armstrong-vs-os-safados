'use strict';

// Corações Partidos e sorteio dos baús de skin. A tela está em telas_colecao.js.
// O sorteio usa Math.random de propósito: baú não depende da semente da partida.
const BAUS = JACKIE.dados.baus;

function ganharCoracoes(n) {
  save.coracoes += n;
  if (J) J.ganhoC = (J.ganhoC || 0) + n;
}

const skinsDeBau = rar => Object.keys(SKINS).filter(id => !SKINS[id].ganha && SKINS[id].rar === rar);

function sortearRaridade() {
  const R = JACKIE.dados.raridades, ids = JACKIE.dados.ordemRaridade;
  return sortearPeso(Math.random, ids, id => R[id].peso);
}

// tipo: 'coracoes' (pago) | 'gratis' | 'lendario' (grátis, garantido). Devolve { id, rar, repetida, volta } ou null
function abrirBauSkin(tipo) {
  if (tipo === 'coracoes') { if (save.coracoes < BAUS.preco) return null; save.coracoes -= BAUS.preco; }
  else if (tipo === 'gratis') { if (!save.baus) return null; save.baus--; }
  else { if (!save.bausLendarios) return null; save.bausLendarios--; }
  const rar = tipo === 'lendario' || save.semLendario >= BAUS.garantia ? 'lendario' : sortearRaridade();
  save.semLendario = rar === 'lendario' ? 0 : save.semLendario + 1;
  const id = sorteia(skinsDeBau(rar)), repetida = temSkin(id), volta = repetida ? BAUS.repetido[rar] : 0;
  save.skins[id] = true;
  save.coracoes += volta;
  gravar();
  return { id, rar, repetida, volta };
}

const bausParaAbrir = () => save.baus + save.bausLendarios + Math.floor(save.coracoes / BAUS.preco);
