// Screenshot scenes (?shot=cover|map|reward|boss): real game states,
// reached through the game's own functions, posed mid-action so the
// screenshots show the deckbuilder at its most complete.

import { G, banner, floater, makeCardInstance } from './state.js';
import { startBattle, GROUND_Y } from './combat.js';
import { generateActMap, startRun } from './run-map.js';
import { gainRelic, openReward } from './screens.js';

function giveMidRunKit() {
  // A deck that has actually been built: tolls, burn, poison and guard.
  const built = ['tolling_blow', 'tolling_blow', 'ward_verse', 'ward_verse', 'deep_breath',
    'echo_strike', 'grand_peal', 'bell_ringer', 'resonant_guard', 'shard_toss',
    'venom_psalm', 'iron_verse', 'double_toll', 'counter_chime', 'quick_verse', 'peal'];
  G.deck = built.map((id, i) => makeCardInstance(id, i === 5 || i === 6));
  G.relics = [];
  gainRelic('brass_key');
  gainRelic('cracked_chime');
  gainRelic('rope_gloves');
  G.potions = ['ember_flask', 'dawn_tonic'];
  G.gold = 187;
  G.stats.floorsCleared = 9;
  G.stats.battlesWon = 7;
  G.stats.elitesSlain = 1;
  G.stats.tollsRung = 4;
}

export function stageShot(name) {
  if (name === 'cover') {
    // Mid-fight in the Glassworks: elite + imp, intents up, Resonance
    // one verse from tolling, damage still in the air.
    startRun('mara');
    G.act = 2;
    giveMidRunKit();
    G.hp = 54; G.maxHp = 78;
    startBattle('elite');
    const b = G.battle;
    b.enemies[0].hp = 86; // Madame Vitrine, already bloodied
    b.enemies.push({
      id: 'furnace_imp', name: 'Furnace Imp', species: 'imp', color: '#ff8a4c',
      hp: 31, maxHp: 41, block: 0, strength: 0, poison: 4, burn: 3, vuln: 1, weak: 0,
      elite: false, boss: false, final: false, moveIndex: 1,
      intent: { kind: 'attack', dmg: 7, hits: 2 }, flashUntil: 0, lungeUntil: 0, dead: false,
    });
    b.enemies[0].intent = { kind: 'attack', dmg: 17, hits: 1 };
    b.enemies[0].burn = 5;
    b.enemies[0].poison = 3;
    b.hand = ['grand_peal', 'echo_strike', 'ward_verse', 'venom_psalm', 'double_toll']
      .map((id, i) => makeCardInstance(id, i === 0));
    b.drawPile = b.drawPile.slice(0, 8);
    b.discardPile = ['tolling_blow', 'deep_breath', 'iron_verse'].map((id) => makeCardInstance(id));
    b.energy = 2;
    b.block = 9;
    b.resonance = 4; // Mara tolls at 5
    b.turn = 4;
    floater(688, GROUND_Y - 150, '-17', '#ffd76a', 38);
    floater(1112, GROUND_Y - 150, '☠ -4', '#b78ae0', 28);
    G.log = ['Played Echo Strike.', 'Madame Vitrine is charging her mirrors.', 'Turn 4. Your move.'];
  } else if (name === 'map') {
    startRun('mara');
    G.act = 2;
    giveMidRunKit();
    G.hp = 61;
    G.map = generateActMap(2);
    // A road already walked, choices glowing ahead.
    const rows = G.map.rows;
    rows[0][1].visited = true;
    const nextId = rows[0][1].edges[0];
    const second = rows[1].find((n) => n.id === nextId);
    second.visited = true;
    G.map.currentId = second.id;
    G.screen = 'map';
  } else if (name === 'reward') {
    startRun('ivo');
    G.act = 2;
    giveMidRunKit();
    G.hp = 47; G.maxHp = 68;
    openReward('elite');
    G.reward.cards = ['sun_in_glass', 'glass_rain', 'cathedral_echo'];
  } else if (name === 'boss') {
    startRun('pell');
    G.act = 3;
    giveMidRunKit();
    G.hp = 58; G.maxHp = 72;
    G.deck.push(makeCardInstance('mother_of_smoke'), makeCardInstance('plague_censer', true));
    startBattle('boss');
    const b = G.battle;
    b.enemies[0].hp = 164;
    b.enemies[0].poison = 9;
    b.enemies[0].intent = { kind: 'charge' };
    b.hand = ['mother_of_smoke', 'censer_swing', 'ward_verse', 'creeping_dread', 'breath_of_dawn']
      .map((id) => makeCardInstance(id));
    b.drawPile = b.drawPile.slice(0, 11);
    b.discardPile = ['venom_psalm', 'smoke_veil'].map((id) => makeCardInstance(id));
    b.energy = 3;
    b.block = 6;
    b.resonance = 3;
    b.turn = 6;
    floater(806, GROUND_Y - 170, '☠ -9', '#b78ae0', 34);
    G.banner = '';
    G.log = ['The Cantor is charging a heavy blow — brace or kill it now.', 'Turn 6. Your move.'];
  }
}
