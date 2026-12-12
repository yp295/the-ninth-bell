// The screens between fights — and the two that bookend a run:
// choosing who climbs, and hearing (or not hearing) the ninth bell.

import { G, VIEW_W, VIEW_H, runScore } from './state.js';
import { CARDS, HEROES, SUITS } from './data-cards.js';
import { POTIONS, RELICS } from './data-relics.js';
import { drawBackdrop, drawBellShape, drawHero, hexA } from './art.js';
import { button, drawCard, hpBar, panel, roundRect, wrapText } from './render-cards.js';
import { drawTopBar } from './render-battle.js';
import { heroDef } from './screens.js';

export const heroCardRect = (i) => ({ x: 150 + i * 345, y: 238, w: 310, h: 400 });
export const HELP_BUTTON = { x: VIEW_W / 2 - 130, y: 660, w: 260, h: 46 };
export const rewardCardPos = (i, n = 3) => ({ cx: VIEW_W / 2 + (i - (n - 1) / 2) * 230, cy: 392 });
export const rewardRelicRect = (i, n = 3) => ({ x: VIEW_W / 2 + (i - (n - 1) / 2) * 300 - 140, y: 300, w: 280, h: 150 });
export const SKIP_BUTTON = { x: VIEW_W / 2 - 110, y: 632, w: 220, h: 52 };
export const shopCardPos = (i) => ({ cx: 205 + i * 215, cy: 330 });
export const shopRelicRect = (i) => ({ x: 1010, y: 196 + i * 128, w: 238, h: 112 });
export const shopPotionRect = (i) => ({ x: 150 + i * 300, y: 560, w: 280, h: 74 });
export const REMOVE_BUTTON = { x: 790, y: 560, w: 220, h: 74 };
export const LEAVE_BUTTON = { x: 1030, y: 560, w: 200, h: 74 };
export const REST_HEAL = { x: 250, y: 400, w: 340, h: 170 };
export const REST_UPGRADE = { x: 690, y: 400, w: 340, h: 170 };
export const eventChoiceRect = (i) => ({ x: 340, y: 372 + i * 92, w: 600, h: 78 });
export const CONTINUE_BUTTON = { x: VIEW_W / 2 - 140, y: 600, w: 280, h: 58 };
export const AGAIN_BUTTON = { x: VIEW_W / 2 - 150, y: 618, w: 300, h: 58 };
export const deckGridPos = (i) => ({ cx: 150 + (i % 7) * 164, cy: 238 + Math.floor(i / 7) * 196 });

function screenTitle(c, text, sub) {
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#ffd76a';
  c.font = '800 46px Georgia, serif';
  c.shadowColor = 'rgba(0,0,0,0.9)';
  c.shadowBlur = 8;
  c.fillText(text, VIEW_W / 2, 116);
  c.shadowBlur = 0;
  if (sub) {
    c.fillStyle = '#d8e6f0';
    c.font = 'italic 19px Georgia, serif';
    c.fillText(sub, VIEW_W / 2, 158);
  }
  c.textAlign = 'left';
}

