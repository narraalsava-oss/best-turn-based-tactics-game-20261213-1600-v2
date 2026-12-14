// rules-pathfinding.js — movement fields and paths over real terrain costs.
// Forest, high ground, ruins and the shallow ford all cost 2; the river is
// a wall except at bridge and ford; a Mist Wraith phases over everything.

import { BOARD_W, BOARD_H } from './data-maps.js';
import { G, tileAt, terrainAt, unitAt, movePoints } from './state.js';

export const key = (x, y) => `${x},${y}`;
export const manhattan = (ax, ay, bx, by) => Math.abs(ax - bx) + Math.abs(ay - by);

export function enterCost(unit, x, y) {
  const t = terrainAt(x, y);
  if (!t) return Infinity;
  if (unit.kind === 'wraith') return 1; // phases over river, wall and wood
  if (unit.kind === 'leviathan') return tileAt(x, y) === '~' ? 1 : Infinity;
  return t.move;
}

// Dijkstra from the unit: Map "x,y" -> {cost, px, py} for every tile it can
// reach this turn. Occupied tiles block passage and landing alike, except
// the unit's own start tile.
export function movementField(unit, budget = movePoints(unit)) {
  const field = new Map();
  field.set(key(unit.x, unit.y), { cost: 0, px: unit.x, py: unit.y });
  const queue = [{ x: unit.x, y: unit.y, cost: 0 }];
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift();
    if (cur.cost > (field.get(key(cur.x, cur.y))?.cost ?? Infinity)) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (nx < 0 || ny < 0 || nx >= BOARD_W || ny >= BOARD_H) continue;
      const step = enterCost(unit, nx, ny);
      if (!isFinite(step)) continue;
      const occ = unitAt(nx, ny);
      if (occ && occ.id !== unit.id) continue;
      const cost = cur.cost + step;
      if (cost > budget) continue;
      const k = key(nx, ny);
      if (cost < (field.get(k)?.cost ?? Infinity)) {
        field.set(k, { cost, px: cur.x, py: cur.y });
        queue.push({ x: nx, y: ny, cost });
      }
    }
  }
  return field;
}

export function pathTo(field, unit, x, y) {
  if (!field.has(key(x, y))) return null;
  const path = [{ x, y }];
  let cx = x, cy = y;
  while (!(cx === unit.x && cy === unit.y)) {
    const node = field.get(key(cx, cy));
    cx = node.px; cy = node.py;
    path.unshift({ x: cx, y: cy });
  }
  return path;
}

// Tiles a unit could strike from where it stands (its range ring).
export function rangeRing(unit, fromX = unit.x, fromY = unit.y) {
  const bonus = tileAt(fromX, fromY) === 'H' ? 1 : 0;
  const tiles = [];
  for (let y = 0; y < BOARD_H; y++) {
    for (let x = 0; x < BOARD_W; x++) {
      const d = manhattan(fromX, fromY, x, y);
      if (d >= unit.rangeMin && d <= unit.rangeMax + bonus) tiles.push({ x, y });
    }
  }
  return tiles;
}

export function inRange(unit, x, y, fromX = unit.x, fromY = unit.y) {
  const bonus = tileAt(fromX, fromY) === 'H' ? 1 : 0;
  const d = manhattan(fromX, fromY, x, y);
  return d >= unit.rangeMin && d <= unit.rangeMax + bonus;
}
