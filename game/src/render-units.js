// render-units.js — wardens and wraiths as silhouettes, not counters.
// Tower shield, long lance, hooded bow, tide staff, ember flask; hunched
// husk, brine sac, horned brute, tattered wraith. Each reads at 768px wide,
// with an outline, a soft shadow and an HP bar that never stacks.

import { G } from './state.js';
import { tileCenter } from './render-board.js';
import { drawLeviathan } from './render-boss.js';

const OUTLINE = 'rgba(24,20,28,0.9)';

function shape(ctx, fill, path) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.2; ctx.lineJoin = 'round';
  ctx.beginPath(); path(); ctx.closePath(); ctx.fill(); ctx.stroke();
}

function head(ctx, cx, cy, r, skin = '#f0c297') {
  shape(ctx, skin, () => ctx.arc(cx, cy, r, 0, 7));
}

function drawBulwark(ctx, x, y, u) {
  // legs + armoured skirt
  shape(ctx, '#5d4a33', () => { ctx.rect(x - 11, y - 14, 9, 15); ctx.rect(x + 3, y - 14, 9, 15); });
  shape(ctx, u.dark, () => { ctx.moveTo(x - 14, y - 30); ctx.lineTo(x + 14, y - 30); ctx.lineTo(x + 11, y - 12); ctx.lineTo(x - 11, y - 12); });
  // the tower shield is the silhouette
  shape(ctx, u.color, () => {
    ctx.moveTo(x - 4, y - 52); ctx.lineTo(x + 22, y - 52); ctx.lineTo(x + 22, y - 16);
    ctx.quadraticCurveTo(x + 9, y - 6, x - 4, y - 16);
  });
  shape(ctx, '#fff3d6', () => { ctx.moveTo(x + 9, y - 48); ctx.lineTo(x + 15, y - 34); ctx.lineTo(x + 9, y - 20); ctx.lineTo(x + 3, y - 34); });
  ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(x + 9, y - 34, 4.4, 0, 7); ctx.fill();
  // helm + plume behind the shield
  head(ctx, x - 9, y - 46, 8.5);
  shape(ctx, '#b0b7bf', () => ctx.arc(x - 9, y - 48, 9.5, Math.PI, 0));
  shape(ctx, '#c0392b', () => { ctx.moveTo(x - 16, y - 55); ctx.quadraticCurveTo(x - 24, y - 62, x - 18, y - 48); ctx.quadraticCurveTo(x - 13, y - 52, x - 11, y - 55); });
  // mace arm
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 13, y - 34); ctx.lineTo(x - 22, y - 24); ctx.stroke();
  shape(ctx, '#8d939c', () => ctx.arc(x - 24, y - 26, 6, 0, 7));
}

function drawLancer(ctx, x, y, u) {
  shape(ctx, '#33566b', () => { ctx.moveTo(x - 8, y - 26); ctx.lineTo(x - 2, y - 26); ctx.lineTo(x - 6, y); ctx.lineTo(x - 13, y); });
  shape(ctx, '#33566b', () => { ctx.moveTo(x + 2, y - 26); ctx.lineTo(x + 9, y - 26); ctx.lineTo(x + 15, y); ctx.lineTo(x + 7, y); });
  shape(ctx, u.color, () => { ctx.moveTo(x - 11, y - 46); ctx.lineTo(x + 11, y - 46); ctx.lineTo(x + 8, y - 24); ctx.lineTo(x - 8, y - 24); });
  shape(ctx, '#e8f6f9', () => { ctx.moveTo(x - 11, y - 46); ctx.lineTo(x + 11, y - 46); ctx.lineTo(x + 10, y - 40); ctx.lineTo(x - 10, y - 40); });
  head(ctx, x, y - 53, 8.5);
  shape(ctx, u.dark, () => ctx.arc(x, y - 55, 9.5, Math.PI * 0.95, Math.PI * 2.05));
  shape(ctx, '#e8f6f9', () => { ctx.moveTo(x - 3, y - 64); ctx.quadraticCurveTo(x + 8, y - 68, x + 13, y - 58); ctx.quadraticCurveTo(x + 5, y - 60, x, y - 58); });
  // the long lance, diagonal across the tile
  ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 24, y - 8); ctx.lineTo(x + 26, y - 58); ctx.stroke();
  shape(ctx, '#dfe7ec', () => { ctx.moveTo(x + 26, y - 58); ctx.lineTo(x + 36, y - 68); ctx.lineTo(x + 31, y - 52); });
  ctx.fillStyle = u.color;
  ctx.beginPath(); ctx.moveTo(x + 20, y - 52); ctx.lineTo(x + 30, y - 46); ctx.lineTo(x + 19, y - 43); ctx.closePath(); ctx.fill();
}

