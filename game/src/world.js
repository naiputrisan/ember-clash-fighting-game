// Ember Clash — the world: screens, rounds, timer, wins, pause, and the
// shared mutable state the page (and the test harness) reads live.
// Screens: title -> select -> fight -> roundEnd -> fight ... -> matchEnd.
import {
  FIGHTERS, P1_KEYS, P2_KEYS, ROUND_TIME, WINS_TO_TAKE_MATCH, GROUND_Y,
} from './config.js';
import { Fighter } from './fighter.js';
import { Particles } from './particles.js';
import { Sfx } from './audio.js';
import { Cpu } from './cpu.js';
import { resolveAttack, resolveBodies } from './combat.js';
import { makeRandom } from './random.js';

export class World {
  constructor(seed = 7) {
    this.random = makeRandom(seed);
    this.particles = new Particles(this.random);
    this.sfx = new Sfx();
    this.cpu = new Cpu(this.random);
    this.time = 0;
    this.hitstop = 0;
    this.shake = 0;
    this.cpuP2 = false;
    this.paused = false;
    // The live state object: the page reads (and the verifier mutates)
    // these exact fields, so they stay plain properties on one object.
    this.state = {
      screen: 'title',
      fighters: [],
      picks: [0, 3],
      confirmed: [false, false],
      round: 1,
      wins: [0, 0],
      timer: ROUND_TIME,
      banner: '',
      bannerTime: 0,
      winner: -1,
      winnerName: '',
      cpuP2: false,
    };
    this.roundEndT = 0;
    this.roundEndReason = '';
    this.p2AutoT = -1;
    this.fighters = this.state.fighters;
    this.titleFighters = [
      new Fighter(FIGHTERS[0], 400, 1, 0),
      new Fighter(FIGHTERS[1], 880, -1, 1),
    ];
  }

  get screen() { return this.state.screen; }

  resetToTitle() {
    this.state.screen = 'title';
    this.state.round = 1;
    this.state.wins = [0, 0];
    this.state.fighters = [];
    this.fighters = this.state.fighters;
    this.state.picks = [0, 3];
    this.state.confirmed = [false, false];
    this.state.winner = -1;
    this.state.winnerName = '';
    this.state.banner = '';
    this.state.bannerTime = 0;
    this.p2AutoT = -1;
    this.paused = false;
  }

  toSelect() {
    this.state.screen = 'select';
    this.state.picks = [0, 3];
    this.state.confirmed = [false, false];
    this.p2AutoT = -1;
    this.sfx.confirm();
  }

  startFight() {
    const [a, b] = this.state.picks;
    const f1 = new Fighter(FIGHTERS[a], 430, 1, 0);
    const f2 = new Fighter(FIGHTERS[b], 850, -1, 1);
    this.state.fighters = [f1, f2];
    this.fighters = this.state.fighters;
    this.state.round = 1;
    this.state.wins = [0, 0];
    this.state.timer = ROUND_TIME;
    this.state.screen = 'fight';
    this.state.banner = 'ROUND 1';
    this.state.bannerTime = 0.9;
    this.state.winner = -1;
    this.sfx.bell();
  }

  resetRound() {
    const [f1, f2] = this.fighters;
    f1.reset(430, 1);
    f2.reset(850, -1);
    this.state.timer = ROUND_TIME;
    this.state.screen = 'fight';
    this.state.banner = `ROUND ${this.state.round}`;
    this.state.bannerTime = 0.9;
    this.sfx.bell();
  }

  endRound(reason, winnerIndex) {
    if (winnerIndex >= 0) this.state.wins[winnerIndex] += 1;
    this.roundEndReason = reason;
    this.state.banner = reason === 'ko' ? 'K.O.!' : reason === 'draw' ? 'DRAW' : 'TIME UP!';
    this.state.screen = 'roundEnd';
    this.roundEndT = 2.4;
    if (reason === 'ko') {
      this.sfx.ko();
      this.shake = 12;
      const loser = this.fighters[winnerIndex === 0 ? 1 : 0];
      this.particles.koBurst(loser.x, GROUND_Y);
    }
  }

  endMatch() {
    const w = this.state.wins[0] >= WINS_TO_TAKE_MATCH ? 0 : 1;
    this.state.winner = w;
    this.state.winnerName = this.fighters[w].name;
    this.fighters[w].state = 'win';
    this.fighters[w].stateT = 0;
    this.state.screen = 'matchEnd';
    this.sfx.bell();
  }

  // Controls for one fighter this frame: keyboard, or the CPU for P2.
  controlsFor(index, input) {
    const keys = index === 0 ? P1_KEYS : P2_KEYS;
    if (index === 1 && this.cpuP2) {
      return this.cpu.controls(this.fighters[1], this.fighters[0]);
    }
    return {
      left: input.down(keys.left),
      right: input.down(keys.right),
      jump: input.pressed(keys.jump),
      block: input.down(keys.block),
      punch: input.pressed(keys.punch),
      kick: input.pressed(keys.kick),
      special: input.pressed(keys.special),
    };
  }

  update(dt, input) {
    this.time += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 22);

    // Pause toggles anywhere in a fight.
    if (input.pressed('KeyP') && (this.state.screen === 'fight' || this.paused)) {
      this.paused = !this.paused;
    }
    if (this.paused) return;

