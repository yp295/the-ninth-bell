// The one mutable game state, plus the little stage effects every screen shares.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const G = {
  screen: 'title',        // title | map | battle | reward | shop | rest | event | summary
  seed: 1,
  rng: null,
  heroId: 'mara',
  hp: 78, maxHp: 78, gold: 99,
  deck: [],               // card instances {uid, id, upgraded}
  relics: [],             // relic ids
  potions: [],            // potion ids, at most 3
  act: 1,
  map: null,              // {rows: [[node]], boss, currentId, visited:Set}
  battle: null,
  reward: null,           // {gold, cards:[ids], relicChoices:[ids]|null, after}
  shop: null,
  event: null,
  restMode: 'choose',     // choose | upgrade
  deckView: false,        // overlay listing the whole deck
  removeMode: false,      // shop card-removal picker
  hover: null,            // {kind, index} under the mouse
  selectedCard: -1,       // hand index waiting for a target
  floaters: [],           // rising damage / heal numbers
  particles: [],
  rings: [],              // expanding bell-toll rings
  ghosts: [],             // cards flying to their target
  shake: 0,
  banner: '', bannerUntil: 0,
  log: [],
  stats: null,
  muted: false,
  showHelp: false,
  summary: null,
  time: 0,
};

let uidCounter = 1;
export function makeCardInstance(id, upgraded = false) {
  return { uid: uidCounter++, id, upgraded };
}

export function freshStats() {
  return {
    floorsCleared: 0, battlesWon: 0, elitesSlain: 0, bossesSlain: 0,
    cardsPlayed: 0, damageDealt: 0, damageTaken: 0, tollsRung: 0,
    goldEarned: 0, turnsTaken: 0, startedAt: Date.now(),
  };
}

export function say(text) {
  G.log.unshift(text);
  if (G.log.length > 6) G.log.pop();
  const el = document.getElementById('status');
  if (el) el.textContent = text;
}

export function banner(text, ms = 1600) {
  G.banner = text;
  G.bannerUntil = performance.now() + ms;
}

export function floater(x, y, text, color = '#ffd76a', size = 30) {
  G.floaters.push({ x, y, text, color, size, born: performance.now(), life: 1150 });
}

export function burst(x, y, color, count = 16, speed = 190) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.3 + Math.random() * 0.9);
    G.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      born: performance.now(), life: 550 + Math.random() * 500,
      color, size: 2 + Math.random() * 4,
    });
  }
}

export function bellRing(x, y, color = '#ffd76a') {
  G.rings.push({ x, y, born: performance.now(), life: 900, color });
}

export function hasRelic(id) { return G.relics.includes(id); }

export function runScore() {
  const s = G.stats;
  if (!s) return 0;
  return s.floorsCleared * 100 + s.elitesSlain * 150 + s.bossesSlain * 500
    + s.tollsRung * 25 + G.gold + Math.max(0, G.hp) * 5 + G.deck.length * 10;
}
