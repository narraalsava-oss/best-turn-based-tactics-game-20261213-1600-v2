// main.js — boot, the frame loop, and wiring canvas events to input.
// Battle screen: painted board, overlays, units, burning pinewood, HUD.
// Campaign screen: coast map, roster, bestiary, relic choice.

import { G } from './state.js';
import { drawBoard, drawOverlays, drawBurning } from './render-board.js';
import { drawUnits } from './render-units.js';
import { drawHud } from './hud.js';
import { drawCampaign } from './campaign-roster.js';
import { handleClick, handleHover, handleKey, stepEnemyPhase, newMission } from './input.js';
import { applyShot, runSelfTest } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
newMission(0);
if (params.get('shot')) applyShot(params.get('shot'));
if (params.get('selftest')) {
  const lines = runSelfTest();
  status.textContent = lines.join('\n');
  document.title = lines[lines.length - 1];
  window.__selftest = lines;
  newMission(0);
}

function toCanvas(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener('pointermove', (event) => {
  const p = toCanvas(event);
  handleHover(p.x, p.y);
});
canvas.addEventListener('pointerdown', (event) => {
  const p = toCanvas(event);
  handleClick(p.x, p.y);
  status.textContent = G.message;
});
window.addEventListener('keydown', (event) => {
  handleKey(event);
  status.textContent = G.message;
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!G.frozen) G.time += dt;
  G.buttons = [];
  // units glide toward their tile; hit-flash and shake decay
  for (const u of G.units) {
    u.drawX += (u.x - u.drawX) * Math.min(1, dt * 7);
    u.drawY += (u.y - u.drawY) * Math.min(1, dt * 7);
    u.flash = Math.max(0, u.flash - dt * 2.4);
  }
  G.floats = G.floats.filter((f) => G.time - f.born < 1.2);
  if (!G.frozen) stepEnemyPhase(dt);

  ctx.save();
  if (G.shake > 0 && !G.frozen) {
    ctx.translate((Math.random() - 0.5) * 10 * G.shake, (Math.random() - 0.5) * 8 * G.shake);
    G.shake = Math.max(0, G.shake - dt * 1.8);
  }
  const bg = ctx.createLinearGradient(0, 0, 0, 800);
  bg.addColorStop(0, '#16242f'); bg.addColorStop(1, '#0e1d22');
  ctx.fillStyle = bg;
  ctx.fillRect(-14, -14, 1308, 828);

  if (G.screen === 'campaign') {
    drawCampaign(ctx);
  } else {
    drawBoard(ctx);
    drawOverlays(ctx);
    drawUnits(ctx);
    drawBurning(ctx);
    drawHud(ctx);
  }
  ctx.restore();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
