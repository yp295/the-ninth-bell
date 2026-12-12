// Every sound is a struck bell: WebAudio partials, no files, no network.
// Card suits ring different notes, so a turn played well sounds like a chord.

import { G } from './state.js';

let ctx = null;
let master = null;

function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

export function unlockAudio() { ensureAudio(); }

// A bell: fundamental plus inharmonic partials that decay at their own rates.
function strikeBell(freq, { gain = 0.22, decay = 1.6, when = 0 } = {}) {
  if (G.muted || !ensureAudio()) return;
  const t = ctx.currentTime + when;
  const partials = [[1, 1], [2.02, 0.55], [2.74, 0.32], [3.76, 0.18], [5.4, 0.08]];
  for (const [ratio, amp] of partials) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq * ratio;
    g.gain.setValueAtTime(gain * amp, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay * (ratio === 1 ? 1 : 0.55));
    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + decay + 0.1);
  }
}

function thud(freq = 90, gain = 0.3) {
  if (G.muted || !ensureAudio()) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.5, t + 0.18);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
  osc.connect(g).connect(master);
  osc.start(t); osc.stop(t + 0.25);
}

const SUIT_NOTES = { bell: 523.25, glass: 659.25, incense: 440.0, guard: 392.0, curse: 196.0 };
let noteStep = 0;
const SCALE = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2];

export const sfx = {
  card(suit) {
    const base = SUIT_NOTES[suit] || 523.25;
    strikeBell(base * SCALE[noteStep++ % SCALE.length] / 1.5, { gain: 0.16, decay: 1.1 });
  },
  hit() { thud(110, 0.32); },
  hurt() { thud(75, 0.4); strikeBell(174.61, { gain: 0.14, decay: 0.8 }); },
  block() { strikeBell(329.63, { gain: 0.12, decay: 0.7 }); },
  poison() { strikeBell(466.16, { gain: 0.08, decay: 1.4 }); },
  burn() { thud(160, 0.16); strikeBell(783.99, { gain: 0.07, decay: 0.5 }); },
  toll() {
    // The Bell Toll: the whole chord at once, low to high.
    [130.81, 196.0, 261.63, 392.0, 523.25].forEach((f, i) =>
      strikeBell(f, { gain: 0.26, decay: 3.2, when: i * 0.07 }));
  },
  victory() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => strikeBell(f, { gain: 0.18, decay: 2.2, when: i * 0.16 })); },
  defeat() { [392.0, 329.63, 261.63, 196.0].forEach((f, i) => strikeBell(f, { gain: 0.18, decay: 2.4, when: i * 0.22 })); },
  coin() { strikeBell(1318.5, { gain: 0.1, decay: 0.6 }); strikeBell(1760, { gain: 0.08, decay: 0.7, when: 0.06 }); },
  click() { strikeBell(880, { gain: 0.05, decay: 0.35 }); },
  dawn() { [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => strikeBell(f, { gain: 0.2, decay: 4, when: i * 0.18 })); },
};
