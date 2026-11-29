// Ember Clash — staged scenes for the four screenshots. Each one sets the
// world to an exact, deterministic state (fighters, health, timer, round,
// wins, poses, particles), then lets the particles spread a little so the
// shot shows the impact mid-burst.
import { FIGHTERS, GROUND_Y } from './config.js';
import { Fighter } from './fighter.js';

function makePair(world, a, b, x1 = 560, x2 = 720) {
  const f1 = new Fighter(FIGHTERS[a], x1, 1, 0);
  const f2 = new Fighter(FIGHTERS[b], x2, -1, 1);
  world.state.fighters = [f1, f2];
  world.fighters = world.state.fighters;
  return [f1, f2];
}

function spreadParticles(world, frames = 14) {
  for (let i = 0; i < frames; i++) world.particles.update(1 / 60);
}

export function stageShot(world, mode) {
  const s = world.state;
  if (mode === 'title') {
    world.resetToTitle();
    return;
  }
  if (mode === 'select') {
    world.resetToTitle();
    s.screen = 'select';
    s.picks = [2, 3];
    s.confirmed = [true, true];
    return;
  }
  if (mode === 'fight') {
    // Round 2, P1 up 1–0, mid-kick into P2's block, sparks at the contact.
    const [f1, f2] = makePair(world, 0, 1, 560, 700);
    f1.health = 64;
    f2.health = 81;
    f1.meter = 100;
    f2.meter = 45;
    f1.state = 'kick';
    f1.stateT = 11; // inside the active window (startup 9, active 4)
    f1.move = { startup: 9, active: 4, recover: 14, reach: 118, dmg: 11, hitstop: 5, knock: 300, launch: 0 };
    f2.state = 'block';
    f2.blocking = true;
    s.screen = 'fight';
    s.round = 2;
    s.wins = [1, 0];
    s.timer = 41;
    s.banner = '';
    s.bannerTime = 0;
    const cx = (f1.x + f2.x) / 2 + 20;
    world.particles.hitBurst(cx, GROUND_Y - 130, '#ffd27a', 16);
    world.particles.blockSpark(cx, GROUND_Y - 120);
    spreadParticles(world, 10);
    return;
  }
  if (mode === 'ko') {
    // K.O.! banner, loser down on the platform, burst still in the air.
    const [f1, f2] = makePair(world, 0, 2, 520, 760);
    f1.health = 57;
    f2.health = 0;
    f2.state = 'down';
    f2.stateT = 30;
    f1.state = 'win';
    s.screen = 'roundEnd';
    s.round = 1;
    s.wins = [1, 0];
    s.timer = 23;
    s.banner = 'K.O.!';
    s.bannerTime = 0;
    world.roundEndReason = 'ko';
    world.particles.koBurst(f2.x, GROUND_Y);
    spreadParticles(world, 8);
    return;
  }
  if (mode === 'win') {
    // VOLT takes the match 1–2, loser flat at 0 HP, winner at 34 HP.
    const [f1, f2] = makePair(world, 3, 1, 500, 780);
    f1.health = 0;
    f2.health = 34;
    f1.state = 'down';
    f1.stateT = 40;
    f2.state = 'win';
    s.screen = 'matchEnd';
    s.round = 3;
    s.wins = [1, 2];
    s.timer = 0;
    s.winner = 1;
    s.winnerName = 'VOLT';
    world.particles.hitBurst(f2.x, GROUND_Y - 160, '#ffd27a', 10);
    spreadParticles(world, 12);
    return;
  }
  world.resetToTitle();
}
