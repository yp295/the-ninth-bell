// Every verse in Vesper: the card library, the three heroes, and how a
// card's numbers grow when it is upgraded at a rest site.
//
// Suits are the four ways to build a deck:
//   bell    — Resonance and the Bell Toll it feeds
//   glass   — Burn that keeps biting after the hit
//   incense — Poison and weakening smoke
//   guard   — Block, thorns, and outlasting the climb

export const SUITS = {
  bell:    { label: 'Bell',    color: '#e8b34b', deep: '#7a5210', glow: '#ffd76a' },
  glass:   { label: 'Glass',   color: '#ff8a4c', deep: '#7c3312', glow: '#ffc46b' },
  incense: { label: 'Incense', color: '#b78ae0', deep: '#4c2a72', glow: '#d9b8ff' },
  guard:   { label: 'Guard',   color: '#4fc9a8', deep: '#14532f', glow: '#8ff0d2' },
  curse:   { label: 'Curse',   color: '#8a8f98', deep: '#2c2f36', glow: '#c8ccd4' },
};

export const HEROES = [
  {
    id: 'mara', name: 'Mara the Bellkeeper', hp: 78, suit: 'bell',
    passiveName: 'Keeper of the Rope',
    passive: 'Resonance fills at 5, and her Bell Toll hits for +4.',
    story: 'She kept the eighth bell. When it went silent she took the rope down and climbed.',
    starter: ['tolling_blow', 'tolling_blow', 'tolling_blow', 'tolling_blow',
              'ward_verse', 'ward_verse', 'ward_verse', 'ward_verse', 'deep_breath', 'peal'],
  },
  {
    id: 'ivo', name: 'Ivo the Glassblower', hp: 72, suit: 'glass',
    passiveName: 'Kiln Blood',
    passive: 'Burn ticks for +2, and every fight starts with 2 Burn on all enemies.',
    story: 'His windows once held the whole sunrise. The Silencers took the light; he kept the fire.',
    starter: ['shard_toss', 'shard_toss', 'shard_toss', 'shard_toss',
              'ward_verse', 'ward_verse', 'ward_verse', 'ward_verse', 'kindle', 'molten_edge'],
  },
  {
    id: 'pell', name: 'Sister Pell', hp: 72, suit: 'incense',
    passiveName: 'Sweet Smoke',
    passive: 'Poison you apply is +1. Heal 3 HP after every victory.',
    story: 'She burned incense for the drowned until the smoke started answering back.',
    starter: ['censer_swing', 'censer_swing', 'censer_swing', 'censer_swing',
              'ward_verse', 'ward_verse', 'ward_verse', 'ward_verse', 'smoke_veil', 'venom_psalm'],
  },
];