export function drawTitle(c, time) {
  drawBackdrop(c, 3, time);
  c.fillStyle = 'rgba(5,10,18,0.45)';
  c.fillRect(0, 0, VIEW_W, VIEW_H);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  drawBellShape(c, VIEW_W / 2, 58, 74, '#ffd76a');
  c.fillStyle = '#ffd76a';
  c.font = '800 64px Georgia, serif';
  c.shadowColor = 'rgba(0,0,0,0.95)';
  c.shadowBlur = 10;
  c.fillText('THE NINTH BELL', VIEW_W / 2, 140);
  c.shadowBlur = 0;
  c.fillStyle = '#f4ecd8';
  c.font = 'italic 20px Georgia, serif';
  c.fillText('Eight bells of Vesper were silenced. Climb three drowned districts, build a deck of verses, ring the ninth.', VIEW_W / 2, 186);
  c.font = '700 19px system-ui, sans-serif';
  c.fillStyle = '#8fd0ff';
  c.fillText('Choose who climbs:', VIEW_W / 2, 220);
  c.textAlign = 'left';

  HEROES.forEach((hero, i) => {
    const r = heroCardRect(i);
    const hot = G.hover?.kind === 'hero' && G.hover.index === i;
    const suit = SUITS[hero.suit];
    panel(c, r.x, r.y, r.w, r.h, hot ? 'rgba(24,42,58,0.96)' : 'rgba(10,20,30,0.9)',
      hot ? suit.glow : hexA(suit.color, 0.65));
    drawHero(c, hero.id, r.x + r.w / 2, r.y + 196, 0.86, time);
    c.textAlign = 'center';
    c.fillStyle = '#ffffff';
    c.font = '700 24px Georgia, serif';
    c.fillText(hero.name, r.x + r.w / 2, r.y + 226);
    c.fillStyle = suit.glow;
    c.font = '800 15px system-ui, sans-serif';
    c.fillText(`${suit.label.toUpperCase()} DECK · ♥ ${hero.hp} HP`, r.x + r.w / 2, r.y + 254);
    c.fillStyle = '#ffd76a';
    c.font = '700 16px Georgia, serif';
    c.fillText(hero.passiveName, r.x + r.w / 2, r.y + 282);
    c.fillStyle = '#d8e6f0';
    c.font = '500 15px system-ui, sans-serif';
    wrapText(c, hero.passive, r.x + r.w / 2, r.y + 306, r.w - 44, 20, 3);
    c.fillStyle = 'rgba(216,230,240,0.72)';
    c.font = 'italic 14px Georgia, serif';
    wrapText(c, hero.story, r.x + r.w / 2, r.y + 362, r.w - 44, 18, 2);
    c.textAlign = 'left';
  });

  button(c, HELP_BUTTON.x, HELP_BUTTON.y, HELP_BUTTON.w, HELP_BUTTON.h,
    G.showHelp ? 'Close help' : 'How to play', { hot: G.hover?.kind === 'help' });

  if (G.showHelp) {
    panel(c, 240, 120, 800, 520, 'rgba(6,14,22,0.97)');
    c.fillStyle = '#ffd76a';
    c.font = '800 30px Georgia, serif';
    c.textAlign = 'center';
    c.fillText('How to climb', VIEW_W / 2, 164);
    c.textAlign = 'left';
    c.fillStyle = '#e8f0f6';
    c.font = '500 18px system-ui, sans-serif';
    const lines = [
      '🗺  Pick a glowing room on the map. Roads branch; every road ends at a boss.',
      '🂠  In a fight you draw 5 verses. Click a card to play it (or press 1–9).',
      '🎯  Attack verses ask for a target — click the enemy. Esc cancels.',
      '🔵  Cards cost Energy (the blue orb). You refill to 3 each turn.',
      '⚔  The bubble over an enemy is its intent: what it will do after your turn.',
      '🔔  Every verse rings Resonance. Fill the bells and the BELL TOLLS:',
      '      heavy damage to all enemies + Block. Bell verses ring faster.',
      '☠🔥  Poison and Burn keep hurting at the start of the enemy turn.',
      '⛨  Block soaks damage, then fades. Weak/Vulnerable/Frail bend the numbers.',
      '◈  Win fights for gold and a choice of 1 verse from 3. Build a plan:',
      '      Bell tolls, Glass burn, Incense poison, or Guard thorns.',
      '♛  Elites and bosses drop relics. Shops sell verses; rests heal or upgrade.',
      '⌨  Space/E ends the turn · D views your deck · M mutes · 1–9 play cards.',
    ];
    lines.forEach((line, i) => c.fillText(line, 300, 212 + i * 31));
  }
}

