// The fight itself: draw, play verses, watch intents, end the turn,
// and let Resonance build until the bell tolls on its own.

import { G, banner, bellRing, burst, floater, hasRelic, makeCardInstance, say } from './state.js';
import { CARDS, cardStats } from './data-cards.js';
import { ENCOUNTERS, ENEMIES } from './data-enemies.js';
import { sfx } from './sound.js';

export const HERO_X = 235;
export const GROUND_Y = 468;

export function enemySlots(count) {
  if (count === 1) return [{ x: 905, s: 1.16 }];
  if (count === 2) return [{ x: 770, s: 1.0 }, { x: 1035, s: 1.0 }];
  return [{ x: 665, s: 0.88 }, { x: 885, s: 0.88 }, { x: 1105, s: 0.88 }];
}

function spawnEnemy(id, floorScale) {
  const def = ENEMIES[id];
  const hp = Math.round(G.rng.range(def.hp[0], def.hp[1]) * floorScale);
  return {
    id, name: def.name, species: def.species, color: def.color,
    hp, maxHp: hp, block: 0, strength: 0,
    poison: 0, burn: 0, vuln: 0, weak: 0,
    elite: !!def.elite, boss: !!def.boss, final: !!def.final,
    moveIndex: G.rng.range(0, def.moves.length - 1),
    intent: null, flashUntil: 0, lungeUntil: 0, dead: false, phase2: false,
  };
}

export function pickEncounter(kind) {
  const table = ENCOUNTERS[G.act];
  if (kind === 'boss') return table.boss.slice();
  if (kind === 'elite') return G.rng.pick(table.elite).slice();
  return G.rng.pick(table.normal).slice();
}

export function startBattle(kind) {
  const ids = pickEncounter(kind);
  const floorScale = 1 + (G.stats.floorsCleared % 7) * 0.02;
  const b = {
    kind,
    enemies: ids.map((id) => spawnEnemy(id, floorScale)),
    drawPile: G.rng.shuffle(G.deck.slice()),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, turn: 0,
    block: 0, strength: 0, thorns: 0,
    weak: 0, vuln: 0, frail: 0,
    resonance: 0,
    resonanceMax: G.heroId === 'mara' ? 5 : 6,
    powers: { ringer: 0, furnace: 0, thorns: 0, echo: 0, mother: 0 },
    busy: false, over: false, won: false,
  };
  G.battle = b;
  G.screen = 'battle';
  G.selectedCard = -1;

  if (hasRelic('brass_key')) b.block += 12;
  if (hasRelic('rope_gloves')) b.resonance += 2;
  if (hasRelic('iron_clapper')) b.strength += 2;
  if (hasRelic('thorn_wreath')) b.thorns += 3;
  if (G.heroId === 'ivo') for (const e of b.enemies) e.burn += 2;

  for (const e of b.enemies) rollIntent(e);
  const lead = b.enemies[0];
  banner(kind === 'boss' ? lead.name : kind === 'elite' ? `Elite — ${lead.name}` : lead.name, 1500);
  say(`A fight begins: ${b.enemies.map((e) => e.name).join(', ')}.`);
  beginPlayerTurn(true);
  return b;
}

function rollIntent(enemy) {
  const def = ENEMIES[enemy.id];
  enemy.intent = def.moves[enemy.moveIndex % def.moves.length];
  enemy.moveIndex++;
}

export function drawCards(n) {
  const b = G.battle;
  for (let i = 0; i < n; i++) {
    if (b.hand.length >= 10) return;
    if (b.drawPile.length === 0) {
      if (b.discardPile.length === 0) return;
      b.drawPile = G.rng.shuffle(b.discardPile);
      b.discardPile = [];
      say('The discard pile is shuffled back into the deck.');
    }
    b.hand.push(b.drawPile.pop());
  }
}

