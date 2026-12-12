// Boot, input and routing: mouse and keyboard in, screens out.
// The game itself lives in combat.js, run-map.js and screens.js.

import { G, VIEW_W, VIEW_H, freshStats, say } from './state.js';
import { makeRng, seedFromUrl } from './rng.js';
import { CARDS, HEROES, cardStats } from './data-cards.js';
import { POTIONS, RELICS } from './data-relics.js';
import { endTurn, enemySlots, playCard, startBattle, usePotion, GROUND_Y } from './combat.js';
import { enterNode, reachableNodes, startRun } from './run-map.js';
import {
  buyShopItem, chooseEvent, finishRun, leaveEvent, openEvent, openRest,
  openReward, openShop, openTreasure, pickRewardCard, pickRewardRelic,
  removeCardAt, restHeal, restUpgrade, skipRewardCard,
} from './screens.js';
import {
  DECK_BUTTON, END_TURN, MUTE_BUTTON, drawBattle, drawEffects, handLayout, potionSlot,
} from './render-battle.js';
import { drawMap, nodePosition } from './render-map.js';
import {
  AGAIN_BUTTON, CONTINUE_BUTTON, HELP_BUTTON, LEAVE_BUTTON, REMOVE_BUTTON,
  REST_HEAL, REST_UPGRADE, SKIP_BUTTON, deckGridPos, drawDeckOverlay,
  drawEvent, drawRest, drawReward, drawShop, drawSummary, drawTitle,
  drawTooltip, eventChoiceRect, heroCardRect, rewardCardPos, rewardRelicRect,
  shopCardPos, shopPotionRect, shopRelicRect,
} from './render-screens.js';
import { stageShot } from './shots.js';
import { sfx, unlockAudio } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let mouse = { x: -100, y: -100 };

function fitCanvas() {
  const scale = Math.min(innerWidth / VIEW_W, innerHeight / VIEW_H);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}
addEventListener('resize', fitCanvas);
fitCanvas();

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW_W / rect.width),
    y: (event.clientY - rect.top) * (VIEW_H / rect.height),
  };
}

const inRect = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
const inCircle = (p, x, y, r) => (p.x - x) ** 2 + (p.y - y) ** 2 <= r * r;

function newRun(heroId) {
  G.stats = freshStats();
  startRun(heroId);
  sfx.victory();
}

function enterRoom(node) {
  const kind = enterNode(node);
  sfx.click();
  if (kind === 'battle' || kind === 'elite' || kind === 'boss') startBattle(kind);
  else if (kind === 'shop') openShop();
  else if (kind === 'rest') openRest();
  else if (kind === 'event') openEvent();
  else if (kind === 'treasure') openTreasure();
}

function tryPlayHandCard(index) {
  const b = G.battle;
  const inst = b?.hand[index];
  if (!inst || b.busy || b.over) return;
  const def = CARDS[inst.id];
  if (def.unplayable) { say(`${def.name} cannot be played.`); return; }
  if (cardStats(inst.id, inst.upgraded).cost > b.energy) { say('Not enough Energy.'); return; }
  if (def.target === 'enemy' && b.enemies.filter((e) => !e.dead).length > 1) {
    G.selectedCard = G.selectedCard === index ? -1 : index;
    sfx.click();
    return;
  }
  if (def.type === 'attack') G.heroLungeUntil = performance.now() + 340;
  playCard(index, b.enemies.findIndex((e) => !e.dead));
}

