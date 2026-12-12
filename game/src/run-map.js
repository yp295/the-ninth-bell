// The climb: a branching map of rooms per district, ending at its boss.
// Three districts, three bosses, and the ninth bell above them all.

import { G, makeCardInstance, say } from './state.js';
import { HEROES } from './data-cards.js';

export const NODE_KINDS = {
  battle:   { icon: '⚔', label: 'Battle',   color: '#e8b34b' },
  elite:    { icon: '♛', label: 'Elite',    color: '#ff7a6b' },
  event:    { icon: '?', label: 'Event',    color: '#b78ae0' },
  shop:     { icon: '◈', label: 'Shop',     color: '#8ff0d2' },
  rest:     { icon: '☾', label: 'Rest',     color: '#7ae0d4' },
  treasure: { icon: '✦', label: 'Treasure', color: '#ffd76a' },
  boss:     { icon: '🔔', label: 'BOSS',     color: '#ffd76a' },
};

const ROWS = 6; // regular rows, then the boss row

export function startRun(heroId) {
  const hero = HEROES.find((h) => h.id === heroId) || HEROES[0];
  G.heroId = hero.id;
  G.maxHp = hero.hp;
  G.hp = hero.hp;
  G.gold = 99;
  G.deck = hero.starter.map((id) => makeCardInstance(id));
  G.relics = [];
  G.potions = [];
  G.act = 1;
  G.summary = null;
  G.deckView = false;
  G.map = generateActMap(1);
  G.screen = 'map';
  say(`${hero.name} begins the climb. Choose a room.`);
}

export function generateActMap(act) {
  const rng = G.rng;
  const rows = [];
  let id = 0;
  for (let r = 0; r < ROWS; r++) {
    const count = r === 0 ? 3 : rng.range(3, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      row.push({
        id: id++, row: r, col: i, cols: count,
        kind: rollNodeKind(r),
        edges: [], visited: false,
      });
    }
    rows.push(row);
  }
  // Guarantee a breather and a merchant before every boss.
  rows[ROWS - 1][0].kind = 'rest';
  rows[ROWS - 1][rows[ROWS - 1].length - 1].kind = 'shop';
  if (!rows.flat().some((n) => n.kind === 'elite')) rows[3][1].kind = 'elite';
  if (!rows.flat().some((n) => n.kind === 'treasure')) rows[2][0].kind = 'treasure';

  const boss = { id: id++, row: ROWS, col: 0, cols: 1, kind: 'boss', edges: [], visited: false };
  // Wire each node to the one or two nearest nodes in the row above.
  for (let r = 0; r < ROWS; r++) {
    const next = r + 1 < ROWS ? rows[r + 1] : [boss];
    for (const node of rows[r]) {
      const fx = (node.col + 0.5) / node.cols;
      const sorted = next.slice().sort((a, b) =>
        Math.abs((a.col + 0.5) / a.cols - fx) - Math.abs((b.col + 0.5) / b.cols - fx));
      node.edges = [sorted[0].id];
      if (sorted[1] && rng.chance(0.55)) node.edges.push(sorted[1].id);
    }
    // No orphan rooms: every node above needs a road in.
    for (const target of next) {
      if (!rows[r].some((n) => n.edges.includes(target.id))) {
        const fx = (target.col + 0.5) / target.cols;
        const nearest = rows[r].slice().sort((a, b) =>
          Math.abs((a.col + 0.5) / a.cols - fx) - Math.abs((b.col + 0.5) / b.cols - fx))[0];
        nearest.edges.push(target.id);
      }
    }
  }
  return { act, rows, boss, currentId: -1 };
}

function rollNodeKind(row) {
  if (row === 0) return 'battle';
  return G.rng.weighted([
    ['battle', 44], ['event', 17], ['elite', row >= 2 ? 13 : 0],
    ['shop', 10], ['rest', 10], ['treasure', 6],
  ]);
}

export function allNodes(map) {
  return [...map.rows.flat(), map.boss];
}

export function nodeById(map, id) {
  return allNodes(map).find((n) => n.id === id) || null;
}

// Rooms the player may enter next: row 0 at the start, else the current
// room's outgoing roads.
export function reachableNodes() {
  const map = G.map;
  if (!map) return [];
  if (map.currentId === -1) return map.rows[0];
  const current = nodeById(map, map.currentId);
  return current.edges.map((id) => nodeById(map, id)).filter(Boolean);
}

export function enterNode(node) {
  node.visited = true;
  G.map.currentId = node.id;
  G.stats.floorsCleared++;
  return node.kind;
}

export function advanceAct() {
  G.act++;
  G.map = generateActMap(G.act);
  G.screen = 'map';
  say(`District ${G.act} opens above you.`);
}
