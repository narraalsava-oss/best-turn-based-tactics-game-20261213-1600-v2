// hud.js — header, turn-order ribbon, forecast card, enemy-intent list,
// objective progress and the action bar. The right panel carries the
// preview contract in words: forecast breakdown above, every telegraphed
// enemy blow listed below it, so the depth reads even in a thumbnail.

import { MISSIONS } from './data-maps.js';
import { CLASSES } from './data-units.js';
import { G, heroes, foes, selected, unitById, terrainAt, movePoints } from './state.js';
import { forecast } from './rules-combat.js';
import { intentSummary } from './enemy-ai.js';
import { LAYOUT } from './render-board.js';
import { drawFigure } from './render-units.js';

export function panel(ctx, x, y, w, h, fill = 'rgba(18,26,34,0.94)') {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,224,150,0.35)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.stroke();
}

export function text(ctx, str, x, y, size, color = '#eceff1', weight = '600', align = 'left') {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function wrapText(ctx, str, x, y, maxW, size, color, lineH, weight = '500') {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  const words = str.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    if (ctx.measureText(`${line} ${word}`).width > maxW && line) {
      text(ctx, line, x, yy, size, color, weight);
      line = word; yy += lineH;
    } else line = line ? `${line} ${word}` : word;
  }
  if (line) text(ctx, line, x, yy, size, color, weight);
  return yy + lineH;
}

export function drawButton(ctx, id, x, y, w, h, label, sub, opts = {}) {
  const hover = G.mouse && G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
  ctx.fillStyle = opts.disabled ? 'rgba(70,78,88,0.85)'
    : opts.primary ? (hover ? '#e65100' : '#bf360c')
    : opts.active ? '#1565c0' : hover ? 'rgba(84,110,140,0.95)' : 'rgba(46,64,84,0.95)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = opts.primary ? 'rgba(255,204,150,0.9)' : 'rgba(200,220,240,0.45)';
  ctx.lineWidth = 1.6; ctx.stroke();
  text(ctx, label, x + w / 2, y + (sub ? h / 2 - 10 : h / 2), opts.size || 17,
    opts.disabled ? '#9aa5b1' : '#fff', '800', 'center');
  if (sub) text(ctx, sub, x + w / 2, y + h / 2 + 13, 12, 'rgba(230,240,250,0.85)', '600', 'center');
  if (!opts.disabled) G.buttons.push({ id, x, y, w, h });
}