// What is under the mouse, per screen — drives hover glow and clicks alike.
function hitTest(p) {
  if (G.deckView || G.removeMode || (G.screen === 'rest' && G.restMode === 'upgrade')) {
    for (let i = 0; i < Math.min(21, G.deck.length); i++) {
      const pos = deckGridPos(i);
      if (inRect(p, { x: pos.cx - 70, y: pos.cy - 96, w: 140, h: 192 })) return { kind: 'deckCard', index: i };
    }
    return { kind: 'deckBackdrop' };
  }
  if (G.screen !== 'title' && G.screen !== 'summary') {
    if (inRect(p, DECK_BUTTON)) return { kind: 'deckButton' };
    if (inRect(p, MUTE_BUTTON)) return { kind: 'mute' };
    for (let i = 0; i < G.potions.length; i++) {
      if (inRect(p, potionSlot(i))) return { kind: 'potion', index: i };
    }
    for (let i = 0; i < Math.min(8, G.relics.length); i++) {
      if (inCircle(p, 758 + i * 40, 28, 18)) return { kind: 'relic', index: i };
    }
  }
  switch (G.screen) {
    case 'title': {
      if (inRect(p, HELP_BUTTON)) return { kind: 'help' };
      for (let i = 0; i < HEROES.length; i++) {
        if (inRect(p, heroCardRect(i))) return { kind: 'hero', index: i };
      }
      return null;
    }
    case 'map': {
      for (const node of reachableNodes()) {
        const pos = nodePosition(node);
        if (inCircle(p, pos.x, pos.y, node.kind === 'boss' ? 52 : 42)) return { kind: 'node', index: node.id, node };
      }
      return null;
    }
    case 'battle': {
      const b = G.battle;
      if (inRect(p, END_TURN)) return { kind: 'endturn' };
      const slots = enemySlots(b.enemies.length);
      for (let i = 0; i < b.enemies.length; i++) {
        if (b.enemies[i].dead) continue;
        if (inRect(p, { x: slots[i].x - 95 * slots[i].s, y: GROUND_Y - 300 * slots[i].s, w: 190 * slots[i].s, h: 320 * slots[i].s })) {
          return { kind: 'enemy', index: i };
        }
      }
      const layout = handLayout(b.hand.length);
      for (let i = b.hand.length - 1; i >= 0; i--) {
        const lift = G.selectedCard === i ? 58 : 0;
        if (inRect(p, { x: layout[i].cx - 79, y: layout[i].cy - lift - 111, w: 158, h: 222 })) {
          return { kind: 'card', index: i };
        }
      }
      return null;
    }
    case 'reward': {
      const r = G.reward;
      if (!r.pickedCard && r.cards.length) {
        for (let i = 0; i < r.cards.length; i++) {
          const pos = rewardCardPos(i, r.cards.length);
          if (inRect(p, { x: pos.cx - 88, y: pos.cy - 124, w: 176, h: 248 })) return { kind: 'rewardCard', index: i };
        }
        if (inRect(p, SKIP_BUTTON)) return { kind: 'skip' };
      } else if (!r.pickedRelic && r.relicChoices) {
        for (let i = 0; i < r.relicChoices.length; i++) {
          const rect = rewardRelicRect(i, r.relicChoices.length);
          if (inRect(p, { ...rect, y: rect.y + 60 })) return { kind: 'rewardRelic', index: i };
        }
      }
      return null;
    }
    case 'shop': {
      for (let i = 0; i < G.shop.cards.length; i++) {
        const pos = shopCardPos(i);
        if (inRect(p, { x: pos.cx - 82, y: pos.cy - 116, w: 164, h: 232 })) return { kind: 'shopCard', index: i };
      }
      for (let i = 0; i < G.shop.relics.length; i++) {
        if (inRect(p, shopRelicRect(i))) return { kind: 'shopRelic', index: i };
      }
      for (let i = 0; i < G.shop.potions.length; i++) {
        if (inRect(p, shopPotionRect(i))) return { kind: 'shopPotion', index: i };
      }
      if (inRect(p, REMOVE_BUTTON)) return { kind: 'remove' };
      if (inRect(p, LEAVE_BUTTON)) return { kind: 'leave' };
      return null;
    }
    case 'rest': {
      if (inRect(p, REST_HEAL)) return { kind: 'restHeal' };
      if (inRect(p, REST_UPGRADE)) return { kind: 'restUpgrade' };
      return null;
    }
    case 'event': {
      if (G.event.result) {
        if (inRect(p, CONTINUE_BUTTON)) return { kind: 'continue' };
      } else {
        for (let i = 0; i < G.event.def.choices.length; i++) {
          if (inRect(p, eventChoiceRect(i))) return { kind: 'eventChoice', index: i };
        }
      }
      return null;
    }
    case 'summary': {
      if (inRect(p, AGAIN_BUTTON)) return { kind: 'again' };
      return null;
    }
    default: return null;
  }
}

