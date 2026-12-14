// enemy-ai.js — wraiths telegraph, then keep their word.
// Every intent is planned during the player phase and drawn on the board:
// a red arrow to the exact tile that will be struck, for the exact damage
// shown. Move the warden off that tile and the blow lands on empty ground.
// executeIntent() resolves precisely what planIntents() promised.

import { G, heroes, foes, unitAt, say, checkEnd } from './state.js';
import { movementField, manhattan, inRange, key } from './rules-pathfinding.js';
import { hurt, areaDamage } from './rules-combat.js';

function bestStrike(foe, reserved) {
  const field = movementField(foe);
  let best = null;
  for (const [k, node] of field) {
    const [x, y] = k.split(',').map(Number);
    if ((x !== foe.x || y !== foe.y) && reserved.has(k)) continue;
    for (const hero of heroes()) {
      if (!inRange(foe, hero.x, hero.y, x, y)) continue;
      const score = foe.dmg * 10 + (foe.dmg >= hero.hp ? 60 : 0) - node.cost * 2
        + (hero.kind === 'tidecaller' || hero.kind === 'emberwright' ? 4 : 0);
      if (!best || score > best.score) {
        best = { score, type: 'strike', tx: hero.x, ty: hero.y, dmg: foe.dmg,
                 moveTo: { x, y }, targetName: hero.name };
      }
    }
    // The beacon is a target too — defending it is the mission.
    if (inRange(foe, G.beacon.x, G.beacon.y, x, y) && !unitAt(G.beacon.x, G.beacon.y)) {
      const score = foe.dmg * 8 - node.cost * 2;
      if (!best || score > best.score) {
        best = { score, type: 'beacon', tx: G.beacon.x, ty: G.beacon.y, dmg: foe.dmg,
                 moveTo: { x, y }, targetName: 'the beacon' };
      }
    }
  }
  return best;
}

function bestAdvance(foe, reserved) {
  const field = movementField(foe);
  const targets = [...heroes().map((h) => ({ x: h.x, y: h.y })), { x: G.beacon.x, y: G.beacon.y }];
  let best = null;
  for (const [k, node] of field) {
    const [x, y] = k.split(',').map(Number);
    if ((x !== foe.x || y !== foe.y) && reserved.has(k)) continue;
    const dist = Math.min(...targets.map((t) => manhattan(x, y, t.x, t.y)));
    const score = -dist * 10 - node.cost;
    if (!best || score > best.score) best = { score, type: 'advance', moveTo: { x, y } };
  }
  return best || { type: 'advance', moveTo: { x: foe.x, y: foe.y } };
}

function planLeviathan(boss) {
  // The slam: a 3x3 zone centred where it catches the most wardens.
  let best = null;
  for (let cy = 0; cy < 8; cy++) {
    for (let cx = 0; cx < 11; cx++) {
      if (manhattan(boss.x, boss.y, cx, cy) > 4) continue;
      const caught = heroes().filter((h) => Math.max(Math.abs(h.x - cx), Math.abs(h.y - cy)) <= 1);
      const score = caught.length * 100 + caught.reduce((s, h) => s + (14 >= h.hp ? 40 : 0), 0);
      if (caught.length && (!best || score > best.score)) {
        best = { score, type: 'slam', cx, cy, dmg: 14, targetName: `${caught.length} warden${caught.length > 1 ? 's' : ''}` };
      }
    }
  }
  if (best) return best;
  const bite = heroes().find((h) => manhattan(boss.x, boss.y, h.x, h.y) <= 2);
  if (bite) return { type: 'strike', tx: bite.x, ty: bite.y, dmg: 12, moveTo: { x: boss.x, y: boss.y }, targetName: bite.name };
  return { type: 'slam', cx: G.beacon.x, cy: G.beacon.y, dmg: 14, targetName: 'the beacon shore' };
}

export function planIntents() {
  const reserved = new Set();
  for (const foe of foes()) {
    if (foe.kind === 'leviathan') { foe.intent = planLeviathan(foe); continue; }
    foe.intent = bestStrike(foe, reserved) || bestAdvance(foe, reserved);
    if (foe.intent.moveTo) reserved.add(key(foe.intent.moveTo.x, foe.intent.moveTo.y));
  }
}

// One telegraphed action, resolved exactly as drawn. Returns a log line.
export function executeIntent(foe) {
  const intent = foe.intent;
  foe.intent = null;
  if (!intent || foe.hp <= 0) return null;
  if (intent.moveTo && (intent.moveTo.x !== foe.x || intent.moveTo.y !== foe.y)) {
    if (!unitAt(intent.moveTo.x, intent.moveTo.y)) {
      foe.x = intent.moveTo.x; foe.y = intent.moveTo.y;
    }
  }
  if (intent.type === 'advance') return `${foe.name} advances.`;
  if (intent.type === 'slam') {
    G.shake = 1;
    const struck = areaDamage(intent.cx, intent.cy, 1, intent.dmg, 'the slam');
    if (Math.max(Math.abs(G.beacon.x - intent.cx), Math.abs(G.beacon.y - intent.cy)) <= 1
        && !unitAt(G.beacon.x, G.beacon.y)) {
      G.beacon.hp = Math.max(0, G.beacon.hp - intent.dmg);
    }
    say(`The Leviathan slams the shore — ${struck} caught for ${intent.dmg}.`);
    checkEnd();
    return 'slam';
  }
  const victim = unitAt(intent.tx, intent.ty);
  if (victim && victim.side === 'hero') {
    say(`${foe.name} strikes ${victim.name} for ${intent.dmg}, exactly as telegraphed.`);
    hurt(victim, intent.dmg);
  } else if (intent.tx === G.beacon.x && intent.ty === G.beacon.y && !victim) {
    G.beacon.hp = Math.max(0, G.beacon.hp - intent.dmg);
    G.shake = Math.max(G.shake, 0.5);
    say(`${foe.name} batters the beacon for ${intent.dmg}! (${G.beacon.hp} HP left)`);
    checkEnd();
  } else {
    say(`${foe.name} strikes empty ground — the telegraph was dodged.`);
  }
  return intent.type;
}

export function intentSummary(foe) {
  const i = foe.intent;
  if (!i) return `${foe.name}: —`;
  if (i.type === 'slam') return `Leviathan SLAM 3x3 → ${i.dmg} dmg`;
  if (i.type === 'advance') return `${foe.name} advances`;
  return `${foe.name} → ${i.targetName} · ${i.dmg} dmg`;
}