function beginPlayerTurn(first = false) {
  const b = G.battle;
  b.turn++;
  G.stats.turnsTaken++;
  b.block = 0;
  b.energy = b.maxEnergy + (first && hasRelic('dawn_shard') ? 1 : 0);
  drawCards(5 + (first && hasRelic('choir_stall') ? 1 : 0));
  if (!first) say(`Turn ${b.turn}. Your move.`);
}

export function playableCards() {
  const b = G.battle;
  if (!b || b.busy || b.over) return [];
  return b.hand.map((inst, i) => ({ inst, i }))
    .filter(({ inst }) => {
      const def = CARDS[inst.id];
      return !def.unplayable && cardStats(inst.id, inst.upgraded).cost <= b.energy;
    });
}

// Damage to one enemy, through Vulnerable and Block. Returns HP lost.
export function damageEnemy(enemy, amount, x, y) {
  if (enemy.dead || amount <= 0) return 0;
  let dmg = amount;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const lost = dmg - blocked;
  enemy.hp -= lost;
  enemy.flashUntil = performance.now() + 180;
  G.stats.damageDealt += lost;
  floater(x, y, blocked > 0 && lost === 0 ? `⛨ ${blocked}` : `-${lost}`,
    lost > 0 ? '#ffd76a' : '#b8d9e8', lost >= 18 ? 40 : 30);
  burst(x, y + 10, enemy.color, lost > 0 ? 14 : 6, 170);
  if (enemy.hp <= 0 && !enemy.dead) killEnemy(enemy, x, y);
  return lost;
}

function killEnemy(enemy, x, y) {
  enemy.dead = true;
  enemy.hp = 0;
  burst(x, y, '#ffd76a', 34, 280);
  bellRing(x, y - 40);
  say(`${enemy.name} falls silent.`);
  if (enemy.final && !enemy.phase2) { /* final boss death ends the run in checkBattleEnd */ }
}

