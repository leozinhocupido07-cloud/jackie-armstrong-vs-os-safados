'use strict';

// Dificuldade da CAMPANHA (o modo infinito não usa esta tabela).
// Cada linha vale para a fase indicada; as fases no meio do caminho ficam entre uma linha e a próxima.
//   vida   multiplica a vida dos inimigos comuns
//   vel    multiplica a velocidade dos inimigos comuns
//   chefe  multiplica a vida do chefe
// 1 = valor normal, 1.2 = 20% a mais. Para facilitar uma fase, diminua os números dela.
JACKIE.dados.dificuldade = [
  { fase: 1, vida: 1, vel: 1, chefe: 0.9 },
  { fase: 2, vida: 0.85, vel: 0.95, chefe: 0.65 },   // primeiro pico, suavizado
  { fase: 5, vida: 1, vel: 1, chefe: 0.85 },
  { fase: 6, vida: 0.9, vel: 1, chefe: 0.55 },   // Cupida
  { fase: 7, vida: 1.1, vel: 1.03, chefe: 0.9 },
  { fase: 9, vida: 1.2, vel: 1.05, chefe: 0.95 },
  { fase: 10, vida: 1.1, vel: 1.02, chefe: 0.65 },   // Rainha
  { fase: 11, vida: 1.25, vel: 1.07, chefe: 1 },
  { fase: 15, vida: 1.5, vel: 1.13, chefe: 1.2 },
  { fase: 16, vida: 1.4, vel: 1.1, chefe: 0.9 },   // Cupida II
  { fase: 17, vida: 1.6, vel: 1.16, chefe: 1.3 },
  { fase: 19, vida: 1.75, vel: 1.2, chefe: 1.4 },
  { fase: 20, vida: 1.6, vel: 1.17, chefe: 1 },   // Rainha II
  { fase: 21, vida: 1.75, vel: 1.2, chefe: 1.4 },
  { fase: 24, vida: 1.9, vel: 1.24, chefe: 1.5 },
  { fase: 25, vida: 1.75, vel: 1.2, chefe: 1.15 },   // Rainha III
];

// Dinheiro no MODO INFINITO (os fragmentos continuam iguais). Sobe com a onda; o combo não multiplica.
JACKIE.dados.dinheiroInfinito = {
  abate: onda => 3 + Math.floor(onda / 2),   // cada inimigo
  chefe: onda => 100 + onda * 20,            // chefe ou elite
  onda: onda => 40 + onda * 15,              // ao terminar a onda
};

JACKIE.dificuldadeDa = fase => {
  const l = JACKIE.dados.dificuldade, b = l.find(d => d.fase >= fase) || l[l.length - 1];
  const a = l[Math.max(0, l.indexOf(b) - 1)], k = a === b || b.fase <= fase ? 1 : (fase - a.fase) / (b.fase - a.fase);
  const meio = c => a[c] + (b[c] - a[c]) * k;
  return { vida: meio('vida'), vel: meio('vel'), chefe: meio('chefe') };
};
