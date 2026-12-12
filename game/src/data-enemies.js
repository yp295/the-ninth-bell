// The Silencers of Vesper: who guards each district, how they announce
// themselves (their intent), and the acts they haunt.
//
// A move is what the intent bubble promises: attack (dmg × hits), defend,
// buff (Strength), debuff (Weak / Vulnerable / Frail on you), charge
// (a warning before a heavy blow), or curse (adds Soot to your discard).

export const ACTS = [
  { n: 1, name: 'The Sunken Nave', sub: 'Where the water learned to pray',
    sky: ['#0b2e3a', '#071a24'], glow: '#2e7d8f', accent: '#e8b34b' },
  { n: 2, name: 'The Glassworks Quarter', sub: 'Every window still burning',
    sky: ['#3a1c10', '#1c0d08'], glow: '#c96a2e', accent: '#ffc46b' },
  { n: 3, name: 'The Belfry Above Clouds', sub: 'The ninth bell is waiting',
    sky: ['#1d2440', '#0a0e22'], glow: '#5a6fc9', accent: '#ffd76a' },
];

const atk = (dmg, hits = 1) => ({ kind: 'attack', dmg, hits });
const def = (block) => ({ kind: 'defend', block });
const buf = (strength) => ({ kind: 'buff', strength });
const deb = (what, amount) => ({ kind: 'debuff', what, amount });

export const ENEMIES = {
  // ---- Act I: The Sunken Nave ----
  acolyte: { name: 'Drowned Acolyte', species: 'mask', hp: [34, 40], color: '#7fb3c8',
    moves: [atk(7), def(8), atk(9), deb('weak', 1)] },
  nave_moth: { name: 'Nave Moth', species: 'moth', hp: [24, 30], color: '#d9c9a3',
    moves: [atk(5, 2), deb('frail', 1), atk(8)] },
  pew_hound: { name: 'Pew Hound', species: 'hound', hp: [38, 46], color: '#9a7b5a',
    moves: [atk(10), atk(6, 2), buf(2)] },
  candle_wraith: { name: 'Candle Wraith', species: 'wraith', hp: [30, 36], color: '#ffc46b',
    moves: [atk(8), deb('vuln', 1), atk(6, 2)] },
  barnacle: { name: 'Bell Barnacle', species: 'barnacle', hp: [46, 54], color: '#6fae9c',
    moves: [def(12), atk(9), def(10), atk(13)] },
  muffled_saint: { name: 'The Muffled Saint', species: 'saint', hp: [92, 92], color: '#cfd8e3', elite: true,
    moves: [atk(12), def(14), deb('weak', 2), atk(8, 2), buf(2)] },
  cantor_still: { name: 'Cantor of Still Water', species: 'cantor', hp: [128, 128], color: '#5fc9d9', boss: true,
    moves: [atk(13), deb('frail', 2), atk(9, 2), def(16), { kind: 'charge' }, atk(24)] },

  // ---- Act II: The Glassworks Quarter ----
  glass_spider: { name: 'Glass Spider', species: 'spider', hp: [40, 48], color: '#ffb37a',
    moves: [atk(7, 2), deb('weak', 1), atk(12)] },
  furnace_imp: { name: 'Furnace Imp', species: 'imp', hp: [36, 44], color: '#ff8a4c',
    moves: [atk(11), buf(3), atk(7, 2)] },
  shard_golem: { name: 'Shard Golem', species: 'golem', hp: [62, 72], color: '#e8a37a',
    moves: [def(14), atk(15), atk(10), def(12)] },
  kiln_hound: { name: 'Kiln Hound', species: 'hound', hp: [48, 56], color: '#c95f2e',
    moves: [atk(13), atk(8, 2), deb('vuln', 1)] },
  mirror_revenant: { name: 'Mirror Revenant', species: 'wraith', hp: [44, 52], color: '#b8d9e8',
    moves: [atk(10), def(12), atk(6, 3), deb('frail', 1)] },
  madame_vitrine: { name: 'Madame Vitrine', species: 'saint', hp: [128, 128], color: '#ffd0a3', elite: true,
    moves: [atk(9, 2), deb('vuln', 2), def(18), atk(17), buf(2)] },
  widow_kiln: { name: 'Widow of the Kiln', species: 'cantor', hp: [172, 172], color: '#ff9a5c', boss: true,
    moves: [atk(16), { kind: 'curse' }, atk(11, 2), def(20), { kind: 'charge' }, atk(30)] },

  // ---- Act III: The Belfry Above Clouds ----
  storm_rook: { name: 'Storm Rook', species: 'rook', hp: [52, 62], color: '#8fa3e8',
    moves: [atk(9, 2), deb('weak', 2), atk(16)] },
  rope_wraith: { name: 'Rope Wraith', species: 'wraith', hp: [56, 66], color: '#c9b8e8',
    moves: [atk(14), deb('frail', 2), atk(8, 3)] },
  sky_eel: { name: 'Sky Eel', species: 'eel', hp: [60, 70], color: '#7ae0d4',
    moves: [atk(12, 2), buf(3), atk(18)] },
  chime_gargoyle: { name: 'Chime Gargoyle', species: 'golem', hp: [84, 96], color: '#a3b8d9',
    moves: [def(20), atk(19), atk(12), def(16)] },
  silent_chorister: { name: 'Silent Chorister', species: 'mask', hp: [58, 68], color: '#e3d9f2',
    moves: [deb('vuln', 2), atk(15), { kind: 'curse' }, atk(10, 2)] },
  deaf_executioner: { name: 'The Deaf Executioner', species: 'saint', hp: [168, 168], color: '#e8e3d9', elite: true,
    moves: [atk(20), def(22), { kind: 'charge' }, atk(34), deb('weak', 2)] },
  drowned_cantor: { name: 'THE DROWNED CANTOR', species: 'cantor', hp: [235, 235], color: '#ffd76a', boss: true, final: true,
    moves: [atk(18), deb('vuln', 2), atk(12, 2), { kind: 'curse' }, def(24), { kind: 'charge' }, atk(38)] },
};

