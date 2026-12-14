// input.js — mouse and keyboard orders: select, move, forecast, strike,
// abilities, undo, end turn. Move and act in any order; the forecast card
// opens on the first click on a foe and the second click keeps its word.

import { BOARD_W, BOARD_H } from './data-maps.js';
import { CLASSES } from './data-units.js';
import {
  G, heroes, foes, selected, unitAt, unitById, say, checkEnd,
  startMission, grantRelic,
} from './state.js';
import { movementField, manhattan, inRange, key } from './rules-pathfinding.js';
import { resolveAttack, areaDamage, pushUnit, hurt, applyTurnStartEffects } from './rules-combat.js';
import { planIntents, executeIntent } from './enemy-ai.js';
import { LAYOUT } from './render-board.js';
import { sfx } from './audio-synth.js';

export function tileFromPixel(px, py) {
  const x = Math.floor((px - LAYOUT.boardX) / LAYOUT.tile);
  const y = Math.floor((py - LAYOUT.boardY) / LAYOUT.tile);
  if (x < 0 || y < 0 || x >= BOARD_W || y >= BOARD_H) return null;
  return { x, y };
}

function afterAction(unit) {
  unit.acted = true;
  G.forecastTargetId = null;
  G.aoeHover = null;
  G.mode = 'move';
  checkEnd();
  if (G.phase === 'won') sfx.victory();
  if (G.phase === 'lost') sfx.defeat();
  // hand selection to the next warden who can still act
  const next = heroes().find((u) => !u.acted);
  if (next && G.phase === 'player') G.selectedId = next.id;
}

export function selectHero(unit) {
  G.selectedId = unit.id;
  G.cursor = { x: unit.x, y: unit.y };
  G.forecastTargetId = null;
  G.mode = 'move';
  sfx.select();
}

export function tryMove(unit, x, y) {
  if (unit.moved || unit.acted) return false;
  const field = movementField(unit);
  if (!field.has(key(x, y)) || (x === unit.x && y === unit.y)) return false;
  unit.prevX = unit.x; unit.prevY = unit.y;
  unit.x = x; unit.y = y;
  unit.moved = true;
  G.forecastTargetId = null;
  say(`${unit.name} moves to ${G.hover ? '' : ''}the ${x < 6 ? 'west' : 'east'} shore.`);
  sfx.move();
  return true;
}

export function undoMove(unit) {
  if (!unit || !unit.moved || unit.acted) return false;
  if (unitAt(unit.prevX, unit.prevY) && unitAt(unit.prevX, unit.prevY).id !== unit.id) return false;
  unit.x = unit.prevX; unit.y = unit.prevY;
  unit.moved = false;
  say(`${unit.name} thinks better of it — move undone.`);
  sfx.select();
  return true;
}

export function strike(unit, defender) {
  sfx.shoot();
  const result = resolveAttack(unit, defender);
  if (result.hit) sfx.hit(); else sfx.miss();
  if (unit.kind === 'emberwright') {
    // flask splash: the cross around the target catches 3 fire damage
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const splash = unitAt(defender.x + dx, defender.y + dy);
      if (splash && splash.side === 'foe') hurt(splash, 3, 'flask splash');
    }
    sfx.fire();
  }
  afterAction(unit);
  return result;
}