function onClick(p) {
  unlockAudio();
  const hit = hitTest(p);
  if (!hit) {
    if (G.screen === 'battle') G.selectedCard = -1;
    return;
  }
  switch (hit.kind) {
    case 'mute': G.muted = !G.muted; say(G.muted ? 'Sound off.' : 'Sound on.'); break;
    case 'deckButton': G.deckView = true; break;
    case 'deckBackdrop':
      G.deckView = false; G.removeMode = false;
      if (G.screen === 'rest') G.restMode = 'choose';
      break;
    case 'deckCard': {
      const deckIndex = G.deckGridOrder?.[hit.index];
      if (G.removeMode) removeCardAt(deckIndex);
      else if (G.screen === 'rest' && G.restMode === 'upgrade') restUpgrade(deckIndex);
      else G.deckView = false;
      break;
    }
    case 'potion':
      if (G.screen === 'battle') usePotion(hit.index);
      else say(`${POTIONS[G.potions[hit.index]].name}: ${POTIONS[G.potions[hit.index]].text} (usable in a fight)`);
      break;
    case 'relic': say(`${RELICS[G.relics[hit.index]].name}: ${RELICS[G.relics[hit.index]].text}`); break;
    case 'help': G.showHelp = !G.showHelp; break;
    case 'hero': if (!G.showHelp) newRun(HEROES[hit.index].id); break;
    case 'node': enterRoom(hit.node); break;
    case 'card': tryPlayHandCard(hit.index); break;
    case 'enemy':
      if (G.selectedCard >= 0) {
        const index = G.selectedCard;
        G.heroLungeUntil = performance.now() + 340;
        playCard(index, hit.index);
      }
      break;
    case 'endturn': endTurn(); break;
    case 'rewardCard': pickRewardCard(hit.index); sfx.click(); break;
    case 'rewardRelic': pickRewardRelic(hit.index); break;
    case 'skip': skipRewardCard(); break;
    case 'shopCard': buyShopItem('cards', hit.index); break;
    case 'shopRelic': buyShopItem('relics', hit.index); break;
    case 'shopPotion': buyShopItem('potions', hit.index); break;
    case 'remove':
      if (!G.shop.removed && G.gold >= G.shop.removePrice) G.removeMode = true;
      break;
    case 'leave': G.shop = null; G.screen = 'map'; break;
    case 'restHeal': restHeal(); break;
    case 'restUpgrade': G.restMode = 'upgrade'; break;
    case 'eventChoice': chooseEvent(hit.index); break;
    case 'continue': leaveEvent(); break;
    case 'again': G.screen = 'title'; G.summary = null; break;
    default: break;
  }
}

canvas.addEventListener('mousemove', (event) => {
  mouse = toGameCoords(event);
  G.hover = hitTest(mouse);
  canvas.style.cursor = G.hover ? 'pointer' : 'default';
});
canvas.addEventListener('click', (event) => onClick(toGameCoords(event)));
canvas.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  G.selectedCard = -1;
});

