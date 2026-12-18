'use strict';

// Os três chefes desenhados em código (ferramentas em figuras.js). Estados: andar, ataque, correr, fora.

FIGURAS.touro = ({ passo: s, t, estado }) => {
  const pelo = '#8a4526', camisa = '#c3262c', chora = estado === 'fora', corre = estado === 'correr', raspa = estado === 'ataque';
  const p = raspa ? Math.max(0, s) : 0, baixa = raspa ? 16 : corre ? 10 : 0;
  for (const l of s > 0 ? [1, -1] : [-1, 1]) perna(l, raspa ? (l > 0 ? p * 0.8 : 0) : l * s, { x: raspa && l > 0 ? 32 : 27, quadril: 21, alto: 100, r: 22, cor: '#2f4470', sapato: '#5a321c', sobe: corre ? 36 : 20, pe: 17, joelho: true, boca: 0.68 });
  if (raspa || corre) for (let i = 0; i < 3; i++) { g.globalAlpha = 0.45 - i * 0.1; oval(44 + i * 17, -8 - i * 7 - p * 6, 13 + i * 3, 9 + i * 2, '#c9b6d8', { linha: 0 }); g.globalAlpha = 1; }   // poeira
  g.save(); g.translate(0, baixa * 0.4 - Math.abs(s) * 3);
  const maos = chora ? [[-70, -120, -34, -104], [70, -120, 34, -104]] : corre ? [[-84, -150, -92, -112], [84, -150, 92, -112]] : [[-78, -134 + s * 4, -60, -92 + s * 6], [78, -134 - s * 4, 60, -92 - s * 6]];
  maos.forEach(([a, b, c, d], i) => { const l = i ? 1 : -1; membro([l * 54, -164, 24], [a, b, 19], [c, d, 15], pelo, { forca: 1.1 }); forma(`M${l * 34}-188C${l * 64}-190 ${l * 82}-176 ${l * 82}-152Q${l * 66}-138 ${l * 48}-144Z`, camisa, { luz: l < 0 ? [-82, -186, -36, -144] : [36, -186, 84, -142], dobras: [`M${l * 76}-156Q${l * 62}-152 ${l * 54}-158`] }); mao(c, d, 15, pelo); forma(`M${c - 9} ${d + 4}q4 8 8 1q4 8 9-1`, '#2b1710', { linha: 3 }); });
  // peito e camisa aberta
  forma('M-30-190C-58-186-66-168-58-136L-40-92Q0-80 40-92L58-136C66-168 58-186 30-190Z', pelo, { luz: [-50, -182, 54, -96], dobras: ['M0-168L0-104M-30-150Q-14-138 0-146Q14-138 30-150M-18-128Q0-122 18-128M-16-114Q0-108 16-114'], brilhos: ['M-34-166Q-22-172-12-164'] });
  for (const l of [-1, 1]) forma(`M${l * 26}-192C${l * 60}-190 ${l * 70}-168 ${l * 60}-134L${l * 44}-88Q${l * 34}-84 ${l * 27}-90C${l * 40}-120 ${l * 40}-160 ${l * 26}-192Z`, camisa, { luz: l < 0 ? [-64, -180, -26, -100] : [28, -180, 68, -96], dobras: [`M${l * 56}-132Q${l * 46}-124 ${l * 38}-128M${l * 50}-110Q${l * 42}-104 ${l * 34}-108`] });
  g.strokeStyle = LINHA; g.lineWidth = 8; g.beginPath(); g.moveTo(-28, -184); g.quadraticCurveTo(0, -132, 28, -184); g.stroke();
  g.strokeStyle = '#f2c24a'; g.lineWidth = 5; g.setLineDash([6, 3]); g.stroke(); g.setLineDash([]); coracaoEm(0, -152, 9, '#f2c24a', 3);   // corrente
  forma('M-42-98Q0-84 42-98L43-84Q0-70-43-84Z', '#3a2012', { luz: [-40, -96, 42, -80] }); oval(0, -84, 14, 10, '#f2c24a', { linha: 4 }); coracaoEm(0, -84, 5, '#8a4526');
  // cabeça de touro
  g.translate(0, baixa);
  for (const l of [-1, 1]) {
    forma(`M${l * 20}-232C${l * 46}-232 ${l * 62}-240 ${l * 60}-268C${l * 76}-240 ${l * 62}-212 ${l * 24}-213Z`, '#efe2bf', { luz: [l * 20, -262, l * 60, -214], dobras: [`M${l * 34}-231L${l * 36}-214M${l * 46}-234L${l * 50}-219`], brilhos: [`M${l * 58}-256Q${l * 60}-240 ${l * 46}-228`] });
    forma(`M${l * 22}-212C${l * 42}-222 ${l * 54}-212 ${l * 52}-203C${l * 42}-198 ${l * 30}-200 ${l * 22}-206Z`, pelo, { luz: [l * 22, -216, l * 50, -200] });
  }
  forma('M-27-222C-26-242 26-242 27-222C30-204 25-192 23-180C24-164-24-164-23-180C-25-192-30-204-27-222Z', pelo, { luz: [-24, -236, 28, -172], forca: 1.1 });
  forma('M-16-232C-10-248 12-248 17-231C12-222 8-230 4-219C-2-228-8-220-16-232Z', '#3a1a10', { linha: 4, luz: [-14, -244, 14, -222] });   // topete
  for (const l of [-1, 1]) {
    if (chora) { g.strokeStyle = LINHA; g.lineWidth = 3; g.beginPath(); g.arc(l * 12, -211, 5, 0.3, 2.8); g.stroke(); forma(`M${l * 12 - 3}-206q-4 14 3 22q7-8 3-22Z`, '#6cc9ff', { linha: 2 }); }
    else { oval(l * 12, -211, 6.5, 6, '#fbf4f2', { linha: 2.5, liso: true }); coracaoEm(l * 12, -210.5, 5, '#d62a66'); }
    g.strokeStyle = '#3a1a10'; g.lineWidth = 5; g.beginPath(); g.moveTo(l * 4, chora ? -222 : -215); g.lineTo(l * 20, chora ? -217 : -222); g.stroke();
  }
  forma('M-22-188C-24-200 24-200 22-188C25-166-25-166-22-188Z', '#d9a27c', { luz: [-20, -196, 22, -172] });
  for (const l of [-1, 1]) oval(l * 10, -186, 4, 3, '#3a1814', { linha: 0, giro: l * 0.5 });
  g.strokeStyle = LINHA; g.lineWidth = 6; g.beginPath(); g.arc(0, -179, 7, 0.1, 3.04); g.stroke(); g.strokeStyle = '#f2c24a'; g.lineWidth = 3.4; g.stroke();   // argola
  if (raspa) for (const l of [-1, 1]) for (let i = 0; i < 3; i++) { g.globalAlpha = 0.6 - i * 0.17; oval(l * (20 + i * 13 + t * 8), -180 + i * 5, 7 + i * 3, 5 + i * 2, '#efe4ff', { linha: 0 }); g.globalAlpha = 1; }   // bufando
  g.restore();
};

