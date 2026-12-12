// The map of rooms: three districts of branching roads, every road
// ending at a boss, and the last boss ending the run.

import { G, VIEW_W, VIEW_H } from './state.js';
import { ACTS, ENCOUNTERS, ENEMIES } from './data-enemies.js';
import { NODE_KINDS, allNodes, nodeById, reachableNodes } from './run-map.js';
import { drawBackdrop, drawBellShape, drawHero, hexA } from './art.js';
import { hpBar, panel, roundRect, wrapText } from './render-cards.js';
import { drawTopBar } from './render-battle.js';
import { heroDef } from './screens.js';

export function nodePosition(node) {
  const mapLeft = 400, mapRight = 1180;
  const x = node.kind === 'boss'
    ? (mapLeft + mapRight) / 2
    : mapLeft + ((node.col + 0.5) / node.cols) * (mapRight - mapLeft);
  const y = 650 - node.row * 78;
  return { x, y };
}

export function drawMap(c, time) {
  drawBackdrop(c, G.act, time);
  c.fillStyle = 'rgba(5,10,18,0.55)';
  c.fillRect(0, 56, VIEW_W, VIEW_H - 56);
  drawTopBar(c);
  const act = ACTS[G.act - 1];
  const reachable = new Set(reachableNodes().map((n) => n.id));

  // Left panel: where you are in the climb.
  panel(c, 28, 84, 320, 596);
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillStyle = '#ffd76a';
  c.font = '800 17px system-ui, sans-serif';
  c.fillText(`ACT ${G.act} OF 3`, 52, 116);
  c.fillStyle = '#f4ecd8';
  c.font = '700 27px Georgia, serif';
  const titleH = wrapText(c, act.name, 52, 148, 280, 31, 2);
  c.fillStyle = '#b8d9e8';
  c.font = 'italic 15.5px Georgia, serif';
  c.fillText(act.sub, 52, 148 + titleH + 6, 280);
  drawHero(c, G.heroId, 108, 452, 0.84, time);
  c.textAlign = 'left';
  c.fillStyle = '#ffffff';
  c.font = '700 18px Georgia, serif';
  c.fillText(heroDef().name, 188, 292, 142);
  hpBar(c, 188, 312, 132, G.hp, G.maxHp, 20);
  c.textAlign = 'left';
  c.fillStyle = '#ffd76a';
  c.font = '800 18px system-ui, sans-serif';
  c.fillText(`◈ ${G.gold} gold`, 188, 352);
  c.fillStyle = '#d8e6f0';
  c.font = '600 15.5px system-ui, sans-serif';
  c.fillText(`▦ Deck: ${G.deck.length} verses`, 188, 380);
  c.fillText(`🔔 Relics: ${G.relics.length}`, 188, 406);
  c.fillText(`⚔ Fights won: ${G.stats.battlesWon}`, 188, 432);
  c.fillText(`♛ Elites ${G.stats.elitesSlain} · Bosses ${G.stats.bossesSlain}`, 52, 482);
  // district progress: three bells
  for (let i = 1; i <= 3; i++) {
    const x = 86 + (i - 1) * 92;
    const done = i < G.act, current = i === G.act;
    if (current) { c.shadowColor = '#ffd76a'; c.shadowBlur = 16; }
    drawBellShape(c, x, 532, 52, done ? '#ffd76a' : current ? '#ffe9a8' : 'rgba(140,150,160,0.45)');
    c.shadowBlur = 0;
    c.textAlign = 'center';
    c.fillStyle = done || current ? '#ffd76a' : '#8a95a3';
    c.font = '700 13px system-ui, sans-serif';
    c.fillText(done ? 'RUNG' : current ? 'CLIMBING' : 'SILENT', x, 572);
    c.textAlign = 'left';
  }
  c.fillStyle = '#f4ecd8';
  c.font = '700 17px Georgia, serif';
  c.fillText('Choose your next room →', 52, 606);
  c.fillStyle = 'rgba(216,230,240,0.8)';
  c.font = '500 14px system-ui, sans-serif';
  wrapText(c, 'Glowing rooms are reachable. Every road ends at the district boss — beat all three and ring the ninth bell.',
    52, 632, 276, 19, 3);

  // Roads
  const map = G.map;
  for (const node of allNodes(map)) {
    const from = nodePosition(node);
    for (const edgeId of node.edges) {
      const to = nodePosition(nodeById(map, edgeId));
      const live = node.id === map.currentId || (map.currentId === -1 && node.row === 0);
      c.strokeStyle = live ? 'rgba(255,215,106,0.85)' : 'rgba(200,215,230,0.32)';
      c.lineWidth = live ? 4 : 2.5;
      c.setLineDash(live ? [] : [7, 7]);
      c.beginPath();
      c.moveTo(from.x, from.y);
      c.quadraticCurveTo((from.x + to.x) / 2, (from.y + to.y) / 2 - 12, to.x, to.y);
      c.stroke();
      c.setLineDash([]);
    }
  }
  // The hero's starting step
  if (map.currentId === -1) {
    c.textAlign = 'center';
    c.fillStyle = '#ffd76a';
    c.font = '800 15px system-ui, sans-serif';
    c.fillText('▲ YOU START HERE — pick a glowing room', 790, 692);
    c.textAlign = 'left';
  }

  // Rooms
  for (const node of allNodes(map)) {
    const { x, y } = nodePosition(node);
    const kind = NODE_KINDS[node.kind];
    const isBoss = node.kind === 'boss';
    const r = isBoss ? 46 : 33;
    const canEnter = reachable.has(node.id);
    const isCurrent = node.id === map.currentId;
    const hot = G.hover?.kind === 'node' && G.hover.index === node.id;
    if (canEnter) {
      c.save();
      c.shadowColor = kind.color;
      c.shadowBlur = 22 + Math.sin(time / 240) * 8;
      c.beginPath(); c.arc(x, y, r + 5, 0, Math.PI * 2);
      c.fillStyle = hexA(kind.color, 0.3);
      c.fill();
      c.restore();
    }
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
    const grad = c.createRadialGradient(x - r * 0.3, y - r * 0.35, 4, x, y, r);
    grad.addColorStop(0, node.visited ? '#5a6672' : '#2c4a5c');
    grad.addColorStop(1, node.visited ? '#39424c' : '#12242f');
    c.fillStyle = grad;
    c.fill();
    c.strokeStyle = isCurrent ? '#ffffff' : canEnter ? kind.color : 'rgba(200,215,230,0.45)';
    c.lineWidth = isCurrent || hot ? 4.5 : 3;
    c.stroke();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `${isBoss ? 40 : 30}px system-ui, sans-serif`;
    c.fillStyle = node.visited ? 'rgba(255,255,255,0.55)' : '#ffffff';
    c.fillText(node.visited && !isCurrent ? '✓' : kind.icon, x, isBoss ? y + 1 : y - 9);
    c.font = `800 ${isBoss ? 16 : 11.5}px system-ui, sans-serif`;
    c.fillStyle = canEnter || isBoss ? kind.color : 'rgba(216,230,240,0.85)';
    c.shadowColor = 'rgba(0,0,0,0.9)';
    c.shadowBlur = 4;
    const bossName = ENEMIES[ENCOUNTERS[G.act].boss[0]].name;
    if (isBoss) c.fillText(`🔔 BOSS — ${bossName}`, x, y - r - 18);
    else c.fillText(kind.label, x, y + 21);
    c.shadowBlur = 0;
    c.textAlign = 'left';
  }

  // Legend
  const legend = ['battle', 'elite', 'event', 'shop', 'rest', 'treasure'];
  legend.forEach((kindId, i) => {
    const x = 420 + i * 128, y = 92;
    c.font = '19px system-ui, sans-serif';
    c.fillStyle = NODE_KINDS[kindId].color;
    c.fillText(NODE_KINDS[kindId].icon, x, y);
    c.font = '600 14px system-ui, sans-serif';
    c.fillStyle = 'rgba(244,236,216,0.9)';
    c.fillText(NODE_KINDS[kindId].label, x + 26, y);
  });
}