export function drawReward(c, time) {
  drawBackdrop(c, G.act, time);
  c.fillStyle = 'rgba(5,10,18,0.6)';
  c.fillRect(0, 56, VIEW_W, VIEW_H - 56);
  drawTopBar(c);
  const r = G.reward;
  const titles = {
    battle: ['VICTORY', `+${r.gold} gold. Choose a verse for your deck — or skip to keep it lean.`],
    elite: ['ELITE SLAIN', `+${r.gold} gold. Choose a verse and a relic.`],
    boss: ['DISTRICT BOSS SLAIN', `+${r.gold} gold. Choose a verse and a relic. The way up opens.`],
    treasure: ['A DROWNED STRONGBOX', 'Choose a relic.'],
  };
  const [title, sub] = titles[r.kind] || titles.battle;
  screenTitle(c, title, sub);

  if (!r.pickedCard && r.cards.length) {
    r.cards.forEach((id, i) => {
      const pos = rewardCardPos(i, r.cards.length);
      const hot = G.hover?.kind === 'rewardCard' && G.hover.index === i;
      drawCard(c, { uid: 0, id, upgraded: false }, pos.cx, pos.cy - (hot ? 16 : 0),
        { scale: hot ? 1.18 : 1.08, hot });
      c.textAlign = 'center';
      c.fillStyle = 'rgba(216,230,240,0.85)';
      c.font = 'italic 14.5px Georgia, serif';
      wrapText(c, CARDS[id].flavor, pos.cx, pos.cy + 150, 210, 18, 2);
      c.textAlign = 'left';
    });
    button(c, SKIP_BUTTON.x, SKIP_BUTTON.y, SKIP_BUTTON.w, SKIP_BUTTON.h,
      'Skip verse', { hot: G.hover?.kind === 'skip' });
  } else if (!r.pickedRelic && r.relicChoices) {
    r.relicChoices.forEach((id, i) => {
      const rect = rewardRelicRect(i, r.relicChoices.length);
      const hot = G.hover?.kind === 'rewardRelic' && G.hover.index === i;
      panel(c, rect.x, rect.y + 60, rect.w, rect.h,
        hot ? 'rgba(36,48,28,0.96)' : 'rgba(10,20,30,0.92)', RELICS[id].color);
      c.textAlign = 'center';
      c.font = '52px system-ui, sans-serif';
      c.fillText(RELICS[id].icon, rect.x + rect.w / 2, rect.y + 116);
      c.fillStyle = '#ffffff';
      c.font = '700 22px Georgia, serif';
      c.fillText(RELICS[id].name, rect.x + rect.w / 2, rect.y + 158);
      c.fillStyle = '#d8e6f0';
      c.font = '500 16px system-ui, sans-serif';
      wrapText(c, RELICS[id].text, rect.x + rect.w / 2, rect.y + 188, rect.w - 36, 21, 2);
      c.textAlign = 'left';
    });
  }
}