function drawRanger(ctx, x, y, u) {
  shape(ctx, '#4a5d3a', () => { ctx.moveTo(x - 8, y - 24); ctx.lineTo(x - 1, y - 24); ctx.lineTo(x - 5, y); ctx.lineTo(x - 12, y); });
  shape(ctx, '#4a5d3a', () => { ctx.moveTo(x + 2, y - 24); ctx.lineTo(x + 9, y - 24); ctx.lineTo(x + 14, y); ctx.lineTo(x + 6, y); });
  shape(ctx, u.color, () => { ctx.moveTo(x - 11, y - 44); ctx.lineTo(x + 11, y - 44); ctx.lineTo(x + 13, y - 20); ctx.lineTo(x - 13, y - 20); });
  shape(ctx, '#6d4c2f', () => ctx.rect(x - 11, y - 28, 22, 5));
  head(ctx, x, y - 50, 8.5);
  // hood with a point — the ranger read
  shape(ctx, u.dark, () => {
    ctx.moveTo(x - 11, y - 42); ctx.quadraticCurveTo(x - 12, y - 62, x + 2, y - 63);
    ctx.lineTo(x + 15, y - 56); ctx.quadraticCurveTo(x + 11, y - 46, x + 11, y - 42);
    ctx.quadraticCurveTo(x, y - 47, x - 11, y - 42);
  });
  // bow, drawn
  ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x + 17, y - 36, 19, -1.25, 1.25); ctx.stroke();
  ctx.strokeStyle = 'rgba(240,240,230,0.9)'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + 17 + Math.cos(-1.25) * 19, y - 36 + Math.sin(-1.25) * 19);
  ctx.lineTo(x + 8, y - 36);
  ctx.lineTo(x + 17 + Math.cos(1.25) * 19, y - 36 + Math.sin(1.25) * 19);
  ctx.stroke();
  ctx.strokeStyle = '#d8c9a3'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(x + 6, y - 36); ctx.lineTo(x + 30, y - 36); ctx.stroke();
  shape(ctx, '#e8f6f9', () => { ctx.moveTo(x + 30, y - 40); ctx.lineTo(x + 37, y - 36); ctx.lineTo(x + 30, y - 32); });
  // quiver
  shape(ctx, '#6d4c2f', () => { ctx.moveTo(x - 16, y - 44); ctx.lineTo(x - 9, y - 46); ctx.lineTo(x - 12, y - 26); ctx.lineTo(x - 18, y - 28); });
}

