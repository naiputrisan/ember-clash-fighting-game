// Ember Clash — combat resolution: hit detection, damage, hitstop,
// knockback, and the body push-apart that keeps fighters from walking
// through each other.
import { METER_ON_DEAL, METER_ON_TAKE, METER_MAX, BLOCK_CHIP } from './config.js';

// Horizontal gap between the fighters' front edges (negative = overlap).
export function frontGap(a, b) {
  const dir = a.facing;
  const aFront = a.x + dir * (a.width / 2);
  const bFront = b.x - dir * (b.width / 2);
  return (bFront - aFront) * dir;
}

// Called every frame while the attacker is in an attack's active window.
// Returns 'hit' | 'block' | null.
export function resolveAttack(attacker, defender, world) {
  if (!attacker.attackActive || attacker.moveHit) return null;
  const move = attacker.move;
  const gap = frontGap(attacker, defender);
  const vertical = Math.abs(attacker.y - defender.y);
  if (gap > move.reach || vertical > 150) return null;
  attacker.moveHit = true;

  const blocked = defender.state === 'block' && defender.facing === -attacker.facing;
  const contactX = attacker.x + attacker.facing * (attacker.width / 2 + Math.max(0, gap) / 2 + 10);
  const contactY = defender.y - 130;

  if (blocked) {
    defender.takeHit(BLOCK_CHIP, move.knock, 0, true);
    defender.meter = Math.min(METER_MAX, defender.meter + 2);
    world.hitstop = Math.max(world.hitstop, 2);
    world.particles.blockSpark(contactX, contactY);
    world.sfx.block();
    return 'block';
  }

  const dmg = Math.max(1, Math.round(move.dmg * attacker.def.power));
  const knockDir = attacker.facing;
  defender.takeHit(dmg, move.knock * knockDir, move.launch, false);
  // Landing a normal hit builds meter; the special itself spends it all
  // and builds none, so a full meter reads exactly 0 after it lands.
  if (attacker.state !== 'special') {
    attacker.meter = Math.min(METER_MAX, attacker.meter + METER_ON_DEAL);
  }
  defender.meter = Math.min(METER_MAX, defender.meter + METER_ON_TAKE);
  world.hitstop = Math.max(world.hitstop, move.hitstop);
  world.shake = Math.max(world.shake, move.dmg >= 20 ? 9 : move.dmg >= 11 ? 6 : 3);
  world.particles.hitBurst(contactX, contactY, attacker.def.trim, move.dmg >= 20 ? 22 : 12);
  world.particles.damageNumber(contactX, contactY - 30, `-${dmg}`, move.dmg >= 20 ? '#ffb347' : '#ffffff', move.dmg >= 20 ? 34 : 24);
  if (move.dmg >= 20) world.sfx.specialHit();
  else if (move.dmg >= 11) world.sfx.kick();
  else world.sfx.punch();
  return 'hit';
}

// Keep the two bodies from overlapping: push each half the overlap apart.
export function resolveBodies(a, b) {
  const minDist = (a.width + b.width) / 2 - 24;
  const dx = b.x - a.x;
  const adx = Math.abs(dx);
  if (adx >= minDist || adx === 0) return;
  const push = (minDist - adx) / 2;
  const dir = dx >= 0 ? 1 : -1;
  a.x -= push * dir;
  b.x += push * dir;
}