export function drawShop(c, time) {
  drawBackdrop(c, G.act, time);
  c.fillStyle = 'rgba(5,10,18,0.62)';
  c.fillRect(0, 56, VIEW_W, VIEW_H - 56);
  drawTopBar(c);
  screenTitle(c, "THE MERCHANT'S BELL", `Verses, relics and bottled dawn. You carry ◈ ${G.gold} gold.`);
  const shop = G.shop;

  shop.cards.forEach((item, i) => {
    const pos = shopCardPos(i);
    const hot = G.hover?.kind === 'shopCard' && G.hover.index === i;
    if (item.sold) {
      panel(c, pos.cx - 80, pos.cy - 112, 160, 224, 'rgba(10,16,24,0.7)');
      c.textAlign = 'center';
      c.fillStyle = '#8a95a3';
      c.font = '800 24px Georgia, serif';
      c.fillText('SOLD', pos.cx, pos.cy);
      c.textAlign = 'left';
    } else {
      drawCard(c, { uid: 0, id: item.id, upgraded: false }, pos.cx, pos.cy - (hot ? 12 : 0),
        { scale: hot ? 1.06 : 0.98, hot, dim: G.gold < item.price });
    }
    c.textAlign = 'center';
    c.fillStyle = G.gold >= item.price && !item.sold ? '#ffd76a' : '#8a95a3';
    c.font = '800 21px system-ui, sans-serif';
    c.fillText(item.sold ? '—' : `◈ ${item.price}`, pos.cx, pos.cy + 138);
    c.textAlign = 'left';
  });

  shop.relics.forEach((item, i) => {
    const rect = shopRelicRect(i);
    const hot = G.hover?.kind === 'shopRelic' && G.hover.index === i;
    panel(c, rect.x, rect.y, rect.w, rect.h,
      hot && !item.sold ? 'rgba(36,48,28,0.96)' : 'rgba(10,20,30,0.92)',
      item.sold ? '#555c66' : RELICS[item.id].color);
    c.textAlign = 'center';
    c.font = '34px system-ui, sans-serif';
    c.fillText(item.sold ? '✓' : RELICS[item.id].icon, rect.x + rect.w / 2, rect.y + 34);
    c.fillStyle = item.sold ? '#8a95a3' : '#ffffff';
    c.font = '700 18px Georgia, serif';
    c.fillText(RELICS[item.id].name, rect.x + rect.w / 2, rect.y + 64, rect.w - 16);
    c.fillStyle = '#d8e6f0';
    c.font = '500 13.5px system-ui, sans-serif';
    wrapText(c, RELICS[item.id].text, rect.x + rect.w / 2, rect.y + 84, rect.w - 24, 16, 1);
    c.fillStyle = G.gold >= item.price && !item.sold ? '#ffd76a' : '#8a95a3';
    c.font = '800 18px system-ui, sans-serif';
    c.fillText(item.sold ? 'SOLD' : `◈ ${item.price}`, rect.x + rect.w / 2, rect.y + rect.h - 12);
    c.textAlign = 'left';
  });

  shop.potions.forEach((item, i) => {
    const rect = shopPotionRect(i);
    const hot = G.hover?.kind === 'shopPotion' && G.hover.index === i;
    panel(c, rect.x, rect.y, rect.w, rect.h,
      hot && !item.sold ? 'rgba(36,48,28,0.96)' : 'rgba(10,20,30,0.92)',
      item.sold ? '#555c66' : POTIONS[item.id].color);
    c.font = '30px system-ui, sans-serif';
    c.fillText(item.sold ? '✓' : POTIONS[item.id].icon, rect.x + 18, rect.y + 38);
    c.fillStyle = item.sold ? '#8a95a3' : '#ffffff';
    c.font = '700 18px Georgia, serif';
    c.fillText(`${POTIONS[item.id].name}  ·  ◈ ${item.price}`, rect.x + 62, rect.y + 26);
    c.fillStyle = '#d8e6f0';
    c.font = '500 13.5px system-ui, sans-serif';
    c.fillText(POTIONS[item.id].text, rect.x + 62, rect.y + 50, rect.w - 74);
  });

  button(c, REMOVE_BUTTON.x, REMOVE_BUTTON.y, REMOVE_BUTTON.w, REMOVE_BUTTON.h,
    shop.removed ? 'Verse un-rung ✓' : `Un-ring a verse ◈ ${shop.removePrice}`,
    { hot: G.hover?.kind === 'remove', disabled: shop.removed || G.gold < shop.removePrice });
  button(c, LEAVE_BUTTON.x, LEAVE_BUTTON.y, LEAVE_BUTTON.w, LEAVE_BUTTON.h,
    'Leave shop ▸', { hot: G.hover?.kind === 'leave', color: '#8ff0d2' });
}

export function drawRest(c, time) {
  drawBackdrop(c, G.act, time);
  c.fillStyle = 'rgba(5,10,18,0.55)';
  c.fillRect(0, 56, VIEW_W, VIEW_H - 56);
  drawTopBar(c);
  screenTitle(c, 'A DRY ALCOVE', 'A small fire, a longer rope, a moment to breathe. Choose one.');
  drawHero(c, G.heroId, VIEW_W / 2, 372, 1.0, time);
  const healAmount = Math.round(G.maxHp * 0.3);
  for (const [rect, kind, title, body] of [
    [REST_HEAL, 'restHeal', '☾  REST', `Recover ${healAmount} HP (30% of max).\nYou are at ${G.hp} / ${G.maxHp}.`],
    [REST_UPGRADE, 'restUpgrade', '▲  SHARPEN A VERSE', 'Upgrade one card in your deck.\nBigger numbers, same cost.'],
  ]) {
    const hot = G.hover?.kind === kind;
    panel(c, rect.x, rect.y, rect.w, rect.h,
      hot ? 'rgba(24,52,48,0.96)' : 'rgba(10,20,30,0.92)', hot ? '#8ff0d2' : 'rgba(127,224,212,0.6)');
    c.textAlign = 'center';
    c.fillStyle = '#ffffff';
    c.font = '800 28px Georgia, serif';
    c.fillText(title, rect.x + rect.w / 2, rect.y + 48);
    c.fillStyle = '#d8e6f0';
    c.font = '500 18px system-ui, sans-serif';
    body.split('\n').forEach((line, i) => c.fillText(line, rect.x + rect.w / 2, rect.y + 92 + i * 28));
    c.textAlign = 'left';
  }
}

