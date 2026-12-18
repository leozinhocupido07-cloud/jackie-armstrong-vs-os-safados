'use strict';

// Habilidades do Jackie: o Bullet Time (barra que enche derrubando inimigos) e as habilidades do Q.
JACKIE.dados.habilidades = {
  bulletTime: {
    duracao: 6,        // segundos
    // velocidade do mundo durante o Bullet Time, por nível da melhoria "Tempo parado" (1 = normal)
    escalas: [0.3, 0.22, 0.15, 0.08, 0.03],
    cargaAbate: 8,     // quanto cada abate enche a barra (0 a 100)
    cargaChefe: 40,    // quanto um chefe enche
  },
};

// Habilidades do Q. valor = base + passo × nível da melhoria. recarga em segundos (cai 15% por nível).
// Em que nível do Jackie cada uma libera: ver dados/niveis.js.
JACKIE.dados.habilidadesQ = {
  bloquear: {
    nome: 'Bloquear Contato', cor: '#8f6bff', recarga: 25, base: 3, passo: 1,
    desc: 'Os próximos 3 beijos não tiram barra de solteiro', melhoria: '+1 bloqueio',
  },
  ligacao: {
    nome: 'Ligação da Ex', cor: '#ff8cf5', recarga: 30, base: 2, passo: 0.5,
    desc: 'A Antonella liga. Todo mundo na tela fica atordoado por 2 s', melhoria: '+0,5 s de atordoamento',
  },
  furia: {
    nome: 'Fúria do Solteiro', cor: '#ff5cf0', recarga: 35, base: 6, passo: 1,
    desc: 'Munição infinita e tiro rápido por 6 s', melhoria: '+1 s de fúria',
  },
  oculos: {
    nome: 'Óculos Escuros', cor: '#c58bff', recarga: 40, base: 8, passo: 1,
    desc: 'Por 8 s as cabeças ficam marcadas e todo acerto é tiro na cabeça', melhoria: '+1 s de óculos',
  },
  visualizou: {
    nome: 'Visualizou e Não Respondeu', cor: '#dcb8ff', recarga: 35, base: 2.5, passo: 0.5,
    desc: 'Os inimigos param confusos por 2,5 s e recuam um pouco', melhoria: '+0,5 s de silêncio',
  },
  granada: {
    nome: 'Granada de Confete', cor: '#f0a6ff', recarga: 28, base: 6, passo: 3,
    desc: 'Joga uma granada onde a mira estiver: fora em área', melhoria: '+3 de dano (× o dano do tiro)',
  },
};

// uma melhoria da loja para cada habilidade do Q (aba "HABILIDADES Q")
JACKIE.dados.melhorias.habilidades = Object.entries(JACKIE.dados.habilidadesQ).map(([id, h]) => ({
  id: 'hab_' + id, hab: id, nome: h.nome, desc: h.melhoria + ' · recarga 15% menor', max: 3, custo: 400, cor: h.cor,
}));
