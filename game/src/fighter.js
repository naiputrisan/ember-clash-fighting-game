// Ember Clash — one fighter: state machine, physics, attacks.
// A fighter's `y` is its feet. States: idle, walk, jump, punch, kick,
// special, block, hit, ko, down, win. Attack frames are counted in 60fps
// frames inside stateT so the move table in config.js drives the timing.
import {
  GROUND_Y, WALK_SPEED, JUMP_VELOCITY, GRAVITY,
  MOVES, METER_MAX, BASE_HP,
} from './config.js';

export class Fighter {
  constructor(def, x, facing, index) {
    this.def = def;
    this.index = index;
    this.name = def.name;
    this.width = def.width;
    this.height = 200;
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing; // 1 = faces right, -1 = faces left
    this.maxHealth = Math.round(BASE_HP * def.hp);
    this.health = this.maxHealth;
    this.meter = 0;
    this.state = 'idle';
    this.stateT = 0; // frames spent in the current state
    this.move = null; // active MOVES entry while attacking
    this.moveHit = false; // the current attack already landed a hit
    this.onGround = true;
    this.flashT = 0; // white hit-flash frames
    this.walkPhase = 0;
    this.ai = null; // cpu fills {left,right,jump,block,punch,kick,special}
    this.blocking = false;
  }

  get busy() {
    return ['punch', 'kick', 'special', 'hit', 'ko', 'down', 'win'].includes(this.state);
  }

  reset(x, facing) {
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.health = this.maxHealth;
    this.meter = 0;
    this.state = 'idle';
    this.stateT = 0;
    this.move = null;
    this.moveHit = false;
    this.onGround = true;
    this.flashT = 0;
    this.blocking = false;
  }

  startMove(kind) {
    if (this.busy) return false;
    if (kind === 'special' && this.meter < METER_MAX) return false;
    if (kind === 'special') this.meter = 0;
    this.state = kind;
    this.move = MOVES[kind];
    this.stateT = 0;
    this.moveHit = false;
    this.vx = 0;
    return true;
  }

  takeHit(dmg, knock, launch, blocked) {
    if (this.state === 'ko' || this.state === 'down') return;
    if (blocked) {
      this.health = Math.max(0, this.health - 1);
      // Shoved away from the attacker: away is opposite the defender's facing.
      this.vx = knock * 0.25 * -this.facing;
      this.flashT = 3;
      return;
    }
    this.health = Math.max(0, this.health - dmg);
    this.flashT = 5;
    if (this.health <= 0) {
      this.state = 'ko';
      this.stateT = 0;
      this.move = null;
      this.vy = launch ? launch : -260;
      this.vx = knock * 0.9;
      this.onGround = false;
      return;
    }
    this.state = 'hit';
    this.stateT = 0;
    this.move = null;
    this.vx = knock;
    if (launch) {
      this.vy = launch;
      this.onGround = false;
    }
  }

  // One fixed step. `ctl` is {left,right,jump,block,punch,kick,special}
  // edge flags for this frame (keyboard or CPU). `foe` is the opponent.
  update(dt, ctl, foe, world) {
    this.stateT += 1;
    if (this.flashT > 0) this.flashT -= 1;

    // Face the opponent whenever free to turn.
    if (!this.busy && this.onGround) {
      this.facing = foe.x >= this.x ? 1 : -1;
    }

    switch (this.state) {
      case 'idle':
      case 'walk': {
        this.blocking = !!ctl.block && this.onGround;
        if (this.blocking) {
          this.state = 'block';
          this.stateT = 0;
          this.vx = 0;
          break;
        }
        if (ctl.punch) { this.startMove('punch'); break; }
        if (ctl.kick) { this.startMove('kick'); break; }
        if (ctl.special) { this.startMove('special'); break; }
        if (ctl.jump && this.onGround) {
          this.vy = JUMP_VELOCITY * this.def.jump;
          this.onGround = false;
          this.state = 'jump';
          this.stateT = 0;
          world.sfx.jump();
          break;
        }
        const dir = (ctl.right ? 1 : 0) - (ctl.left ? 1 : 0);
        if (dir !== 0) {
          this.state = 'walk';
          this.vx = dir * WALK_SPEED * this.def.speed;
          this.walkPhase += dt * 11;
        } else {
          this.state = 'idle';
          this.vx = 0;
        }
        break;
      }
      case 'jump': {
        const dir = (ctl.right ? 1 : 0) - (ctl.left ? 1 : 0);
        this.vx = dir * WALK_SPEED * this.def.speed * 0.85;
        if (ctl.punch) this.startMove('punch');
        else if (ctl.kick) this.startMove('kick');
        break;
      }
      case 'block': {
        this.blocking = !!ctl.block && this.onGround;
        if (!this.blocking) {
          this.state = 'idle';
          this.stateT = 0;
        }
        this.vx = 0;
        break;
      }
      case 'punch':
      case 'kick':
      case 'special': {
        const total = this.move.startup + this.move.active + this.move.recover;
        if (this.stateT >= total) {
          this.state = this.onGround ? 'idle' : 'jump';
          this.stateT = 0;
          this.move = null;
        }
        break;
      }
      case 'hit': {
        if (this.stateT >= 12) {
          this.state = this.onGround ? 'idle' : 'jump';
          this.stateT = 0;
        }
        break;
      }
      case 'ko': {
        // The loser sails, lands, and stays down.
        if (this.onGround && this.stateT > 10) {
          this.state = 'down';
          this.stateT = 0;
        }
        break;
      }
      case 'down':
      case 'win':
        this.vx = 0;
        break;
      default:
        break;
    }

    // Physics: gravity, ground, stage bounds.
    if (!this.onGround) {
      this.vy += GRAVITY * dt;
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.y >= GROUND_Y) {
      this.y = GROUND_Y;
      this.vy = 0;
      if (!this.onGround) {
        this.onGround = true;
        world.particles.dust(this.x, GROUND_Y, 6, this.def.color);
        if (this.state === 'jump') {
          this.state = 'idle';
          this.stateT = 0;
        }
      }
    }
    // Friction / knockback decay on the ground.
    if (this.onGround && (this.state === 'hit' || this.state === 'ko')) {
      this.vx *= 0.82;
      if (Math.abs(this.vx) < 8) this.vx = 0;
    }
    const half = this.width / 2;
    this.x = Math.max(70 + half * 0.4, Math.min(1210 - half * 0.4, this.x));
  }

  // Is the attack in its active window right now?
  get attackActive() {
    if (!this.move) return false;
    return this.stateT > this.move.startup && this.stateT <= this.move.startup + this.move.active;
  }
}
