// The battle screen: hero against Silencers, intents overhead, a hand of
// verses below, and the Energy orb and Resonance bells always in sight.

import { G, VIEW_W, VIEW_H } from './state.js';
import { ACTS, intentLabel } from './data-enemies.js';
import { CARDS, cardStats } from './data-cards.js';
import { POTIONS, RELICS } from './data-relics.js';
import { drawBackdrop, drawBellShape, drawEnemy, drawHero, hexA } from './art.js';
import { CARD_H, CARD_W, drawCard, hpBar, panel, roundRect } from './render-cards.js';
import { GROUND_Y, HERO_X, enemySlots } from './combat.js';
import { heroDef } from './screens.js';

export const END_TURN = { x: VIEW_W - 196, y: 596, w: 172, h: 64 };
export const DECK_BUTTON = { x: VIEW_W - 196, y: 8, w: 118, h: 40 };
export const MUTE_BUTTON = { x: VIEW_W - 66, y: 8, w: 52, h: 40 };
export const DRAW_PILE = { x: 24, y: 424, w: 82, h: 98 };
export const DISCARD_PILE = { x: VIEW_W - 106, y: 424, w: 82, h: 98 };
export const ENERGY_ORB = { x: 108, y: 648, r: 52 };

export function potionSlot(i) {
  return { x: 560 + i * 56, y: 8, w: 48, h: 40 };
}

export function handLayout(count) {
  const spacing = count <= 5 ? 144 : Math.min(144, 800 / (count - 1));
  const startX = VIEW_W / 2 - ((count - 1) * spacing) / 2;
  return Array.from({ length: count }, (_, i) => ({
    cx: startX + i * spacing,
    cy: 614 + Math.abs(i - (count - 1) / 2) * 6,
    angle: (i - (count - 1) / 2) * 0.04,
  }));
}

export function drawTopBar(c) {
  const act = ACTS[G.act - 1];
  c.fillStyle = 'rgba(6,14,22,0.88)';
  c.fillRect(0, 0, VIEW_W, 56);
  c.fillStyle = hexA(act.accent, 0.6);
  c.fillRect(0, 56, VIEW_W, 2);
  const hero = heroDef();
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillStyle = '#f4ecd8';
  c.font = '700 19px Georgia, serif';
  c.fillText(`🔔 ${hero.name}`, 18, 20);
  c.font = '600 14px system-ui, sans-serif';
  c.fillStyle = '#b8d9e8';
  c.fillText(`Act ${G.act} · ${act.name}`, 18, 42);
  hpBar(c, 330, 14, 170, G.hp, G.maxHp, 20);
  c.fillStyle = '#ffd76a';
  c.font = '800 20px system-ui, sans-serif';
  c.fillText(`◈ ${G.gold}`, 330, 46);
  // potions
  for (let i = 0; i < 3; i++) {
    const slot = potionSlot(i);
    roundRect(c, slot.x, slot.y, slot.w, slot.h, 9);
    c.fillStyle = G.potions[i] ? 'rgba(60,40,90,0.9)' : 'rgba(255,255,255,0.07)';
    c.fill();
    c.strokeStyle = G.potions[i] ? POTIONS[G.potions[i]].color : 'rgba(255,255,255,0.2)';
    c.lineWidth = 2;
    c.stroke();
    if (G.potions[i]) {
      c.font = '22px system-ui, sans-serif';
      c.textAlign = 'center';
      c.fillText(POTIONS[G.potions[i]].icon, slot.x + slot.w / 2, slot.y + slot.h / 2 + 1);
      c.textAlign = 'left';
    }
  }
  // relics row
  G.relics.slice(0, 8).forEach((id, i) => {
    const x = 742 + i * 40;
    c.beginPath();
    c.arc(x + 16, 28, 16, 0, Math.PI * 2);
    c.fillStyle = 'rgba(40,30,10,0.9)';
    c.fill();
    c.strokeStyle = RELICS[id].color;
    c.lineWidth = 2;
    c.stroke();
    c.font = '17px system-ui, sans-serif';
    c.textAlign = 'center';
    c.fillStyle = '#f4ecd8';
    c.fillText(RELICS[id].icon, x + 16, 29);
    c.textAlign = 'left';
  });
  // deck + mute buttons
  for (const [rect, label] of [[DECK_BUTTON, `▦ Deck ${G.deck.length}`], [MUTE_BUTTON, G.muted ? '🔇' : '🔊']]) {
    roundRect(c, rect.x, rect.y, rect.w, rect.h, 9);
    c.fillStyle = 'rgba(39,75,92,0.95)';
    c.fill();
    c.strokeStyle = 'rgba(232,179,75,0.7)';
    c.lineWidth = 2;
    c.stroke();
    c.fillStyle = '#f4ecd8';
    c.font = '700 16px system-ui, sans-serif';
    c.textAlign = 'center';
    c.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
    c.textAlign = 'left';
  }
}