function drawTidecaller(ctx, x, y, u) {
  // flowing robe to the ground
  shape(ctx, u.color, () => {
    ctx.moveTo(x - 10, y - 46); ctx.lineTo(x + 10, y - 46);
    ctx.quadraticCurveTo(x + 17, y - 18, x + 15, y);
    ctx.quadraticCurveTo(x, y + 3, x - 15, y);
    ctx.quadraticCurveTo(x - 17, y - 18, x - 10, y - 46);
  });
  shape(ctx, '#cfe4ff', () => { ctx.moveTo(x - 10, y - 46); ctx.lineTo(x + 10, y - 46); ctx.lineTo(x + 8, y - 38); ctx.quadraticCurveTo(x, y - 34, x - 8, y - 38); });
  ctx.strokeStyle = 'rgba(220,240,255,0.8)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x, y - 16, 9, 0.3, Math.PI - 0.3); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y - 8, 11, 0.3, Math.PI - 0.3); ctx.stroke();
  head(ctx, x, y - 53, 8.5);
  shape(ctx, '#3e5f9e', () => { ctx.moveTo(x - 9, y - 56); ctx.quadraticCurveTo(x, y - 68, x + 9, y - 56); ctx.quadraticCurveTo(x, y - 60, x - 9, y - 56); });
  // staff with a glowing tide orb
  ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 16, y); ctx.lineTo(x + 20, y - 56); ctx.stroke();
  const glow = ctx.createRadialGradient(x + 20, y - 62, 2, x + 20, y - 62, 17);
  glow.addColorStop(0, 'rgba(160,220,255,0.95)'); glow.addColorStop(1, 'rgba(90,160,255,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x + 20, y - 62, 17, 0, 7); ctx.fill();
  shape(ctx, '#9fd8ff', () => ctx.arc(x + 20, y - 62, 7, 0, 7));
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + 17.5, y - 65, 2.2, 0, 7); ctx.fill();
}

function drawEmberwright(ctx, x, y, u) {
  shape(ctx, '#5d3a2a', () => { ctx.moveTo(x - 8, y - 22); ctx.lineTo(x - 1, y - 22); ctx.lineTo(x - 5, y); ctx.lineTo(x - 12, y); });
  shape(ctx, '#5d3a2a', () => { ctx.moveTo(x + 2, y - 22); ctx.lineTo(x + 9, y - 22); ctx.lineTo(x + 14, y); ctx.lineTo(x + 6, y); });
  shape(ctx, u.color, () => { ctx.moveTo(x - 12, y - 42); ctx.lineTo(x + 12, y - 42); ctx.lineTo(x + 10, y - 20); ctx.lineTo(x - 10, y - 20); });
  shape(ctx, '#ffd54f', () => { ctx.moveTo(x - 4, y - 42); ctx.lineTo(x + 4, y - 42); ctx.lineTo(x, y - 30); });
  head(ctx, x, y - 49, 8.5);
  // tall soot-stained hat, bent tip
  shape(ctx, u.dark, () => {
    ctx.moveTo(x - 13, y - 54); ctx.lineTo(x + 13, y - 54); ctx.lineTo(x + 7, y - 56);
    ctx.quadraticCurveTo(x + 4, y - 74, x + 14, y - 78);
    ctx.quadraticCurveTo(x + 2, y - 80, x - 4, y - 62); ctx.lineTo(x - 7, y - 56);
  });
  // flask held high, ember glow inside
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 10, y - 38); ctx.lineTo(x + 20, y - 48); ctx.stroke();
  const glow = ctx.createRadialGradient(x + 23, y - 54, 2, x + 23, y - 54, 16);
  glow.addColorStop(0, 'rgba(255,190,90,0.95)'); glow.addColorStop(1, 'rgba(255,110,40,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x + 23, y - 54, 16, 0, 7); ctx.fill();
  shape(ctx, '#ffab40', () => ctx.arc(x + 23, y - 52, 8, 0, 7));
  shape(ctx, '#8d6e63', () => ctx.rect(x + 20, y - 64, 6, 6));
  ctx.fillStyle = '#fff3e0'; ctx.beginPath(); ctx.arc(x + 20, y - 55, 2.4, 0, 7); ctx.fill();
  // bandolier of spare flasks
  for (let i = 0; i < 3; i++) {
    shape(ctx, i === 1 ? '#ffab40' : '#a1887f', () => ctx.arc(x - 7 + i * 7, y - 24, 3.6, 0, 7));
  }
}

