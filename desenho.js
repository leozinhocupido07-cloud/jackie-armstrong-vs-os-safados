'use strict';

// Funções de desenho usadas por todas as telas.
function txt(t, x, y, tam, cor = '#fff', alinhar = 'center', peso = 'bold') {
  ctx.font = `${peso} ${tam}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = alinhar;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = cor;
  ctx.fillText(t, x, y);
}

function quebrar(t, x, y, largura, tam, cor) {
  ctx.font = `bold ${tam}px "Trebuchet MS", sans-serif`;
  let linha = '';
  for (const palavra of t.split(' ')) {
    if (linha && ctx.measureText(linha + ' ' + palavra).width > largura) {
      txt(linha, x, y, tam, cor, 'left');
      y += tam * 1.35;
      linha = palavra;
    } else linha = linha ? linha + ' ' + palavra : palavra;
  }
  txt(linha, x, y, tam, cor, 'left');
}

function caixa(x, y, w, h, fundo, borda) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fillStyle = fundo;
  ctx.fill();
  if (borda) { ctx.strokeStyle = borda; ctx.lineWidth = 2; ctx.stroke(); }
}

function botao(rotulo, x, y, w, h, acao, ativo = true, cor = '#a24bff') {
  const sobre = ativo && mouse.x > x && mouse.x < x + w && mouse.y > y && mouse.y < y + h;
  caixa(x, y, w, h, sobre ? (rotulo ? cor : '#4a2a70') : 'rgba(25,15,40,0.92)', ativo ? cor : '#444');
  txt(rotulo, x + w / 2, y + h / 2, 22, ativo ? '#fff' : '#777');
  if (ativo) botoes.push({ x, y, w, h, acao });
}

function arte(i, x, y, altura) {
  if (!i.complete || !i.naturalWidth) return;
  const w = i.naturalWidth * altura / i.naturalHeight;
  ctx.drawImage(i, x - w / 2, y, w, altura);
}

function coracao(x, y, r, cor) {
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.moveTo(x, y + r);
  ctx.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.7, y - r * 1.3, x, y - r * 0.4);
  ctx.bezierCurveTo(x + r * 0.7, y - r * 1.3, x + r * 1.6, y - r * 0.2, x, y + r);
  ctx.fill();
}

function circulo(x, y, r, cor) {
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ret(x, y, w, h, cor) { ctx.fillStyle = cor; ctx.fillRect(x, y, w, h); }

function fundo(indice = 0) { desenharCenario(ctx, indice, relogio / 1000); }
