'use strict';

// As seis trilhas do jogo (synthwave), compostas para ele. Quem toca é musica.js.
//   bpm       velocidade
//   acordes   oito compassos; as notas do acorde, do grave para o agudo
//   baixo     16 passos por compasso: 0 = nota do acorde, 5 = quinta, 8 = oitava, . = silêncio
//   bumbo, caixa, prato   16 passos: x = forte, o = fraco
//   arpejo    16 passos: 1 a 4 = nota do acorde (4 = primeira, uma oitava acima)
//   melodia   oito compassos, "nota/duração" em passos; cada compasso soma 16; - = silêncio
//   timbre    quem faz a melodia e o arpejo: sinte, sino ou orgao        tudo  true = todas as camadas, sempre
JACKIE.dados.musicas = {
  menu: {
    nome: 'Neon no para-brisa', bpm: 88, timbre: 'sinte', arpTimbre: 'sinte', tudo: true,
    acordes: ['A3 C4 E4', 'F3 A3 C4', 'C4 E4 G4', 'G3 B3 D4', 'D4 F4 A4', 'A3 C4 E4', 'F3 A3 C4', 'E3 G#3 B3'],
    baixo: '0...0...0...0.8.', bumbo: 'x.......x.......', caixa: '....x.......x...', prato: 'o...o...o...o...',
    arpejo: '1.2.3.4.3.2.1.2.',
    melodia: ['A4/8 E5/8', 'C5/6 D5/2 E5/8', 'G5/8 E5/4 D5/4', 'D5/12 B4/4', 'F5/6 E5/2 D5/8', 'E5/4 C5/4 A4/8', 'A4/4 C5/4 F5/4 E5/4', 'E5/8 G#4/8'],
  },
  cidade: {
    nome: 'Solteiro a 120 por hora', bpm: 112, timbre: 'sinte', arpTimbre: 'sinte',
    acordes: ['A3 C4 E4', 'F3 A3 C4', 'C4 E4 G4', 'G3 B3 D4', 'A3 C4 E4', 'F3 A3 C4', 'D4 F4 A4', 'E3 G#3 B3'],
    baixo: '0.00.0000.00.085', bumbo: 'x...x...x...x...', caixa: '....x.......x...', prato: '..x...x...x...xo',
    arpejo: '1234123412341234',
    melodia: ['E5/6 D5/2 C5/4 A4/4', 'A4/3 C5/3 F5/6 E5/4', 'E5/6 G5/6 E5/4', 'D5/8 B4/4 D5/4', 'A5/6 G5/2 E5/4 C5/4', 'F5/3 E5/3 C5/2 A4/8', 'D5/4 F5/4 A5/4 F5/4', 'G#5/6 E5/2 B4/4 G#4/4'],
  },
  cemiterio: {
    nome: 'Aqui jaz um relacionamento', bpm: 92, timbre: 'sinte', arpTimbre: 'sino',
    acordes: ['D3 F3 A3', 'Bb3 D4 F4', 'G3 Bb3 D4', 'A3 C#4 E4', 'D3 F3 A3', 'C4 E4 G4', 'Bb3 D4 F4', 'A3 C#4 E4'],
    baixo: '0.....0.0.....5.', bumbo: 'x.........x.....', caixa: '........x.......', prato: 'o...o...o...o.o.',
    arpejo: '4...3...2...3...',
    melodia: ['D5/12 F5/4', 'D5/8 Bb4/8', 'G4/6 Bb4/2 D5/8', 'C#5/12 E5/4', 'F5/8 A5/8', 'G5/6 E5/2 C5/8', 'D5/4 F5/4 Bb5/8', 'A5/8 C#5/8'],
  },
  boate: {
    nome: 'Pista cheia, coração vazio', bpm: 124, timbre: 'sinte', arpTimbre: 'sinte',
    acordes: ['E3 G3 B3', 'C4 E4 G4', 'G3 B3 D4', 'D4 F#4 A4', 'E3 G3 B3', 'C4 E4 G4', 'A3 C4 E4', 'B3 D#4 F#4'],
    baixo: '..08..08..08..05', bumbo: 'x...x...x...x...', caixa: '....x.......x..o', prato: '..x...x...x...x.',
    arpejo: '4.3.4.2.4.3.1.2.',
    melodia: ['E5/3 G5/3 E5/2 B4/3 D5/3 E5/2', 'C5/3 E5/3 G5/2 E5/8', 'D5/3 B4/3 D5/2 G5/3 F#5/3 D5/2', 'A4/3 D5/3 F#5/2 A5/8', 'B5/3 A5/3 G5/2 E5/3 G5/3 A5/2', 'G5/3 E5/3 C5/2 E5/8', 'C5/3 E5/3 A5/2 G5/3 E5/3 C5/2', 'B4/4 D#5/4 F#5/4 B5/4'],
  },
  igreja: {
    nome: 'Ninguém disse sim', bpm: 104, timbre: 'orgao', arpTimbre: 'orgao',
    acordes: ['C4 Eb4 G4', 'Ab3 C4 Eb4', 'F3 Ab3 C4', 'G3 B3 D4', 'C4 Eb4 G4', 'Eb4 G4 Bb4', 'Ab3 C4 Eb4', 'G3 B3 D4'],
    baixo: '0...0.0.0...0.5.', bumbo: 'x.....x.x.......', caixa: '....x.......x...', prato: 'o.o.o.o.o.o.o.o.',
    arpejo: '1.3.2.3.4.3.2.3.',
    melodia: ['C5/4 D5/4 Eb5/4 G5/4', 'Ab5/8 G5/4 Eb5/4', 'F5/4 Eb5/4 D5/4 C5/4', 'B4/8 D5/8', 'G5/6 Ab5/2 G5/4 Eb5/4', 'Bb5/8 G5/8', 'C6/6 Bb5/2 Ab5/4 F5/4', 'G5/8 B4/8'],
  },
  chefe: {
    nome: 'Alguém me salva desse pedido', bpm: 142, timbre: 'sinte', arpTimbre: 'sinte', tudo: true,
    acordes: ['E3 G3 B3', 'E3 G3 B3', 'F3 A3 C4', 'E3 G3 B3', 'E3 G3 B3', 'G3 B3 D4', 'F3 A3 C4', 'B3 D#4 F#4'],
    baixo: '0.000.000.000.58', bumbo: 'x..x..x.x..x..x.', caixa: '....x.......x.oo', prato: 'x.o.x.o.x.o.x.o.',
    arpejo: '4321432143214321',
    melodia: ['E5/2 E5/2 F5/2 E5/2 B4/4 E5/4', 'G5/2 F5/2 E5/2 D5/2 E5/8', 'F5/2 F5/2 A5/2 F5/2 C5/4 F5/4', 'E5/4 D5/4 B4/8', 'E5/2 E5/2 F5/2 E5/2 G5/4 B5/4', 'D6/2 B5/2 G5/2 B5/2 D5/8', 'F5/3 A5/3 C6/2 A5/4 F5/4', 'B5/6 A5/2 F#5/4 D#5/4'],
  },
};