addEventListener('keydown', (event) => {
  unlockAudio();
  const key = event.key.toLowerCase();
  if (key === 'm') { G.muted = !G.muted; return; }
  if (key === 'escape') {
    G.selectedCard = -1;
    G.deckView = false;
    G.removeMode = false;
    G.showHelp = false;
    if (G.screen === 'rest') G.restMode = 'choose';
    return;
  }
  if (key === 'd' && G.screen !== 'title' && G.screen !== 'summary') {
    G.deckView = !G.deckView;
    return;
  }
  if (G.screen === 'battle' && !G.deckView) {
    if (key === ' ' || key === 'e') { event.preventDefault(); endTurn(); }
    const n = Number.parseInt(key, 10);
    if (n >= 1 && n <= 9) tryPlayHandCard(n - 1);
  } else if (G.screen === 'event' && G.event?.result && key === 'enter') {
    leaveEvent();
  } else if (G.screen === 'summary' && key === 'enter') {
    G.screen = 'title'; G.summary = null;
  }
});

// A decided fight lingers a beat so the last blow can land, then routes on.
let battleEndRouted = false;
function routeBattleEnd(time) {
  const b = G.battle;
  if (G.screen !== 'battle' || !b?.over) { battleEndRouted = false; return; }
  if (!G.battleEndAt) G.battleEndAt = time + 1100;
  if (time < G.battleEndAt || battleEndRouted) return;
  battleEndRouted = true;
  G.battleEndAt = 0;
  if (b.won) openReward(b.kind);
  else finishRun(false);
}

function frame(time) {
  G.time = time;
  routeBattleEnd(time);
  ctx.save();
  if (G.shake > 0.2) {
    ctx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake);
    G.shake *= 0.86;
  }
  if (G.deckView || G.removeMode || (G.screen === 'rest' && G.restMode === 'upgrade')) {
    const title = G.removeMode ? 'Un-ring which verse?'
      : G.screen === 'rest' && G.restMode === 'upgrade' ? 'Sharpen which verse?' : 'Your deck';
    const pickable = G.removeMode ? 'remove' : G.screen === 'rest' && G.restMode === 'upgrade' ? 'upgrade' : null;
    // Keep the current screen visible behind the overlay's dim.
    drawCurrentScreen(time);
    drawDeckOverlay(ctx, title, pickable);
  } else {
    drawCurrentScreen(time);
  }
  drawEffects(ctx, time);
  // Relic / potion tooltips follow the mouse.
  if (G.hover?.kind === 'relic') {
    const relic = RELICS[G.relics[G.hover.index]];
    drawTooltip(ctx, mouse.x + 16, 64, `${relic.icon} ${relic.name}`, relic.text);
  } else if (G.hover?.kind === 'potion') {
    const potion = POTIONS[G.potions[G.hover.index]];
    drawTooltip(ctx, mouse.x + 16, 64, `${potion.icon} ${potion.name}`, `${potion.text} Click in a fight to use.`);
  }
  ctx.restore();
  requestAnimationFrame(frame);
}

function drawCurrentScreen(time) {
  switch (G.screen) {
    case 'title': drawTitle(ctx, time); break;
    case 'map': drawMap(ctx, time); break;
    case 'battle': drawBattle(ctx, time); break;
    case 'reward': drawReward(ctx, time); break;
    case 'shop': drawShop(ctx, time); break;
    case 'rest': drawRest(ctx, time); break;
    case 'event': drawEvent(ctx, time); break;
    case 'summary': drawSummary(ctx, time); break;
    default: drawTitle(ctx, time);
  }
}

// Boot: seed the run stream, stage a screenshot scene if asked, else title.
G.seed = seedFromUrl();
G.rng = makeRng(G.seed);
G.stats = freshStats();
const shot = new URLSearchParams(location.search).get('shot');
if (shot) { stageShot(shot); G.banner = ''; }
else say('The Ninth Bell. Choose who climbs.');
requestAnimationFrame(frame);

// A handle for playtesting and curious climbers in the console.
window.NINTH_BELL = { G, newRun, enterRoom, tryPlayHandCard, endTurn, hitTest };