function drawHusk(ctx, x, y, u) {
  // hunched, long arms, silt dripping
  shape(ctx, u.dark, () => { ctx.moveTo(x - 7, y - 20); ctx.lineTo(x, y - 20); ctx.lineTo(x - 4, y); ctx.lineTo(x - 11, y); });
  shape(ctx, u.dark, () => { ctx.moveTo(x + 3, y - 20); ctx.lineTo(x + 10, y - 20); ctx.lineTo(x + 14, y); ctx.lineTo(x + 6, y); });
  shape(ctx, u.color, () => {
    ctx.moveTo(x - 13, y - 26); ctx.quadraticCurveTo(x - 16, y - 48, x + 2, y - 50);
    ctx.quadraticCurveTo(x + 15, y - 46, x + 13, y - 24);
    ctx.quadraticCurveTo(x, y - 18, x - 13, y - 26);
  });
  ctx.strokeStyle = 'rgba(60,70,78,0.8)'; ctx.lineWidth = 2.2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(x - 8 + i * 8, y - 44); ctx.lineTo(x - 6 + i * 8, y - 28); ctx.stroke();
  }
  shape(ctx, '#c3ccd4', () => ctx.arc(x + 4, y - 52, 8.5, 0, 7));
  ctx.fillStyle = '#ff5252';
  ctx.beginPath(); ctx.arc(x + 1, y - 53, 2, 0, 7); ctx.arc(x + 8, y - 53, 2, 0, 7); ctx.fill();
  // claw arms reaching forward
  ctx.strokeStyle = u.dark; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 11, y - 38); ctx.lineTo(x - 22, y - 18); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 12, y - 38); ctx.lineTo(x + 23, y - 20); ctx.stroke();
  ctx.strokeStyle = '#e8edf0'; ctx.lineWidth = 2.4;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(x + s * 22, y - 19);
      ctx.lineTo(x + s * (26 + i * 2), y - 12 - i * 3);
      ctx.stroke();
    }
  }
}

function drawSpitter(ctx, x, y, u) {
  shape(ctx, u.dark, () => { ctx.moveTo(x - 8, y - 18); ctx.lineTo(x - 1, y - 18); ctx.lineTo(x - 5, y); ctx.lineTo(x - 12, y); });
  shape(ctx, u.dark, () => { ctx.moveTo(x + 2, y - 18); ctx.lineTo(x + 9, y - 18); ctx.lineTo(x + 13, y); ctx.lineTo(x + 5, y); });
  // swollen brine sac is the silhouette
  shape(ctx, u.color, () => ctx.ellipse(x, y - 32, 16, 19, 0, 0, 7));
  shape(ctx, '#d7e58a', () => ctx.ellipse(x - 4, y - 38, 8, 10, -0.4, 0, 7));
  ctx.fillStyle = 'rgba(95,109,31,0.75)';
  for (const [ox, oy, r] of [[6, -26, 3.4], [-8, -24, 2.8], [3, -44, 2.6]]) {
    ctx.beginPath(); ctx.arc(x + ox, y + oy, r, 0, 7); ctx.fill();
  }
  shape(ctx, '#cddc7a', () => ctx.arc(x, y - 55, 8, 0, 7));
  // snout
  shape(ctx, u.dark, () => { ctx.moveTo(x - 5, y - 52); ctx.lineTo(x - 16, y - 47); ctx.lineTo(x - 5, y - 44); });
  ctx.fillStyle = '#ff5252';
  ctx.beginPath(); ctx.arc(x - 3, y - 57, 2, 0, 7); ctx.arc(x + 4, y - 57, 2, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(180,230,120,0.9)';
  ctx.beginPath(); ctx.arc(x - 18, y - 45, 3, 0, 7); ctx.fill();
}

function drawBrute(ctx, x, y, u) {
  shape(ctx, '#4e342e', () => { ctx.moveTo(x - 12, y - 22); ctx.lineTo(x - 3, y - 22); ctx.lineTo(x - 6, y); ctx.lineTo(x - 16, y); });
  shape(ctx, '#4e342e', () => { ctx.moveTo(x + 4, y - 22); ctx.lineTo(x + 13, y - 22); ctx.lineTo(x + 17, y); ctx.lineTo(x + 7, y); });
  // massive shoulders, wider than the tile is tall
  shape(ctx, u.color, () => {
    ctx.moveTo(x - 24, y - 44); ctx.quadraticCurveTo(x - 26, y - 62, x, y - 63);
    ctx.quadraticCurveTo(x + 26, y - 62, x + 24, y - 44);
    ctx.lineTo(x + 17, y - 20); ctx.lineTo(x - 17, y - 20);
  });
  shape(ctx, '#a1887f', () => ctx.ellipse(x, y - 34, 12, 13, 0, 0, 7));
  ctx.strokeStyle = 'rgba(62,39,35,0.8)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x - 18, y - 52); ctx.quadraticCurveTo(x, y - 44, x + 18, y - 52); ctx.stroke();
  // small head sunk between horns
  shape(ctx, '#bcaaa4', () => ctx.arc(x, y - 60, 8.5, 0, 7));
  ctx.strokeStyle = '#efebe9'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 8, y - 64); ctx.quadraticCurveTo(x - 20, y - 70, x - 22, y - 58); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, y - 64); ctx.quadraticCurveTo(x + 20, y - 70, x + 22, y - 58); ctx.stroke();
  ctx.fillStyle = '#ff5252';
  ctx.beginPath(); ctx.arc(x - 3.4, y - 61, 2.1, 0, 7); ctx.arc(x + 3.4, y - 61, 2.1, 0, 7); ctx.fill();
  // knuckle-dragging fists
  shape(ctx, u.dark, () => ctx.arc(x - 25, y - 16, 8.5, 0, 7));
  shape(ctx, u.dark, () => ctx.arc(x + 25, y - 16, 8.5, 0, 7));
}