export function useAbility(unit, x, y) {
  const target = unitAt(x, y);
  const dist = manhattan(unit.x, unit.y, x, y);
  const ability = CLASSES[unit.kind].ability;
  let done = false;
  if (unit.kind === 'bulwark' && target?.side === 'foe' && dist === 1) {
    say(`Bulwark shoves ${target.name}!`);
    hurt(target, 4, 'the shove');
    if (target.hp > 0) pushUnit(target, Math.sign(target.x - unit.x), Math.sign(target.y - unit.y));
    sfx.hit(); done = true;
  } else if (unit.kind === 'lancer' && target?.side === 'foe' && dist <= 2
      && (target.x === unit.x || target.y === unit.y)) {
    const dx = Math.sign(target.x - unit.x), dy = Math.sign(target.y - unit.y);
    say('Lancer pierces the rank!');
    for (let step = 1; step <= 2; step++) {
      const victim = unitAt(unit.x + dx * step, unit.y + dy * step);
      if (victim?.side === 'foe') hurt(victim, 7, 'the pierce');
    }
    sfx.shoot(); done = true;
  } else if (unit.kind === 'ranger' && target?.side === 'foe' && dist >= 1 && dist <= 5) {
    target.marked = true;
    say(`${target.name} is MARKED — allies +20 to hit it, crits bite deeper.`);
    sfx.mark(); done = true;
  } else if (unit.kind === 'tidecaller' && target?.side === 'hero' && dist <= 3) {
    const healed = Math.min(12, target.maxHp - target.hp);
    target.hp += healed;
    G.floats.push({ x: target.x, y: target.y, text: `+${healed}`, color: '#81d4fa', born: G.time });
    say(`Tidecaller mends ${target.name} for ${healed}.`);
    sfx.heal(); done = true;
  } else if (unit.kind === 'emberwright' && dist >= 2 && dist <= 3) {
    say('Emberwright ignites the ground!');
    areaDamage(x, y, 1, 6, 'the ignite', true);
    sfx.fire(); done = true;
  }
  if (done) {
    unit.cd = ability.cd;
    afterAction(unit);
  } else {
    say(`${ability.name}: pick a valid target — ${ability.desc}`);
  }
  return done;
}

// ---- enemy phase, stepped so the player watches each telegraph resolve ----
let enemyQueue = [];
let enemyTimer = 0;

export function endTurn() {
  if (G.phase !== 'player') return;
  G.phase = 'enemy';
  G.forecastTargetId = null;
  G.aoeHover = null;
  enemyQueue = foes().filter((f) => f.intent);
  enemyTimer = 0.55;
  say('Wraith phase — every red arrow keeps its word.');
}

export function stepEnemyPhase(dt) {
  if (G.phase !== 'enemy') return;
  enemyTimer -= dt;
  if (enemyTimer > 0) return;
  const foe = enemyQueue.shift();
  if (foe && foe.hp > 0) {
    const kind = executeIntent(foe);
    if (kind === 'slam') sfx.slam(); else if (kind === 'strike' || kind === 'beacon') sfx.hit();
    enemyTimer = 0.62;
    if (G.phase === 'lost') { sfx.defeat(); return; }
    return;
  }
  if (enemyQueue.length) { enemyTimer = 0.1; return; }
  beginPlayerTurn();
}

export function beginPlayerTurn() {
  G.turn++;
  G.phase = 'player';
  for (const u of heroes()) {
    u.moved = false; u.acted = false;
    u.cd = Math.max(0, u.cd - 1);
    u.prevX = u.x; u.prevY = u.y;
  }
  applyTurnStartEffects();
  planIntents();
  checkEnd();
  const first = heroes().find((u) => !u.acted);
  if (first) G.selectedId = first.id;
  G.banner = `Turn ${G.turn}`;
  say(`Turn ${G.turn} — new telegraphs are drawn. Dodge, flank, strike.`);
  sfx.turn();
}

export function newMission(index) {
  startMission(index);
  planIntents();
}

// ---- pointer ----
export function handleHover(px, py) {
  G.mouse = { x: px, y: py };
  const tile = tileFromPixel(px, py);
  G.hover = tile;
  const sel = selected();
  G.aoeHover = null;
  if (tile && sel && G.phase === 'player' && !sel.acted && sel.kind === 'emberwright') {
    const dist = manhattan(sel.x, sel.y, tile.x, tile.y);
    if (G.mode === 'ability' && dist >= 2 && dist <= 3) G.aoeHover = tile;
    else if (G.mode !== 'ability' && dist >= sel.rangeMin && dist <= sel.rangeMax) G.aoeHover = tile;
  }
}

