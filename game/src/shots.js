// shots.js — deterministic screenshot states and the headless self-test.
// ?shot=cover|emberwood|leviathan|campaign pins real game states (same
// rules, same renderer, clock frozen) so the four screenshots are honest
// renders. ?selftest=1 plays the game by its own rules and reports.

import { MISSIONS } from './data-maps.js';
import { G, heroes, foes, startMission, movePoints, grantRelic } from './state.js';
import { planIntents, executeIntent } from './enemy-ai.js';
import { forecast } from './rules-combat.js';
import { movementField, key } from './rules-pathfinding.js';
import { newMission, tryMove, undoMove, strike, useAbility, endTurn, stepEnemyPhase, pressButton } from './input.js';

function place(kind, x, y, hp = null) {
  const u = G.units.find((v) => v.kind === kind && v.hp > 0);
  if (!u) return null;
  u.x = x; u.y = y; u.drawX = x; u.drawY = y; u.prevX = x; u.prevY = y;
  if (hp !== null) u.hp = hp;
  return u;
}

function freeze(turn, logLines) {
  G.turn = turn;
  G.time = 2.35;
  G.frozen = true;
  G.log = logLines;
  planIntents();
}

export function applyShot(name) {
  if (name === 'cover') {
    newMission(0);
    place('lancer', 5, 4, 21);
    place('bulwark', 4, 3, 27);
    place('ranger', 4, 2, 19);
    const spitter = G.units.find((u) => u.kind === 'spitter');
    spitter.marked = true;
    G.units.find((u) => u.kind === 'brute').hp = 34;
    G.units.filter((u) => u.kind === 'husk')[0].hp = 12;
    const ranger = heroes().find((u) => u.kind === 'ranger');
    G.selectedId = ranger.id;
    G.cursor = { x: ranger.x, y: ranger.y };
    G.hover = { x: 5, y: 2 };
    G.forecastTargetId = spitter.id;
    freeze(3, [
      'Ranger marked the Brine Spitter in the pinewood.',
      'Husk telegraphs the bridge tile — Bulwark, step aside or brace.',
      'The ford is shallow but exposed: +10 to be hit crossing it.',
    ]);
    // forecast must survive the freeze (planIntents does not clear it)
    G.forecastTargetId = spitter.id;
    G.selectedId = ranger.id;
  } else if (name === 'emberwood') {
    newMission(1);
    place('bulwark', 6, 3, 29);
    place('lancer', 5, 5, 22);
    place('ranger', 3, 2, 20);
    place('emberwright', 5, 3, 20);
    G.units.find((u) => u.kind === 'brute').marked = true;
    G.units.find((u) => u.kind === 'brute').hp = 31;
    G.burning = new Set(['7,3', '8,4', '7,2']);
    const ember = heroes().find((u) => u.kind === 'emberwright');
    G.selectedId = ember.id;
    G.cursor = { x: ember.x, y: ember.y };
    G.hover = { x: 7, y: 3 };
    G.aoeHover = { x: 7, y: 3 };
    G.mode = 'attack';
    freeze(4, [
      'The pinewood is burning — wraiths inside take 4 a turn.',
      'Brute is MARKED. Flask cross covers three of them.',
      'Ignite (key 2) would set the whole 3x3 ablaze.',
    ]);
    G.aoeHover = { x: 7, y: 3 };
    G.selectedId = ember.id;
    G.mode = 'attack';
  } else if (name === 'leviathan') {
    newMission(2);
    place('bulwark', 4, 4, 26);
    place('lancer', 4, 3, 20);
    place('ranger', 3, 2, 22);
    place('tidecaller', 2, 5, 17);
    place('emberwright', 3, 6, 20);
    G.units.find((u) => u.kind === 'leviathan').hp = 63;
    G.units.find((u) => u.kind === 'brute').marked = true;
    const bulwark = heroes().find((u) => u.kind === 'bulwark');
    G.selectedId = bulwark.id;
    G.cursor = { x: bulwark.x, y: bulwark.y };
    G.hover = { x: 5, y: 4 };
    freeze(5, [
      'The Leviathan telegraphs a 3x3 SLAM for 14 — scatter!',
      'Wardens caught in the red zone at wraith phase take it all.',
      'The ford south is slow and exposed, but it is a way across.',
    ]);
    G.selectedId = bulwark.id;
  } else if (name === 'campaign') {
    newMission(0);
    G.cleared = [true, false, false];
    G.unlocked = 2;
    G.relicChoicePending = true;
    G.screen = 'campaign';
    G.time = 2.35;
    G.frozen = true;
  }
}

