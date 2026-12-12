// Card faces and the shared furniture of the interface: panels, buttons,
// bars and wrapped text. Cards must read at a glance, even shrunk.

import { CARDS, SUITS, cardStats, describeCard } from './data-cards.js';
import { suitIcon, hexA } from './art.js';

export const CARD_W = 158;
export const CARD_H = 222;

export function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

export function panel(c, x, y, w, h, fill = 'rgba(10,20,30,0.88)', stroke = 'rgba(232,179,75,0.5)') {
  roundRect(c, x, y, w, h, 14);
  c.fillStyle = fill;
  c.fill();
  c.strokeStyle = stroke;
  c.lineWidth = 2;
  c.stroke();
}

export function button(c, x, y, w, h, label, { hot = false, disabled = false, color = '#e8b34b' } = {}) {
  roundRect(c, x, y, w, h, 12);
  const grad = c.createLinearGradient(x, y, x, y + h);
  if (disabled) { grad.addColorStop(0, '#3a4149'); grad.addColorStop(1, '#262b32'); }
  else if (hot) { grad.addColorStop(0, '#ffd76a'); grad.addColorStop(1, '#c98f2e'); }
  else { grad.addColorStop(0, '#274b5c'); grad.addColorStop(1, '#16303e'); }
  c.fillStyle = grad;
  c.fill();
  c.strokeStyle = disabled ? '#555c66' : color;
  c.lineWidth = 2.5;
  c.stroke();
  c.fillStyle = disabled ? '#8a8f98' : hot ? '#2a1c05' : '#f4ecd8';
  c.font = `700 ${Math.min(24, h * 0.42)}px Georgia, 'Times New Roman', serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(label, x + w / 2, y + h / 2 + 1);
  return { x, y, w, h };
}

export function wrapText(c, text, x, y, maxWidth, lineHeight, maxLines = 6) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (c.measureText(trial).width > maxWidth && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  lines.slice(0, maxLines).forEach((l, i) => c.fillText(l, x, y + i * lineHeight));
  return Math.min(lines.length, maxLines) * lineHeight;
}

export function hpBar(c, x, y, w, hp, maxHp, h = 18) {
  roundRect(c, x, y, w, h, h / 2);
  c.fillStyle = 'rgba(0,0,0,0.65)';
  c.fill();
  const frac = Math.max(0, hp / maxHp);
  if (frac > 0) {
    roundRect(c, x + 2, y + 2, (w - 4) * frac, h - 4, (h - 4) / 2);
    const grad = c.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, frac > 0.35 ? '#5ec96b' : '#e05a4c');
    grad.addColorStop(1, frac > 0.35 ? '#9be15d' : '#ff8a6b');
    c.fillStyle = grad;
    c.fill();
  }
  c.strokeStyle = 'rgba(255,255,255,0.35)';
  c.lineWidth = 1.5;
  roundRect(c, x, y, w, h, h / 2);
  c.stroke();
  c.fillStyle = '#ffffff';
  c.font = `700 ${h - 3}px system-ui, sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.shadowColor = 'rgba(0,0,0,0.8)';
  c.shadowBlur = 3;
  c.fillText(`${Math.max(0, hp)} / ${maxHp}`, x + w / 2, y + h / 2 + 1);
  c.shadowBlur = 0;
  c.textAlign = 'left';
}

const RARITY_FRAME = {
  starter: '#9a8a6a', common: '#b8c4cc', uncommon: '#4fc9e8', rare: '#ffd76a', curse: '#5a5f68',
};