function drawHeader(ctx) {
  const g = ctx.createLinearGradient(0, 0, 1280, 104);
  g.addColorStop(0, '#14202e'); g.addColorStop(0.55, '#1b2f42'); g.addColorStop(1, '#123a3a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 104);
  ctx.fillStyle = 'rgba(255,213,110,0.85)'; ctx.fillRect(0, 102, 1280, 2.4);
  // lantern mark
  const glow = ctx.createRadialGradient(38, 30, 2, 38, 30, 26);
  glow.addColorStop(0, 'rgba(255,214,110,0.95)'); glow.addColorStop(1, 'rgba(255,180,70,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(38, 30, 26, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffd76e'; ctx.fillRect(31, 20, 14, 18);
  ctx.strokeStyle = '#4e342e'; ctx.lineWidth = 2.4; ctx.strokeRect(31, 20, 14, 18);
  ctx.fillStyle = '#37474f';
  ctx.beginPath(); ctx.moveTo(28, 20); ctx.lineTo(38, 11); ctx.lineTo(48, 20); ctx.closePath(); ctx.fill();

  text(ctx, 'TIDEBOUND BASTION', 58, 28, 27, '#ffe9b8', '900');
  text(ctx, '5 classes · 4 wraith kinds · 3 missions + the Leviathan', 58, 56, 14.5, '#b8d4e8', '700');
  text(ctx, MISSIONS[G.mission].name, 58, 82, 15, '#8fb8d8', '700');

  const objective = MISSIONS[G.mission].objective;
  text(ctx, objective, 600, 30, 20.5, '#ffffff', '900', 'center');
  const phaseLabel = G.phase === 'player' ? `PLAYER PHASE · Turn ${G.turn}`
    : G.phase === 'enemy' ? 'WRAITH PHASE' : G.phase === 'won' ? 'VICTORY' : 'DEFEAT';
  ctx.fillStyle = G.phase === 'player' ? 'rgba(46,125,50,0.92)' : 'rgba(160,40,40,0.92)';
  ctx.beginPath(); ctx.roundRect(500, 48, 200, 30, 15); ctx.fill();
  text(ctx, phaseLabel, 600, 64, 15.5, '#fff', '900', 'center');

  // turn-order ribbon: wardens first, then every wraith still standing
  text(ctx, 'TURN ORDER', 874, 18, 11.5, '#8fb8d8', '800');
  const order = [...heroes(), ...foes()];
  const chipW = Math.min(46, 372 / Math.max(1, order.length));
  order.forEach((u, i) => {
    const x = 874 + i * chipW;
    const isSel = u.id === G.selectedId;
    ctx.fillStyle = u.side === 'hero' ? 'rgba(255,213,79,0.16)' : 'rgba(186,140,255,0.16)';
    if (isSel) ctx.fillStyle = 'rgba(255,224,130,0.42)';
    ctx.beginPath(); ctx.roundRect(x, 30, chipW - 4, 56, 8); ctx.fill();
    ctx.strokeStyle = isSel ? '#ffe082' : 'rgba(200,220,240,0.3)'; ctx.lineWidth = isSel ? 2.2 : 1.2; ctx.stroke();
    drawFigure(ctx, u.kind, u.color, u.dark, x + (chipW - 4) / 2, 74, u.kind === 'leviathan' ? 0.34 : 0.52, u.bobSeed);
    ctx.fillStyle = 'rgba(10,14,18,0.85)'; ctx.fillRect(x + 3, 78, chipW - 10, 5);
    ctx.fillStyle = u.side === 'hero' ? '#66bb6a' : '#ef5350';
    ctx.fillRect(x + 3, 78, (chipW - 10) * Math.max(0, u.hp / u.maxHp), 5);
    if (u.side === 'hero' && u.acted) {
      ctx.fillStyle = 'rgba(10,14,18,0.55)';
      ctx.beginPath(); ctx.roundRect(x, 30, chipW - 4, 56, 8); ctx.fill();
    }
  });
  const foeCount = foes().length;
  text(ctx, `Beacon ${G.beacon.hp}/${G.beacon.maxHp} HP · Foes left ${foeCount}`, 600, 92, 14.5, '#ffd9a0', '800', 'center');
}

function drawForecastCard(ctx, x, y, w, attacker, defender) {
  const f = forecast(attacker, defender);
  const h = 216;
  panel(ctx, x, y, w, h, 'rgba(30,24,20,0.96)');
  ctx.strokeStyle = 'rgba(255,170,80,0.65)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.stroke();
  text(ctx, 'DAMAGE FORECAST', x + 16, y + 22, 14, '#ffcc80', '900');
  drawFigure(ctx, attacker.kind, attacker.color, attacker.dark, x + 44, y + 96, 0.95, attacker.bobSeed);
  text(ctx, attacker.name, x + 44, y + 106, 14, '#fff', '800', 'center');
  text(ctx, CLASSES[attacker.kind].weapon, x + 44, y + 124, 12, '#b8c4d0', '600', 'center');
  text(ctx, '▶', x + 104, y + 66, 22, '#ffab40', '900', 'center');
  drawFigure(ctx, defender.kind, defender.color, defender.dark, x + 152, y + 92, defender.kind === 'leviathan' ? 0.55 : 0.95, defender.bobSeed);
  text(ctx, defender.name, x + 152, y + 106, 14, '#fff', '800', 'center');
  text(ctx, `${defender.hp}/${defender.maxHp} HP${defender.marked ? ' · MARKED' : ''}`, x + 152, y + 124, 12,
    defender.marked ? '#ffd54f' : '#b8c4d0', '700', 'center');
  // the big number
  text(ctx, `${f.hit}%`, x + w - 78, y + 58, 46, f.hit >= 80 ? '#a5d6a7' : f.hit >= 55 ? '#ffe082' : '#ef9a9a', '900', 'center');
  text(ctx, 'to hit', x + w - 78, y + 88, 13, '#b8c4d0', '700', 'center');
  text(ctx, `${f.dmgMin}–${f.dmgMax} dmg · crit ${f.crit}%`, x + w - 78, y + 110, 14.5, '#fff', '800', 'center');
  if (f.lethal) text(ctx, 'LETHAL', x + w - 78, y + 130, 14, '#ff8a80', '900', 'center');
  // breakdown lines
  let ly = y + 150;
  const shown = f.lines.slice(0, 4);
  shown.forEach((line, i) => {
    const lx = x + 16 + (i % 2) * 196;
    const yy = ly + Math.floor(i / 2) * 24;
    text(ctx, line.label, lx, yy, 13.5, '#cfd8dc', '600');
    text(ctx, line.value > 0 ? `+${line.value}` : `${line.value}`, lx + 178, yy, 13.5,
      line.value >= 0 ? '#a5d6a7' : '#ef9a9a', '900', 'right');
  });
  const footY = y + h - 18;
  if (f.counter) text(ctx, `Counter if it survives: ${f.counter} dmg`, x + 16, footY, 13.5, '#ffab91', '700');
  else text(ctx, 'No counterattack', x + 16, footY, 13.5, '#a5d6a7', '700');
  drawButton(ctx, 'confirm', x + w - 148, y + h - 40, 132, 32, 'STRIKE ▸', null, { primary: true, size: 15 });
  return h;
}

function drawSelectedCard(ctx, x, y, w) {
  const sel = selected();
  const h = 216;
  panel(ctx, x, y, w, h);
  if (!sel) { text(ctx, 'Select a warden', x + 16, y + 30, 17, '#fff', '800'); return h; }
  const d = CLASSES[sel.kind];
  drawFigure(ctx, sel.kind, sel.color, sel.dark, x + 50, y + 112, 1.38, sel.bobSeed);
  text(ctx, sel.name, x + 104, y + 30, 23, '#fff', '900');
  text(ctx, d.role, x + 104, y + 55, 14.5, '#b8d4e8', '700');
  text(ctx, `HP ${sel.hp}/${sel.maxHp} · Move ${movePoints(sel)} · ${d.weapon} ${sel.dmg} dmg · rng ${sel.rangeMin}–${sel.rangeMax}`,
    x + 104, y + 80, 13.5, '#eceff1', '700');
  ctx.fillStyle = 'rgba(10,14,18,0.85)';
  ctx.beginPath(); ctx.roundRect(x + 104, y + 92, w - 124, 10, 5); ctx.fill();
  ctx.fillStyle = '#66bb6a';
  ctx.beginPath(); ctx.roundRect(x + 104, y + 92, (w - 124) * Math.max(0, sel.hp / sel.maxHp), 10, 5); ctx.fill();
  text(ctx, `${d.ability.name}${sel.cd > 0 ? ` (ready in ${sel.cd})` : ' — ready'}`, x + 16, y + 128, 15.5, '#ffcc80', '900');
  wrapText(ctx, d.ability.desc, x + 16, y + 150, w - 32, 13.5, '#cfd8dc', 18);
  const tile = G.hover || sel;
  const ground = terrainAt(tile.x, tile.y);
  if (ground) {
    text(ctx, `${ground.name}:`, x + 16, y + h - 18, 13.5, '#ffe082', '800');
    text(ctx, ground.note, x + 16 + ctx.measureText(`${ground.name}: `).width + 22, y + h - 18, 13, '#b8c4d0', '600');
  }
  return h;
}

function drawIntentList(ctx, x, y, w) {
  const list = foes();
  const h = 42 + Math.max(1, list.length) * 25 + 6;
  panel(ctx, x, y, w, h, 'rgba(34,20,24,0.95)');
  ctx.strokeStyle = 'rgba(255,110,90,0.5)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.stroke();
  text(ctx, '⚠ ENEMY INTENT — telegraphed, exact', x + 16, y + 22, 15, '#ffab91', '900');
  if (!list.length) text(ctx, 'No wraiths remain.', x + 16, y + 52, 14, '#a5d6a7', '700');
  list.forEach((foe, i) => {
    const ry = y + 46 + i * 25;
    ctx.fillStyle = foe.color;
    ctx.beginPath(); ctx.arc(x + 24, ry, 8, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(10,10,14,0.8)'; ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, foe.name.slice(0, 1), x + 24, ry + 0.5, 11, '#10141a', '900', 'center');
    const s = intentSummary(foe);
    const danger = foe.intent && foe.intent.type !== 'advance';
    text(ctx, s, x + 42, ry, 14.5, danger ? '#ffe0d6' : '#b8c4d0', danger ? '800' : '600');
    text(ctx, `${foe.hp} HP`, x + w - 16, ry, 13, '#90a4b4', '700', 'right');
  });
  return h;
}

function drawProgressAndLog(ctx, x, y, w, h) {
  panel(ctx, x, y, w, h);
  text(ctx, 'OBJECTIVE', x + 16, y + 20, 13, '#8fb8d8', '900');
  const total = MISSIONS[G.mission].foes.length;
  const left = foes().length;
  text(ctx, `Wraiths routed ${total - left}/${total}`, x + 16, y + 44, 15.5, '#fff', '800');
  ctx.fillStyle = 'rgba(10,14,18,0.85)';
  ctx.beginPath(); ctx.roundRect(x + 196, y + 37, w - 212, 13, 6); ctx.fill();
  ctx.fillStyle = '#ffb74d';
  ctx.beginPath(); ctx.roundRect(x + 196, y + 37, (w - 212) * (total - left) / total, 13, 6); ctx.fill();
  text(ctx, `Beacon lantern ${G.beacon.hp}/${G.beacon.maxHp}`, x + 16, y + 70, 15.5, '#fff', '800');
  ctx.fillStyle = 'rgba(10,14,18,0.85)';
  ctx.beginPath(); ctx.roundRect(x + 196, y + 63, w - 212, 13, 6); ctx.fill();
  ctx.fillStyle = '#ffd54f';
  ctx.beginPath(); ctx.roundRect(x + 196, y + 63, (w - 212) * Math.max(0, G.beacon.hp / G.beacon.maxHp), 13, 6); ctx.fill();
  const relics = [...G.relics];
  text(ctx, relics.length ? `Relics: ${relics.length} claimed (C)` : 'Relics: none yet — win, then press C',
    x + 16, y + 96, 13.5, '#b8d4e8', '700');
  let ly = y + 118;
  for (const line of G.log.slice(0, 3)) {
    ly = wrapText(ctx, `• ${line}`, x + 16, ly, w - 32, 12.5, '#aebfca', 15.5);
    if (ly > y + h - 12) break;
  }
}

export function drawSidePanel(ctx) {
  const x = LAYOUT.panelX, w = LAYOUT.panelW;
  let y = LAYOUT.boardY;
  const attacker = selected();
  const defender = unitById(G.forecastTargetId);
  if (attacker && defender && defender.hp > 0 && G.phase === 'player') {
    y += drawForecastCard(ctx, x, y, w, attacker, defender) + 10;
  } else {
    y += drawSelectedCard(ctx, x, y, w) + 10;
  }
  y += drawIntentList(ctx, x, y, w) + 10;
  const bottom = LAYOUT.boardY + 600;
  drawProgressAndLog(ctx, x, y, w, bottom - y);
}

export function drawActionBar(ctx) {
  const y = LAYOUT.barY, h = 62;
  panel(ctx, 16, y, 1248, h, 'rgba(18,26,34,0.95)');
  const sel = selected();
  const canAct = G.phase === 'player' && sel && !sel.acted;
  const ability = sel ? CLASSES[sel.kind].ability : null;
  drawButton(ctx, 'attack', 28, y + 8, 150, 46, '⚔ Attack', sel ? `${CLASSES[sel.kind].weapon} · key 1` : '',
    { disabled: !canAct, active: G.mode === 'attack' });
  drawButton(ctx, 'ability', 188, y + 8, 190, 46, ability ? `✦ ${ability.name}` : '✦ Ability',
    sel && sel.cd > 0 ? `ready in ${sel.cd} turns` : 'key 2',
    { disabled: !canAct || (sel && sel.cd > 0), active: G.mode === 'ability' });
  drawButton(ctx, 'undo', 388, y + 8, 120, 46, '↩ Undo move', 'key U',
    { disabled: !(canAct && sel.moved) });
  drawButton(ctx, 'campaign', 518, y + 8, 170, 46, '🗺 Campaign', 'roster · relics · key C', {});
  const hint = G.phase === 'player'
    ? 'Blue tiles move · red corners are range · click a foe for the forecast, again to strike · dodge the red arrows'
    : G.phase === 'enemy' ? 'The wraiths keep their telegraphed word…' : 'Press C for the campaign map · R to retry';
  wrapText(ctx, hint, 706, y + 22, 330, 13.5, '#b8d4e8', 18, '600');
  drawButton(ctx, 'endturn', 1052, y + 6, 200, 50, 'END TURN ▸', 'key E',
    { primary: true, disabled: G.phase !== 'player', size: 19 });
}

export function drawBanner(ctx) {
  if (G.phase !== 'won' && G.phase !== 'lost') return;
  ctx.fillStyle = 'rgba(8,12,16,0.55)';
  ctx.fillRect(LAYOUT.boardX, LAYOUT.boardY, 825, 600);
  const cx = LAYOUT.boardX + 412, cy = LAYOUT.boardY + 270;
  panel(ctx, cx - 300, cy - 92, 600, 184, G.phase === 'won' ? 'rgba(24,42,30,0.97)' : 'rgba(46,22,24,0.97)');
  text(ctx, G.phase === 'won' ? 'VICTORY' : 'DEFEAT', cx, cy - 46, 44,
    G.phase === 'won' ? '#a5d6a7' : '#ef9a9a', '900', 'center');
  text(ctx, G.banner, cx, cy - 6, 17, '#eceff1', '700', 'center');
  if (G.phase === 'won' && G.relicChoicePending) {
    text(ctx, 'A relic awaits on the campaign map — choose 1 of 3.', cx, cy + 24, 15.5, '#ffd54f', '800', 'center');
  }
  drawButton(ctx, 'campaign', cx - 210, cy + 42, 200, 42, '🗺 Campaign (C)', null, { primary: G.phase === 'won' });
  drawButton(ctx, 'retry', cx + 10, cy + 42, 200, 42, '↻ Retry (R)', null, {});
}

export function drawHud(ctx) {
  drawHeader(ctx);
  drawSidePanel(ctx);
  drawActionBar(ctx);
  drawBanner(ctx);
}
