// Melodías de obras clásicas en dominio público (sus autores murieron hace más de 70 años).
// Están transcritas nota por nota para este juego: no se usa ninguna grabación ni arreglo ajeno.
// Formato: NOTA:duración, con la duración en semicorcheas (16 = un compás de 4/4 a 128 BPM).
// Cada compás del juego lleva su acorde [distancia a la tónica, 'm' menor | 'M' mayor].
const PulsoMusica = (() => {
  const PIECES = {
    // Mozart, Sonata K. 331, III "Rondo alla turca" (1783). La menor; dos compases de 2/4 por compás.
    rondo: {
      title: 'Rondo alla turca', author: 'W. A. Mozart',
      chords: [[0, 'm'], [0, 'm'], [7, 'M'], [0, 'm']],
      notes: `
        C5:2 R:2 D5:1 C5:1 B4:1 C5:1  E5:2 R:2 F5:1 E5:1 D#5:1 E5:1
        B5:1 A5:1 G#5:1 A5:1 B5:1 A5:1 G#5:1 A5:1  C6:4 A5:2 C6:2
        B5:2 A5:2 G#5:2 A5:2  E5:2 F5:2 D5:4
        C5:2 B4:2 A4:2 B4:2  A4:4 B4:1 A4:1 G#4:1 A4:1`,
    },
    // J. S. Bach, Tocata y fuga en Re menor BWV 565 (c. 1705). Re menor.
    tocata: {
      title: 'Tocata y fuga en Re menor', author: 'J. S. Bach',
      chords: [[0, 'm'], [7, 'M'], [0, 'm'], [7, 'M'], [0, 'm'], [0, 'm'], [7, 'M'], [0, 'm']],
      notes: `
        A5:1 G5:1 A5:10 R:4
        G5:1 F5:1 E5:1 D5:1 C#5:4 D5:8
        A4:1 G4:1 A4:10 R:4
        E4:2 F4:2 C#4:4 D4:8
        A5:1 G5:1 A5:1 F5:1 G5:1 E5:1 F5:1 D5:1 E5:1 C#5:1 D5:1 A4:1 A#4:1 G4:1 A4:1 F4:1
        A4:1 G4:1 A4:1 F4:1 G4:1 E4:1 F4:1 D4:1 E4:1 C#4:1 D4:1 A3:1 A#3:1 G3:1 A3:1 F3:1
        E4:2 C#4:2 E4:2 G4:2 A#4:4 A4:4
        D5:8 C#5:4 D5:4`,
    },
    // A. Vivaldi, Las cuatro estaciones, "Verano" III: Presto, "La tormenta" (1723). Sol menor.
    verano: {
      title: 'Verano, III. Presto ("La tormenta")', author: 'A. Vivaldi',
      chords: [[0, 'm'], [0, 'm'], [7, 'M'], [7, 'M'], [0, 'm'], [0, 'm'], [5, 'm'], [7, 'M']],
      notes: `
        G4:1 G4:1 G4:1 G4:1 G4:1 G4:1 G4:1 G4:1 G4:1 G4:1 G4:1 G4:1 G4:1 G4:1 G4:1 G4:1
        G5:1 F5:1 D#5:1 D5:1 C5:1 A#4:1 A4:1 G4:1 F#4:2 G4:2 D4:4
        A4:1 A4:1 A4:1 A4:1 A4:1 A4:1 A4:1 A4:1 A4:1 A4:1 A4:1 A4:1 A4:1 A4:1 A4:1 A4:1
        A5:1 G5:1 F#5:1 E5:1 D5:1 C5:1 A#4:1 A4:1 G4:2 F#4:2 D4:4
        A#4:1 A#4:1 A#4:1 A#4:1 A#4:1 A#4:1 A#4:1 A#4:1 A#4:1 A#4:1 A#4:1 A#4:1 A#4:1 A#4:1 A#4:1 A#4:1
        A#5:1 A5:1 G5:1 F5:1 D#5:1 D5:1 C5:1 A#4:1 A4:2 A#4:2 G4:4
        D#5:4 D5:4 C5:4 A#4:4
        A4:4 F#4:4 G4:8`,
    },
    // E. Grieg, Peer Gynt, "En la gruta del rey de la montaña" (1875). Si menor. Tema del jefe.
    grieg: {
      title: 'En la gruta del rey de la montaña', author: 'E. Grieg',
      root: 47, octaveUp: true,
      chords: [[0, 'm'], [7, 'M'], [0, 'm'], [0, 'm']],
      notes: `
        B4:2 C#5:2 D5:2 E5:2 F#5:2 D5:2 F#5:4
        F5:2 C#5:2 F5:4 E5:2 C5:2 E5:4
        B4:2 C#5:2 D5:2 E5:2 F#5:2 D5:2 F#5:2 B5:2
        A5:2 F#5:2 D5:2 F#5:2 A5:8`,
    },
  };

  const NAMES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const toMidi = (name) => {
    const m = /^([A-G])(#?)(\d)$/.exec(name);
    if (!m) throw new Error(`Nota inválida: ${name}`);
    return 12 * (Number(m[3]) + 1) + NAMES[m[1]] + (m[2] ? 1 : 0);
  };

  // Convierte el texto en una lista indexada por semicorchea: steps[i] = { midi, len } o null.
  for (const piece of Object.values(PIECES)) {
    const steps = [];
    for (const token of piece.notes.trim().split(/\s+/)) {
      const [name, dur] = token.split(':');
      const len = Number(dur);
      steps.push(name === 'R' ? null : { midi: toMidi(name), len });
      for (let i = 1; i < len; i++) steps.push(null);
    }
    piece.steps = steps;
    piece.bars = steps.length / 16;
  }
  return PIECES;
})();

if (typeof module !== 'undefined') module.exports = PulsoMusica;
