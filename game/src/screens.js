// Everything that happens between fights: rewards, the merchant, rest
// sites, strange events, treasure, and the end of a run.

import { G, banner, hasRelic, makeCardInstance, runScore, say } from './state.js';
import { CARDS, HEROES, rewardPool } from './data-cards.js';
import { POTIONS, RELICS, unownedRelics } from './data-relics.js';
import { advanceAct } from './run-map.js';
import { sfx } from './sound.js';

export function heroDef() {
  return HEROES.find((h) => h.id === G.heroId);
}

export function gainGold(amount) {
  G.gold += amount;
  G.stats.goldEarned += amount;
  sfx.coin();
}

export function healHero(amount) {
  const healed = Math.min(G.maxHp - G.hp, amount);
  G.hp += healed;
  return healed;
}

export function gainRelic(id) {
  if (!id || G.relics.includes(id)) return;
  G.relics.push(id);
  if (id === 'ninth_ribbon') { G.maxHp += 10; healHero(10); }
  banner(`Relic: ${RELICS[id].name}`, 1500);
  say(`Gained relic ${RELICS[id].name}: ${RELICS[id].text}`);
}

function randomRelicChoices(n) {
  return G.rng.shuffle(unownedRelics(G.relics)).slice(0, n);
}

// After a victory: gold, a choice of verses, and for elites/bosses a relic.
export function openReward(kind) {
  const base = kind === 'boss' ? G.rng.range(70, 95)
    : kind === 'elite' ? G.rng.range(38, 55) : G.rng.range(18, 32);
  const gold = Math.round(base * (hasRelic('deep_pockets') ? 1.4 : 1));
  gainGold(gold);
  if (G.heroId === 'pell') healHero(3);
  if ((kind === 'elite' || kind === 'boss') && hasRelic('tide_pearl')) healHero(6);
  G.reward = {
    kind, gold,
    cards: rewardPool(G.rng, heroDef().suit, kind === 'elite' ? 0.08 : kind === 'boss' ? 0.14 : 0),
    relicChoices: kind === 'battle' ? null : randomRelicChoices(3),
    pickedCard: false, pickedRelic: kind === 'battle',
  };
  G.screen = 'reward';
  say(`Victory. +${gold} gold. Choose a verse${kind === 'battle' ? '' : ' and a relic'}.`);
}

export function pickRewardCard(index) {
  const r = G.reward;
  if (!r || r.pickedCard) return;
  const id = r.cards[index];
  if (id) {
    G.deck.push(makeCardInstance(id));
    say(`${CARDS[id].name} joins your deck (${G.deck.length} cards).`);
  }
  r.pickedCard = true;
  maybeLeaveReward();
}

export function skipRewardCard() {
  if (G.reward) { G.reward.pickedCard = true; maybeLeaveReward(); }
}

export function pickRewardRelic(index) {
  const r = G.reward;
  if (!r || r.pickedRelic || !r.relicChoices) return;
  gainRelic(r.relicChoices[index]);
  r.pickedRelic = true;
  maybeLeaveReward();
}

function maybeLeaveReward() {
  const r = G.reward;
  if (!r.pickedCard || !r.pickedRelic) return;
  const kind = r.kind;
  G.reward = null;
  if (kind === 'boss') {
    if (G.act >= 3) { finishRun(true); return; }
    healHero(Math.round(G.maxHp * 0.25));
    banner(`District ${G.act} silenced no more`, 1800);
    advanceAct();
  } else {
    G.screen = 'map';
  }
}

export function openTreasure() {
  G.reward = {
    kind: 'treasure', gold: 0, cards: [], pickedCard: true,
    relicChoices: randomRelicChoices(3), pickedRelic: false,
  };
  G.screen = 'reward';
  say('A drowned strongbox. Choose a relic.');
}

// ---- the merchant ----
export function openShop() {
  const discount = hasRelic('merchant_bell') ? 0.75 : 1;
  const price = (base) => Math.round(base * discount);
  const cardPrice = { common: 52, uncommon: 78, rare: 128 };
  G.shop = {
    cards: rewardPool(G.rng, heroDef().suit, 0.1).concat(rewardPool(G.rng, heroDef().suit, 0.04))
      .slice(0, 4).map((id) => ({ id, price: price(cardPrice[CARDS[id].rarity] || 60), sold: false })),
    relics: randomRelicChoices(2).map((id) => ({ id, price: price(150), sold: false })),
    potions: G.rng.shuffle(Object.keys(POTIONS)).slice(0, 2)
      .map((id) => ({ id, price: price(POTIONS[id].price), sold: false })),
    removePrice: price(75),
    removed: false,
  };
  G.removeMode = false;
  G.screen = 'shop';
  say('The merchant rings a tiny bell. Everything is for sale; nothing is cheap.');
}

