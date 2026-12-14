// state.js — the one mutable game state, mission setup, seeded dice.
// Everything else reads G and asks rules modules to change it.

import { MISSIONS, TERRAIN, BOARD_W, BOARD_H } from './data-maps.js';
import { CLASSES, FOES, RELICS } from './data-units.js';

export const G = {
  screen: 'battle',          // 'battle' | 'campaign'
  mission: 0,
  unlocked: 1,               // missions the campaign map lets you start
  cleared: [false, false, false],
  relics: new Set(),
  relicChoicePending: false,
  turn: 1,
  phase: 'player',           // 'player' | 'enemy' | 'won' | 'lost'
  units: [],
  beacon: { x: 2, y: 4, hp: 30, maxHp: 30 },
  burning: new Set(),        // "x,y" pinewood tiles currently on fire
  selectedId: null,
  hover: null,               // {x,y} tile under the cursor
  cursor: { x: 4, y: 3 },
  mode: 'move',              // 'move' | 'attack' | 'ability'
  forecastTargetId: null,
  aoeHover: null,            // {x,y} centre of an area template being aimed
  log: [],
  banner: '',
  bannerUntil: 0,
  floats: [],                // floating damage / miss text
  shake: 0,
  time: 0,
  frozen: false,             // screenshot states pin the clock
  seed: 1234567,
  buttons: [],               // clickable rects registered by the HUD each frame
  message: '',
};

let nextId = 1;

export function rng() {
  // mulberry32 — same seed, same battle, so screenshots and tests agree.
  G.seed |= 0; G.seed = (G.seed + 0x6D2B79F5) | 0;
  let t = Math.imul(G.seed ^ (G.seed >>> 15), 1 | G.seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function tileAt(x, y) {
  if (x < 0 || y < 0 || x >= BOARD_W || y >= BOARD_H) return null;
  return MISSIONS[G.mission].rows[y][x];
}

export function terrainAt(x, y) {
  const ch = tileAt(x, y);
  return ch ? TERRAIN[ch] : null;
}

export function unitAt(x, y) {
  return G.units.find((u) => u.hp > 0 && u.x === x && u.y === y) || null;
}

export function unitById(id) {
  return G.units.find((u) => u.id === id) || null;
}

export function heroes() { return G.units.filter((u) => u.side === 'hero' && u.hp > 0); }
export function foes() { return G.units.filter((u) => u.side === 'foe' && u.hp > 0); }
export function selected() { return unitById(G.selectedId); }

export function movePoints(u) {
  return u.move + (u.side === 'hero' && G.relics.has('swift') ? 1 : 0);
}

export function say(text) {
  G.log.unshift(text);
  G.log = G.log.slice(0, 4);
  G.message = text;
}

function makeUnit(kind, side, x, y) {
  const d = side === 'hero' ? CLASSES[kind] : FOES[kind];
  return {
    id: nextId++, kind, side, x, y,
    name: d.name, maxHp: d.hp, hp: d.hp, move: d.move, dmg: d.dmg,
    rangeMin: d.rangeMin, rangeMax: d.rangeMax,
    color: d.color, dark: d.dark,
    moved: false, acted: false, cd: 0, marked: false,
    prevX: x, prevY: y, intent: null, flash: 0, bobSeed: (x * 7 + y * 13) % 10,
    drawX: x, drawY: y,
  };
}

export function startMission(index, seed = 20261214 + index * 977) {
  const m = MISSIONS[index];
  G.mission = index;
  G.screen = 'battle';
  G.turn = 1;
  G.phase = 'player';
  G.seed = seed;
  G.burning = new Set();
  G.floats = [];
  G.log = [];
  G.mode = 'move';
  G.forecastTargetId = null;
  G.aoeHover = null;
  G.units = [
    ...m.heroes.map(([k, x, y]) => makeUnit(k, 'hero', x, y)),
    ...m.foes.map(([k, x, y]) => makeUnit(k, 'foe', x, y)),
  ];
  for (let y = 0; y < BOARD_H; y++) {
    for (let x = 0; x < BOARD_W; x++) {
      if (m.rows[y][x] === 'B') G.beacon = { x, y, hp: m.beaconHp, maxHp: m.beaconHp };
    }
  }
  const first = heroes()[0];
  G.selectedId = first ? first.id : null;
  G.cursor = first ? { x: first.x, y: first.y } : { x: 0, y: 0 };
  G.banner = `${m.name}`;
  say(m.intro);
}

export function relicById(id) { return RELICS.find((r) => r.id === id); }

export function grantRelic(id) {
  G.relics.add(id);
  G.relicChoicePending = false;
  const r = relicById(id);
  say(`Relic claimed: ${r.name} — ${r.desc}`);
}

export function checkEnd() {
  if (G.phase === 'won' || G.phase === 'lost') return G.phase;
  if (foes().length === 0) {
    G.phase = 'won';
    G.cleared[G.mission] = true;
    G.unlocked = Math.max(G.unlocked, Math.min(3, G.mission + 2));
    G.relicChoicePending = RELICS.some((r) => !G.relics.has(r.id));
    G.banner = 'VICTORY — the beacon still burns';
    say('Victory. Press C for the campaign map and claim a relic.');
  } else if (heroes().length === 0 || G.beacon.hp <= 0) {
    G.phase = 'lost';
    G.banner = G.beacon.hp <= 0 ? 'THE BEACON HAS FALLEN' : 'THE WARDENS HAVE FALLEN';
    say('Defeat. Press R to retry the mission.');
  }
  return G.phase;
}