export function handleClick(px, py) {
  const button = [...G.buttons].reverse().find((b) => px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h);
  if (button) { pressButton(button.id); return; }
  if (G.screen !== 'battle' || G.phase !== 'player') return;
  const tile = tileFromPixel(px, py);
  if (!tile) return;
  G.cursor = tile;
  const sel = selected();
  const clicked = unitAt(tile.x, tile.y);
  if (clicked?.side === 'hero') { selectHero(clicked); return; }
  if (!sel || sel.acted) return;
  if (G.mode === 'ability') { useAbility(sel, tile.x, tile.y); return; }
  if (clicked?.side === 'foe') {
    if (!inRange(sel, clicked.x, clicked.y)) {
      say(`${clicked.name} is out of ${sel.name}'s range (${sel.rangeMin}–${sel.rangeMax}). Move closer, or pick another target.`);
      G.forecastTargetId = null;
      return;
    }
    if (G.forecastTargetId === clicked.id) strike(sel, clicked);
    else {
      G.forecastTargetId = clicked.id;
      sfx.select();
    }
    return;
  }
  G.forecastTargetId = null;
  if (!tryMove(sel, tile.x, tile.y)) {
    say(sel.moved ? `${sel.name} has moved — attack, use an ability, or undo (U).`
      : 'That tile is out of reach this turn. Blue tiles are the move field.');
  }
}

export function pressButton(id) {
  const sel = selected();
  if (id === 'campaign') { G.screen = 'campaign'; sfx.select(); return; }
  if (id === 'back') { G.screen = 'battle'; sfx.select(); return; }
  if (id === 'retry') { newMission(G.mission); return; }
  if (id.startsWith('mission')) { newMission(Number(id.slice(7))); sfx.turn(); return; }
  if (id.startsWith('relic:')) { grantRelic(id.slice(6)); sfx.victory(); return; }
  if (G.screen !== 'battle' || G.phase !== 'player') return;
  if (id === 'endturn') endTurn();
  else if (id === 'attack' && sel) { G.mode = 'attack'; say(`${sel.name}: click a foe in the red corners for the forecast.`); }
  else if (id === 'ability' && sel) { G.mode = 'ability'; say(`${CLASSES[sel.kind].ability.name}: ${CLASSES[sel.kind].ability.desc}`); }
  else if (id === 'undo') undoMove(sel);
  else if (id === 'confirm' && sel) {
    const defender = unitById(G.forecastTargetId);
    if (defender) strike(sel, defender);
  }
}

// ---- keyboard ----
export function handleKey(event) {
  const k = event.key.toLowerCase();
  if (k === 'c') { G.screen = G.screen === 'campaign' ? 'battle' : 'campaign'; return; }
  if (G.screen === 'campaign') {
    if (k === 'escape') G.screen = 'battle';
    return;
  }
  if (k === 'r' && (G.phase === 'won' || G.phase === 'lost')) { newMission(G.mission); return; }
  if (G.phase !== 'player') return;
  const sel = selected();
  const arrows = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1],
                   arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };
  if (arrows[k]) {
    G.cursor = {
      x: Math.max(0, Math.min(BOARD_W - 1, G.cursor.x + arrows[k][0])),
      y: Math.max(0, Math.min(BOARD_H - 1, G.cursor.y + arrows[k][1])),
    };
    G.hover = G.cursor;
    event.preventDefault();
  } else if (k === 'tab') {
    const ready = heroes().filter((u) => !u.acted);
    const pool = ready.length ? ready : heroes();
    const idx = pool.findIndex((u) => u.id === G.selectedId);
    if (pool.length) selectHero(pool[(idx + 1) % pool.length]);
    event.preventDefault();
  } else if (k === 'enter' || k === ' ') {
    const { x, y } = G.cursor;
    handleClick(LAYOUT.boardX + x * LAYOUT.tile + 37, LAYOUT.boardY + y * LAYOUT.tile + 37);
    event.preventDefault();
  } else if (k === 'e') endTurn();
  else if (k === 'u') undoMove(sel);
  else if (k === '1') pressButton('attack');
  else if (k === '2') pressButton('ability');
  else if (k === 'escape') { G.forecastTargetId = null; G.mode = 'move'; G.aoeHover = null; }
}