function drawWraith(ctx, x, y, u) {
  const sway = Math.sin(G.time * 2.2 + u.bobSeed) * 2.4;
  // tattered cloak, no feet — it floats
  shape(ctx, u.color, () => {
    ctx.moveTo(x - 13 + sway, y - 46);
    ctx.quadraticCurveTo(x + sway, y - 58, x + 13 + sway, y - 46);
    ctx.quadraticCurveTo(x + 16 + sway, y - 22, x + 11 + sway, y - 8);
    ctx.lineTo(x + 5 + sway, y - 16); ctx.lineTo(x + sway, y - 6);
    ctx.lineTo(x - 6 + sway, y - 16); ctx.lineTo(x - 12 + sway, y - 8);
    ctx.quadraticCurveTo(x - 16 + sway, y - 24, x - 13 + sway, y - 46);
  });
  shape(ctx, u.dark, () => {
    ctx.moveTo(x - 10 + sway, y - 44);
    ctx.quadraticCurveTo(x + sway, y - 56, x + 10 + sway, y - 44);
    ctx.quadraticCurveTo(x + sway, y - 38, x - 10 + sway, y - 44);
  });
  ctx.fillStyle = '#1a1030';
  ctx.beginPath(); ctx.ellipse(x + sway, y - 47, 7.5, 8.5, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#b9f6ff';
  ctx.beginPath(); ctx.arc(x - 3 + sway, y - 48, 2.1, 0, 7); ctx.arc(x + 3.4 + sway, y - 48, 2.1, 0, 7); ctx.fill();
  // mist claws
  ctx.strokeStyle = 'rgba(220,205,255,0.9)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + s * 13 + sway, y - 30);
    ctx.quadraticCurveTo(x + s * 22 + sway, y - 26, x + s * 24 + sway, y - 18);
    ctx.stroke();
  }
}

const PAINTERS = {
  bulwark: drawBulwark, lancer: drawLancer, ranger: drawRanger,
  tidecaller: drawTidecaller, emberwright: drawEmberwright,
  husk: drawHusk, spitter: drawSpitter, brute: drawBrute, wraith: drawWraith,
};

