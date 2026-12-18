'use strict';

// Cartas do modo infinito. Valem só durante a partida e somam com o que foi comprado na loja.
//   rar   comum | raro | epico | lendario (lendário = evolução)
//   max   quantas vezes dá para pegar       icone  nome do desenho em icones.js
//   par   evolução: as duas cartas que precisam estar no máximo
//   maldita: true = bônus grande com um custo (campo "custo")
// O efeito de cada uma está em cartas.js (contas) e cartas_efeitos.js (drone, corações, raios...).
JACKIE.dados.cartas = {
  // atributos
  dano:      { nome: 'Chumbo grosso', desc: '+20% de dano', rar: 'comum', max: 5, icone: 'dano' },
  cadencia:  { nome: 'Dedo leve', desc: '+12% de cadência', rar: 'comum', max: 5, icone: 'cadencia' },
  pente:     { nome: 'Bolso fundo', desc: '+25% de balas no pente', rar: 'comum', max: 4, icone: 'pente' },
  recarga:   { nome: 'Mão ligeira', desc: 'recarga 12% mais rápida', rar: 'comum', max: 4, icone: 'recarga' },
  calibre:   { nome: 'Bala gordinha', desc: 'mais fácil acertar; explosões maiores', rar: 'comum', max: 3, icone: 'calibre' },
  precisao:  { nome: 'Pulso firme', desc: '-15% de recuo e de espalhamento', rar: 'comum', max: 3, icone: 'precisao' },
  vida:      { nome: 'Casca grossa', desc: '+20 de vida máxima (e já cura 20)', rar: 'comum', max: 3, icone: 'vida' },
  cura:      { nome: 'Miojo da meia-noite', desc: 'cura 35 de vida agora', rar: 'comum', max: 99, icone: 'cura' },
  perfura:   { nome: 'Espetinho', desc: 'atravessa +1 alvo (Sniper e Buquê: +15% de dano)', rar: 'raro', max: 3, icone: 'perfura' },
  cabeca:    { nome: 'Dor de cabeça', desc: '+20% de dano na cabeça', rar: 'raro', max: 4, icone: 'cabeca' },
  // Energia (ids iguais aos da loja)
  sangue:       { nome: 'Descarga', desc: 'tiros explodem em área', rar: 'raro', max: 3, icone: 'sangue' },
  morte:        { nome: 'Distorção', desc: 'tiros deixam o alvo lento', rar: 'raro', max: 3, icone: 'morte' },
  conhecimento: { nome: 'Sobrecarga', desc: '+8% de chance de dano triplo', rar: 'epico', max: 3, icone: 'conhecimento' },
  energia:      { nome: 'Corrente', desc: 'raio pula para outro alvo', rar: 'epico', max: 3, icone: 'energia' },
  // Bullet Time
  btDuracao: { nome: 'Tempo de sobra', desc: '+1 segundo de Bullet Time', rar: 'raro', max: 3, icone: 'btDuracao' },
  btCarga:   { nome: 'Ansiedade', desc: 'Bullet Time enche 25% mais rápido', rar: 'raro', max: 3, icone: 'btCarga' },
  // mecânicas
  moeda:     { nome: 'Pensão em dobro', desc: '+12% de chance de ganhar em dobro', rar: 'raro', max: 4, icone: 'moeda' },
  fantasma:  { nome: 'Ex-namorada fantasma', desc: 'de tempos em tempos, assombra e empurra quem chegou perto', rar: 'raro', max: 3, icone: 'fantasma' },
  nota:      { nome: 'Textão de término', desc: 'inimigo comum com menos de 8% de vida (por nível) vai embora na hora', rar: 'raro', max: 3, icone: 'nota' },
  dedoQ:     { nome: 'Dedo no Q', desc: 'habilidade do Q recarrega 20% mais rápido', rar: 'raro', max: 3, icone: 'dedoQ' },
  ricochete: { nome: 'Ricochete', desc: 'a bala pula para +1 inimigo, com metade do dano', rar: 'epico', max: 3, icone: 'ricochete' },
  divide:    { nome: 'Divisão de bens', desc: 'a bala se parte e acerta +2 vizinhos, com 30% do dano', rar: 'epico', max: 3, icone: 'divide' },
  drone:     { nome: 'Cupido-drone', desc: 'um cupido demitido que atira sozinho', rar: 'epico', max: 3, icone: 'drone' },
  coracoes:  { nome: 'Corações em órbita', desc: '+1 coração que dá fora em quem encosta em você; volta depois de um tempo', rar: 'epico', max: 3, icone: 'coracoes' },
  embalo:    { nome: 'Embalo', desc: '+0,5% de dano por combo (até combo 40)', rar: 'epico', max: 4, icone: 'embalo' },
  // evoluções
  tempestade: { nome: 'Tempestade Roxa', desc: 'raios caem sozinhos em até 4 inimigos, o tempo todo', rar: 'lendario', max: 1, icone: 'tempestade', par: ['sangue', 'energia'] },
  pausa:      { nome: 'Pausa Dramática', desc: 'usar o Bullet Time congela todo mundo por 3 s', rar: 'lendario', max: 1, icone: 'pausa', par: ['morte', 'btDuracao'] },
  esquadrao:  { nome: 'Esquadrão do Desamor', desc: 'três drones, e os tiros deles ricocheteiam', rar: 'lendario', max: 1, icone: 'esquadrao', par: ['drone', 'ricochete'] },
  blindado:   { nome: 'Coração Blindado', desc: 'bloqueia um beijo a cada 12 s; corações voltam 2x mais rápido', rar: 'lendario', max: 1, icone: 'blindado', par: ['coracoes', 'vida'] },
  // amaldiçoadas
  rancor:    { nome: 'Rancor', desc: '+60% de dano', custo: 'inimigos 20% mais rápidos', rar: 'epico', max: 1, icone: 'rancor', maldita: true },
  acumulador:{ nome: 'Acumulador', desc: 'pente dobrado', custo: 'recarga 50% mais lenta', rar: 'epico', max: 1, icone: 'acumulador', maldita: true },
  cafeina:   { nome: 'Sétimo café', desc: '+40% de cadência', custo: '60% mais espalhamento', rar: 'epico', max: 1, icone: 'cafeina', maldita: true },
  agiota:    { nome: 'Agiota', desc: 'fragmentos e gorjetas em dobro', custo: '-30 de vida máxima', rar: 'epico', max: 1, icone: 'agiota', maldita: true },
  indeciso:  { nome: 'Indeciso', desc: '+1 carta em cada escolha', custo: 'sem cura entre as ondas', rar: 'epico', max: 1, icone: 'indeciso', maldita: true },
};

// preço no Bar do Jackie, em gorjetas
JACKIE.dados.precoBar = { comum: 15, raro: 25, epico: 40, lendario: 60, cura: 15, rerrolar: 12 };