// Effect fields combat.js understands: dmg, hits, block, draw, energy,
// poison, burn, vuln, weak, strength, thorns, heal, resonance, exhaust,
// all (hits every enemy), power (a named lasting effect), shatter
// (bonus damage per Burn on the target), echo (bonus while Resonance >= 3),
// stripBlock, selfBurn.
export const CARDS = {
  // ---- starter verses ----
  tolling_blow: { name: 'Tolling Blow', cost: 1, rarity: 'starter', type: 'attack', suit: 'bell', target: 'enemy', dmg: 7, flavor: 'One note, honestly struck.' },
  ward_verse:   { name: 'Ward Verse', cost: 1, rarity: 'starter', type: 'skill', suit: 'guard', target: 'self', block: 6, flavor: 'A wall made of listening.' },
  deep_breath:  { name: 'Deep Breath', cost: 0, rarity: 'starter', type: 'skill', suit: 'bell', target: 'self', draw: 1, resonance: 1, flavor: 'The bell breathes with you.' },
  peal:         { name: 'Peal', cost: 2, rarity: 'starter', type: 'attack', suit: 'bell', target: 'enemy', dmg: 13, resonance: 1, flavor: 'Every window in the nave answers.' },
  shard_toss:   { name: 'Shard Toss', cost: 1, rarity: 'starter', type: 'attack', suit: 'glass', target: 'enemy', dmg: 5, burn: 2, flavor: 'Still warm from the kiln.' },
  molten_edge:  { name: 'Molten Edge', cost: 1, rarity: 'starter', type: 'attack', suit: 'glass', target: 'enemy', dmg: 9, flavor: 'It has not decided to be solid.' },
  kindle:       { name: 'Kindle', cost: 0, rarity: 'starter', type: 'skill', suit: 'glass', target: 'enemy', burn: 3, exhaust: true, flavor: 'A beginning, not an end.' },
  censer_swing: { name: 'Censer Swing', cost: 1, rarity: 'starter', type: 'attack', suit: 'incense', target: 'enemy', dmg: 6, poison: 2, flavor: 'The smoke arrives before the brass.' },
  smoke_veil:   { name: 'Smoke Veil', cost: 1, rarity: 'starter', type: 'skill', suit: 'incense', target: 'enemy', block: 5, weak: 1, flavor: 'Hard to hit what you cannot see.' },
  venom_psalm:  { name: 'Venom Psalm', cost: 1, rarity: 'starter', type: 'skill', suit: 'incense', target: 'enemy', poison: 4, flavor: 'Sung low, remembered by the blood.' },

  // ---- common ----
  echo_strike:    { name: 'Echo Strike', cost: 1, rarity: 'common', type: 'attack', suit: 'bell', target: 'enemy', dmg: 6, echo: 4, flavor: 'It lands twice: once now, once remembered.' },
  chime_step:     { name: 'Chime Step', cost: 0, rarity: 'common', type: 'skill', suit: 'bell', target: 'self', block: 3, draw: 1, exhaust: true, flavor: 'Small bells, quick feet.' },
  resonant_guard: { name: 'Resonant Guard', cost: 1, rarity: 'common', type: 'skill', suit: 'guard', target: 'self', block: 7, resonance: 1, flavor: 'The shield hums back.' },
  shatter:        { name: 'Shatter', cost: 2, rarity: 'common', type: 'attack', suit: 'glass', target: 'enemy', dmg: 8, shatter: 2, flavor: 'Hot glass hates a sudden note.' },
  ash_ward:       { name: 'Ash Ward', cost: 1, rarity: 'common', type: 'skill', suit: 'glass', target: 'self', block: 8, draw: 1, flavor: 'What burned once can shelter you.' },
  pale_incense:   { name: 'Pale Incense', cost: 1, rarity: 'common', type: 'skill', suit: 'incense', target: 'enemy', weak: 2, vuln: 1, flavor: 'Their arms forget their strength.' },
  censer_guard:   { name: 'Censer Guard', cost: 1, rarity: 'common', type: 'skill', suit: 'incense', target: 'enemy', block: 6, poison: 2, flavor: 'Guard the smoke; the smoke guards you.' },
  iron_verse:     { name: 'Iron Verse', cost: 1, rarity: 'common', type: 'skill', suit: 'guard', target: 'self', block: 9, flavor: 'Recited through clenched teeth.' },
  counter_chime:  { name: 'Counter-Chime', cost: 1, rarity: 'common', type: 'skill', suit: 'guard', target: 'self', block: 6, thorns: 3, flavor: 'Strike it and it strikes back in tune.' },
  second_wind:    { name: 'Second Wind', cost: 1, rarity: 'common', type: 'skill', suit: 'guard', target: 'self', heal: 5, exhaust: true, flavor: 'The climb is long. Breathe anyway.' },
  double_toll:    { name: 'Double Toll', cost: 1, rarity: 'common', type: 'attack', suit: 'bell', target: 'enemy', dmg: 4, hits: 2, resonance: 1, flavor: 'Two notes, one rope.' },
  creeping_dread: { name: 'Creeping Dread', cost: 1, rarity: 'common', type: 'skill', suit: 'incense', target: 'enemy', vuln: 2, poison: 2, flavor: 'It knows your name now.' },

  // ---- uncommon ----
  bell_ringer:    { name: 'Bell-Ringer', cost: 1, rarity: 'uncommon', type: 'power', suit: 'bell', target: 'self', power: 'ringer', flavor: 'Every verse rings a little longer.' },
  grand_peal:     { name: 'Grand Peal', cost: 2, rarity: 'uncommon', type: 'attack', suit: 'bell', target: 'all', dmg: 10, all: true, resonance: 2, flavor: 'The whole district turns its head.' },
  stained_lance:  { name: 'Stained Lance', cost: 2, rarity: 'uncommon', type: 'attack', suit: 'glass', target: 'enemy', dmg: 14, burn: 3, flavor: 'A sunrise, sharpened.' },
  furnace_heart:  { name: 'Furnace Heart', cost: 1, rarity: 'uncommon', type: 'power', suit: 'glass', target: 'self', power: 'furnace', flavor: 'It beats in orange.' },
  plague_censer:  { name: 'Plague Censer', cost: 2, rarity: 'uncommon', type: 'skill', suit: 'incense', target: 'all', poison: 6, all: true, flavor: 'One censer for the whole congregation.' },
  sweet_smoke:    { name: 'Sweet Smoke', cost: 1, rarity: 'uncommon', type: 'skill', suit: 'incense', target: 'all', draw: 2, weak: 1, all: true, flavor: 'Everyone slows down but you.' },
  bulwark_verse:  { name: 'Bulwark Verse', cost: 2, rarity: 'uncommon', type: 'skill', suit: 'guard', target: 'self', block: 16, flavor: 'The cathedral stands behind this line.' },
  thorn_choir:    { name: 'Thorn Choir', cost: 1, rarity: 'uncommon', type: 'power', suit: 'guard', target: 'self', power: 'thorns', flavor: 'They sing only when struck.' },
  quick_verse:    { name: 'Quick Verse', cost: 0, rarity: 'uncommon', type: 'skill', suit: 'bell', target: 'self', draw: 2, exhaust: true, flavor: 'Said fast, meant fully.' },
  glass_rain:     { name: 'Glass Rain', cost: 2, rarity: 'uncommon', type: 'attack', suit: 'glass', target: 'all', dmg: 5, burn: 2, all: true, flavor: 'The roof remembers the storm.' },
  silence_breaker:{ name: 'Silence Breaker', cost: 1, rarity: 'uncommon', type: 'attack', suit: 'bell', target: 'enemy', dmg: 8, stripBlock: true, vuln: 2, flavor: 'No wall keeps out a bell.' },
  hymn_of_hands:  { name: 'Hymn of Hands', cost: 1, rarity: 'uncommon', type: 'skill', suit: 'guard', target: 'self', strength: 2, flavor: 'Many hands. One rope.' },

  // ---- rare ----
  ninth_note:     { name: 'The Ninth Note', cost: 3, rarity: 'rare', type: 'attack', suit: 'bell', target: 'enemy', dmg: 24, resonance: 3, flavor: 'No one alive has heard it. Yet.' },
  cathedral_echo: { name: 'Cathedral Echo', cost: 2, rarity: 'rare', type: 'power', suit: 'bell', target: 'self', power: 'echo', flavor: 'The building itself joins the choir.' },
  sun_in_glass:   { name: 'Sun in Glass', cost: 3, rarity: 'rare', type: 'attack', suit: 'glass', target: 'all', dmg: 16, burn: 4, all: true, exhaust: true, flavor: 'Hold it up. Watch them flinch.' },
  mother_of_smoke:{ name: 'Mother of Smoke', cost: 2, rarity: 'rare', type: 'power', suit: 'incense', target: 'all', poison: 5, all: true, power: 'mother', flavor: 'She has buried better than you.' },
  last_ward:      { name: 'The Last Ward', cost: 2, rarity: 'rare', type: 'skill', suit: 'guard', target: 'self', block: 20, draw: 2, flavor: 'The final line of the final psalm.' },
  thousand_shards:{ name: 'Thousand Shards', cost: 2, rarity: 'rare', type: 'attack', suit: 'glass', target: 'enemy', dmg: 3, hits: 4, burn: 1, flavor: 'Count them. You cannot.' },
  breath_of_dawn: { name: 'Breath of Dawn', cost: 2, rarity: 'rare', type: 'skill', suit: 'bell', target: 'self', heal: 9, energy: 1, draw: 1, exhaust: true, flavor: 'Morning, borrowed early.' },
  choir_unbound:  { name: 'Choir Unbound', cost: 2, rarity: 'rare', type: 'skill', suit: 'bell', target: 'self', energy: 2, draw: 2, resonance: 2, flavor: 'Every throat in Vesper, at once.' },

  // ---- afflictions ----
  muffled: { name: 'Muffled', cost: -1, rarity: 'curse', type: 'curse', suit: 'curse', target: 'none', unplayable: true, flavor: 'A hand over the bell. It takes a whole verse to shake off.' },
  soot:    { name: 'Soot', cost: -1, rarity: 'curse', type: 'curse', suit: 'curse', target: 'none', unplayable: true, exhaust: true, flavor: 'It chokes the note before it sounds.' },
};

