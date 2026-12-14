// campaign-roster.js — the campaign map, warden roster, wraith bestiary
// and relic choice (key C). One screen that counts the game's content at a
// glance: 3 missions on a painted coast, 5 classes with their abilities,
// 4 wraith kinds plus the Leviathan, and a real 1-of-3 relic decision.

import { MISSIONS } from './data-maps.js';
import { CLASSES, FOES, RELICS } from './data-units.js';
import { G } from './state.js';
import { panel, text, wrapText, drawButton } from './hud.js';
import { drawFigure } from './render-units.js';

function coastMap(ctx, x, y, w, h) {
  panel(ctx, x, y, w, h, 'rgba(16,34,48,0.97)');
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x + 4, y + 4, w - 8, h - 8, 10); ctx.clip();
  // sea
  const sea = ctx.createLinearGradient(x, y, x + w, y + h);
  sea.addColorStop(0, '#1d6f8e'); sea.addColorStop(1, '#124a66');
  ctx.fillStyle = sea; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(190,240,255,0.4)'; ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const wx = x + 20 + ((i * 83) % (w - 60));
    const wy = y + 26 + ((i * 61) % (h - 60));
    ctx.beginPath(); ctx.arc(wx, wy, 13, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke();
  }
  // landmass: a drowned coast running north-west to south-east
  const land = ctx.createLinearGradient(x, y, x + w * 0.7, y + h);
  land.addColorStop(0, '#8fbc62'); land.addColorStop(0.6, '#74a653'); land.addColorStop(1, '#5d8f45');
  ctx.fillStyle = land;
  ctx.beginPath();
  ctx.moveTo(x - 10, y - 10);
  ctx.lineTo(x + w * 0.62, y - 10);
  ctx.quadraticCurveTo(x + w * 0.52, y + h * 0.3, x + w * 0.66, y + h * 0.52);
  ctx.quadraticCurveTo(x + w * 0.5, y + h * 0.74, x + w * 0.58, y + h + 10);
  ctx.lineTo(x - 10, y + h + 10);
  ctx.closePath(); ctx.fill();
  // shingle beach along the waterline
  ctx.strokeStyle = 'rgba(232,214,170,0.9)'; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.62, y - 6);
  ctx.quadraticCurveTo(x + w * 0.52, y + h * 0.3, x + w * 0.66, y + h * 0.52);
  ctx.quadraticCurveTo(x + w * 0.5, y + h * 0.74, x + w * 0.58, y + h + 6);
  ctx.stroke();
  // river winding to the ford
  ctx.strokeStyle = 'rgba(70,160,200,0.9)'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.3, y - 8);
  ctx.quadraticCurveTo(x + w * 0.42, y + h * 0.24, x + w * 0.36, y + h * 0.42);
  ctx.quadraticCurveTo(x + w * 0.44, y + h * 0.58, x + w * 0.6, y + h * 0.66);
  ctx.stroke();
  // pinewood clusters + emberwood glow
  for (let i = 0; i < 90; i++) { // meadow texture
    ctx.fillStyle = i % 2 ? 'rgba(255,255,210,0.10)' : 'rgba(30,80,30,0.14)';
    ctx.beginPath();
    ctx.ellipse(x + 14 + ((i * 53) % Math.floor(w * 0.56)), y + 18 + ((i * 37) % (h - 40)), 7, 4, i, 0, 7);
    ctx.fill();
  }
  for (let i = 0; i < 30; i++) { // pine clusters with shadow and lit crown
    const tx = x + 26 + ((i * 47) % Math.floor(w * 0.48));
    const ty = y + 44 + ((i * 71) % (h - 90));
    const r = 8 + (i % 4) * 2;
    ctx.fillStyle = 'rgba(15,40,18,0.35)';
    ctx.beginPath(); ctx.ellipse(tx + 4, ty + r * 0.7, r, r * 0.36, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#5d4037'; ctx.fillRect(tx - 1.6, ty + r * 0.3, 3.2, r * 0.6);
    ctx.fillStyle = i % 3 ? '#2e7d43' : '#1e5631';
    ctx.beginPath(); ctx.arc(tx, ty, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#43a05a';
    ctx.beginPath(); ctx.arc(tx - r * 0.25, ty - r * 0.3, r * 0.55, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(200,255,200,0.4)';
    ctx.beginPath(); ctx.arc(tx - r * 0.4, ty - r * 0.5, r * 0.24, 0, 7); ctx.fill();
  }
  const emberGlow = ctx.createRadialGradient(x + w * 0.3, y + h * 0.52, 4, x + w * 0.3, y + h * 0.52, 70);
  emberGlow.addColorStop(0, 'rgba(255,140,50,0.55)'); emberGlow.addColorStop(1, 'rgba(255,110,40,0)');
  ctx.fillStyle = emberGlow;
  ctx.beginPath(); ctx.arc(x + w * 0.3, y + h * 0.52, 70, 0, 7); ctx.fill();
  // the Leviathan's fin, out in the hollow
  ctx.fillStyle = '#1d5c4c';
  ctx.strokeStyle = 'rgba(10,32,28,0.9)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.8, y + h * 0.8);
  ctx.quadraticCurveTo(x + w * 0.86, y + h * 0.68, x + w * 0.94, y + h * 0.66);
  ctx.quadraticCurveTo(x + w * 0.9, y + h * 0.78, x + w * 0.9, y + h * 0.82);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(225,248,255,0.8)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(x + w * 0.86, y + h * 0.83, 34, 9, 0, 0, 7); ctx.stroke();

  // mission path + nodes
  const nodes = [
    { x: x + w * 0.34, y: y + h * 0.24 },
    { x: x + w * 0.3, y: y + h * 0.54 },
    { x: x + w * 0.44, y: y + h * 0.84 },
  ];
  ctx.strokeStyle = 'rgba(255,240,200,0.95)'; ctx.lineWidth = 3.4; ctx.setLineDash([2, 9]); ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(nodes[0].x, nodes[0].y);
  ctx.quadraticCurveTo(x + w * 0.16, y + h * 0.4, nodes[1].x, nodes[1].y);
  ctx.quadraticCurveTo(x + w * 0.52, y + h * 0.7, nodes[2].x, nodes[2].y);
  ctx.stroke(); ctx.setLineDash([]);
  nodes.forEach((node, i) => {
    const unlocked = i < G.unlocked;
    const cleared = G.cleared[i];
    const glow = ctx.createRadialGradient(node.x, node.y - 14, 2, node.x, node.y - 14, 40);
    glow.addColorStop(0, unlocked ? 'rgba(255,214,110,0.9)' : 'rgba(160,170,180,0.35)');
    glow.addColorStop(1, 'rgba(255,180,70,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(node.x, node.y - 14, 40, 0, 7); ctx.fill();
    // mini beacon
    ctx.fillStyle = unlocked ? '#a7adb6' : '#6b7280';
    ctx.fillRect(node.x - 6, node.y - 12, 12, 24);
    ctx.fillStyle = unlocked ? '#ffd76e' : '#9aa5b1';
    ctx.fillRect(node.x - 4.4, node.y - 20, 8.8, 9);
    ctx.fillStyle = '#37474f';
    ctx.beginPath(); ctx.moveTo(node.x - 8, node.y - 20); ctx.lineTo(node.x, node.y - 28); ctx.lineTo(node.x + 8, node.y - 20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = cleared ? '#2e7d32' : unlocked ? '#bf360c' : 'rgba(70,78,88,0.95)';
    ctx.beginPath(); ctx.arc(node.x, node.y + 22, 15, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 2.2; ctx.stroke();
    text(ctx, cleared ? '✓' : unlocked ? `${i + 1}` : '🔒', node.x, node.y + 23, 15, '#fff', '900', 'center');
    // label plate
    const label = MISSIONS[i].short;
    ctx.font = '800 15px system-ui, sans-serif';
    const lw = ctx.measureText(label).width + 20;
    ctx.fillStyle = 'rgba(14,22,30,0.88)';
    ctx.beginPath(); ctx.roundRect(node.x - lw / 2, node.y + 42, lw, 26, 8); ctx.fill();
    text(ctx, label, node.x, node.y + 56, 15, unlocked ? '#ffe9b8' : '#9aa5b1', '800', 'center');
    if (unlocked) G.buttons.push({ id: `mission${i}`, x: node.x - 62, y: node.y - 34, w: 124, h: 104 });
  });
  ctx.restore();
  text(ctx, 'CAMPAIGN — the drowned coast', x + 18, y + 24, 15.5, '#ffe9b8', '900');
  text(ctx, 'click a beacon', x + w - 18, y + 24, 12.5, '#b8d4e8', '700', 'right');
}

function rosterCards(ctx, x, y, w) {
  text(ctx, 'WARDEN ROSTER — 5 classes, abilities that combine', x + 4, y + 14, 16, '#ffe9b8', '900');
  const kinds = Object.keys(CLASSES);
  const cw = (w - (kinds.length - 1) * 10) / kinds.length;
  kinds.forEach((kind, i) => {
    const d = CLASSES[kind];
    const cx = x + i * (cw + 10), cy = y + 32, ch = 262;
    panel(ctx, cx, cy, cw, ch, 'rgba(22,32,42,0.96)');
    ctx.fillStyle = d.color;
    ctx.beginPath(); ctx.roundRect(cx, cy, cw, 8, 4); ctx.fill();
    drawFigure(ctx, kind, d.color, d.dark, cx + cw / 2, cy + 112, 1.42, i * 2);
    text(ctx, d.name, cx + cw / 2, cy + 134, 16.5, '#fff', '900', 'center');
    text(ctx, d.role, cx + cw / 2, cy + 154, 11.5, '#b8d4e8', '700', 'center');
    text(ctx, `HP ${d.hp} · Move ${d.move}`, cx + cw / 2, cy + 174, 12.5, '#eceff1', '800', 'center');
    text(ctx, `${d.weapon} ${d.dmg} · rng ${d.rangeMin}–${d.rangeMax}`, cx + cw / 2, cy + 192, 11.5, '#b8c4d0', '700', 'center');
    text(ctx, `✦ ${d.ability.name}`, cx + cw / 2, cy + 214, 13.5, '#ffcc80', '900', 'center');
    wrapText(ctx, d.blurb, cx + 10, cy + 230, cw - 20, 11, '#aebfca', 13, '600');
  });
  return 32 + 262;
}

function bestiary(ctx, x, y, w) {
  text(ctx, 'BESTIARY — 4 wraith kinds + the Leviathan', x + 4, y + 14, 16, '#e1bee7', '900');
  const kinds = Object.keys(FOES);
  const cw = (w - (kinds.length - 1) * 10) / kinds.length;
  kinds.forEach((kind, i) => {
    const d = FOES[kind];
    const cx = x + i * (cw + 10), cy = y + 32, ch = 158;
    panel(ctx, cx, cy, cw, ch, kind === 'leviathan' ? 'rgba(20,44,40,0.97)' : 'rgba(34,26,40,0.96)');
    drawFigure(ctx, kind, d.color, d.dark, cx + cw / 2, cy + 72, kind === 'leviathan' ? 0.5 : 0.8, i * 3);
    text(ctx, d.name, cx + cw / 2, cy + 88, 13.5, '#fff', '900', 'center');
    text(ctx, `HP ${d.hp} · dmg ${d.dmg}${d.move ? ` · move ${d.move}` : ''}`, cx + cw / 2, cy + 106, 11.5, '#d7c4e8', '800', 'center');
    wrapText(ctx, d.blurb, cx + 9, cy + 124, cw - 18, 10.5, '#b8aec4', 13, '600');
  });
  return 32 + 158;
}

function relicRow(ctx, x, y, w) {
  const title = G.relicChoicePending
    ? '✦ CHOOSE 1 RELIC — it changes real numbers, forever'
    : G.relics.size
      ? `✦ RELICS CLAIMED ${G.relics.size}/3 — win another mission to choose again`
      : '✦ RELICS — win a mission, then choose 1 of 3';
  text(ctx, title, x + 4, y + 14, 16.5, '#ffd54f', '900');
  const cw = (w - 20) / 3;
  RELICS.forEach((relic, i) => {
    const cx = x + i * (cw + 10), cy = y + 32, ch = 104;
    const owned = G.relics.has(relic.id);
    const choosable = G.relicChoicePending && !owned;
    panel(ctx, cx, cy, cw, ch, owned ? 'rgba(46,64,30,0.97)' : choosable ? 'rgba(58,44,20,0.97)' : 'rgba(26,32,40,0.95)');
    if (choosable) {
      ctx.strokeStyle = 'rgba(255,213,79,0.9)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 12); ctx.stroke();
    }
    // icon medallion
    ctx.fillStyle = owned ? '#7cb342' : choosable ? '#ffb300' : '#546e7a';
    ctx.beginPath(); ctx.arc(cx + 44, cy + ch / 2, 27, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,243,214,0.9)'; ctx.lineWidth = 2.2; ctx.stroke();
    text(ctx, relic.icon === 'move' ? '»' : relic.icon === 'crit' ? '✦' : '♥',
      cx + 44, cy + ch / 2 + 1, 30, '#fff8e1', '900', 'center');
    text(ctx, relic.name, cx + 86, cy + 30, 18, '#fff', '900');
    wrapText(ctx, relic.desc, cx + 86, cy + 54, cw - 102, 13.5, '#d8e2ea', 18, '600');
    text(ctx, owned ? 'CLAIMED ✓' : choosable ? 'CLICK TO CLAIM' : 'Locked until a victory',
      cx + 86, cy + ch - 16, 12.5, owned ? '#a5d6a7' : choosable ? '#ffd54f' : '#90a4b4', '900');
    if (choosable) G.buttons.push({ id: `relic:${relic.id}`, x: cx, y: cy, w: cw, h: ch });
  });
}

export function drawCampaign(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, '#101c28'); g.addColorStop(1, '#0d2426');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 800);
  text(ctx, 'TIDEBOUND BASTION', 20, 32, 25, '#ffe9b8', '900');
  text(ctx, '5 classes · 4 wraith kinds · 3 missions + the Leviathan · relics reshape the squad',
    318, 33, 15.5, '#b8d4e8', '700');
  drawButton(ctx, 'back', 1096, 12, 168, 42, '◂ Back to battle', null, { size: 15 });
  coastMap(ctx, 16, 66, 440, 506);
  rosterCards(ctx, 472, 66, 792);
  bestiary(ctx, 472, 382, 792);
  relicRow(ctx, 16, 586, 1248);
  text(ctx, 'Esc / C returns · telegraphed arrows always tell the truth · ford, forest, height and mark all move the forecast',
    640, 758, 13.5, '#8fb8d8', '700', 'center');
}