function damageHero(amount) {
  const b = G.battle;
  let dmg = amount;
  if (b.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(b.block, dmg);
  b.block -= blocked;
  const lost = dmg - blocked;
  G.hp -= lost;
  G.stats.damageTaken += lost;
  G.shake = lost > 0 ? Math.min(14, 4 + lost * 0.5) : 0;
  floater(HERO_X, GROUND_Y - 250, lost > 0 ? `-${lost}` : `⛨ ${blocked}`,
    lost > 0 ? '#ff7a6b' : '#b8d9e8', lost >= 16 ? 40 : 30);
  if (lost > 0) { sfx.hurt(); burst(HERO_X, GROUND_Y - 140, '#ff7a6b', 14, 180); }
  else sfx.block();
  return lost;
}

function gainBlock(amount) {
  const b = G.battle;
  const gained = b.frail > 0 ? Math.floor(amount * 0.75) : amount;
  b.block += gained;
  floater(HERO_X, GROUND_Y - 250, `⛨ +${gained}`, '#8ff0d2', 26);
  sfx.block();
}

export function gainResonance(amount) {
  const b = G.battle;
  b.resonance += amount;
  while (b.resonance >= b.resonanceMax && !b.over) {
    b.resonance -= b.resonanceMax;
    bellToll();
  }
}

// The payoff the whole deck leans toward: the district's bell answers.
export function bellToll() {
  const b = G.battle;
  let dmg = 10 + b.powers.echo * 8;
  if (G.heroId === 'mara') dmg += 4;
  if (hasRelic('cracked_chime')) dmg += 5;
  G.stats.tollsRung++;
  banner('🔔 THE BELL TOLLS', 1300);
  bellRing(640, 215, '#ffd76a');
  bellRing(HERO_X, GROUND_Y - 170, '#ffd76a');
  sfx.toll();
  const slots = enemySlots(b.enemies.length);
  b.enemies.forEach((e, i) => {
    if (!e.dead) damageEnemy(e, dmg, slots[i].x, GROUND_Y - 190 * slots[i].s);
  });
  b.block += 8;
  floater(HERO_X, GROUND_Y - 285, '⛨ +8', '#8ff0d2', 26);
  say(`The bell tolls: ${dmg} damage to all enemies, +8 Block.`);
  checkBattleEnd();
}

function poisonAmount(base) {
  let n = base;
  if (G.heroId === 'pell') n += 1;
  if (hasRelic('censer_chain')) n += 1;
  n += G.battle.powers.mother * 2;
  return n;
}

// Play hand[index]; targetIndex is an enemy slot for single-target verses.
export function playCard(index, targetIndex = -1) {
  const b = G.battle;
  if (!b || b.busy || b.over) return false;
  const inst = b.hand[index];
  if (!inst) return false;
  const def = CARDS[inst.id];
  const s = cardStats(inst.id, inst.upgraded);
  if (def.unplayable) { say(`${def.name} cannot be played.`); return false; }
  if (s.cost > b.energy) { say('Not enough Energy.'); return false; }
  const living = b.enemies.map((e, i) => ({ e, i })).filter(({ e }) => !e.dead);
  let targets = [];
  if (def.target === 'enemy') {
    const chosen = living.find(({ i }) => i === targetIndex) || living[0];
    if (!chosen) return false;
    targets = [chosen];
  } else if (def.target === 'all') {
    targets = living;
  }

  b.energy -= s.cost;
  b.hand.splice(index, 1);
  G.selectedCard = -1;
  G.stats.cardsPlayed++;
  sfx.card(def.suit);
  G.ghosts.push({ inst, born: performance.now(), life: 420,
    toX: targets.length ? enemySlots(b.enemies.length)[targets[0].i].x : HERO_X,
    toY: GROUND_Y - 170 });

  const slots = enemySlots(b.enemies.length);
  for (const { e, i } of targets) {
    const ex = slots[i].x, ey = GROUND_Y - 190 * slots[i].s;
    if (s.stripBlock && e.block > 0) {
      floater(ex, ey - 30, 'Block broken!', '#ffd76a', 24);
      e.block = 0;
    }
    if (s.dmg) {
      let per = s.dmg + b.strength;
      if (s.echo && b.resonance >= 3) per += s.echo;
      if (s.shatter) per += s.shatter * e.burn;
      if (b.weak > 0) per = Math.floor(per * 0.75);
      for (let h = 0; h < (s.hits || 1); h++) {
        if (damageEnemy(e, per, ex + (h - ((s.hits || 1) - 1) / 2) * 34, ey - h * 26) >= 0) sfx.hit();
        if (e.dead) break;
      }
    }
    if (!e.dead) {
      if (s.poison) { e.poison += poisonAmount(s.poison); floater(ex, ey - 44, `☠ +${poisonAmount(s.poison)}`, '#b78ae0', 24); sfx.poison(); }
      if (s.burn) { e.burn += s.burn; floater(ex, ey - 44, `🔥 +${s.burn}`, '#ff8a4c', 24); sfx.burn(); }
      if (s.weak) { e.weak += s.weak; floater(ex, ey - 44, `Weak ${s.weak}`, '#d9b8ff', 22); }
      if (s.vuln) { e.vuln += s.vuln; floater(ex, ey - 44, `Vuln ${s.vuln}`, '#ff9ab8', 22); }
    }
  }
  if (s.block) gainBlock(s.block);
  if (s.thorns) { b.thorns += s.thorns; floater(HERO_X, GROUND_Y - 285, `✿ Thorns ${b.thorns}`, '#8ff0d2', 24); }
  if (s.strength) { b.strength += s.strength; floater(HERO_X, GROUND_Y - 285, `▲ Strength ${b.strength}`, '#ffd76a', 24); }
  if (s.heal) {
    const healed = Math.min(G.maxHp - G.hp, s.heal);
    G.hp += healed;
    floater(HERO_X, GROUND_Y - 285, `♥ +${healed}`, '#8ff0a8', 28);
  }
  if (s.energy) b.energy += s.energy;
  if (s.power) {
    b.powers[s.power]++;
    if (s.power === 'thorns') b.thorns += 4;
    banner(`${def.name}!`, 1000);
  }
  if (s.draw) drawCards(s.draw);

  if (s.exhaust || def.type === 'power') b.exhaustPile.push(inst);
  else b.discardPile.push(inst);

  // Resonance: every verse rings a little; Bell verses ring true.
  let ring = 1 + b.powers.ringer + (hasRelic('echo_jar') ? 1 : 0) + (s.resonance || 0);
  if (def.suit === 'bell') ring += 0; // bell cards carry resonance in their text already
  gainResonance(ring);
  say(`Played ${def.name}.`);
  checkBattleEnd();
  return true;
}

export function usePotion(index) {
  const b = G.battle;
  if (!b || b.busy || b.over || !G.potions[index]) return false;
  const id = G.potions.splice(index, 1)[0];
  const slots = enemySlots(b.enemies.length);
  if (id === 'ember_flask') {
    b.enemies.forEach((e, i) => { if (!e.dead) damageEnemy(e, 14, slots[i].x, GROUND_Y - 190 * slots[i].s); });
    sfx.burn();
  } else if (id === 'dawn_tonic') {
    const healed = Math.min(G.maxHp - G.hp, 14);
    G.hp += healed;
    floater(HERO_X, GROUND_Y - 285, `♥ +${healed}`, '#8ff0a8', 30);
  } else if (id === 'bell_oil') {
    b.energy += 2;
    gainResonance(3);
  } else if (id === 'smoke_bomb') {
    for (const e of b.enemies) if (!e.dead) e.weak += 3;
    gainBlock(10);
  }
  say(`Used a potion.`);
  checkBattleEnd();
  return true;
}

function tickStatuses(enemy, slot) {
  // Poison and Burn bite at the start of the enemy's turn, then fade by 1.
  if (enemy.poison > 0 && !enemy.dead) {
    enemy.hp -= enemy.poison;
    G.stats.damageDealt += enemy.poison;
    enemy.flashUntil = performance.now() + 180;
    floater(slot.x, GROUND_Y - 230 * slot.s, `☠ -${enemy.poison}`, '#b78ae0', 28);
    burst(slot.x, GROUND_Y - 140 * slot.s, '#b78ae0', 10, 130);
    enemy.poison = Math.max(0, enemy.poison - 1);
    if (enemy.hp <= 0) killEnemy(enemy, slot.x, GROUND_Y - 170 * slot.s);
  }
  if (enemy.burn > 0 && !enemy.dead) {
    let burnDmg = enemy.burn;
    if (G.heroId === 'ivo') burnDmg += 2;
    if (hasRelic('kiln_heart')) burnDmg += 2;
    burnDmg += G.battle.powers.furnace * 3;
    enemy.hp -= burnDmg;
    G.stats.damageDealt += burnDmg;
    enemy.flashUntil = performance.now() + 180;
    floater(slot.x + 44, GROUND_Y - 230 * slot.s, `🔥 -${burnDmg}`, '#ff8a4c', 28);
    burst(slot.x, GROUND_Y - 140 * slot.s, '#ff8a4c', 12, 150);
    enemy.burn = Math.max(0, enemy.burn - 1);
    if (enemy.hp <= 0) killEnemy(enemy, slot.x, GROUND_Y - 170 * slot.s);
  }
}

function enemyAct(enemy) {
  const b = G.battle;
  const move = enemy.intent;
  enemy.lungeUntil = performance.now() + 340;
  if (move.kind === 'attack') {
    let per = move.dmg + enemy.strength;
    if (enemy.weak > 0) per = Math.floor(per * 0.75);
    for (let h = 0; h < move.hits; h++) {
      damageHero(per);
      if (b.thorns > 0 && !enemy.dead) {
        const slot = enemySlots(b.enemies.length)[b.enemies.indexOf(enemy)];
        damageEnemy(enemy, b.thorns, slot.x, GROUND_Y - 190 * slot.s);
      }
      if (G.hp <= 0) break;
    }
    say(`${enemy.name} attacks for ${per}${move.hits > 1 ? ` × ${move.hits}` : ''}.`);
  } else if (move.kind === 'defend') {
    enemy.block += move.block;
    const slot = enemySlots(b.enemies.length)[b.enemies.indexOf(enemy)];
    floater(slot.x, GROUND_Y - 250 * slot.s, `⛨ +${move.block}`, '#b8d9e8', 26);
    say(`${enemy.name} defends.`);
  } else if (move.kind === 'buff') {
    enemy.strength += move.strength;
    const slot = enemySlots(b.enemies.length)[b.enemies.indexOf(enemy)];
    floater(slot.x, GROUND_Y - 250 * slot.s, `▲ +${move.strength} Strength`, '#ffd76a', 24);
    say(`${enemy.name} grows stronger.`);
  } else if (move.kind === 'debuff') {
    b[move.what] += move.amount;
    floater(HERO_X, GROUND_Y - 285, `${move.what.toUpperCase()} ${move.amount}`, '#d9b8ff', 24);
    say(`${enemy.name} applies ${move.amount} ${move.what}.`);
  } else if (move.kind === 'charge') {
    const slot = enemySlots(b.enemies.length)[b.enemies.indexOf(enemy)];
    floater(slot.x, GROUND_Y - 260 * slot.s, '◉ CHARGING…', '#ff7a6b', 28);
    say(`${enemy.name} is charging a heavy blow — brace or kill it now.`);
  } else if (move.kind === 'curse') {
    b.discardPile.push(makeCardInstance('soot'));
    floater(HERO_X, GROUND_Y - 285, '✦ Soot in your discard', '#c8ccd4', 24);
    say(`${enemy.name} chokes your deck with Soot.`);
  }
  // The final boss enrages at half health, once.
  if (enemy.final && !enemy.phase2 && enemy.hp <= enemy.maxHp / 2 && !enemy.dead) {
    enemy.phase2 = true;
    enemy.strength += 3;
    banner('THE CANTOR SCREAMS WITHOUT SOUND', 1700);
    G.shake = 12;
  }
  rollIntent(enemy);
}

// End Turn: hand discards, statuses tick, enemies act on their intents.
export function endTurn(onDone) {
  const b = G.battle;
  if (!b || b.busy || b.over) return;
  b.busy = true;
  G.selectedCard = -1;
  b.discardPile.push(...b.hand);
  b.hand = [];
  const slots = enemySlots(b.enemies.length);
  let step = 0;
  const queue = [];
  b.enemies.forEach((e, i) => {
    if (e.dead) return;
    queue.push(() => tickStatuses(e, slots[i]));
    queue.push(() => { if (!e.dead && G.hp > 0) enemyAct(e); });
  });
  const advance = () => {
    if (checkBattleEnd()) { b.busy = false; onDone?.(); return; }
    if (step >= queue.length) {
      for (const e of b.enemies) { e.vuln = Math.max(0, e.vuln - 1); e.weak = Math.max(0, e.weak - 1); e.block = 0; }
      b.weak = Math.max(0, b.weak - 1);
      b.vuln = Math.max(0, b.vuln - 1);
      b.frail = Math.max(0, b.frail - 1);
      b.busy = false;
      beginPlayerTurn();
      onDone?.();
      return;
    }
    queue[step++]();
    setTimeout(advance, G.fastForward ? 30 : 430);
  };
  setTimeout(advance, G.fastForward ? 30 : 320);
}

// Returns true when the fight is decided; main.js routes the aftermath.
export function checkBattleEnd() {
  const b = G.battle;
  if (!b || b.over) return !!b?.over;
  if (G.hp <= 0) {
    G.hp = 0;
    b.over = true; b.won = false;
    sfx.defeat();
    return true;
  }
  if (b.enemies.every((e) => e.dead)) {
    b.over = true; b.won = true;
    G.stats.battlesWon++;
    if (b.kind === 'elite') G.stats.elitesSlain++;
    if (b.kind === 'boss') G.stats.bossesSlain++;
    sfx.victory();
    return true;
  }
  return false;
}
