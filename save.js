'use strict';

// Progresso salvo no navegador, com versão e migração.
// Para mudar o formato do save: aumente VERSAO e acrescente uma função em MIGRACOES.
const CHAVE_SAVE = 'jackie-save';
const CHAVE_BACKUP = 'jackie-save-backup';

JACKIE.save = {
  VERSAO: 2,
  somenteLeitura: false,   // true se o save veio de um jogo mais novo: não sobrescrever
  // cada função leva o save da versão N para a N+1
  MIGRACOES: {
    1: s => ({ ...s, versao: 2, recordeCombo: s.recordeCombo || 0 }),
  },
  // confere cada campo; o que estiver estranho volta ao valor padrão
  limpar(s) {
    const lim = (v, min, max) => Number.isFinite(v) ? Math.max(min, Math.min(max, Math.floor(v))) : min;
    const out = novoSave();
    for (const k of ['dinheiro', 'fragmentos', 'recorde', 'recordeCombo']) out[k] = lim(s[k], 0, 1e12);
    out.fase = lim(s.fase, 1, JACKIE.config.totalFases);
    const up = s.up && typeof s.up === 'object' ? s.up : {};
    for (const lista of Object.values(JACKIE.dados.melhorias)) {
      for (const m of lista) if (up[m.id] > 0) out.up[m.id] = lim(up[m.id], 0, m.max);
    }
    return out;
  },
};

const novoSave = () => ({ versao: JACKIE.save.VERSAO, dinheiro: 0, fragmentos: 0, fase: 1, recorde: 0, recordeCombo: 0, up: {} });

function guardarBackup(bruto) {
  try { localStorage.setItem(CHAVE_BACKUP, bruto); } catch (e) {}
}

function carregarSave() {
  let bruto = null;
  try { bruto = localStorage.getItem(CHAVE_SAVE); } catch (e) {}
  if (!bruto) return novoSave();
  let lido = null;
  try { lido = JSON.parse(bruto); } catch (e) {}
  if (!lido || typeof lido !== 'object' || Array.isArray(lido)) {
    guardarBackup(bruto);   // save estragado: guarda uma cópia e começa do zero
    return novoSave();
  }
  const versao = Number.isInteger(lido.versao) ? lido.versao : 1;
  if (versao > JACKIE.save.VERSAO) JACKIE.save.somenteLeitura = true;
  if (versao < JACKIE.save.VERSAO) guardarBackup(bruto);   // antes de migrar, guarda o original
  let s = lido;
  for (let v = versao; v < JACKIE.save.VERSAO; v++) s = JACKIE.save.MIGRACOES[v](s);
  return JACKIE.save.limpar(s);
}

let save = carregarSave();

function gravar() {
  if (JACKIE.save.somenteLeitura) return;
  try { localStorage.setItem(CHAVE_SAVE, JSON.stringify(save)); } catch (e) {}
}

const nivel = id => save.up[id] || 0;