FIGURAS.seresteiro = ({ passo: s, t, estado }) => {
  const terno = '#1c7f92', pele = '#c98d62', cab = '#1d1310', ouro = '#f2c24a', chora = estado === 'fora', canta = estado === 'ataque';
  for (const l of s > 0 ? [1, -1] : [-1, 1]) {
    perna(l, l * s * 0.7, { x: 20, quadril: 15, alto: 104, r: 17, cor: terno, sapato: '#241820', sobe: 15, pe: 14, boca: 0.95 });
  }
  g.save(); g.rotate(canta ? s * 0.05 : s * 0.025);
  // camisa de babado e casaco curto
  forma('M-16-182C-38-180-44-170-40-146L-32-92Q0-80 32-92L40-146C44-170 38-180 16-182Z', '#f3ecf7', { luz: [-30, -176, 32, -96] });
  for (let i = 0; i < 4; i++) forma(`M-9 ${-166 + i * 13}q4 8 9 0q5 8 9 0l-1 9q-8 7-16 0Z`, '#fff', { linha: 2, luz: [-8, -166 + i * 13, 8, -154 + i * 13] });
  for (const l of [-1, 1]) forma(`M${l * 15}-184C${l * 42}-183 ${l * 50}-170 ${l * 45}-144L${l * 40}-108Q${l * 26}-102 ${l * 18}-110C${l * 24}-140 ${l * 22}-166 ${l * 15}-184Z`, terno, { luz: l < 0 ? [-46, -176, -12, -110] : [14, -176, 50, -106], brilhos: [`M${l * 40}-164Q${l * 42}-140 ${l * 36}-116`] });
  for (const l of [-1, 1]) { g.strokeStyle = ouro; g.lineWidth = 3; g.beginPath(); g.moveTo(l * 18, -180); g.bezierCurveTo(l * 25, -160, l * 26, -136, l * 21, -111); g.stroke(); }
  forma('M-34-98Q0-84 34-98L34-86Q0-72-34-86Z', '#b8233f', { luz: [-32, -96, 34, -80], dobras: ['M-20-93L-18-82M8-91L10-79'] });   // faixa
  forma('M0-178L-15-186L-14-170ZM0-178L15-186L14-170Z', '#b8233f', { linha: 4 }); bola(0, -178, 4, '#e0506a', { linha: 2 });
  // rosto e chapéu
  oval(0, -186, 9, 9, pele, { linha: 4, forca: 1.3 });
  rosto(0, -206, 20, { pele, cabelo: cab }, chora);
  if (!chora) forma('M0-199C-6-204-12-202-20-208C-19-197-9-193 0-196C9-193 19-197 20-208C12-202 6-204 0-199Z', cab, { linha: 2 });   // bigode enrolado
  for (const l of [-1, 1]) forma(`M${l * 18}-216L${l * 23}-216L${l * 21}-198L${l * 17}-204Z`, cab, { linha: 0 });
  // chapéu de palhinha com fita
  oval(0, -224, 35, 7.5, '#e6cf98', { linha: 5, giro: s * 0.03 });
  forma('M-22-226L-21-246Q0-254 21-246L22-226Q0-218-22-226Z', '#e6cf98', { luz: [-22, -250, 24, -220], dobras: ['M-20-241Q0-248 20-241'] });
  forma('M-22-234Q0-226 22-234L22-226Q0-218-22-226Z', '#7a2fd0', { linha: 2, luz: [-24, -230, 24, -220] });
  bola(17, -232, 5.5, '#d62a3f', { linha: 3 }); bola(17, -232, 2.2, '#8a1020', { linha: 0 });
  // violão
  if (chora) { membro([-38, -168, 13], [-50, -134, 11], [-34, -108, 9], terno); membro([38, -168, 13], [50, -134, 11], [34, -108, 9], terno); mao(-32, -105, 9, pele); mao(32, -105, 9, pele); }
  else {
    membro([38, -168, 13], [66, -142, 11], [60, -158, 9], terno);
    g.save(); g.translate(-4, -112); g.rotate(-0.46);
    forma('M18-7L86-5L86 5L18 7Z', '#4a2a1a', { luz: [20, -6, 20, 8] }); for (let i = 0; i < 6; i++) ret2(30 + i * 9, -5.5, 0.1, 11, '#d8c39a');
    forma('M86-8L106-9L106 9L86 8Z', '#2f1a12', {}); for (const y of [-9, 9]) for (const x of [91, 100]) bola(x, y * 1.2, 2.6, ouro, { linha: 2 });
    forma('M20-15C10-24-2-18-8-17C-20-34-54-28-54 0C-54 28-20 34-8 17C-2 18 10 24 20 15C27 8 27-8 20-15Z', '#c7772f', { luz: [-40, -28, 0, 30], brilhos: ['M-46-12Q-40-24-24-23'] });
    bola(2, 0, 9, '#2b140c', { linha: 3, liso: true }); g.strokeStyle = ouro; g.lineWidth = 2; g.beginPath(); g.arc(2, 0, 11, 0, 7); g.stroke();
    ret2(-36, -9, 5, 18, '#3a1d12');
    g.strokeStyle = 'rgba(255,246,220,0.9)'; g.lineWidth = 0.9; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(-34, i * 2.8 + (canta ? Math.sin(t * 25 + i) : 0)); g.lineTo(88, i * 1.6); g.stroke(); }
    g.restore();
    mao(63, -160, 8.5, pele);
    const m = Math.sin(t * Math.PI * 4) * (canta ? 9 : 4);
    membro([-38, -168, 13], [-58, -126, 11], [-22, -112 + m, 9], terno); mao(-13, -108 + m, 8.5, pele, 0.5);
  }
  if (canta) [['♪', -66, -226, 26], ['♫', 70, -216 - t * 8, 30], ['♪', 84, -252, 22]].forEach(([c, x, y, k]) => { g.font = `bold ${k}px "Trebuchet MS", sans-serif`; g.textAlign = 'center'; g.strokeStyle = LINHA; g.lineWidth = 5; g.strokeText(c, x, y - t * 6); g.fillStyle = '#9ff0ff'; g.fillText(c, x, y - t * 6); });
  g.restore();
};