export function drawEvent(c, time) {
  drawBackdrop(c, G.act, time);
  c.fillStyle = 'rgba(5,10,18,0.62)';
  c.fillRect(0, 56, VIEW_W, VIEW_H - 56);
  drawTopBar(c);
  const ev = G.event;
  screenTitle(c, ev.def.title.toUpperCase(), null);
  panel(c, 290, 168, 700, 176);
  c.fillStyle = '#f0e8d8';
  c.font = 'italic 20px Georgia, serif';
  c.textAlign = 'center';
  wrapText(c, ev.def.body, VIEW_W / 2, 216, 620, 29, 4);
  c.textAlign = 'left';
  if (ev.result) {
    panel(c, 340, 386, 600, 150, 'rgba(24,42,30,0.95)', 'rgba(143,240,210,0.7)');
    c.fillStyle = '#eafff2';
    c.font = '500 20px system-ui, sans-serif';
    c.textAlign = 'center';
    wrapText(c, ev.result, VIEW_W / 2, 446, 540, 28, 3);
    c.textAlign = 'left';
    button(c, CONTINUE_BUTTON.x, CONTINUE_BUTTON.y, CONTINUE_BUTTON.w, CONTINUE_BUTTON.h,
      'Climb on ▸', { hot: G.hover?.kind === 'continue' });
  } else {
    ev.def.choices.forEach((choice, i) => {
      const rect = eventChoiceRect(i);
      const hot = G.hover?.kind === 'eventChoice' && G.hover.index === i;
      panel(c, rect.x, rect.y, rect.w, rect.h,
        hot ? 'rgba(44,32,66,0.97)' : 'rgba(10,20,30,0.92)',
        hot ? '#d9b8ff' : 'rgba(183,138,224,0.6)');
      c.fillStyle = '#ffffff';
      c.font = '700 21px Georgia, serif';
      c.fillText(choice.label, rect.x + 28, rect.y + 30);
      c.fillStyle = '#c9b8e8';
      c.font = '500 16px system-ui, sans-serif';
      c.fillText(choice.detail, rect.x + 28, rect.y + 57);
    });
  }
}

