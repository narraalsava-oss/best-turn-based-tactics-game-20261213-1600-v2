// render-boss.js — the Silt Leviathan as a monster, not a chess piece.
// A segmented serpent body rears out of the river on an S-curve neck:
// plated belly, dorsal fins, a jaw full of teeth, one burning eye and
// spray where the coils break the surface. Nobody mistakes it for a tower.

import { G } from './state.js';

const OUTLINE = 'rgba(10,32,28,0.92)';

function segment(ctx, x, y, r, tone) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.2, x, y, r);
  g.addColorStop(0, tone[0]); g.addColorStop(1, tone[1]);
  ctx.fillStyle = g;
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
}

function fin(ctx, x, y, len, ang, color) {
  ctx.fillStyle = color;
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.8; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + Math.cos(ang) * len * 0.6, y + Math.sin(ang) * len * 0.6 - len * 0.34,
    x + Math.cos(ang) * len, y + Math.sin(ang) * len);
  ctx.quadraticCurveTo(x + Math.cos(ang) * len * 0.45, y + Math.sin(ang) * len * 0.45 + len * 0.2, x, y);
  ctx.closePath(); ctx.fill(); ctx.stroke();
}

function splash(ctx, x, y, r, seed) {
  ctx.strokeStyle = 'rgba(225,248,255,0.85)';
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 3; i++) {
    const rr = r * (0.55 + i * 0.3) + Math.sin(G.time * 3 + seed + i) * 2;
    ctx.globalAlpha = 0.75 - i * 0.2;
    ctx.beginPath(); ctx.ellipse(x, y, rr, rr * 0.3, 0, 0.15, Math.PI - 0.15); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y, rr, rr * 0.3, 0, Math.PI + 0.4, Math.PI * 2 - 0.4); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(235,250,255,0.95)';
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + seed;
    const d = r * (0.75 + ((i * 37) % 10) / 22);
    const dy = -Math.abs(Math.sin(G.time * 4.2 + i * 1.7 + seed)) * 13;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.3 + dy, 2.6 - (i % 3) * 0.5, 0, 7);
    ctx.fill();
  }
}