// One figure, feet at (px, py). Reused by board, ribbon, roster, bestiary.
export function drawFigure(ctx, kind, color, dark, px, py, scale = 1, bobSeed = 0) {
  ctx.save();
  ctx.translate(px, py);
  ctx.scale(scale, scale);
  const fake = { kind, color, dark, bobSeed };
  if (kind === 'leviathan') drawLeviathan(ctx, 0, 0, 0.62);
  else PAINTERS[kind](ctx, 0, 0, fake);
  ctx.restore();
}

export function drawUnits(ctx) {
  const sorted = [...G.units].filter((u) => u.hp > 0).sort((a, b) => a.drawY - b.drawY);
  for (const u of sorted) {
    const c = tileCenter(u.drawX, u.drawY);
    const bob = u.kind === 'wraith' ? Math.sin(G.time * 2.4 + u.bobSeed) * 3 - 4
      : Math.sin(G.time * 2 + u.bobSeed) * 1.1;
    const feetY = c.py + 29 + bob;
    // soft shadow
    ctx.fillStyle = 'rgba(18,28,20,0.42)';
    ctx.beginPath(); ctx.ellipse(c.px + 3, c.py + 30, u.kind === 'brute' ? 30 : 23, 8.5, 0, 0, 7); ctx.fill();
    // side ring: gold wardens, violet wraiths
    ctx.strokeStyle = u.side === 'hero' ? 'rgba(255,213,79,0.9)' : 'rgba(186,140,255,0.85)';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(c.px, c.py + 29, 24, 9, 0, 0, 7); ctx.stroke();

    ctx.save();
    if (u.side === 'hero' && u.acted && G.phase === 'player') ctx.globalAlpha = 0.62;
    if (u.flash > 0) { ctx.shadowColor = 'rgba(255,80,60,0.95)'; ctx.shadowBlur = 16 * u.flash; }
    if (u.kind === 'leviathan') drawLeviathan(ctx, c.px, feetY, 1);
    else drawFigure(ctx, u.kind, u.color, u.dark, c.px, feetY, 1.12, u.bobSeed);
    ctx.restore();

    // HP bar with numbers — readable, above the head, never stacked
    const w = u.kind === 'leviathan' ? 92 : 46;
    const bx = c.px - w / 2, by = feetY - (u.kind === 'leviathan' ? 158 : 82);
    ctx.fillStyle = 'rgba(12,16,20,0.82)';
    ctx.beginPath(); ctx.roundRect(bx - 2, by - 2, w + 4, 13, 4); ctx.fill();
    ctx.fillStyle = u.side === 'hero' ? '#66bb6a' : '#ef5350';
    ctx.fillRect(bx, by, w * Math.max(0, u.hp / u.maxHp), 9);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10.5px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${u.hp}`, c.px, by + 5);
    if (u.marked) {
      ctx.fillStyle = '#ffd54f';
      ctx.strokeStyle = 'rgba(90,60,0,0.9)'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(c.px + w / 2 + 4, by - 8); ctx.lineTo(c.px + w / 2 + 14, by + 2);
      ctx.lineTo(c.px + w / 2 + 4, by + 12); ctx.lineTo(c.px + w / 2 - 6, by + 2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5d4037'; ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.fillText('!', c.px + w / 2 + 4, by + 2.5);
    }
    if (u.side === 'hero' && !u.acted && G.phase === 'player') {
      ctx.fillStyle = '#ffe082';
      ctx.beginPath(); ctx.arc(c.px - w / 2 - 6, by + 4, 4, 0, 7); ctx.fill();
    }
  }
  // floating combat text
  ctx.textAlign = 'center';
  for (const f of G.floats) {
    const age = G.time - f.born;
    if (age > 1.15) continue;
    const c = tileCenter(f.x, f.y);
    ctx.globalAlpha = Math.max(0, 1 - age / 1.15);
    ctx.font = 'bold 21px system-ui, sans-serif';
    ctx.strokeStyle = 'rgba(10,12,16,0.9)'; ctx.lineWidth = 4;
    const fy = c.py - 62 - age * 30;
    ctx.strokeText(f.text, c.px, fy);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, c.px, fy);
    ctx.globalAlpha = 1;
  }
}