export function buyShopItem(section, index) {
  const shop = G.shop;
  const item = shop?.[section]?.[index];
  if (!item || item.sold) return false;
  if (G.gold < item.price) { say('Not enough gold.'); return false; }
  if (section === 'potions' && G.potions.length >= 3) { say('Your potion belt is full (3).'); return false; }
  G.gold -= item.price;
  item.sold = true;
  if (section === 'cards') { G.deck.push(makeCardInstance(item.id)); say(`Bought ${CARDS[item.id].name}.`); }
  if (section === 'relics') gainRelic(item.id);
  if (section === 'potions') { G.potions.push(item.id); say(`Bought ${POTIONS[item.id].name}.`); }
  sfx.coin();
  return true;
}

export function removeCardAt(deckIndex) {
  const shop = G.shop;
  if (!shop || shop.removed || G.gold < shop.removePrice) return false;
  const [gone] = G.deck.splice(deckIndex, 1);
  if (!gone) return false;
  G.gold -= shop.removePrice;
  shop.removed = true;
  G.removeMode = false;
  say(`The merchant un-rings ${CARDS[gone.id].name} from your deck.`);
  return true;
}

// ---- rest sites ----
export function openRest() {
  G.restMode = 'choose';
  G.screen = 'rest';
  say('A dry alcove, a small fire. Rest, or sharpen a verse.');
}

export function restHeal() {
  const healed = healHero(Math.round(G.maxHp * 0.3));
  say(`You rest and recover ${healed} HP.`);
  G.screen = 'map';
}

export function restUpgrade(deckIndex) {
  const inst = G.deck[deckIndex];
  if (!inst || inst.upgraded) return false;
  inst.upgraded = true;
  say(`${CARDS[inst.id].name} is upgraded.`);
  sfx.victory();
  G.screen = 'map';
  return true;
}

