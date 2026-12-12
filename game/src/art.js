// All art is drawn shapes: stained-glass districts, three heroes, and the
// Silencers. No image files — the whole city is canvas geometry.

import { ACTS } from './data-enemies.js';
import { VIEW_W, VIEW_H } from './state.js';

function archWindow(c, x, y, w, h, color, alpha) {
  c.save();
  c.globalAlpha = alpha;
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x, y + h);
  c.lineTo(x, y + w / 2);
  c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
  c.lineTo(x + w, y + h);
  c.closePath();
  c.fill();
  c.globalAlpha = alpha * 0.9;
  c.strokeStyle = 'rgba(0,0,0,0.45)';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h);
  c.moveTo(x, y + h * 0.45); c.lineTo(x + w, y + h * 0.45);
  c.stroke();
  c.restore();
}

export function drawBellShape(c, x, y, s, color, dark = 'rgba(0,0,0,0.35)') {
  c.save();
  c.translate(x, y);
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(-0.42 * s, 0.34 * s);
  c.quadraticCurveTo(-0.4 * s, -0.28 * s, -0.14 * s, -0.42 * s);
  c.lineTo(0.14 * s, -0.42 * s);
  c.quadraticCurveTo(0.4 * s, -0.28 * s, 0.42 * s, 0.34 * s);
  c.lineTo(0.5 * s, 0.44 * s);
  c.lineTo(-0.5 * s, 0.44 * s);
  c.closePath();
  c.fill();
  c.fillStyle = dark;
  c.fillRect(-0.5 * s, 0.36 * s, s, 0.08 * s);
  c.beginPath(); c.arc(0, 0.56 * s, 0.11 * s, 0, Math.PI * 2); c.fill();
  c.fillRect(-0.07 * s, -0.58 * s, 0.14 * s, 0.18 * s);
  c.restore();
}