export function drawSummary(c, time) {
  const won = G.summary.won;
  drawBackdrop(c, 3, time, won ? 1 : 0);
  c.fillStyle = won ? 'rgba(40,26,8,0.35)' : 'rgba(5,8,16,0.72)';
  c.fillRect(0, 0, VIEW_W, VIEW_H);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  if (won) {
    c.shadowColor = '#ffd76a';
    c.shadowBlur = 34;
    drawBellShape(c, VIEW_W / 2, 128, 150, '#ffe9a8');
    c.shadowBlur = 0;
  }
  c.fillStyle = won ? '#fff3c4' : '#c8ccd4';
  c.font = '800 54px Georgia, serif';
  c.shadowColor = 'rgba(0,0,0,0.9)';
  c.shadowBlur = 8;
  c.fillText(won ? 'THE NINTH BELL RINGS' : 'THE CLIMB ENDS IN SILENCE', VIEW_W / 2, won ? 238 : 130);
  c.shadowBlur = 0;
  c.fillStyle = won ? '#5a3d14' : '#d8e6f0';
  c.font = 'italic 21px Georgia, serif';
  c.fillText(won
    ? 'Dawn pours through every window of Vesper. The Drowned Cantor is only water now.'
    : `${heroDef().name} falls in Act ${G.act}. The bells keep the name, and wait for the next climber.`,
    VIEW_W / 2, won ? 282 : 178);

  panel(c, 390, won ? 316 : 216, 500, 268, 'rgba(8,16,26,0.92)');
  const s = G.stats;
  const rows = [
    ['Score', `${G.summary.score}`],
    ['Rooms cleared', `${s.floorsCleared}`],
    ['Fights won', `${s.battlesWon}  (elites ${s.elitesSlain} · bosses ${s.bossesSlain})`],
    ['Bell Tolls rung', `${s.tollsRung}`],
    ['Verses played', `${s.cardsPlayed} in ${s.turnsTaken} turns`],
    ['Damage dealt / taken', `${s.damageDealt} / ${s.damageTaken}`],
    ['Deck', `${G.deck.length} verses · ${G.relics.length} relics · ◈ ${G.gold}`],
    ['Climb time', `${G.summary.minutes} min`],
  ];
  rows.forEach(([label, value], i) => {
    const y = (won ? 352 : 252) + i * 30;
    c.textAlign = 'left';
    c.fillStyle = '#b8d9e8';
    c.font = '600 17px system-ui, sans-serif';
    c.fillText(label, 430, y);
    c.textAlign = 'right';
    c.fillStyle = '#ffffff';
    c.font = '700 17px system-ui, sans-serif';
    c.fillText(value, 850, y);
  });
  c.textAlign = 'left';
  button(c, AGAIN_BUTTON.x, AGAIN_BUTTON.y, AGAIN_BUTTON.w, AGAIN_BUTTON.h,
    'Climb again ▸', { hot: G.hover?.kind === 'again' });
}

// Full-deck overlay; also the picker for shop removal and rest upgrades.
export function drawDeckOverlay(c, title, pickable) {
  c.fillStyle = 'rgba(4,8,14,0.94)';
  c.fillRect(0, 0, VIEW_W, VIEW_H);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#ffd76a';
  c.font = '800 34px Georgia, serif';
  c.fillText(title, VIEW_W / 2, 52);
  c.fillStyle = '#b8d9e8';
  c.font = '600 16px system-ui, sans-serif';
  c.fillText(pickable ? 'Click a verse to choose it · Esc to go back'
    : `${G.deck.length} verses · click anywhere or press D / Esc to close`, VIEW_W / 2, 88);
  c.textAlign = 'left';
  const sorted = G.deck.map((inst, index) => ({ inst, index }))
    .sort((a, z) => CARDS[a.inst.id].name.localeCompare(CARDS[z.inst.id].name));
  G.deckGridOrder = sorted.map(({ index }) => index);
  sorted.slice(0, 21).forEach(({ inst }, i) => {
    const pos = deckGridPos(i);
    const hot = G.hover?.kind === 'deckCard' && G.hover.index === i;
    const dim = pickable === 'upgrade' && inst.upgraded;
    drawCard(c, inst, pos.cx, pos.cy - (hot && !dim ? 10 : 0),
      { scale: hot && !dim ? 0.92 : 0.84, hot: hot && !dim, dim });
  });
  if (sorted.length > 21) {
    c.textAlign = 'center';
    c.fillStyle = '#b8d9e8';
    c.font = '600 15px system-ui, sans-serif';
    c.fillText(`…and ${sorted.length - 21} more verses`, VIEW_W / 2, 700);
    c.textAlign = 'left';
  }
}

export function drawTooltip(c, x, y, title, body) {
  c.font = '500 15px system-ui, sans-serif';
  const w = Math.max(220, Math.min(340, c.measureText(body).width + 36));
  const tx = Math.min(x, VIEW_W - w - 14);
  const ty = Math.max(64, y);
  panel(c, tx, ty, w, 84, 'rgba(6,12,20,0.97)');
  c.fillStyle = '#ffd76a';
  c.font = '700 17px Georgia, serif';
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText(title, tx + 16, ty + 24, w - 32);
  c.fillStyle = '#e8f0f6';
  c.font = '500 15px system-ui, sans-serif';
  wrapText(c, body, tx + 16, ty + 50, w - 32, 19, 2);
}