// ---- events: the city talks back ----
export const EVENTS = [
  {
    id: 'flooded_choir', title: 'The Flooded Choir',
    body: 'Statues stand in black water, mouths open mid-hymn. One holds a verse above the flood. The water around her ankles is very still, and very deep.',
    choices: [
      { label: 'Wade in and take the verse', detail: 'Gain a random uncommon card. Lose 7 HP.', apply() {
        const pool = Object.keys(CARDS).filter((id) => CARDS[id].rarity === 'uncommon');
        const id = G.rng.pick(pool);
        G.deck.push(makeCardInstance(id)); G.hp = Math.max(1, G.hp - 7);
        return `You take ${CARDS[id].name}. The water takes its tithe.`;
      } },
      { label: 'Sing the harmony from the bank', detail: 'Heal 10 HP.', apply() { return `The statues seem to lean closer. You heal ${healHero(10)} HP.`; } },
      { label: 'Leave them to their hymn', detail: 'Nothing happens.', apply: () => 'You climb on, dry and unblessed.' },
    ],
  },
  {
    id: 'bell_foundry', title: 'The Cold Foundry',
    body: 'A foundry that cast bells for a hundred years. One mould is still warm. Whatever was poured into it never cooled — and never rang.',
    choices: [
      { label: 'Strike the mould', detail: 'Gain a relic. Add Muffled to your deck.', apply() {
        const id = G.rng.pick(unownedRelics(G.relics));
        if (id) gainRelic(id);
        G.deck.push(makeCardInstance('muffled'));
        return 'Something brass and wonderful falls out. So does a silence that follows you.';
      } },
      { label: 'Melt down your spare verses', detail: 'Remove a random card. Gain 60 gold.', apply() {
        if (G.deck.length > 5) {
          const i = G.rng.range(0, G.deck.length - 1);
          const [gone] = G.deck.splice(i, 1);
          gainGold(60);
          return `${CARDS[gone.id].name} melts into 60 gold.`;
        }
        return 'Your deck is too thin to spare anything.';
      } },
    ],
  },
  {
    id: 'rope_seller', title: 'The Rope Seller',
    body: 'An old woman braids rope from hair, wire and prayer. "For the belfry," she says, "you will want a longer life, or a shorter deck."',
    choices: [
      { label: 'Buy a longer life — 55 gold', detail: '+8 Max HP.', apply() {
        if (G.gold < 55) return 'She shakes her head at your purse.';
        G.gold -= 55; G.maxHp += 8; healHero(8);
        return 'The rope is warm. Your heart beats slower, longer.';
      } },
      { label: 'Buy a shorter deck — 45 gold', detail: 'Remove a random starter card.', apply() {
        if (G.gold < 45) return 'She shakes her head at your purse.';
        const i = G.deck.findIndex((c) => CARDS[c.id].rarity === 'starter');
        if (i < 0) return 'No starter verses left to cut.';
        G.gold -= 45;
        const [gone] = G.deck.splice(i, 1);
        return `${CARDS[gone.id].name} is cut away. The deck breathes easier.`;
      } },
      { label: 'Ask about the ninth bell', detail: 'Hear her answer. Gain 25 gold of pity.', apply() {
        gainGold(25);
        return '"It rings for whoever climbs honest," she says, and presses coins on you like a grandmother.';
      } },
    ],
  },
  {
    id: 'stained_window', title: 'The Unbroken Window',
    body: 'One stained-glass window survived the flood whole: a sunrise in orange and gold. A loose shard glows at its heart, humming faintly.',
    choices: [
      { label: 'Take the glowing shard', detail: 'Gain Sun in Glass. Lose 5 HP.', apply() {
        G.deck.push(makeCardInstance('sun_in_glass'));
        G.hp = Math.max(1, G.hp - 5);
        return 'It cuts your palm and lights your whole deck.';
      } },
      { label: 'Study the sunrise', detail: 'Upgrade a random card.', apply() {
        const pool = G.deck.filter((c) => !c.upgraded);
        if (!pool.length) return 'Every verse already shines.';
        const inst = G.rng.pick(pool);
        inst.upgraded = true;
        return `${CARDS[inst.id].name} catches the light and deepens.`;
      } },
    ],
  },
  {
    id: 'drowned_vault', title: 'The Drowned Vault',
    body: 'A vault door, ajar. Inside: offering bowls of gold, and something breathing slowly in the dark between them.',
    choices: [
      { label: 'Fill your pockets quietly', detail: 'Gain 45 gold.', apply() { gainGold(45); return 'You leave richer. The breathing does not follow. Probably.'; } },
      { label: 'Fill everything you own', detail: 'Gain 110 gold. Lose 12 HP.', apply() {
        gainGold(110); G.hp = Math.max(1, G.hp - 12);
        return 'It follows you exactly one corridor. That is enough.';
      } },
      { label: 'Close the door gently', detail: 'Heal 6 HP.', apply() { return `Some doors are mercy. You heal ${healHero(6)} HP.`; } },
    ],
  },
  {
    id: 'silent_procession', title: 'The Silent Procession',
    body: 'Hooded figures carry a bell wrapped in cloth, mouths sewn in silver thread. They stop. One turns its mask toward you, waiting.',
    choices: [
      { label: 'Ring your smallest chime', detail: 'Fight an elite next room? No — gain a potion and 30 gold.', apply() {
        if (G.potions.length < 3) G.potions.push(G.rng.pick(Object.keys(POTIONS)));
        gainGold(30);
        return 'The procession bows, one by one, like wheat. They leave gifts.';
      } },
      { label: 'Bow your head and pass', detail: 'Nothing happens.', apply: () => 'You pass in silence. It feels like losing something small.' },
      { label: 'Cut the cloth from their bell', detail: 'Gain a rare card. Add Muffled to your deck.', apply() {
        const pool = Object.keys(CARDS).filter((id) => CARDS[id].rarity === 'rare');
        const id = G.rng.pick(pool);
        G.deck.push(makeCardInstance(id));
        G.deck.push(makeCardInstance('muffled'));
        return `Their bell screams once — ${CARDS[id].name} — then the cloth is on you.`;
      } },
    ],
  },
];

export function openEvent() {
  G.event = { def: G.rng.pick(EVENTS), result: null };
  G.screen = 'event';
  say(G.event.def.title);
}

export function chooseEvent(index) {
  const ev = G.event;
  if (!ev || ev.result) return;
  ev.result = ev.def.choices[index].apply();
  say(ev.result);
}

export function leaveEvent() {
  G.event = null;
  G.screen = 'map';
}

export function finishRun(won) {
  G.summary = {
    won,
    score: runScore() + (won ? 1000 : 0),
    act: G.act,
    minutes: Math.max(1, Math.round((Date.now() - G.stats.startedAt) / 60000)),
  };
  G.screen = 'summary';
  if (won) { sfx.dawn(); banner('🔔 THE NINTH BELL RINGS', 3000); }
  say(won ? 'The ninth bell rings over Vesper. Dawn, at last.' : 'The climb ends. The bells keep your name.');
}