// One card face, centred on (cx, cy). `dim` greys an unplayable card.
export function drawCard(c, inst, cx, cy, { scale = 1, angle = 0, hot = false, dim = false, selected = false } = {}) {
  const def = CARDS[inst.id];
  const s = cardStats(inst.id, inst.upgraded);
  const suit = SUITS[def.suit];
  const w = CARD_W * scale, h = CARD_H * scale;
  c.save();
  c.translate(cx, cy);
  c.rotate(angle);
  if (hot || selected) {
    c.shadowColor = selected ? '#ffd76a' : suit.glow;
    c.shadowBlur = 26;
  } else {
    c.shadowColor = 'rgba(0,0,0,0.55)';
    c.shadowBlur = 10;
    c.shadowOffsetY = 5;
  }
  // frame + body
  roundRect(c, -w / 2, -h / 2, w, h, 14 * scale);
  const body = c.createLinearGradient(0, -h / 2, 0, h / 2);
  body.addColorStop(0, '#fdf6e0');
  body.addColorStop(0.55, '#f3e5c3');
  body.addColorStop(1, '#e2cf9f');
  c.fillStyle = dim ? '#b9b2a0' : body;
  c.fill();
  c.shadowBlur = 0;
  c.shadowOffsetY = 0;
  c.strokeStyle = RARITY_FRAME[def.rarity];
  c.lineWidth = (def.rarity === 'rare' ? 5 : 3.5) * scale;
  c.stroke();
  // suit banner
  c.save();
  roundRect(c, -w / 2, -h / 2, w, h, 14 * scale);
  c.clip();
  const bannerGrad = c.createLinearGradient(-w / 2, 0, w / 2, 0);
  bannerGrad.addColorStop(0, suit.deep);
  bannerGrad.addColorStop(1, suit.color);
  c.fillStyle = dim ? '#6a6f76' : bannerGrad;
  c.fillRect(-w / 2, -h / 2, w, 44 * scale);
  // art window
  const artGrad = c.createRadialGradient(0, -h * 0.16, 6, 0, -h * 0.16, w * 0.62);
  artGrad.addColorStop(0, hexA(suit.glow, 0.85));
  artGrad.addColorStop(1, hexA(suit.deep, 0.9));
  c.fillStyle = dim ? '#8a8f98' : artGrad;
  c.fillRect(-w / 2 + 9 * scale, -h / 2 + 50 * scale, w - 18 * scale, 74 * scale);
  c.strokeStyle = 'rgba(60,40,10,0.55)';
  c.lineWidth = 2 * scale;
  c.strokeRect(-w / 2 + 9 * scale, -h / 2 + 50 * scale, w - 18 * scale, 74 * scale);
  suitIcon(c, def.suit, 0, -h * 0.16, 30 * scale, dim ? '#5a5f68' : suit.deep);
  c.restore();

  // name
  c.fillStyle = '#fff8e6';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.shadowColor = 'rgba(0,0,0,0.6)';
  c.shadowBlur = 3;
  const name = def.name + (inst.upgraded ? '+' : '');
  let nameSize = 17 * scale;
  c.font = `700 ${nameSize}px Georgia, serif`;
  while (c.measureText(name).width > w - 56 * scale && nameSize > 11 * scale) {
    nameSize -= scale;
    c.font = `700 ${nameSize}px Georgia, serif`;
  }
  c.fillText(name, 10 * scale, -h / 2 + 23 * scale);
  c.shadowBlur = 0;
  // cost orb
  c.beginPath();
  c.arc(-w / 2 + 20 * scale, -h / 2 + 20 * scale, 17 * scale, 0, Math.PI * 2);
  const orb = c.createRadialGradient(-w / 2 + 14 * scale, -h / 2 + 13 * scale, 3, -w / 2 + 20 * scale, -h / 2 + 20 * scale, 18 * scale);
  orb.addColorStop(0, '#bfe9ff'); orb.addColorStop(0.55, '#3a9ad9'); orb.addColorStop(1, '#14507c');
  c.fillStyle = def.unplayable ? '#555c66' : orb;
  c.fill();
  c.strokeStyle = '#eaf6ff';
  c.lineWidth = 2.2 * scale;
  c.stroke();
  c.fillStyle = '#ffffff';
  c.font = `800 ${20 * scale}px system-ui, sans-serif`;
  c.fillText(def.unplayable ? '✕' : `${s.cost}`, -w / 2 + 20 * scale, -h / 2 + 21 * scale);
  // type line
  c.fillStyle = suit.deep;
  c.font = `700 ${12.5 * scale}px system-ui, sans-serif`;
  c.fillText(`${suit.label} · ${def.type.toUpperCase()}${def.rarity === 'rare' ? ' · ★ RARE' : def.rarity === 'uncommon' ? ' · ◆' : ''}`,
    0, -h / 2 + 138 * scale);
  // rules text
  c.fillStyle = '#2c2110';
  c.font = `600 ${13.5 * scale}px system-ui, sans-serif`;
  const lines = describeCard(inst.id, inst.upgraded).filter(Boolean);
  let textY = -h / 2 + 156 * scale;
  for (const line of lines) {
    if (textY > h / 2 - 12 * scale) break;
    textY += wrapText(c, line, 0, textY, w - 18 * scale, 16.5 * scale, 2);
  }
  if (dim && !def.unplayable) {
    c.fillStyle = 'rgba(20,24,32,0.35)';
    roundRect(c, -w / 2, -h / 2, w, h, 14 * scale);
    c.fill();
  }
  c.restore();
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}