function statusChips(c, x, y, chips) {
  let cx = x;
  c.font = '700 14px system-ui, sans-serif';
  c.textBaseline = 'middle';
  for (const [label, color] of chips) {
    const w = c.measureText(label).width + 18;
    roundRect(c, cx, y, w, 24, 12);
    c.fillStyle = 'rgba(8,14,22,0.85)';
    c.fill();
    c.strokeStyle = color;
    c.lineWidth = 1.8;
    c.stroke();
    c.fillStyle = color;
    c.textAlign = 'center';
    c.fillText(label, cx + w / 2, y + 13);
    cx += w + 6;
  }
  c.textAlign = 'left';
  return cx - x;
}

function drawIntent(c, enemy, x, y, time) {
  const intent = intentLabel(enemy.intent, enemy.strength);
  const danger = enemy.intent.kind === 'charge'
    || (enemy.intent.kind === 'attack' && (enemy.intent.dmg + enemy.strength) * enemy.intent.hits >= 16);
  const pulse = danger ? 1 + Math.sin(time / 220) * 0.05 : 1;
  const w = 118 * pulse, h = 62 * pulse;
  roundRect(c, x - w / 2, y - h / 2, w, h, 16);
  c.fillStyle = danger ? 'rgba(120,24,18,0.94)' : 'rgba(10,22,34,0.94)';
  c.fill();
  c.strokeStyle = danger ? '#ff7a6b' : '#e8b34b';
  c.lineWidth = 3;
  c.stroke();
  // little tail toward the enemy
  c.beginPath();
  c.moveTo(x - 10, y + h / 2 - 2); c.lineTo(x + 10, y + h / 2 - 2); c.lineTo(x, y + h / 2 + 13);
  c.closePath();
  c.fillStyle = danger ? 'rgba(120,24,18,0.94)' : 'rgba(10,22,34,0.94)';
  c.fill();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#ffffff';
  c.font = '800 27px system-ui, sans-serif';
  c.fillText(`${intent.icon} ${intent.text}`, x, y - 9);
  c.fillStyle = danger ? '#ffc4ba' : '#ffd76a';
  c.font = '800 13px system-ui, sans-serif';
  c.fillText(intent.word, x, y + 17);
  c.textAlign = 'left';
}

function drawPile(c, rect, count, label, color) {
  for (let i = 2; i >= 0; i--) {
    roundRect(c, rect.x + i * 3, rect.y - i * 3, rect.w, rect.h, 10);
    c.fillStyle = i === 0 ? '#1d3a4a' : '#12242f';
    c.fill();
    c.strokeStyle = color;
    c.lineWidth = 2;
    c.stroke();
  }
  drawBellShape(c, rect.x + rect.w / 2, rect.y + 38, 44, color);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#ffffff';
  c.font = '800 24px system-ui, sans-serif';
  c.fillText(`${count}`, rect.x + rect.w / 2, rect.y + 76);
  c.fillStyle = color;
  c.font = '800 13px system-ui, sans-serif';
  c.fillText(label, rect.x + rect.w / 2, rect.y + rect.h + 14);
  c.textAlign = 'left';
}