    const s = this.state;
    switch (s.screen) {
      case 'title': {
        this.titleFighters[0].walkPhase += dt * 2;
        this.titleFighters[1].walkPhase += dt * 2;
        if (input.pressed('Enter')) this.toSelect();
        break;
      }
      case 'select': {
        // P1 cursor.
        if (!s.confirmed[0]) {
          if (input.pressed(P1_KEYS.left)) { s.picks[0] = (s.picks[0] + FIGHTERS.length - 1) % FIGHTERS.length; this.sfx.select(); }
          if (input.pressed(P1_KEYS.right)) { s.picks[0] = (s.picks[0] + 1) % FIGHTERS.length; this.sfx.select(); }
          if (input.pressed(P1_KEYS.punch)) {
            s.confirmed[0] = true;
            this.sfx.confirm();
            // P2 auto-confirms shortly after P1 when playing alone.
            if (!s.confirmed[1] && this.p2AutoT < 0) this.p2AutoT = 0.4;
          }
        }
        // P2 cursor: never lands on P1's confirmed pick (no mirror match).
        if (!s.confirmed[1] && !this.cpuP2) {
          if (input.pressed(P2_KEYS.left)) { s.picks[1] = this.stepCursor(s.picks[1], -1); this.sfx.select(); }
          if (input.pressed(P2_KEYS.right)) { s.picks[1] = this.stepCursor(s.picks[1], 1); this.sfx.select(); }
          if (input.pressed(P2_KEYS.punch)) { s.confirmed[1] = true; this.sfx.confirm(); }
        }
        // C toggles a CPU opponent for P2.
        if (input.pressed('KeyC')) {
          this.cpuP2 = !this.cpuP2;
          s.cpuP2 = this.cpuP2;
          if (this.cpuP2) {
            s.picks[1] = this.randomPickAvoiding(s.picks[0]);
            s.confirmed[1] = false;
          }
          this.sfx.select();
        }
        if (this.cpuP2 && !s.confirmed[1] && s.confirmed[0]) {
          // CPU picks a random fighter that is not P1's.
          s.picks[1] = this.randomPickAvoiding(s.picks[0]);
          s.confirmed[1] = true;
        }
        if (this.p2AutoT > 0) {
          this.p2AutoT -= dt;
          if (this.p2AutoT <= 0) {
            if (s.picks[1] === s.picks[0]) s.picks[1] = this.stepCursor(s.picks[1], 1);
            s.confirmed[1] = true;
            this.p2AutoT = -1;
          }
        }
        if (s.confirmed[0] && s.confirmed[1]) this.startFight();
        break;
      }
      case 'fight': {
        if (s.bannerTime > 0) {
          // Intro banner: fighters may move (but not attack) while it shows.
          s.bannerTime -= dt;
          const [b1, b2] = this.fighters;
          const moveOnly = (c) => ({ ...c, punch: false, kick: false, special: false });
          b1.update(dt, moveOnly(this.controlsFor(0, input)), b2, this);
          b2.update(dt, moveOnly(this.controlsFor(1, input)), b1, this);
          resolveBodies(b1, b2);
          this.particles.update(dt);
          break;
        }
        if (this.hitstop > 0) {
          this.hitstop -= dt * 60;
          this.particles.update(dt);
          break;
        }
        s.timer -= dt;
        const [f1, f2] = this.fighters;
        f1.update(dt, this.controlsFor(0, input), f2, this);
        f2.update(dt, this.controlsFor(1, input), f1, this);
        resolveAttack(f1, f2, this);
        resolveAttack(f2, f1, this);
        resolveBodies(f1, f2);
        this.particles.update(dt);
        // Round end by KO.
        if (f1.health <= 0 || f2.health <= 0) {
          const winner = f1.health <= 0 ? 1 : 0;
          this.endRound('ko', winner);
          break;
        }
        // Round end by timeout.
        if (s.timer <= 0) {
          s.timer = 0;
          if (f1.health === f2.health) {
            this.endRound('draw', -1);
          } else {
            this.endRound('time', f1.health > f2.health ? 0 : 1);
          }
        }
        break;
      }
      case 'roundEnd': {
        this.particles.update(dt);
        // Let the loser finish falling and stay down while the banner shows.
        const empty = { left: false, right: false, jump: false, block: false, punch: false, kick: false, special: false };
        const [rf1, rf2] = this.fighters;
        if (rf1 && rf2) {
          rf1.update(dt, empty, rf2, this);
          rf2.update(dt, empty, rf1, this);
          resolveBodies(rf1, rf2);
        }
        this.roundEndT -= dt;
        if (this.roundEndT <= 0) {
          if (this.state.wins[0] >= WINS_TO_TAKE_MATCH || this.state.wins[1] >= WINS_TO_TAKE_MATCH) {
            this.endMatch();
          } else if (this.roundEndReason === 'draw') {
            this.resetRound();
          } else {
            this.state.round += 1;
            this.resetRound();
          }
        }
        break;
      }
      case 'matchEnd': {
        if (input.pressed('Enter')) this.resetToTitle();
        break;
      }
      default:
        break;
    }
  }

  stepCursor(cursor, dir) {
    let next = (cursor + dir + FIGHTERS.length) % FIGHTERS.length;
    if (this.state.confirmed[0] && next === this.state.picks[0]) {
      next = (next + dir + FIGHTERS.length) % FIGHTERS.length;
    }
    return next;
  }

  randomPickAvoiding(avoid) {
    const options = FIGHTERS.map((_, i) => i).filter((i) => i !== avoid);
    return options[Math.floor(this.random.next() * options.length)];
  }
}
