'use strict';

// Progresso salvo no navegador, com versão e migração.
// Para mudar o formato do save: aumente VERSAO e acrescente uma função em MIGRACOES.
const CHAVE_SAVE = 'jackie-save';
const CHAVE_BACKUP = 'jackie-save-backup';

JACKIE.save = {
  VERSAO: 7,
  somenteLeitura: false,   // true se o save veio de um jogo mais novo: não sobrescrever
  // cada função leva o save da versão N para a N+1
  MIGRACOES: {
    1: s => ({ ...s, versao: 2, recordeCombo: s.recordeCombo || 0 }),
    // v3: nível do Jackie. XP estimado pelo progresso; nivelVisto = 1 mostra tudo que já foi merecido
    2: s => ({ ...s, versao: 3, xp: Math.max(0, ((s.fase || 1) - 1) * 120 + (s.recorde || 0) * 60), nivelVisto: 1, habQ: '' }),
    // v4: arma escolhida
    3: s => ({ ...s, versao: 4, arma: 'm16' }),
    // v5: Árvore Paranormal
    4: s => ({ ...s, versao: 5, arvore: {} }),
    // v6: Corações Partidos, baús, skins, conquistas e desafio. Paga o atrasado de níveis, fases e ondas já alcançados
    5: s => {
      const G = JACKIE.dados.baus.ganhos, visto = s.nivelVisto || 1;
      const baus = JACKIE.dados.niveis.recompensas.filter(r => r.tipo === 'bau' && r.nivel <= visto);
      return { ...s, versao: 6,
        coracoes: G.nivel * (visto - 1) + G.fase * ((s.fase || 1) - 1) + G.ondas5 * Math.floor((s.recorde || 0) / 5),
        baus: baus.filter(r => r.id !== 'lendario').length, bausLendarios: baus.filter(r => r.id === 'lendario').length };
    },
    // v7: volume da música e dos efeitos
    6: s => ({ ...s, versao: 7, som: { musica: 70, efeitos: 70, mudo: false } }),
  },
  // confere cada campo; o que estiver estranho volta ao valor padrão
  limpar(s) {
    const lim = (v, min, max) => Number.isFinite(v) ? Math.max(min, Math.min(max, Math.floor(v))) : min;
    const out = novoSave();
    for (const k of ['dinheiro', 'fragmentos', 'recorde', 'recordeCombo', 'coracoes', 'baus', 'bausLendarios', 'semLendario']) out[k] = lim(s[k], 0, 1e12);
    out.fase = lim(s.fase, 1, JACKIE.config.totalFases);
    out.xp = lim(s.xp, 0, 1e9);
    out.nivelVisto = lim(s.nivelVisto, 1, 999);
    out.habQ = typeof s.habQ === 'string' && JACKIE.dados.habilidadesQ[s.habQ] ? s.habQ : '';
    out.arma = typeof s.arma === 'string' && Object.hasOwn(JACKIE.dados.armas, s.arma) ? s.arma : 'm16';
    // nó da árvore só vale se o anterior também foi comprado
    const arv = s.arvore && typeof s.arvore === 'object' ? s.arvore : {}, nos = JACKIE.dados.arvore;
    const vale = id => arv[id] === true && (!nos[id].pede || vale(nos[id].pede));
    for (const id of Object.keys(nos)) if (vale(id)) out.arvore[id] = true;
    const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    const SK = JACKIE.dados.skins, sk = obj(s.skins), eq = obj(s.equip), eqA = obj(eq.arma), est = obj(s.est), di = obj(s.diario);
    for (const id of Object.keys(SK)) if (sk[id] === true) out.skins[id] = true;
    const serve = (id, tipo, arma) => typeof id === 'string' && out.skins[id] && SK[id].tipo === tipo && (!SK[id].so || SK[id].so === arma);
    for (const a of Object.keys(JACKIE.dados.armas)) if (serve(eqA[a], 'arma', a)) out.equip.arma[a] = eqA[a];
    for (const t of ['tiro', 'fora', 'mira']) if (serve(eq[t], t)) out.equip[t] = eq[t];
    for (const k of Object.keys(out.est)) out.est[k] = lim(est[k], 0, 1e9);
    for (const a of Object.keys(JACKIE.dados.armas)) if (obj(s.zerouCom)[a] === true) out.zerouCom[a] = true;
    for (const c of JACKIE.dados.conquistas) c.metas.forEach((_, i) => { if (obj(s.conq)[`${c.id}_${i}`] === true) out.conq[`${c.id}_${i}`] = true; });
    for (const k of ['onda', 'combo', 'pts', 'serie', 'melhor']) out.diario[k] = lim(di[k], 0, 1e9);
    if (/^\d{4}-\d\d-\d\d$/.test(di.data)) out.diario.data = di.data;
    out.diario.fim = di.fim === true;
    const vol = obj(s.som);
    for (const k of ['musica', 'efeitos']) if (Number.isFinite(vol[k])) out.som[k] = lim(vol[k], 0, 100);
    out.som.mudo = vol.mudo === true;
    const up = s.up && typeof s.up === 'object' ? s.up : {};
    for (const lista of Object.values(JACKIE.dados.melhorias)) {
      for (const m of lista) if (up[m.id] > 0) out.up[m.id] = lim(up[m.id], 0, m.max);
    }
    return out;
  },
};

const novoSave = () => ({ versao: JACKIE.save.VERSAO, dinheiro: 0, fragmentos: 0, fase: 1, recorde: 0, recordeCombo: 0, xp: 0, nivelVisto: 1, habQ: '', arma: 'm16', arvore: {},
  coracoes: 0, baus: 0, bausLendarios: 0, semLendario: 0,          // semLendario = baús seguidos sem lendário
  skins: {}, equip: { arma: {}, tiro: '', fora: '', mira: '' },
  est: { foras: 0, cabecas: 0, chefes: 0, limpos: 0, elites: 0, evolucoes: 0, desafios: 0, zerou: 0 },
  zerouCom: {}, conq: {},
  diario: { data: '', onda: 0, combo: 0, pts: 0, fim: false, serie: 0, melhor: 0 },
  som: { musica: 70, efeitos: 70, mudo: false },
  up: {} });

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

let semMelhorias = false;                               // true no desafio diário: loja e árvore não valem
const nivelComprado = id => save.up[id] || 0;            // para a loja
const nivel = id => semMelhorias ? 0 : nivelComprado(id);   // para a partida
