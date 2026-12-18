'use strict';

// Todos os efeitos sonoros. Cada um é uma pilha de camadas calculadas pelo ZzFX (lib/zzfx.js).
//   vol    volume final (0 a 1)        varia  quanto o tom muda a cada vez (0.05 = 5%)
//   pausa  intervalo mínimo, em segundos, entre dois iguais       fixo  não fica grave no Bullet Time
// Camada:
//   o  onda: seno, tri, serra, quad, ruido      f  frequência; ate = frequência no fim
//   a  entrada, s  duração, r  saída (segundos)      t  quando começa      v  força da camada
//   bx corta agudos acima de (Hz)   al corta graves abaixo de (Hz)   m  modulação   eco  atraso do eco   tr+rep  tremido
(() => {
  // sequência de notas, todas com o mesmo timbre
  const notas = (lista, passo, timbre, t0 = 0) => lista.map((f, i) => f && { o: 'tri', r: passo * 2.2, ...timbre, f, t: t0 + i * passo }).filter(Boolean);
  const acorde = (lista, timbre, t = 0) => lista.map(f => ({ o: 'tri', r: 0.5, ...timbre, f, t }));
  const estalo = (r, bx, v = 1, t = 0) => ({ o: 'ruido', f: 900, r, bx, v, t });
  const grave = (f, ate, r, v = 1, t = 0) => ({ o: 'seno', f, ate, r, v, t });
  const clique = (f, t = 0, v = 0.4) => ({ o: 'quad', f, ate: f * 0.5, r: 0.022, bx: 6000, v, t });
  const SINO = { o: 'seno', r: 0.5, m: 0 };

  JACKIE.dados.sons = {
    // ---------- armas: estalo + grave + mecânica ----------
    tiro_m16:      { vol: 0.42, varia: 0.07, camadas: [estalo(0.1, 5200), grave(180, 48, 0.13, 0.9), clique(1900, 0.05, 0.14)] },
    tiro_escopeta: { vol: 0.60, varia: 0.05, camadas: [estalo(0.28, 2600), grave(130, 34, 0.34, 1.1), estalo(0.05, 8000, 0.5), clique(420, 0.34, 0.35), clique(620, 0.46, 0.35)] },
    tiro_sniper:   { vol: 0.60, varia: 0.03, camadas: [estalo(0.06, 9000, 1.1), { o: 'ruido', f: 500, r: 0.5, bx: 1500, v: 0.6, eco: 0.13 }, grave(210, 32, 0.45, 1), clique(700, 0.62, 0.22), clique(480, 0.77, 0.25)] },
    tiro_uzis:     { vol: 0.36, varia: 0.1, camadas: [estalo(0.055, 6800), grave(260, 80, 0.06, 0.7), clique(2600, 0.025, 0.12)] },
    tiro_lanca:    { vol: 0.42, varia: 0.05, camadas: [grave(320, 70, 0.26, 1), { o: 'ruido', f: 300, r: 0.2, bx: 900, v: 0.5 }, { o: 'tri', f: 420, ate: 1100, r: 0.2, v: 0.3, t: 0.02 }] },
    tiro_besta:    { vol: 0.50, varia: 0.05, camadas: [{ o: 'serra', f: 340, ate: 120, r: 0.16, bx: 1800, v: 0.8 }, { o: 'ruido', f: 900, a: 0.02, r: 0.16, al: 2600, v: 0.35 }, clique(900, 0, 0.5)] },
    pente_sai:     { vol: 0.36, varia: 0.04, camadas: [clique(520, 0, 1), estalo(0.04, 3000, 0.5)] },
    pente_entra:   { vol: 0.38, varia: 0.04, camadas: [clique(300, 0, 1), grave(160, 90, 0.06, 0.8), estalo(0.03, 4200, 0.5, 0.02)] },
    cartucho:      { vol: 0.36, varia: 0.08, camadas: [clique(380, 0, 1), clique(760, 0.035, 0.6), estalo(0.03, 2400, 0.5)] },
    arma_pronta:   { vol: 0.38, varia: 0.03, camadas: [clique(800, 0, 1), clique(1300, 0.06, 1), estalo(0.03, 6000, 0.4, 0.06)] },
    explosao_buque:{ vol: 0.50, varia: 0.05, camadas: [estalo(0.4, 1600), grave(120, 30, 0.5, 1.2), ...notas([1047, 1319, 1568], 0.04, { r: 0.25, v: 0.22 }, 0.04)] },

    // ---------- acertos e foras ----------
    acerto:        { vol: 0.32, varia: 0.1, pausa: 0.03, camadas: [{ o: 'quad', f: 1300, ate: 700, r: 0.035, bx: 5000 }, estalo(0.02, 7000, 0.5)] },
    cabeca:        { vol: 0.34, varia: 0.03, pausa: 0.05, camadas: [{ o: 'seno', f: 1480, r: 0.16 }, { o: 'seno', f: 2220, r: 0.26, v: 0.6, t: 0.03 }, grave(220, 90, 0.08, 0.7)] },
    imune:         { vol: 0.20, varia: 0.08, pausa: 0.12, camadas: [{ o: 'quad', f: 620, r: 0.1, m: 190, bx: 4000 }, { o: 'seno', f: 1870, r: 0.16, v: 0.5 }] },
    abate:         { vol: 0.34, varia: 0, pausa: 0.03, camadas: [{ o: 'tri', f: 330, r: 0.18 }, { o: 'seno', f: 660, r: 0.12, v: 0.4 }, grave(150, 60, 0.08, 0.5)] },
    abate_5:       { vol: 0.20, varia: 0, camadas: [{ o: 'seno', f: 1320, r: 0.22, t: 0.03 }, { o: 'seno', f: 1980, r: 0.2, v: 0.5, t: 0.07 }] },
    combo_10:      { vol: 0.32, fixo: 1, camadas: [...notas([523, 659, 784, 1047], 0.055, { o: 'serra', bx: 3200, r: 0.16 }), ...acorde([523, 784, 1047], { o: 'serra', bx: 2600, r: 0.4, v: 0.5 }, 0.22)] },
    combo_quebra:  { vol: 0.24, varia: 0.06, camadas: [0, 0.03, 0.055, 0.09, 0.14].map((t, i) => ({ o: 'seno', f: 2500 + i * 540, r: 0.09, t, v: 0.6 })).concat(estalo(0.16, 9000, 0.6)) },
    projetil:      { vol: 0.30, varia: 0.08, camadas: [{ o: 'seno', f: 760, ate: 240, r: 0.1 }, estalo(0.04, 5000, 0.6)] },
    moeda:         { vol: 0.18, varia: 0, pausa: 0.02, camadas: [{ o: 'quad', f: 880, r: 0.05, bx: 5000, v: 0.5 }, { o: 'seno', f: 1320, r: 0.18, t: 0.045 }] },

    // ---------- progresso e prêmios ----------
    linha:         { vol: 0.22, camadas: [{ o: 'tri', f: 440, r: 0.12 }, clique(1800, 0, 0.3)] },
    total:         { vol: 0.30, camadas: notas([1047, 1568], 0.1, { ...SINO, r: 0.6 }) },
    nivel:         { vol: 0.36, fixo: 1, camadas: [...notas([523, 659, 784, 1047, 1319, 1568], 0.075, { o: 'quad', bx: 3600, r: 0.14, v: 0.7 }), ...acorde([523, 784, 1047, 1568], { o: 'serra', bx: 2400, r: 0.8, v: 0.45 }, 0.45)] },
    comum:         { vol: 0.24, camadas: notas([523, 659], 0.08, { r: 0.2 }) },
    raro:          { vol: 0.28, camadas: notas([659, 880, 1109], 0.08, { r: 0.35 }) },
    epico:         { vol: 0.34, camadas: [...notas([523, 659, 784, 1047], 0.07, { o: 'serra', bx: 3000, r: 0.25 }), ...acorde([523, 659, 988], { o: 'tri', r: 0.9, v: 0.6 }, 0.28)] },
    lendario:      { vol: 0.46, camadas: [grave(55, 40, 1.2, 1.2), ...notas([392, 523, 659, 784, 1047, 1319, 1568], 0.065, { o: 'serra', bx: 3800, r: 0.22, v: 0.7 }), ...acorde([523, 659, 784, 1047, 1568], { o: 'serra', bx: 2800, a: 0.02, s: 0.35, r: 1.1, v: 0.42 }, 0.48), ...notas([2093, 2637, 3136, 4186], 0.09, { ...SINO, v: 0.25 }, 0.6)] },
    conquista:     { vol: 0.36, camadas: [...notas([784, 988, 1175], 0.08, { o: 'quad', bx: 4200, r: 0.12, v: 0.6 }), ...acorde([784, 1175, 1568], { r: 0.8, v: 0.8 }, 0.26)] },
    carta_abre:    { vol: 0.28, camadas: [0, 0.07, 0.14].map(t => ({ o: 'ruido', f: 900, a: 0.02, r: 0.05, al: 1800, t, v: 0.6 })).concat(notas([523, 784, 1047], 0.07, { r: 0.25 })) },
    carta_pega:    { vol: 0.32, camadas: [{ o: 'ruido', f: 900, a: 0.03, r: 0.07, al: 1600, v: 0.5 }, { o: 'tri', f: 660, ate: 1100, r: 0.2, t: 0.04 }, { o: 'seno', f: 1320, r: 0.3, v: 0.5, t: 0.12 }] },
    bau_treme:     { vol: 0.34, camadas: [...[0, 0.18, 0.34, 0.48, 0.6, 0.71, 0.81, 0.9, 0.98, 1.05, 1.11, 1.17].map(t => ({ o: 'ruido', f: 300, r: 0.05, bx: 900 + t * 1200, t, v: 0.4 + t * 0.5 })), { o: 'serra', f: 70, ate: 330, a: 0.5, s: 0.5, r: 0.28, bx: 1400, v: 0.5 }] },
    bau_elite:     { vol: 0.36, camadas: [{ o: 'ruido', f: 300, r: 0.12, bx: 800 }, { o: 'serra', f: 120, ate: 260, a: 0.05, r: 0.25, bx: 1200, v: 0.5 }, ...notas([262, 330, 392, 523, 659, 784], 0.075, { r: 0.3 }, 0.12)] },
    compra:        { vol: 0.30, varia: 0.02, camadas: [clique(900, 0, 0.6), estalo(0.05, 6000, 0.5, 0.05), ...notas([1319, 1760], 0.07, { ...SINO, r: 0.4 }, 0.07)] },
    caixa_poder:   { vol: 0.36, fixo: 1, camadas: [estalo(0.12, 5000, 0.6), ...notas([392, 523, 784, 1047, 1319], 0.05, { o: 'quad', bx: 4000, r: 0.16 }, 0.02)] },
    vitoria:       { vol: 0.40, camadas: [...notas([392, 523, 659, 784], 0.11, { o: 'serra', bx: 3200, r: 0.2 }), ...notas([659, 784], 0.11, { o: 'serra', bx: 3200, r: 0.2 }, 0.55), ...acorde([262, 523, 659, 784, 1047], { o: 'serra', bx: 2600, s: 0.3, r: 1, v: 0.5 }, 0.77)] },
    derrota:       { vol: 0.42, camadas: [...notas([196, 262, 262, 262, 0, 196, 294, 247, 262], 0.2, { o: 'quad', bx: 1500, s: 0.08, r: 0.22 }), ...notas([98, 0, 131, 0, 0, 98, 0, 98, 131], 0.2, { r: 0.4, v: 0.8 }), ...[466, 440, 415].map((f, i) => ({ o: 'serra', f, ate: f * 0.96, s: 0.14, r: 0.14, bx: 1600, t: 2.05 + i * 0.32 })), { o: 'serra', f: 392, ate: 340, s: 0.5, r: 0.6, bx: 1500, t: 3.01, m: 4 }] },

    // ---------- Jackie e poderes ----------
    dor:           { vol: 0.46, varia: 0.06, pausa: 0.1, camadas: [grave(140, 45, 0.3, 1.2), { o: 'serra', f: 190, ate: 85, r: 0.25, bx: 900, v: 0.6 }, { o: 'seno', f: 900, ate: 1500, r: 0.1, v: 0.25 }] },
    bt_pronto:     { vol: 0.30, fixo: 1, camadas: notas([660, 880, 1320], 0.08, { o: 'seno', r: 0.4 }) },
    bt_entra:      { vol: 0.50, fixo: 1, camadas: [{ o: 'serra', f: 900, ate: 50, s: 0.2, r: 0.9, bx: 1800, v: 0.6 }, grave(300, 34, 1.1, 1), { o: 'ruido', f: 400, a: 0.02, r: 0.8, bx: 1100, v: 0.35 }] },
    bt_batida:     { vol: 0.42, fixo: 1, camadas: [grave(75, 38, 0.2, 1), grave(62, 34, 0.24, 0.7, 0.2)] },
    bt_sai:        { vol: 0.30, fixo: 1, camadas: [{ o: 'ruido', f: 400, a: 0.22, r: 0.14, bx: 3200, v: 0.6 }, { o: 'seno', f: 160, ate: 1100, a: 0.2, r: 0.16, v: 0.7 }] },
    q_bloquear:    { vol: 0.34, fixo: 1, camadas: [{ o: 'quad', f: 330, s: 0.07, r: 0.05, bx: 2400 }, { o: 'quad', f: 220, s: 0.12, r: 0.1, bx: 2000, t: 0.14 }, estalo(0.08, 1800, 0.5, 0.14)] },
    q_ligacao:     { vol: 0.34, fixo: 1, camadas: [0, 0.5].flatMap(t => [{ o: 'quad', f: 880, s: 0.32, r: 0.06, bx: 3200, tr: 1, rep: 0.05, t }, { o: 'quad', f: 1109, s: 0.32, r: 0.06, bx: 3200, tr: 1, rep: 0.05, v: 0.7, t }]) },
    q_furia:       { vol: 0.42, fixo: 1, camadas: [{ o: 'serra', f: 98, ate: 420, a: 0.04, s: 0.22, r: 0.3, bx: 2200 }, { o: 'serra', f: 147, ate: 630, a: 0.04, s: 0.22, r: 0.3, bx: 2200, v: 0.7 }, estalo(0.4, 2400, 0.4), grave(90, 40, 0.5, 0.9)] },
    q_oculos:      { vol: 0.32, fixo: 1, camadas: [{ o: 'ruido', f: 900, a: 0.05, r: 0.05, al: 2200, v: 0.4 }, clique(1500, 0.1, 0.6), ...notas([1320, 1976, 2637], 0.05, SINO, 0.14)] },
    q_visualizou:  { vol: 0.34, fixo: 1, camadas: [{ o: 'seno', f: 1200, r: 0.12 }, { o: 'seno', f: 1600, r: 0.2, t: 0.11 }, grave(200, 60, 0.35, 0.8, 0.22)] },
    q_granada:     { vol: 0.28, fixo: 1, camadas: [clique(1800, 0, 0.7), { o: 'seno', f: 320, ate: 900, r: 0.45, v: 0.8, t: 0.04 }] },
    confete:       { vol: 0.50, fixo: 1, camadas: [estalo(0.35, 2600), grave(140, 34, 0.42, 1), ...notas([1568, 1319, 1760, 2093, 2637], 0.05, { ...SINO, r: 0.2, v: 0.25 }, 0.05)] },
    bloqueado:     { vol: 0.34, camadas: [{ o: 'quad', f: 400, ate: 180, r: 0.16, bx: 1800 }, grave(150, 70, 0.14, 0.8)] },
    blindado:      { vol: 0.36, camadas: [{ o: 'seno', f: 523, r: 0.5, m: 260 }, { o: 'seno', f: 1568, r: 0.4, v: 0.4 }, grave(180, 70, 0.14, 0.7)] },

    // ---------- inimigos ----------
    beijo:         { vol: 0.24, varia: 0.08, camadas: [{ o: 'seno', f: 520, ate: 1500, a: 0.03, r: 0.05 }, estalo(0.025, 5000, 0.7, 0.085), { o: 'seno', f: 1500, ate: 900, r: 0.12, v: 0.5, t: 0.1 }] },
    pulo:          { vol: 0.18, varia: 0.1, pausa: 0.12, camadas: [{ o: 'tri', f: 240, ate: 620, r: 0.16 }, { o: 'seno', f: 480, ate: 1240, r: 0.12, v: 0.3 }] },
    escudo_abre:   { vol: 0.32, camadas: [{ o: 'serra', f: 120, ate: 320, a: 0.05, r: 0.35, bx: 1500 }, { o: 'seno', f: 660, r: 0.45, m: 120, v: 0.5, t: 0.05 }] },
    escudo_fecha:  { vol: 0.28, camadas: [{ o: 'serra', f: 320, ate: 100, r: 0.3, bx: 1500 }, { o: 'seno', f: 1200, ate: 500, r: 0.25, v: 0.5 }] },
    antonella_some:{ vol: 0.26, varia: 0.05, camadas: [{ o: 'seno', f: 1200, ate: 280, r: 0.2 }, { o: 'ruido', f: 600, a: 0.04, r: 0.12, al: 1500, v: 0.4 }] },
    clarao:        { vol: 0.34, camadas: [{ o: 'seno', f: 2600, ate: 1200, r: 0.7, v: 0.7 }, estalo(0.12, 7000, 0.8), grave(120, 50, 0.4, 0.8)] },
    flecha:        { vol: 0.24, varia: 0.06, camadas: [{ o: 'tri', f: 620, ate: 260, r: 0.12 }, { o: 'ruido', f: 900, a: 0.03, r: 0.14, al: 2600, v: 0.4 }] },
    carga:         { vol: 0.34, varia: 0.04, camadas: [0, 0.09, 0.18, 0.27, 0.36].map((t, i) => ({ o: 'seno', f: 110, ate: 50, r: 0.08, t, v: 0.7 + i * 0.1 })).concat({ o: 'ruido', f: 200, a: 0.1, r: 0.35, bx: 600, v: 0.5 }) },

    // ---------- cartas ----------
    drone:         { vol: 0.22, varia: 0.06, camadas: [{ o: 'quad', f: 1700, ate: 500, r: 0.07, bx: 5000 }] },
    coracao_volta: { vol: 0.22, camadas: notas([784, 1047], 0.07, { o: 'seno', r: 0.2 }) },
    coracao_gasta: { vol: 0.34, camadas: [grave(330, 90, 0.2, 0.8), estalo(0.1, 5000, 0.6), { o: 'tri', f: 392, ate: 784, r: 0.2 }] },
    fantasma:      { vol: 0.30, camadas: [880, 740, 587].map((f, i) => ({ o: 'seno', f, ate: f * 0.9, a: 0.05, s: 0.06, r: 0.3, t: i * 0.13, m: 5 })) },
    raio:          { vol: 0.28, varia: 0.1, camadas: [estalo(0.05, 9000, 1), { o: 'ruido', f: 400, r: 0.35, bx: 900, v: 0.7, t: 0.02 }, grave(110, 40, 0.3, 0.7)] },
    bar:           { vol: 0.30, camadas: [{ o: 'seno', f: 2093, r: 0.35, m: 600, v: 0.5 }, { o: 'seno', f: 2489, r: 0.3, m: 700, v: 0.4, t: 0.09 }, ...notas([196, 247, 294, 370], 0.13, { r: 0.5 }, 0.2)] },

    // ---------- telas ----------
    botao:         { vol: 0.30, varia: 0.02, camadas: [clique(1100, 0, 1), { o: 'seno', f: 660, r: 0.05, v: 0.7 }] },
    equipar:       { vol: 0.26, camadas: [clique(700, 0, 0.8), { o: 'tri', f: 700, ate: 1050, r: 0.12, t: 0.04 }] },
    copiou:        { vol: 0.24, camadas: notas([880, 1320], 0.07, { o: 'seno', r: 0.18 }) },

    // ---------- toque de entrada dos chefes ----------
    chefe_touro:      { vol: 0.60, fixo: 1, camadas: [{ o: 'serra', f: 105, ate: 150, a: 0.18, s: 0.35, r: 0.1, bx: 700 }, { o: 'serra', f: 150, ate: 78, a: 0.02, s: 0.5, r: 0.55, bx: 620, t: 0.6 }, { o: 'quad', f: 76, ate: 52, a: 0.1, s: 0.8, r: 0.6, bx: 420, v: 0.6, t: 0.2 }, estalo(0.25, 1200, 0.5, 1.5)] },
    chefe_seresteiro: { vol: 0.50, fixo: 1, camadas: [...[165, 247, 330, 415, 494, 659].map((f, i) => ({ o: 'serra', f, r: 1.1, bx: 2600, t: i * 0.035 })), ...[220, 330, 440, 523, 659, 880].map((f, i) => ({ o: 'serra', f, r: 1.4, bx: 2600, t: 0.65 + i * 0.035 })), grave(110, 80, 0.06, 0.6, 0.5), grave(110, 80, 0.06, 0.6, 0.58)] },
    chefe_antonella:  { vol: 0.46, fixo: 1, camadas: [0, 0.2, 0.7, 0.9].flatMap(t => [{ o: 'quad', f: 988, s: 0.12, r: 0.03, bx: 3000, tr: 1, rep: 0.045, t }, { o: 'quad', f: 1245, s: 0.12, r: 0.03, bx: 3000, tr: 1, rep: 0.045, v: 0.7, t }]).concat({ o: 'serra', f: 82, ate: 78, a: 0.2, s: 0.7, r: 0.6, bx: 600, v: 0.8 }) },
    chefe_marombeiro: { vol: 0.62, fixo: 1, camadas: [{ o: 'serra', f: 90, ate: 190, a: 0.25, s: 0.15, r: 0.1, bx: 900, v: 0.5 }, grave(95, 28, 0.6, 1.4, 0.55), estalo(0.2, 1500, 1, 0.55), { o: 'seno', f: 523, r: 0.9, m: 340, v: 0.5, t: 0.55 }, { o: 'seno', f: 830, r: 0.6, m: 470, v: 0.4, t: 0.72 }, { o: 'seno', f: 830, r: 0.4, m: 470, v: 0.3, t: 0.84 }] },
    chefe_dakry:      { vol: 0.50, fixo: 1, camadas: [0, 0.16, 0.32].flatMap((e, i) => notas([294, 349, 277], 0.3, { o: 'serra', bx: 1700, s: 0.08, r: 0.4, v: 1 - i * 0.3 }, e)).concat({ o: 'serra', f: 73, s: 0.6, r: 0.8, bx: 500, v: 0.9 }) },
    chefe_cupida:     { vol: 0.48, fixo: 1, camadas: [...notas([523, 659, 784, 988, 1175, 1319, 1661], 0.06, { o: 'tri', r: 0.7 }), { o: 'seno', f: 1661, ate: 1480, r: 1, v: 0.7, t: 0.44 }, { o: 'serra', f: 92, ate: 87, a: 0.1, s: 0.6, r: 0.6, bx: 600, v: 0.8, t: 0.3 }] },
    chefe_viuva:      { vol: 0.50, fixo: 1, camadas: [...[0, 0.07, 0.14, 0.21, 0.42, 0.49, 0.56, 0.63].map((t, i) => clique(1500 + (i % 4) * 260, t, 0.5)), ...[622, 659, 698].map((f, i) => ({ o: 'serra', f, a: 0.5, s: 0.4, r: 0.5, bx: 2400, v: 0.4, t: 0.1 * i, tr: 0.5, rep: 0.06 })), grave(65, 48, 1.2, 1, 0.3)] },
    chefe_ghosting:   { vol: 0.48, fixo: 1, camadas: [{ o: 'ruido', f: 500, a: 0.5, s: 0.1, r: 0.5, al: 1800, v: 0.45 }, { o: 'ruido', f: 500, a: 0.2, r: 0.5, al: 2600, v: 0.35, t: 0.8 }, { o: 'seno', f: 440, ate: 466, a: 0.4, s: 0.4, r: 0.7, m: 6, v: 0.8 }, { o: 'seno', f: 622, ate: 587, a: 0.4, s: 0.4, r: 0.7, m: 5, v: 0.6, t: 0.2 }] },
    chefe_fusao:      { vol: 0.60, fixo: 1, camadas: [...acorde([73, 110, 147, 175], { o: 'serra', bx: 1600, s: 0.25, r: 0.4 }), estalo(0.15, 3000, 0.6), ...acorde([69, 104, 139, 208, 277], { o: 'serra', bx: 1900, s: 0.5, r: 0.9 }, 0.5), estalo(0.25, 3600, 0.8, 0.5), grave(80, 30, 0.8, 1, 0.5)] },
    chefe_rainha:     { vol: 0.62, fixo: 1, camadas: [...[[131, 156, 196], [196, 233, 311], [196, 233, 311], [196, 233, 311]].flatMap((a, i) => acorde(a, { o: 'serra', bx: 1700, s: i % 3 ? 0.1 : 0.3, r: 0.25, v: 0.8 }, [0, 0.5, 0.87, 1][i])), { o: 'seno', f: 262, r: 1.6, m: 170, v: 0.7, t: 1 }, grave(65, 45, 1.4, 1.2, 1)] },
  };
})();