FIGURAS.marombeiro = ({ passo: s, estado }) => {
  const pele = '#b86f3c', regata = '#e7a21f', chora = estado === 'fora', flexiona = estado === 'ataque', cab = '#2a1710';
  for (const l of s > 0 ? [1, -1] : [-1, 1]) {
    perna(l, flexiona ? 0 : l * s, { x: 30, quadril: 21, alto: 98, r: 24, cor: pele, sapato: '#e2dcec', sobe: 17, pe: 16, boca: 0.5, joelho: true });
    forma(`M${l * 2}-108L${l * 44}-106C${l * 52}-92 ${l * 52}-78 ${l * 49}-64Q${l * 28}-56 ${l * 8}-66Z`, '#2b2438', { luz: l < 0 ? [-48, -100, -4, -66] : [6, -100, 52, -62], dobras: [`M${l * 14}-90Q${l * 28}-84 ${l * 40}-90`] });
    g.strokeStyle = regata; g.lineWidth = 4; g.beginPath(); g.moveTo(l * 44, -102); g.quadraticCurveTo(l * 50, -84, l * 47, -67); g.stroke();
  }
  g.save(); g.translate(0, flexiona ? -2 : -Math.abs(s) * 3);
  // trapézio e peitoral
  forma('M-14-194C-40-190-66-184-70-160C-68-140-52-128-42-106L-36-94Q0-84 36-94L42-106C52-128 68-140 70-160C66-184 40-190 14-194Z', pele, { luz: [-56, -184, 60, -100], forca: 1.1 });
  forma('M-26-190L-16-190Q-12-170 0-168Q12-170 16-190L26-190C28-172 40-160 50-152C46-132 40-116 38-94Q0-82-38-94C-40-116-46-132-50-152C-40-160-28-172-26-190Z', regata, { luz: [-40, -180, 44, -96], dobras: ['M-40-146Q-18-130-2-142M40-146Q18-130 2-142M0-142L0-100M-22-118Q-10-112-2-116M22-118Q10-112 2-116', 'M-20-104Q-10-99-2-102M20-104Q10-99 2-102'], brilhos: ['M-34-150Q-20-158-8-152'] });
  coracaoEm(-1, -128, 10, '#b3261e', 3);
  const bracos = flexiona ? [[-104, -172, -82, -216], [104, -172, 82, -216]] : chora ? [[-86, -128, -44, -108], [86, -128, 44, -108]] : [[-92, -132 + s * 5, -84, -92 + s * 5], [92, -132 - s * 5, 84, -92 - s * 5]];
  bracos.forEach(([a, b, c, d], i) => {
    const l = i ? 1 : -1;
    membro([l * 66, -168, 24], [a, b, flexiona ? 18 : 19], [c, d, 12], pele, { forca: 1.1 });
    bola(l * 66, -168, 23, pele, { linha: 0 });
    if (flexiona) { oval(l * 84, -184, 19, 15, pele, { linha: 4, giro: l * 0.1 }); g.strokeStyle = claro(pele, 1.6); g.lineWidth = 3; g.beginPath(); g.arc(l * 84, -184, 11, 3.6, 5); g.stroke(); g.strokeStyle = escuro(pele, 0.5); g.lineWidth = 2; g.beginPath(); g.moveTo(l * 72, -178); g.quadraticCurveTo(l * 84, -170, l * 96, -176); g.stroke(); }
    if (!flexiona && !chora) {   // halteres
      ret2(c - 22, d + 3, 44, 7, '#b9bfcc');
      for (const k of [-1, 1]) { forma(`M${c + k * 18 - 7} ${d - 11}h14v35h-14Z`, '#2c2c36', { luz: [c + k * 18 - 7, d, c + k * 18 + 8, d + 20] }); g.fillStyle = regata; g.fillRect(c + k * 18 - 5, d + 4, 10, 4); }
    }
    mao(c, d + (flexiona || chora ? 0 : 5), 13, pele);
    g.strokeStyle = regata; g.lineWidth = 6; g.beginPath(); const mx = c + (a - c) * 0.3, my = d + (b - d) * 0.3; g.moveTo(mx - 11, my); g.lineTo(mx + 11, my); g.stroke();   // munhequeira
  });
  forma('M-18-200C-20-186-34-186-46-180Q0-166 46-180C34-186 20-186 18-200Z', pele, { linha: 0, luz: [-30, -198, 34, -176] });
  g.strokeStyle = escuro(pele, 0.5); g.lineWidth = 2.5; g.beginPath(); g.moveTo(-16, -190); g.quadraticCurveTo(-8, -178, -2, -176); g.moveTo(16, -190); g.quadraticCurveTo(8, -178, 2, -176); g.stroke();
  rosto(0, -212, 21, { pele, cabelo: cab, sobrancelha: cab }, chora);
  forma('M-8-189Q0-184 8-189L6-182Q0-179-6-182Z', cab, { linha: 1.5 });   // cavanhaque
  forma('M-22-216C-25-242-10-247 0-246C10-247 25-242 22-216Q16-231 0-230Q-16-231-22-216Z', cab, { luz: [-18, -244, 18, -220], brilhos: ['M-10-240Q0-236 10-240'] });
  forma('M-23-226Q0-240 23-226L23-217Q0-231-23-217Z', '#b3261e', { linha: 4, luz: [-22, -230, 24, -218] });
  if (flexiona) for (const [x, y, r] of [[-122, -214, 9], [120, -226, 11], [0, -268, 8], [-60, -250, 7]]) forma(`M${x} ${y - r}L${x + r * 0.25} ${y - r * 0.25}L${x + r} ${y}L${x + r * 0.25} ${y + r * 0.25}L${x} ${y + r}L${x - r * 0.25} ${y + r * 0.25}L${x - r} ${y}L${x - r * 0.25} ${y - r * 0.25}Z`, '#fff2b0', { linha: 2 });
  g.restore();
};

// pose do chefe conforme o que ele está fazendo
function estadoDoChefe(e) {
  if (e.modo === 'preparar') return 'ataque';
  if (e.modo === 'correr') return 'correr';
  if (e.escudo) return 'ataque';
  return e.tipo.figura === 'seresteiro' && e.t > 3.4 ? 'ataque' : 'andar';
}