export const POWER_TEXT = {
  ringer: 'Power: +1 Resonance per card.',
  furnace: 'Power: Burn ticks +3.',
  thorns: 'Power: gain 4 Thorns.',
  echo: 'Power: Bell Toll +8 dmg.',
  mother: 'Power: Poison applied +2.',
};

// Numbers as played, upgraded or not. Upgrades deepen the card's main verb.
export function cardStats(id, upgraded) {
  const def = CARDS[id];
  const s = { ...def };
  if (!upgraded) return s;
  if (s.dmg) s.dmg += s.hits > 1 ? 1 : 3;
  if (s.block) s.block += 3;
  if (s.poison) s.poison += 2;
  if (s.burn) s.burn += 1;
  if (s.heal) s.heal += 3;
  if (s.draw && !s.dmg && !s.block) s.draw += 1;
  if (s.weak) s.weak += 1;
  if (s.vuln) s.vuln += 1;
  if (s.thorns) s.thorns += 2;
  if (s.strength) s.strength += 1;
  if (s.echo) s.echo += 2;
  if (s.cost >= 3) s.cost -= 1;
  return s;
}

// The rules text on the card face, built from the same numbers combat uses.
export function describeCard(id, upgraded) {
  const s = cardStats(id, upgraded);
  if (s.unplayable) return ['Unplayable.', s.exhaust ? 'Exhaust.' : ''];
  const lines = [];
  if (s.dmg) lines.push(`Deal ${s.dmg}${s.hits > 1 ? ` × ${s.hits}` : ''} damage${s.all ? ' to ALL' : ''}.`);
  if (s.shatter) lines.push(`+${s.shatter} per Burn on target.`);
  if (s.echo) lines.push(`+${s.echo} if Resonance ≥ 3.`);
  if (s.stripBlock) lines.push('Remove their Block.');
  if (s.block) lines.push(`Gain ${s.block} Block.`);
  if (s.poison) lines.push(`Apply ${s.poison} Poison${s.all ? ' to ALL' : ''}.`);
  if (s.burn) lines.push(`Apply ${s.burn} Burn${s.all ? ' to ALL' : ''}.`);
  if (s.weak) lines.push(`Apply ${s.weak} Weak${s.all ? ' to ALL' : ''}.`);
  if (s.vuln) lines.push(`Apply ${s.vuln} Vulnerable.`);
  if (s.strength) lines.push(`Gain ${s.strength} Strength.`);
  if (s.thorns) lines.push(`Gain ${s.thorns} Thorns.`);
  if (s.heal) lines.push(`Heal ${s.heal} HP.`);
  if (s.energy) lines.push(`Gain ${s.energy} Energy.`);
  if (s.draw) lines.push(`Draw ${s.draw}.`);
  if (s.resonance) lines.push(`+${s.resonance} Resonance.`);
  if (s.power) lines.push(POWER_TEXT[s.power]);
  if (s.exhaust) lines.push('Exhaust.');
  return lines;
}

export function rewardPool(rng, heroSuit, eliteBonus = 0) {
  const rollRarity = () => {
    const r = rng.next();
    if (r < 0.06 + eliteBonus) return 'rare';
    if (r < 0.38 + eliteBonus) return 'uncommon';
    return 'common';
  };
  const chosen = [];
  let guard = 0;
  while (chosen.length < 3 && guard++ < 60) {
    const rarity = rollRarity();
    const pool = Object.keys(CARDS).filter((id) =>
      CARDS[id].rarity === rarity && !chosen.includes(id));
    // Lean toward the hero's suit so a build can actually form.
    const suited = pool.filter((id) => CARDS[id].suit === heroSuit);
    const id = (suited.length && rng.chance(0.45)) ? rng.pick(suited) : rng.pick(pool);
    if (id) chosen.push(id);
  }
  return chosen;
}
