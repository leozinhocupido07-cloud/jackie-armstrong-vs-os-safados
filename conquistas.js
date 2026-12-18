'use strict';

// Conquistas, skins exclusivas e o aviso que desliza no canto.
const CONQUISTAS = JACKIE.dados.conquistas;
const MEDALHAS = JACKIE.dados.medalhas;

// de onde sai cada total
const TOTAIS = {
  foras: () => save.est.foras,
  cabecas: () => save.est.cabecas,
  combo: () => save.recordeCombo,
  onda: () => save.recorde,
  chefes: () => save.est.chefes,
  limpos: () => save.est.limpos,
  fases: () => save.fase - 1 + (save.est.zerou ? 1 : 0),
  zerou: () => save.est.zerou,
  arsenal: () => Object.keys(save.zerouCom).length,
  elites: () => save.est.elites,
  evolucoes: () => save.est.evolucoes,
  skins: () => Object.keys(save.skins).length,
  desafios: () => save.est.desafios,
  serie: () => save.diario.melhor,
};

const conqId = (c, i) => `${c.id}_${i}`;

// confere tudo e entrega o que for novo
function verificarConquistas() {
  const novas = [];
  for (const [id, s] of Object.entries(SKINS)) {
    if (s.ganha && !save.skins[id] && TOTAIS[s.ganha.de]() >= s.ganha.meta) {
      save.skins[id] = true;
      novas.push({ titulo: 'SKIN EXCLUSIVA!', nome: s.nome, icone: 'bau', cor: JACKIE.dados.raridades[s.rar].cor });
    }
  }
  for (const c of CONQUISTAS) {
    const v = TOTAIS[c.de]();
    c.metas.forEach((meta, i) => {
      if (v < meta || save.conq[conqId(c, i)]) return;
      save.conq[conqId(c, i)] = true;
      ganharCoracoes(MEDALHAS[i].premio);
      novas.push({ titulo: `CONQUISTA · ${MEDALHAS[i].nome.toUpperCase()}`, nome: c.nomes[i], icone: c.icone, cor: MEDALHAS[i].cor, extra: `+${MEDALHAS[i].premio} 💔` });
    });
  }
  if (!novas.length) return;
  gravar();
  if (novas.length > 3) avisar({ titulo: 'CONQUISTAS', nome: `${novas.length} prêmios de uma vez!`, icone: 'medalha', cor: '#ffcf4d', extra: 'veja no menu' });
  else novas.forEach(avisar);
}

// ---------- aviso no canto ----------
const AVISOS = [];
function avisar(a) { AVISOS.push(a); }

// desenhado por cima de qualquer tela, um de cada vez
function desenharAvisos() {
  const a = AVISOS[0];
  if (!a) return;
  if (!a.t0) { a.t0 = relogio; sequencia([784, 988, 1175, 1568], 0.07, 'triangle', 0.08); }
  const t = (relogio - a.t0) / 1000;
  if (t > 3.6) { AVISOS.shift(); return; }
  const k = t < 0.3 ? t / 0.3 : t > 3.3 ? (3.6 - t) / 0.3 : 1, x = W - 350 * (1 - Math.pow(1 - k, 3));
  caixa(x, 430, 335, 74, '#120a20f2', a.cor);
  icone(a.icone, x + 38, 467, 50);
  txt(a.titulo, x + 72, 448, 13, a.cor, 'left');
  txt(a.nome, x + 72, 470, 18, '#fff', 'left');
  if (a.extra) txt(a.extra, x + 72, 491, 14, '#ff9bc8', 'left');
}