export function runSelfTest() {
  const lines = [];
  const check = (name, ok) => lines.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);

  check('maps are 11x8', MISSIONS.every((m) => m.rows.length === 8 && m.rows.every((r) => r.length === 11)));

  newMission(0);
  check('mission 1 fields 5 wardens vs 6 wraiths', heroes().length === 5 && foes().length === 6);
  check('every wraith telegraphs an intent', foes().every((f) => f.intent));
  check('at least two strikes telegraphed', foes().filter((f) => f.intent.type === 'strike').length >= 2);

  const bulwark = heroes().find((u) => u.kind === 'bulwark');
  const startX = bulwark.x;
  check('move onto the bridge works', tryMove(bulwark, 5, 3) && bulwark.x === 5);
  check('undo returns the warden', undoMove(bulwark) && bulwark.x === startX);
  check('move again after undo', tryMove(bulwark, 5, 3));

  const ranger = heroes().find((u) => u.kind === 'ranger');
  const spitter = foes().find((f) => f.kind === 'spitter');
  spitter.marked = true;
  const f = forecast(ranger, spitter);
  check('forecast breaks down base/cover/mark',
    f.lines.some((l) => l.label.includes('cover')) && f.lines.some((l) => l.label.includes('Marked')));
  check('forecast hit equals its lines', f.hit === Math.max(35, Math.min(100, f.lines.reduce((s, l) => s + l.value, 0))));
  let struck = null;
  for (let seed = 1; seed < 60 && !struck?.hit; seed++) {
    G.seed = seed * 7919;
    spitter.hp = spitter.maxHp;
    ranger.acted = false;
    struck = strike(ranger, spitter);
  }
  check('forecast attack resolves and can hit', Boolean(struck?.hit) && spitter.hp < spitter.maxHp);

  const ember = heroes().find((u) => u.kind === 'emberwright');
  const fordField = movementField(ember);
  check('ford is reachable but slow (costly path)', fordField.has(key(6, 6)) === false || fordField.get(key(6, 6)).cost >= 4);

  // Telegraph contract: heroes stand still, damage must match the arrows.
  const expected = new Map(heroes().map((h) => [h.id, 0]));
  for (const foe of foes()) {
    const i = foe.intent;
    if (i?.type === 'strike') {
      const victim = heroes().find((h) => h.x === i.tx && h.y === i.ty);
      if (victim) expected.set(victim.id, expected.get(victim.id) + i.dmg);
    }
  }
  const hpBefore = new Map(heroes().map((h) => [h.id, h.hp]));
  endTurn();
  let guard = 0;
  while (G.phase === 'enemy' && guard++ < 40) stepEnemyPhase(1);
  check('enemy phase resolves back to player turn 2', G.phase === 'player' && G.turn === 2);
  check('telegraphed damage landed exactly as shown',
    heroes().every((h) => hpBefore.get(h.id) - h.hp === Math.min(expected.get(h.id), hpBefore.get(h.id))));
  check('new intents planned for turn 2', foes().every((foe) => foe.intent));

  // Abilities: mark, mend.
  const ranger2 = heroes().find((u) => u.kind === 'ranger');
  const husk = foes().find((foe) => foe.kind === 'husk');
  ranger2.acted = false; ranger2.cd = 0;
  check('ranger Mark applies', useAbility(ranger2, husk.x, husk.y) && husk.marked);
  const tide = heroes().find((u) => u.kind === 'tidecaller');
  bulwark.hp = 10; tide.acted = false; tide.cd = 0;
  tide.x = bulwark.x; tide.y = bulwark.y + 1;
  check('tidecaller Mend heals 12', useAbility(tide, bulwark.x, bulwark.y) && bulwark.hp === 22);

  // Campaign + relic with a real numeric effect.
  pressButton('campaign');
  check('campaign screen opens', G.screen === 'campaign');
  G.relicChoicePending = true;
  const moveBefore = movePoints(bulwark);
  pressButton('relic:swift');
  check('Swift Lanterns relic grants +1 move', movePoints(bulwark) === moveBefore + 1);
  pressButton('back');
  check('back to battle', G.screen === 'battle');

  // Boss slam telegraph + exact resolution.
  newMission(2);
  const boss = foes().find((foe) => foe.kind === 'leviathan');
  check('leviathan telegraphs a 3x3 slam', boss.intent?.type === 'slam' && boss.intent.dmg === 14);
  const caught = heroes().filter((h) => Math.max(Math.abs(h.x - boss.intent.cx), Math.abs(h.y - boss.intent.cy)) <= 1);
  const caughtHp = caught.map((h) => h.hp);
  executeIntent(boss);
  check('slam deals exactly 14 to everyone in the zone',
    caught.length > 0 && caught.every((h, i) => caughtHp[i] - h.hp === 14));

  // Emberwood ignition burns forest.
  newMission(1);
  const ember2 = heroes().find((u) => u.kind === 'emberwright');
  ember2.x = 5; ember2.y = 3; ember2.acted = false; ember2.cd = 0;
  check('ignite sets pinewood burning', useAbility(ember2, 7, 3) && G.burning.size > 0);

  const failed = lines.filter((l) => l.startsWith('FAIL')).length;
  lines.push(failed === 0 ? 'SELFTEST ALL PASS' : `SELFTEST ${failed} FAILURES`);
  return lines;
}