export function drawBackdrop(c, actN, time, dawn = 0) {
  const act = ACTS[actN - 1];
  const sky = c.createLinearGradient(0, 0, 0, VIEW_H);
  if (dawn > 0) {
    sky.addColorStop(0, '#7fb6d9'); sky.addColorStop(0.55, '#f2c879'); sky.addColorStop(1, '#8a5a3a');
  } else {
    sky.addColorStop(0, act.sky[0]); sky.addColorStop(1, act.sky[1]);
  }
  c.fillStyle = sky;
  c.fillRect(0, 0, VIEW_W, VIEW_H);

  // The great rose window, always behind the fight.
  const cx = VIEW_W / 2, cy = 215;
  const halo = c.createRadialGradient(cx, cy, 30, cx, cy, 340);
  halo.addColorStop(0, dawn > 0 ? 'rgba(255,236,180,0.85)' : hexA(act.glow, 0.5));
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = halo;
  c.fillRect(0, 0, VIEW_W, VIEW_H);
  c.save();
  c.translate(cx, cy);
  for (let i = 0; i < 12; i++) {
    c.rotate(Math.PI / 6);
    c.fillStyle = i % 2 ? hexA(act.accent, 0.16 + dawn * 0.2) : hexA(act.glow, 0.2);
    c.beginPath();
    c.moveTo(0, 0); c.arc(0, 0, 185, -0.11, 0.11); c.closePath(); c.fill();
  }
  c.strokeStyle = hexA(act.accent, 0.55);
  c.lineWidth = 5;
  c.beginPath(); c.arc(0, 0, 185, 0, Math.PI * 2); c.stroke();
  c.lineWidth = 3;
  c.beginPath(); c.arc(0, 0, 118, 0, Math.PI * 2); c.stroke();
  c.restore();
  drawBellShape(c, cx, cy - 8, 120, dawn > 0 ? '#ffe9a8' : hexA(act.accent, 0.8));

  // Side arches per district.
  const paneColors = ['#2e7d8f', '#c96a2e', '#5a6fc9', '#b78ae0', '#e8b34b'];
  for (let i = 0; i < 3; i++) {
    archWindow(c, 36 + i * 8, 90 + i * 6, 92, 330, paneColors[(i + actN) % 5], 0.52);
    archWindow(c, VIEW_W - 128 - i * 8, 90 + i * 6, 92, 330, paneColors[(i + actN + 2) % 5], 0.52);
  }
  if (actN === 1) { // flood water
    c.fillStyle = 'rgba(46,125,143,0.35)';
    c.fillRect(0, 468, VIEW_W, 56);
    c.strokeStyle = 'rgba(160,220,235,0.5)';
    c.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      const y = 478 + i * 6, off = Math.sin(time / 700 + i) * 26;
      c.beginPath(); c.moveTo(60 + i * 130 + off, y); c.lineTo(150 + i * 130 + off, y); c.stroke();
    }
  } else if (actN === 2) { // kiln glow + hanging shards
    const kiln = c.createRadialGradient(VIEW_W / 2, 580, 40, VIEW_W / 2, 580, 560);
    kiln.addColorStop(0, 'rgba(255,140,60,0.4)'); kiln.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = kiln; c.fillRect(0, 0, VIEW_W, VIEW_H);
    c.fillStyle = 'rgba(255,196,107,0.75)';
    for (let i = 0; i < 14; i++) {
      const x = 90 + i * 84, y = 40 + ((i * 53) % 70) + Math.sin(time / 900 + i * 2) * 5;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 9, y + 26); c.lineTo(x - 9, y + 26); c.closePath(); c.fill();
    }
  } else { // clouds below the belfry
    c.fillStyle = 'rgba(220,228,255,0.28)';
    for (let i = 0; i < 12; i++) {
      const x = ((i * 173 + time / 90) % (VIEW_W + 240)) - 120;
      const y = 462 + (i % 3) * 34;
      c.beginPath(); c.ellipse(x, y, 110, 26, 0, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 60; i++) {
      const x = (i * 211) % VIEW_W, y = (i * 97) % 300;
      c.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(time / 800 + i));
      c.fillRect(x, y, 2.4, 2.4);
    }
    c.globalAlpha = 1;
  }

  // Floor: wet stone with a reflection sheen.
  const floor = c.createLinearGradient(0, 468, 0, VIEW_H);
  floor.addColorStop(0, dawn > 0 ? '#6a4a34' : '#16222c');
  floor.addColorStop(1, dawn > 0 ? '#3c2a1e' : '#080f16');
  c.fillStyle = floor;
  c.fillRect(0, 468, VIEW_W, VIEW_H - 468);
  c.strokeStyle = 'rgba(255,255,255,0.07)';
  c.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    c.beginPath(); c.moveTo(i * 183 - 60, VIEW_H); c.lineTo(VIEW_W / 2 + (i - 3.5) * 90, 468); c.stroke();
  }
  c.beginPath(); c.moveTo(0, 468); c.lineTo(VIEW_W, 468);
  c.strokeStyle = hexA(act.accent, 0.35); c.stroke();
}

