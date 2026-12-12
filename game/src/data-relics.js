// Relics are the bells' small cousins: brass things that ring on their own,
// plus the bottled verses (potions) a climber carries up.

export const RELICS = {
  brass_key:    { name: 'Brass Belfry Key', icon: '⚷', color: '#e8b34b', text: 'Gain 12 Block at the start of every fight.' },
  rope_gloves:  { name: 'Rope Gloves', icon: '✋', color: '#c9a36a', text: 'Start every fight with 2 Resonance.' },
  cracked_chime:{ name: 'Cracked Chime', icon: '♪', color: '#ffd76a', text: 'Your Bell Toll deals +5 damage.' },
  kiln_heart:   { name: 'Kiln Heart', icon: '♥', color: '#ff8a4c', text: 'Burn ticks for +2.' },
  censer_chain: { name: 'Censer Chain', icon: '⛓', color: '#b78ae0', text: 'Poison you apply is +1.' },
  tide_pearl:   { name: 'Tide Pearl', icon: '●', color: '#7ae0d4', text: 'Heal 6 HP after elite and boss victories.' },
  deep_pockets: { name: 'Deep Pockets', icon: '◈', color: '#8ff0d2', text: 'Earn 40% more gold from victories.' },
  dawn_shard:   { name: 'Dawn Shard', icon: '◆', color: '#ffc46b', text: '+1 Energy on the first turn of every fight.' },
  choir_stall:  { name: 'Choir Stall', icon: '♫', color: '#d9b8ff', text: 'Draw 1 extra card on the first turn.' },
  iron_clapper: { name: 'Iron Clapper', icon: '♟', color: '#c8ccd4', text: 'Gain 2 Strength at the start of every fight.' },
  thorn_wreath: { name: 'Thorn Wreath', icon: '✿', color: '#4fc9a8', text: 'Start every fight with 3 Thorns.' },
  ninth_ribbon: { name: 'Ninth Ribbon', icon: '🎀', color: '#ff9ab8', text: '+10 Max HP. Heal 10 now.' },
  merchant_bell:{ name: "Merchant's Bell", icon: '🔔', color: '#e8b34b', text: 'Shop prices are 25% lower.' },
  echo_jar:     { name: 'Echo Jar', icon: '◍', color: '#8fa3e8', text: 'Resonance you gain is +1 per card.' },
};

export const POTIONS = {
  ember_flask: { name: 'Ember Flask', icon: '🔥', color: '#ff8a4c', text: 'Deal 14 damage to ALL enemies.', price: 42 },
  dawn_tonic:  { name: 'Dawn Tonic', icon: '☀', color: '#ffd76a', text: 'Heal 14 HP.', price: 48 },
  bell_oil:    { name: 'Bell Oil', icon: '♪', color: '#e8b34b', text: 'Gain 2 Energy and 3 Resonance.', price: 44 },
  smoke_bomb:  { name: 'Smoke Bomb', icon: '☁', color: '#b78ae0', text: 'Apply 3 Weak to ALL enemies. Gain 10 Block.', price: 46 },
};

export function unownedRelics(owned) {
  return Object.keys(RELICS).filter((id) => !owned.includes(id));
}