// Encounter tables: [enemy ids] per act, normal rooms and elites.
export const ENCOUNTERS = {
  1: {
    normal: [['acolyte'], ['nave_moth', 'nave_moth'], ['pew_hound'], ['candle_wraith', 'acolyte'],
             ['barnacle'], ['pew_hound', 'nave_moth'], ['candle_wraith', 'candle_wraith']],
    elite: [['muffled_saint']],
    boss: ['cantor_still'],
  },
  2: {
    normal: [['glass_spider'], ['furnace_imp', 'furnace_imp'], ['shard_golem'], ['kiln_hound', 'glass_spider'],
             ['mirror_revenant'], ['kiln_hound'], ['glass_spider', 'furnace_imp']],
    elite: [['madame_vitrine']],
    boss: ['widow_kiln'],
  },
  3: {
    normal: [['storm_rook'], ['rope_wraith', 'silent_chorister'], ['sky_eel'], ['chime_gargoyle'],
             ['silent_chorister', 'storm_rook'], ['rope_wraith'], ['sky_eel', 'storm_rook']],
    elite: [['deaf_executioner']],
    boss: ['drowned_cantor'],
  },
};

export function intentLabel(move, strength = 0) {
  switch (move.kind) {
    case 'attack': return { icon: '⚔', text: `${move.dmg + strength}${move.hits > 1 ? `×${move.hits}` : ''}`, word: 'ATTACK' };
    case 'defend': return { icon: '⛨', text: `${move.block}`, word: 'DEFEND' };
    case 'buff': return { icon: '▲', text: `+${move.strength}`, word: 'STRENGTH' };
    case 'debuff': return { icon: '▼', text: `${move.amount}`, word: move.what.toUpperCase() };
    case 'charge': return { icon: '◉', text: '!', word: 'CHARGING' };
    case 'curse': return { icon: '✦', text: 'Soot', word: 'CURSE' };
    default: return { icon: '?', text: '', word: '' };
  }
}