export function hexA(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

function shadow(c, x, y, w) {
  c.fillStyle = 'rgba(0,0,0,0.4)';
  c.beginPath(); c.ellipse(x, y, w, w * 0.18, 0, 0, Math.PI * 2); c.fill();
}

const HERO_LOOK = {
  mara: { cloak: '#b8862e', trim: '#ffd76a', skin: '#e8b48c', hair: '#4a2c17' },
  ivo:  { cloak: '#8c3d16', trim: '#ff8a4c', skin: '#d99a6c', hair: '#1c1410' },
  pell: { cloak: '#4c2a72', trim: '#b78ae0', skin: '#eec39e', hair: '#2a1a3a' },
};

export function drawHero(c, heroId, x, groundY, s, time, lunge = 0) {
  const look = HERO_LOOK[heroId];
  const bob = Math.sin(time / 480) * 3;
  const px = x + lunge * 46;
  shadow(c, x, groundY + 6, 62 * s);
  c.save();
  c.translate(px, groundY + bob);
  c.scale(s, s);
  // cloak
  c.fillStyle = look.cloak;
  c.beginPath();
  c.moveTo(-52, 0); c.quadraticCurveTo(-58, -120, -26, -168);
  c.lineTo(30, -168); c.quadraticCurveTo(58, -110, 50, 0);
  c.quadraticCurveTo(0, -14, -52, 0);
  c.fill();
  c.fillStyle = 'rgba(0,0,0,0.22)';
  c.beginPath(); c.moveTo(6, -168); c.lineTo(30, -168); c.quadraticCurveTo(58, -110, 50, 0); c.lineTo(6, -8); c.closePath(); c.fill();
  // trim + sash
  c.strokeStyle = look.trim; c.lineWidth = 5;
  c.beginPath(); c.moveTo(-26, -168); c.quadraticCurveTo(0, -146, 30, -168); c.stroke();
  c.fillStyle = look.trim;
  c.fillRect(-34, -96, 72, 9);
  drawBellShape(c, 2, -78, 30, look.trim);
  // head + hair/veil
  c.fillStyle = look.skin;
  c.beginPath(); c.arc(2, -192, 25, 0, Math.PI * 2); c.fill();
  c.fillStyle = look.hair;
  c.beginPath(); c.arc(2, -200, 26, Math.PI * 0.95, Math.PI * 2.05); c.fill();
  if (heroId === 'pell') {
    c.fillStyle = 'rgba(183,138,224,0.55)';
    c.beginPath(); c.moveTo(-24, -214); c.quadraticCurveTo(2, -232, 28, -214);
    c.lineTo(36, -140); c.quadraticCurveTo(2, -156, -32, -140); c.closePath(); c.fill();
  }
  c.fillStyle = '#241a12';
  c.beginPath(); c.arc(12, -192, 3, 0, Math.PI * 2); c.fill();
  // arm + tool of the trade
  c.strokeStyle = look.cloak; c.lineWidth = 17; c.lineCap = 'round';
  c.beginPath(); c.moveTo(26, -150); c.quadraticCurveTo(58, -128, 66, -96); c.stroke();
  c.fillStyle = look.skin;
  c.beginPath(); c.arc(66, -94, 10, 0, Math.PI * 2); c.fill();
  if (heroId === 'mara') { // bell hammer on a rope
    c.strokeStyle = '#8a6a3a'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(66, -94); c.lineTo(92, -138); c.stroke();
    drawBellShape(c, 98, -146, 44, '#e8b34b');
  } else if (heroId === 'ivo') { // a sphere of molten glass
    const g = c.createRadialGradient(84, -118, 4, 84, -118, 34);
    g.addColorStop(0, '#fff3c4'); g.addColorStop(0.5, '#ff8a4c'); g.addColorStop(1, 'rgba(255,90,30,0.15)');
    c.fillStyle = g;
    c.beginPath(); c.arc(84, -118, 34, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#5a4632'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(66, -94); c.lineTo(80, -108); c.stroke();
  } else { // swinging censer with smoke
    c.strokeStyle = '#c9a36a'; c.lineWidth = 3;
    const swing = Math.sin(time / 620) * 14;
    c.beginPath(); c.moveTo(66, -94); c.lineTo(88 + swing, -52); c.stroke();
    drawBellShape(c, 88 + swing, -44, 34, '#b78ae0');
    c.fillStyle = 'rgba(217,184,255,0.4)';
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.arc(88 + swing + Math.sin(time / 500 + i * 2) * 9, -66 - i * 20, 8 + i * 4, 0, Math.PI * 2);
      c.fill();
    }
  }
  c.restore();
}

// One silhouette per species; `flash` whitens the body on a hit.
export function drawEnemy(c, species, color, x, groundY, s, time, flash = 0, lunge = 0) {
  const bob = Math.sin(time / 560 + x) * 4;
  const px = x - lunge * 40;
  shadow(c, x, groundY + 6, 66 * s);
  c.save();
  c.translate(px, groundY + bob);
  c.scale(s, s);
  const body = flash > 0 ? '#ffffff' : color;
  const dark = 'rgba(10,14,22,0.55)';
  c.fillStyle = body;
  c.strokeStyle = body;
  c.lineCap = 'round';

  if (species === 'mask' || species === 'saint' || species === 'cantor') {
    const tall = species === 'cantor' ? 1.25 : species === 'saint' ? 1.12 : 1;
    c.beginPath(); // robe
    c.moveTo(-56, 0); c.quadraticCurveTo(-62, -130 * tall, -28, -176 * tall);
    c.lineTo(28, -176 * tall); c.quadraticCurveTo(62, -130 * tall, 56, 0);
    c.quadraticCurveTo(0, -16, -56, 0); c.fill();
    c.fillStyle = dark;
    c.beginPath(); c.moveTo(10, -176 * tall); c.lineTo(28, -176 * tall);
    c.quadraticCurveTo(62, -130 * tall, 56, 0); c.lineTo(10, -10); c.closePath(); c.fill();
    // arms raised or holding a muffling cloth
    c.strokeStyle = body; c.lineWidth = 16;
    c.beginPath(); c.moveTo(-30, -150 * tall); c.quadraticCurveTo(-72, -120, -78, -74); c.stroke();
    c.beginPath(); c.moveTo(30, -150 * tall); c.quadraticCurveTo(72, -120, 78, -74); c.stroke();
    // pale oval mask, mouth sewn shut — the Silencer's mark
    c.fillStyle = flash > 0 ? '#fff' : '#f0ead8';
    c.beginPath(); c.ellipse(0, -202 * tall, 27, 36, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#14100c';
    c.beginPath(); c.ellipse(-10, -208 * tall, 4.5, 7, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(10, -208 * tall, 4.5, 7, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#14100c'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(-11, -184 * tall); c.lineTo(11, -184 * tall); c.stroke();
    for (let i = -2; i <= 2; i++) {
      c.beginPath(); c.moveTo(i * 5, -189 * tall); c.lineTo(i * 5, -179 * tall); c.stroke();
    }
    if (species !== 'mask') { // halo of muffled bells
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + time / 2400;
        drawBellShape(c, Math.cos(a) * 58, -238 * tall + Math.sin(a) * 13, 22, flash > 0 ? '#fff' : '#c9a36a');
      }
    }
    // robe trim: a V of braid and a hem of small bells
    c.strokeStyle = 'rgba(0,0,0,0.4)';
    c.lineWidth = 5;
    c.beginPath(); c.moveTo(-24, -168 * tall); c.lineTo(0, -104 * tall); c.lineTo(24, -168 * tall); c.stroke();
    c.beginPath(); c.moveTo(-52, -26); c.quadraticCurveTo(0, -40, 52, -26); c.stroke();
    for (let i = -2; i <= 2; i++) drawBellShape(c, i * 24, -18, 17, flash > 0 ? '#fff' : 'rgba(0,0,0,0.45)');
    if (species === 'cantor') drawBellShape(c, 0, -112, 62, flash > 0 ? '#fff' : '#8a6a3a', 'rgba(0,0,0,0.5)');
  } else if (species === 'moth') {
    const flap = Math.sin(time / 130) * 0.5;
    for (const dir of [-1, 1]) {
      c.save(); c.rotate(dir * (0.5 + flap * 0.4));
      c.globalAlpha = 0.85;
      c.beginPath(); c.ellipse(dir * 62, -128, 66, 34, dir * 0.5, 0, Math.PI * 2); c.fill();
      c.restore();
    }
    c.globalAlpha = 1;
    c.beginPath(); c.ellipse(0, -104, 26, 58, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = dark;
    c.beginPath(); c.arc(-10, -150, 6, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(10, -150, 6, 0, Math.PI * 2); c.fill();
    c.strokeStyle = body; c.lineWidth = 4;
    c.beginPath(); c.moveTo(-8, -160); c.quadraticCurveTo(-34, -196, -48, -192); c.stroke();
    c.beginPath(); c.moveTo(8, -160); c.quadraticCurveTo(34, -196, 48, -192); c.stroke();
  } else if (species === 'hound') {
    c.beginPath(); c.ellipse(0, -76, 72, 40, 0, 0, Math.PI * 2); c.fill(); // body
    c.beginPath(); c.ellipse(-66, -118, 34, 27, -0.3, 0, Math.PI * 2); c.fill(); // head
    c.beginPath(); c.moveTo(-92, -104); c.lineTo(-122, -88); c.lineTo(-88, -80); c.closePath(); c.fill(); // snout
    c.beginPath(); c.moveTo(-52, -142); c.lineTo(-38, -178); c.lineTo(-26, -138); c.closePath(); c.fill(); // ear
    c.lineWidth = 15;
    for (const lx of [-44, -18, 30, 54]) { c.beginPath(); c.moveTo(lx, -48); c.lineTo(lx, -2); c.stroke(); }
    c.lineWidth = 10;
    c.beginPath(); c.moveTo(68, -92); c.quadraticCurveTo(104, -120, 98, -152); c.stroke(); // tail
    c.fillStyle = '#ffdf6b';
    c.beginPath(); c.arc(-74, -124, 5, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#f0ead8'; // fangs
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-116 + i * 12, -90); c.lineTo(-110 + i * 12, -76); c.lineTo(-104 + i * 12, -90); c.fill(); }
    drawBellShape(c, -40, -86, 26, '#c9a36a'); // collar bell, stuffed silent
  } else if (species === 'wraith') {
    c.globalAlpha = 0.92;
    c.beginPath();
    c.moveTo(-48, -6);
    for (let i = 0; i < 5; i++) c.quadraticCurveTo(-48 + i * 24 + 12, -34 - (i % 2) * 16, -48 + (i + 1) * 24, -6);
    c.quadraticCurveTo(60, -130, 26, -186);
    c.quadraticCurveTo(0, -204, -26, -186);
    c.quadraticCurveTo(-60, -130, -48, -6);
    c.fill();
    c.globalAlpha = 1;
    c.fillStyle = dark;
    c.beginPath(); c.ellipse(-13, -168, 6, 11, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(13, -168, 6, 11, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(0, -136, 9, 15, 0, 0, Math.PI * 2); c.fill(); // open, soundless mouth
    c.strokeStyle = body; c.lineWidth = 13;
    c.beginPath(); c.moveTo(-36, -128); c.quadraticCurveTo(-78, -104, -84, -60); c.stroke();
    c.beginPath(); c.moveTo(36, -128); c.quadraticCurveTo(78, -104, 84, -60); c.stroke();
  } else if (species === 'barnacle' || species === 'golem') {
    const w = species === 'golem' ? 62 : 56, h = species === 'golem' ? 196 : 150;
    c.beginPath(); // craggy mass
    c.moveTo(-w, 0); c.lineTo(-w - 8, -h * 0.5); c.lineTo(-w * 0.5, -h * 0.86);
    c.lineTo(-w * 0.18, -h); c.lineTo(w * 0.44, -h * 0.94); c.lineTo(w, -h * 0.55);
    c.lineTo(w - 6, 0); c.closePath(); c.fill();
    c.fillStyle = dark;
    c.beginPath(); c.moveTo(0, -h); c.lineTo(w * 0.44, -h * 0.94); c.lineTo(w, -h * 0.55); c.lineTo(w - 6, 0); c.lineTo(0, 0); c.closePath(); c.fill();
    c.strokeStyle = body; c.lineWidth = 22;
    c.beginPath(); c.moveTo(-w + 6, -h * 0.62); c.quadraticCurveTo(-w - 44, -h * 0.4, -w - 34, -14); c.stroke();
    c.beginPath(); c.moveTo(w - 6, -h * 0.62); c.quadraticCurveTo(w + 44, -h * 0.4, w + 34, -14); c.stroke();
    c.fillStyle = '#ffe9a8';
    c.beginPath(); c.arc(-16, -h * 0.8, 5.5, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(16, -h * 0.8, 5.5, 0, Math.PI * 2); c.fill();
    // a bell grown into its chest, crusted shut
    drawBellShape(c, 0, -h * 0.46, 54, flash > 0 ? '#fff' : '#9a8a6a');
    c.fillStyle = hexA('#000000', 0.25);
    for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(-38 + (i * 29) % 76, -30 - (i * 37) % 90, 7 + (i % 3) * 4, 0, Math.PI * 2); c.fill(); }
  } else if (species === 'spider') {
    c.lineWidth = 9;
    for (let i = 0; i < 4; i++) {
      for (const dir of [-1, 1]) {
        const hipY = -96 + i * 12, kneeX = dir * (86 + i * 8), footX = dir * (104 - i * 16);
        c.beginPath(); c.moveTo(dir * 26, hipY);
        c.quadraticCurveTo(kneeX, hipY - 52, footX, -4); c.stroke();
      }
    }
    c.beginPath(); c.ellipse(0, -104, 52, 46, 0, 0, Math.PI * 2); c.fill(); // abdomen
    c.beginPath(); c.ellipse(0, -140, 30, 27, 0, 0, Math.PI * 2); c.fill(); // head
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.beginPath(); c.ellipse(-18, -124, 18, 10, -0.6, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#2a1408';
    for (const [ex, ey] of [[-14, -148], [0, -154], [14, -148], [-7, -138], [7, -138]]) {
      c.beginPath(); c.arc(ex, ey, 4.5, 0, Math.PI * 2); c.fill();
    }
    c.strokeStyle = body; c.lineWidth = 6; // glass fangs
    c.beginPath(); c.moveTo(-12, -120); c.lineTo(-18, -94); c.stroke();
    c.beginPath(); c.moveTo(12, -120); c.lineTo(18, -94); c.stroke();
  } else if (species === 'imp') {
    c.beginPath(); c.ellipse(0, -86, 42, 58, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(0, -168, 32, 0, Math.PI * 2); c.fill();
    for (const dir of [-1, 1]) { // horns + wing
      c.beginPath(); c.moveTo(dir * 20, -192); c.quadraticCurveTo(dir * 52, -226, dir * 40, -196); c.closePath(); c.fill();
      c.globalAlpha = 0.75;
      c.beginPath(); c.moveTo(dir * 34, -128); c.quadraticCurveTo(dir * 108, -168, dir * 96, -92);
      c.quadraticCurveTo(dir * 62, -108, dir * 34, -96); c.closePath(); c.fill();
      c.globalAlpha = 1;
    }
    c.lineWidth = 13;
    c.beginPath(); c.moveTo(-34, -116); c.quadraticCurveTo(-70, -88, -64, -48); c.stroke();
    c.beginPath(); c.moveTo(34, -116); c.quadraticCurveTo(70, -88, 64, -48); c.stroke();
    c.beginPath(); c.moveTo(-18, -36); c.lineTo(-24, -2); c.stroke();
    c.beginPath(); c.moveTo(18, -36); c.lineTo(24, -2); c.stroke();
    c.fillStyle = '#fff3c4';
    c.beginPath(); c.arc(-11, -172, 5, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(11, -172, 5, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#2a1408'; c.lineWidth = 3;
    c.beginPath(); c.arc(0, -152, 13, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    const g = c.createRadialGradient(0, -96, 4, 0, -96, 30); // furnace belly
    g.addColorStop(0, '#fff3c4'); g.addColorStop(1, 'rgba(255,90,30,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, -96, 30, 0, Math.PI * 2); c.fill();
  } else if (species === 'rook') {
    const flap = Math.sin(time / 300) * 16;
    for (const dir of [-1, 1]) {
      c.beginPath();
      c.moveTo(dir * 18, -132);
      c.quadraticCurveTo(dir * 118, -186 - flap, dir * 132, -104 - flap);
      c.quadraticCurveTo(dir * 76, -122, dir * 30, -92);
      c.closePath(); c.fill();
    }
    c.beginPath(); c.ellipse(0, -104, 40, 62, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(0, -178, 27, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#e8b34b'; // beak
    c.beginPath(); c.moveTo(-9, -172); c.lineTo(0, -140); c.lineTo(9, -172); c.closePath(); c.fill();
    c.fillStyle = '#ffe9a8';
    c.beginPath(); c.arc(-10, -186, 4.5, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(10, -186, 4.5, 0, Math.PI * 2); c.fill();
    c.strokeStyle = body; c.lineWidth = 7;
    c.beginPath(); c.moveTo(-14, -46); c.lineTo(-18, -4); c.stroke();
    c.beginPath(); c.moveTo(14, -46); c.lineTo(18, -4); c.stroke();
    c.beginPath(); c.moveTo(0, -44); c.lineTo(-22, 2); c.lineTo(22, 2); c.closePath(); c.fill(); // tail fan
  } else if (species === 'eel') {
    c.lineWidth = 34;
    c.beginPath();
    c.moveTo(56, -6);
    c.bezierCurveTo(90, -80, -70, -96, -44, -168);
    c.bezierCurveTo(-30, -206, 22, -224, 44, -196);
    c.stroke();
    c.fillStyle = body;
    c.beginPath(); c.ellipse(52, -192, 30, 22, 0.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#0a2a2a';
    c.beginPath(); c.arc(60, -200, 5, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 3; // crackling arcs
    for (let i = 0; i < 3; i++) {
      const y = -70 - i * 52, x = Math.sin(time / 200 + i * 2.4) * 30;
      c.beginPath(); c.moveTo(x - 16, y); c.lineTo(x, y - 14); c.lineTo(x + 4, y); c.lineTo(x + 18, y - 16); c.stroke();
    }
    drawBellShape(c, -6, -120, 30, '#c9a36a');
  }
  c.restore();
}

export function suitIcon(c, suit, x, y, s, color) {
  c.save();
  c.translate(x, y);
  c.fillStyle = color;
  c.strokeStyle = color;
  if (suit === 'bell') {
    drawBellShape(c, 0, 0, s * 1.5, color);
    c.lineWidth = 2.5;
    c.beginPath(); c.arc(0, 0, s * 0.95, -0.6, 0.9); c.stroke();
    c.beginPath(); c.arc(0, 0, s * 1.25, -0.6, 0.9); c.stroke();
  } else if (suit === 'glass') {
    c.beginPath(); // a stained-glass shard
    c.moveTo(0, -s); c.lineTo(s * 0.72, s * 0.5); c.lineTo(-s * 0.4, s * 0.86); c.lineTo(-s * 0.78, -s * 0.2);
    c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, -s); c.lineTo(-s * 0.1, s * 0.7); c.stroke();
  } else if (suit === 'incense') {
    drawBellShape(c, 0, s * 0.42, s * 1.1, color);
    c.lineWidth = 3.4; c.lineCap = 'round';
    for (const dx of [-0.34, 0, 0.34]) {
      c.beginPath();
      c.moveTo(dx * s, -s * 0.1);
      c.bezierCurveTo(dx * s - s * 0.3, -s * 0.5, dx * s + s * 0.3, -s * 0.72, dx * s, -s * 1.05);
      c.stroke();
    }
  } else if (suit === 'guard') {
    c.beginPath(); // shield
    c.moveTo(0, -s); c.lineTo(s * 0.8, -s * 0.66); c.lineTo(s * 0.8, s * 0.1);
    c.quadraticCurveTo(s * 0.8, s * 0.78, 0, s);
    c.quadraticCurveTo(-s * 0.8, s * 0.78, -s * 0.8, s * 0.1);
    c.lineTo(-s * 0.8, -s * 0.66);
    c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(0, -s); c.lineTo(0, s); c.stroke();
  } else { // curse: a hand over the bell
    drawBellShape(c, 0, s * 0.2, s * 1.3, color);
    c.strokeStyle = '#14100c'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(-s * 0.8, -s * 0.7); c.lineTo(s * 0.8, s * 0.8); c.stroke();
  }
  c.restore();
}