export function drawBattle(c, time) {
  const b = G.battle;
  drawBackdrop(c, G.act, time);
  drawTopBar(c);
  const slots = enemySlots(b.enemies.length);

  // Resonance meter: bells waiting to toll.
  const meterW = b.resonanceMax * 44 + 220;
  const meterX = 492 - meterW / 2;
  panel(c, meterX, 66, meterW, 46, 'rgba(8,16,26,0.82)');
  c.fillStyle = '#ffd76a';
  c.font = '800 16px system-ui, sans-serif';
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText('RESONANCE', meterX + 16, 90);
  for (let i = 0; i < b.resonanceMax; i++) {
    const x = meterX + 152 + i * 44;
    const lit = i < b.resonance;
    if (lit) { c.shadowColor = '#ffd76a'; c.shadowBlur = 14; }
    drawBellShape(c, x, 88, 34, lit ? '#ffd76a' : 'rgba(140,150,160,0.4)');
    c.shadowBlur = 0;
  }
  c.fillStyle = '#f4ecd8';
  c.font = '700 14px system-ui, sans-serif';
  c.fillText('= 🔔 TOLL', meterX + meterW - 86, 90);

  // Hero
  const heroLunge = G.heroLungeUntil > time ? Math.sin((G.heroLungeUntil - time) / 340 * Math.PI) : 0;
  drawHero(c, G.heroId, HERO_X, GROUND_Y, 1.12, time, heroLunge);
  c.textAlign = 'center';
  c.fillStyle = '#ffffff';
  c.font = '700 19px Georgia, serif';
  c.shadowColor = 'rgba(0,0,0,0.85)';
  c.shadowBlur = 4;
  c.fillText(heroDef().name, HERO_X, GROUND_Y + 15);
  c.shadowBlur = 0;
  hpBar(c, HERO_X - 95, GROUND_Y + 25, 190, G.hp, G.maxHp, 22);
  const heroChips = [];
  if (b.block > 0) heroChips.push([`⛨ Block ${b.block}`, '#8fd0ff']);
  if (b.strength > 0) heroChips.push([`▲ Str ${b.strength}`, '#ffd76a']);
  if (b.thorns > 0) heroChips.push([`✿ Thorns ${b.thorns}`, '#8ff0d2']);
  if (b.weak > 0) heroChips.push([`Weak ${b.weak}`, '#d9b8ff']);
  if (b.vuln > 0) heroChips.push([`Vuln ${b.vuln}`, '#ff9ab8']);
  if (b.frail > 0) heroChips.push([`Frail ${b.frail}`, '#c8ccd4']);
  if (heroChips.length) {
    statusChips(c, 118, GROUND_Y + 56, heroChips.slice(0, 3));
  }
  c.textAlign = 'left';

  // Enemies with intents, nameplates and statuses.
  b.enemies.forEach((enemy, i) => {
    const slot = slots[i];
    if (enemy.dead) {
      c.globalAlpha = 0.25;
      drawEnemy(c, enemy.species, '#5a5f68', slot.x, GROUND_Y + 26, slot.s * 0.7, time);
      c.globalAlpha = 1;
      return;
    }
    const flash = enemy.flashUntil > time ? 1 : 0;
    const lunge = enemy.lungeUntil > time ? Math.sin((enemy.lungeUntil - time) / 340 * Math.PI) : 0;
    const targeted = G.selectedCard >= 0;
    if (targeted) {
      c.save();
      c.strokeStyle = `rgba(255,215,106,${0.65 + Math.sin(time / 180) * 0.3})`;
      c.lineWidth = 4;
      c.beginPath();
      c.ellipse(slot.x, GROUND_Y - 120 * slot.s, 96 * slot.s, 150 * slot.s, 0, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }
    drawEnemy(c, enemy.species, enemy.color, slot.x, GROUND_Y, slot.s, time, flash, lunge);
    drawIntent(c, enemy, slot.x, GROUND_Y - 306 * slot.s, time);
    c.textAlign = 'center';
    c.fillStyle = enemy.boss ? '#ffd76a' : enemy.elite ? '#ff9a8a' : '#ffffff';
    c.font = `700 ${enemy.boss ? 21 : 18}px Georgia, serif`;
    c.shadowColor = 'rgba(0,0,0,0.85)';
    c.shadowBlur = 4;
    c.fillText(`${enemy.elite ? '♛ ' : ''}${enemy.name}`, slot.x, GROUND_Y + 15);
    c.shadowBlur = 0;
    hpBar(c, slot.x - 92, GROUND_Y + 25, 184, enemy.hp, enemy.maxHp, 22);
    const chips = [];
    if (enemy.block > 0) chips.push([`⛨ ${enemy.block}`, '#8fd0ff']);
    if (enemy.poison > 0) chips.push([`☠ Poison ${enemy.poison}`, '#b78ae0']);
    if (enemy.burn > 0) chips.push([`🔥 Burn ${enemy.burn}`, '#ff8a4c']);
    if (enemy.vuln > 0) chips.push([`Vuln ${enemy.vuln}`, '#ff9ab8']);
    if (enemy.weak > 0) chips.push([`Weak ${enemy.weak}`, '#d9b8ff']);
    if (enemy.strength > 0) chips.push([`▲ Str ${enemy.strength}`, '#ffd76a']);
    if (chips.length) {
      c.font = '700 14px system-ui, sans-serif';
      const totalW = chips.reduce((sum, [label]) => sum + c.measureText(label).width + 24, 0);
      statusChips(c, slot.x - totalW / 2, GROUND_Y - 306 * slot.s + 42, chips);
    }
    c.textAlign = 'left';
  });

  // Turn + log
  c.fillStyle = 'rgba(244,236,216,0.92)';
  c.font = '700 16px system-ui, sans-serif';
  c.fillText(`Turn ${b.turn}`, 24, 84);
  c.font = '500 13.5px system-ui, sans-serif';
  c.fillStyle = 'rgba(216,230,240,0.78)';
  G.log.slice(0, 3).forEach((line, i) => c.fillText(line, 24, 132 + i * 19, 330));

  if (G.selectedCard >= 0) {
    c.textAlign = 'center';
    c.fillStyle = '#ffd76a';
    c.font = '800 22px Georgia, serif';
    c.shadowColor = 'rgba(0,0,0,0.9)';
    c.shadowBlur = 6;
    c.fillText('Choose a target — click an enemy (Esc to cancel)', VIEW_W / 2, 140);
    c.shadowBlur = 0;
    c.textAlign = 'left';
  }

  drawPile(c, DRAW_PILE, b.drawPile.length, 'DECK', '#8fd0ff');
  drawPile(c, DISCARD_PILE, b.discardPile.length, 'DISCARD', '#c9a36a');
  c.textAlign = 'center';
  c.fillStyle = 'rgba(200,204,212,0.9)';
  c.font = '700 13px system-ui, sans-serif';
  c.fillText(`EXHAUST ${b.exhaustPile.length}`, DISCARD_PILE.x + DISCARD_PILE.w / 2, DISCARD_PILE.y + DISCARD_PILE.h + 34);
  c.textAlign = 'left';

  // Energy orb
  const orb = ENERGY_ORB;
  c.save();
  c.shadowColor = '#3a9ad9';
  c.shadowBlur = 24;
  c.beginPath();
  c.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
  const grad = c.createRadialGradient(orb.x - 16, orb.y - 20, 8, orb.x, orb.y, orb.r);
  grad.addColorStop(0, '#cdefff'); grad.addColorStop(0.5, '#3a9ad9'); grad.addColorStop(1, '#0f4066');
  c.fillStyle = grad;
  c.fill();
  c.restore();
  c.strokeStyle = '#eaf6ff';
  c.lineWidth = 3.5;
  c.beginPath(); c.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2); c.stroke();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#ffffff';
  c.font = '800 36px system-ui, sans-serif';
  c.shadowColor = 'rgba(0,0,0,0.7)';
  c.shadowBlur = 4;
  c.fillText(`${b.energy}/${b.maxEnergy}`, orb.x, orb.y - 8);
  c.font = '800 14px system-ui, sans-serif';
  c.fillText('ENERGY', orb.x, orb.y + 22);
  c.shadowBlur = 0;
  c.textAlign = 'left';

  // Hand of cards
  const layout = handLayout(b.hand.length);
  const order = b.hand.map((_, i) => i)
    .sort((a, z) => (a === G.hover?.index ? 1 : 0) - (z === G.hover?.index ? 1 : 0));
  for (const i of order) {
    const inst = b.hand[i];
    const def = CARDS[inst.id];
    const cost = cardStats(inst.id, inst.upgraded).cost;
    const dim = def.unplayable || cost > b.energy || b.busy;
    const hot = G.hover?.kind === 'card' && G.hover.index === i;
    const selected = G.selectedCard === i;
    const lift = selected ? 58 : hot ? 44 : 0;
    drawCard(c, inst, layout[i].cx, layout[i].cy - lift, {
      scale: hot || selected ? 1.06 : 0.94,
      angle: hot || selected ? 0 : layout[i].angle,
      hot, dim, selected,
    });
    // keyboard hint
    c.fillStyle = 'rgba(8,14,22,0.85)';
    c.beginPath();
    c.arc(layout[i].cx - CARD_W / 2 + 6, layout[i].cy - lift + CARD_H / 2 - 4, 13, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = 'rgba(255,215,106,0.8)';
    c.lineWidth = 1.6;
    c.stroke();
    c.fillStyle = '#ffd76a';
    c.font = '800 14px system-ui, sans-serif';
    c.textAlign = 'center';
    c.fillText(`${i + 1}`, layout[i].cx - CARD_W / 2 + 6, layout[i].cy - lift + CARD_H / 2 - 3);
    c.textAlign = 'left';
  }

  // End Turn
  const canEnd = !b.busy && !b.over;
  const hotEnd = G.hover?.kind === 'endturn';
  roundRect(c, END_TURN.x, END_TURN.y, END_TURN.w, END_TURN.h, 14);
  const endGrad = c.createLinearGradient(0, END_TURN.y, 0, END_TURN.y + END_TURN.h);
  if (canEnd) { endGrad.addColorStop(0, hotEnd ? '#ffe29a' : '#ffd76a'); endGrad.addColorStop(1, '#c98f2e'); }
  else { endGrad.addColorStop(0, '#4a5058'); endGrad.addColorStop(1, '#2c3138'); }
  c.fillStyle = endGrad;
  c.fill();
  c.strokeStyle = canEnd ? '#fff3c4' : '#666c76';
  c.lineWidth = 3;
  c.stroke();
  c.textAlign = 'center';
  c.fillStyle = canEnd ? '#2a1c05' : '#9aa0a8';
  c.font = '800 25px Georgia, serif';
  c.fillText(b.busy ? 'Enemy turn…' : 'END TURN ▸', END_TURN.x + END_TURN.w / 2, END_TURN.y + 27);
  c.font = '600 13px system-ui, sans-serif';
  c.fillText('Space / E', END_TURN.x + END_TURN.w / 2, END_TURN.y + 50);
  c.textAlign = 'left';
}

export function drawEffects(c, time) {
  // bell rings
  G.rings = G.rings.filter((r) => time - r.born < r.life);
  for (const r of G.rings) {
    const t = (time - r.born) / r.life;
    c.save();
    c.globalAlpha = (1 - t) * 0.8;
    c.strokeStyle = r.color;
    c.lineWidth = 5 * (1 - t) + 1;
    c.beginPath(); c.arc(r.x, r.y, 30 + t * 340, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(r.x, r.y, 16 + t * 220, 0, Math.PI * 2); c.stroke();
    c.restore();
  }
  // particles
  G.particles = G.particles.filter((p) => time - p.born < p.life);
  for (const p of G.particles) {
    const t = (time - p.born) / p.life;
    const dt = (time - p.born) / 1000;
    c.save();
    c.globalAlpha = 1 - t;
    c.fillStyle = p.color;
    c.beginPath();
    c.arc(p.x + p.vx * dt, p.y + p.vy * dt + 190 * dt * dt, p.size, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  // flying card ghosts
  G.ghosts = G.ghosts.filter((g) => time - g.born < g.life);
  for (const g of G.ghosts) {
    const t = Math.min(1, (time - g.born) / g.life);
    const x = VIEW_W / 2 + (g.toX - VIEW_W / 2) * t;
    const y = 600 + (g.toY - 600) * t - Math.sin(t * Math.PI) * 90;
    c.save();
    c.globalAlpha = 1 - t * 0.55;
    drawCard(c, g.inst, x, y, { scale: 0.72 - t * 0.3, angle: t * 0.7 });
    c.restore();
  }
  // floating numbers
  G.floaters = G.floaters.filter((f) => time - f.born < f.life);
  for (const f of G.floaters) {
    const t = (time - f.born) / f.life;
    c.save();
    c.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
    c.font = `800 ${f.size}px system-ui, sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.shadowColor = 'rgba(0,0,0,0.9)';
    c.shadowBlur = 5;
    c.fillStyle = f.color;
    c.fillText(f.text, f.x, f.y - t * 64);
    c.restore();
  }
  // banner
  if (G.banner && time < G.bannerUntil) {
    const remain = G.bannerUntil - time;
    c.save();
    c.globalAlpha = Math.min(1, remain / 350);
    c.font = '800 44px Georgia, serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const w = c.measureText(G.banner).width + 70;
    panel(c, VIEW_W / 2 - w / 2, 168, w, 68, 'rgba(8,14,22,0.82)', 'rgba(255,215,106,0.85)');
    c.fillStyle = '#ffd76a';
    c.shadowColor = 'rgba(0,0,0,0.9)';
    c.shadowBlur = 6;
    c.fillText(G.banner, VIEW_W / 2, 203);
    c.restore();
  }
}