// Feet point = waterline at the boss tile. Scale 1 spans ~2.4 tiles tall.
export function drawLeviathan(ctx, px, py, scale = 1) {
  ctx.save();
  ctx.translate(px, py);
  ctx.scale(scale, scale);
  const sway = Math.sin(G.time * 1.5) * 4;
  const tones = ['#3f9a80', '#1d5c4c'];
  const belly = ['#cfe0b8', '#93ad7c'];

  // far coil breaking the surface behind
  splash(ctx, 52, 4, 34, 2.1);
  segment(ctx, 52, -6, 21, tones);
  segment(ctx, 66, -20, 16, tones);
  fin(ctx, 70, -30, 24, -0.5, '#e07a4a');
  segment(ctx, 80, -34, 11, tones);
  fin(ctx, 84, -42, 17, -0.9, '#e07a4a');

  // main body: thick segments climbing an S-curve neck toward the wardens
  const spine = [
    [26, 2, 30], [8, -16, 29], [-6, -38, 26], [-12, -62, 23],
    [-10, -86, 20], [0, -106, 17.5], [-14, -120, 15.5],
  ];
  splash(ctx, 16, 8, 46, 0.4);
  for (let i = spine.length - 1; i >= 0; i--) {
    const [sx, sy, r] = spine[i];
    const lean = sway * (i / spine.length);
    segment(ctx, sx + lean, sy, r, tones);
    // dorsal fin sweeping off the back of each upper segment
    if (i >= 2) fin(ctx, sx + r * 0.62 + lean, sy - r * 0.55, r * 1.5, -0.3, i % 2 ? '#e07a4a' : '#c95f36');
    // plated belly on the front of the neck
    if (i >= 1 && i <= 5) {
      ctx.fillStyle = belly[0];
      ctx.strokeStyle = 'rgba(70,90,55,0.8)'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(sx - r * 0.42 + lean, sy + r * 0.18, r * 0.42, r * 0.62, 0.35, 0, 7);
      ctx.fill(); ctx.stroke();
    }
    // scale speckle
    ctx.fillStyle = 'rgba(190,240,215,0.35)';
    ctx.beginPath(); ctx.arc(sx - r * 0.3 + lean, sy - r * 0.42, r * 0.2, 0, 7); ctx.fill();
  }
  // silt dripping off the neck
  ctx.strokeStyle = 'rgba(140,180,160,0.75)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const dx = -22 + i * 13 + sway * 0.7;
    const len = 12 + ((G.time * 26 + i * 17) % 22);
    ctx.beginPath(); ctx.moveTo(dx, -78 - i * 9); ctx.lineTo(dx, -78 - i * 9 + len); ctx.stroke();
  }

  // ---- head: long skull, open jaw, teeth, burning eye ----
  const hx = -34 + sway, hy = -128;
  // cheek fins
  fin(ctx, hx + 20, hy + 2, 34, 0.25, '#e07a4a');
  fin(ctx, hx + 16, hy - 12, 28, -0.55, '#c95f36');
  // lower jaw, dropped open
  ctx.fillStyle = '#2a7a63'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.4; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(hx + 22, hy + 8);
  ctx.quadraticCurveTo(hx - 6, hy + 26, hx - 40, hy + 24);
  ctx.quadraticCurveTo(hx - 48, hy + 24, hx - 46, hy + 17);
  ctx.quadraticCurveTo(hx - 16, hy + 12, hx + 16, hy + 2);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // mouth interior + tongue
  ctx.fillStyle = '#7a2230';
  ctx.beginPath();
  ctx.moveTo(hx + 18, hy + 4);
  ctx.quadraticCurveTo(hx - 14, hy + 16, hx - 44, hy + 16);
  ctx.quadraticCurveTo(hx - 16, hy + 2, hx + 14, hy - 4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c94f6d';
  ctx.beginPath(); ctx.ellipse(hx - 22, hy + 13, 15, 4.6, -0.08, 0, 7); ctx.fill();
  // upper skull and snout
  const skull = ctx.createLinearGradient(hx - 48, hy - 22, hx + 26, hy + 8);
  skull.addColorStop(0, '#4cab8d'); skull.addColorStop(1, '#226654');
  ctx.fillStyle = skull;
  ctx.beginPath();
  ctx.moveTo(hx + 26, hy - 4);
  ctx.quadraticCurveTo(hx + 24, hy - 24, hx + 2, hy - 27);
  ctx.quadraticCurveTo(hx - 26, hy - 28, hx - 44, hy - 13);
  ctx.quadraticCurveTo(hx - 52, hy - 6, hx - 46, hy - 1);
  ctx.quadraticCurveTo(hx - 18, hy + 3, hx + 20, hy + 3);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // brow ridge + horn
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(hx - 16, hy - 20); ctx.quadraticCurveTo(hx - 2, hy - 25, hx + 12, hy - 19); ctx.stroke();
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath();
  ctx.moveTo(hx + 12, hy - 24); ctx.quadraticCurveTo(hx + 26, hy - 40, hx + 38, hy - 42);
  ctx.quadraticCurveTo(hx + 26, hy - 30, hx + 20, hy - 20);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // nostril spray
  ctx.fillStyle = 'rgba(235,250,255,0.9)';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(hx - 44 - i * 5, hy - 12 - Math.sin(G.time * 5 + i) * 3 - i * 1.6, 2.2, 0, 7);
    ctx.fill();
  }
  // teeth: upper fangs down, lower teeth up
  ctx.fillStyle = '#f5efdc'; ctx.strokeStyle = 'rgba(90,80,60,0.7)'; ctx.lineWidth = 1.1;
  for (let i = 0; i < 6; i++) {
    const tx = hx - 44 + i * 11;
    const len = i === 0 ? 15 : 9 + (i % 2) * 3;
    ctx.beginPath();
    ctx.moveTo(tx, hy + 1); ctx.lineTo(tx + 4.4, hy + 1 + len); ctx.lineTo(tx + 8.6, hy + 1);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  for (let i = 0; i < 5; i++) {
    const tx = hx - 40 + i * 12;
    ctx.beginPath();
    ctx.moveTo(tx, hy + 19); ctx.lineTo(tx + 4, hy + 10); ctx.lineTo(tx + 8, hy + 19);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // the eye
  const eyeGlow = ctx.createRadialGradient(hx - 4, hy - 14, 1, hx - 4, hy - 14, 15);
  eyeGlow.addColorStop(0, 'rgba(255,190,70,0.95)'); eyeGlow.addColorStop(1, 'rgba(255,140,40,0)');
  ctx.fillStyle = eyeGlow; ctx.beginPath(); ctx.arc(hx - 4, hy - 14, 15, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.arc(hx - 4, hy - 14, 6.4, 0, 7); ctx.fill();
  ctx.fillStyle = '#201408'; ctx.beginPath(); ctx.ellipse(hx - 4, hy - 14, 2.1, 5, 0, 0, 7); ctx.fill();
  ctx.restore();
}
