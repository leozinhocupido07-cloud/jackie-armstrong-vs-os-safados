'use strict';

// Desafio diário: partida do infinito com semente da data, igual para todo mundo.
// Loja e Árvore não valem (semMelhorias, em save.js); arma, habilidade e regra são sorteadas pelo dia.
const REGRAS = JACKIE.dados.desafios;
const regra = id => !!(J && J.desafio && J.desafio.regra === id);

const doisDig = n => String(n).padStart(2, '0');
const dataTexto = d => `${d.getFullYear()}-${doisDig(d.getMonth() + 1)}-${doisDig(d.getDate())}`;
const dataHoje = () => dataTexto(JACKIE.agora());
function vespera(data) { const [a, m, d] = data.split('-').map(Number); return dataTexto(new Date(a, m - 1, d - 1)); }

function sementeDaData(data) {   // FNV-1a
  let h = 0x811c9dc5;
  for (const c of 'jackie ' + data) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193);
  return h >>> 0;
}

function desafioDoDia(data = dataHoje()) {
  const semente = sementeDaData(data), r = JACKIE.rng(semente ^ 0x51ed270b);
  return { data, semente, regra: escolhe(r, Object.keys(REGRAS)), arma: escolhe(r, Object.keys(ARMAS)), q: escolhe(r, Object.keys(HQ)) };
}

// a primeira tentativa do dia vale, contada ao começar. Data para trás (relógio mexido) também não vale de novo
const desafioValendo = () => dataHoje() > save.diario.data;

function iniciarDesafio() {
  const d = desafioDoDia(), valendo = desafioValendo();
  if (valendo) {
    const serie = save.diario.data && save.diario.fim && save.diario.data === vespera(d.data) ? save.diario.serie + 1 : 1;
    save.diario = { data: d.data, onda: 0, combo: 0, pts: 0, fim: false, serie, melhor: save.diario.melhor };
    gravar();
  }
  iniciar(1, true, d.semente, { ...d, valendo });
}

// ao perder ou sair: guarda o resultado e paga, se a tentativa valia
function terminarDesafio() {
  const d = J.desafio;
  if (!d || d.terminado) return;
  d.terminado = true;
  if (!d.valendo) return;
  const s = save.diario, G = BAUS.ganhos;
  Object.assign(s, { onda: J.onda, combo: J.maiorCombo, pts: J.pontos, fim: true, melhor: Math.max(s.melhor, s.serie) });
  save.est.desafios++;
  ganharCoracoes(G.desafio + Math.min(G.desafioMax, G.desafioDia * (s.serie - 1)));
  verificarConquistas();
  gravar();
}

function textoResultado(r) {
  const [, m, d] = r.data.split('-');
  return `Desafio do Jackie ${d}/${m} · onda ${r.onda} · combo ${r.combo} · ${String(r.pts).replace(/\B(?=(\d{3})+$)/g, '.')} pts${r.treino ? ' (treino)' : ''}\nRegra do dia: ${REGRAS[desafioDoDia(r.data).regra].nome}`;
}
const resultadoDaPartida = () => ({ data: J.desafio.data, onda: J.onda, combo: J.maiorCombo, pts: J.pontos, treino: !J.desafio.valendo });

let copiadoEm = -9999;
function copiar(texto) {
  const ok = () => { copiadoEm = relogio; som(880, 0.12, 'triangle', 0.08, 1.4); };
  const antigo = () => {   // navegador sem permissão (por exemplo, arquivo aberto direto do disco)
    const a = document.createElement('textarea');
    a.value = texto; a.style.position = 'fixed'; a.style.opacity = '0';
    document.body.appendChild(a); a.select();
    let foi = false;
    try { foi = document.execCommand('copy'); } catch (e) {}
    a.remove();
    if (foi) ok(); else prompt('Copie o resultado:', texto);
  };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(texto).then(ok, antigo);
  else antigo();
}
const rotuloCopiar = () => relogio - copiadoEm < 1800 ? 'COPIADO!' : 'COPIAR RESULTADO';
