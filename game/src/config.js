// Ember Clash — tuning constants and the fighter roster.
// One job: every number the rest of the game reads lives here.
export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const GROUND_Y = 600;
export const ROUND_TIME = 60;
export const WINS_TO_TAKE_MATCH = 2;

export const WALK_SPEED = 300;
export const JUMP_VELOCITY = -880;
export const GRAVITY = 2400;

export const METER_MAX = 100;
export const METER_ON_DEAL = 9;
export const METER_ON_TAKE = 6;
export const BLOCK_CHIP = 1;

// Move table: frames at 60fps, reach in px from the fighter's front edge,
// damage before the attacker's power multiplier, hitstop in frames.
export const MOVES = {
  punch:   { startup: 4,  active: 3,  recover: 7,  reach: 78,  dmg: 6,  hitstop: 3, knock: 130, launch: 0 },
  kick:    { startup: 9,  active: 4,  recover: 14, reach: 118, dmg: 11, hitstop: 5, knock: 300, launch: 0 },
  special: { startup: 12, active: 5,  recover: 16, reach: 108, dmg: 20, hitstop: 8, knock: 460, launch: -620 },
};

export const FIGHTERS = [
  {
    id: 'kira', name: 'KIRA', title: 'The Ember Fist',
    width: 196, speed: 1.0, power: 1.0, hp: 1.0, jump: 1.0,
    color: '#e8442e', trim: '#ff9a3c', dark: '#8f1f12',
    desc: 'Balanced brawler. Steady fists, steady feet.',
    stats: { spd: 3, pow: 3, hp: 3 },
  },
  {
    id: 'volt', name: 'VOLT', title: 'The Storm Step',
    width: 184, speed: 1.25, power: 0.85, hp: 0.9, jump: 1.0,
    color: '#12a594', trim: '#7ff0dd', dark: '#0a5c52',
    desc: 'Fastest feet in the arena. Hits light, hits often.',
    stats: { spd: 5, pow: 2, hp: 2 },
  },
  {
    id: 'bramble', name: 'BRAMBLE', title: 'The Root Wall',
    width: 208, speed: 0.8, power: 1.35, hp: 1.2, jump: 0.95,
    color: '#4caf50', trim: '#c5e1a5', dark: '#2d6a31',
    desc: 'A walking oak. Slow, huge, and every hit hurts.',
    stats: { spd: 2, pow: 5, hp: 5 },
  },
  {
    id: 'nyx', name: 'NYX', title: 'The Dusk Dancer',
    width: 184, speed: 1.15, power: 0.95, hp: 0.95, jump: 1.25,
    color: '#8e44ad', trim: '#d8a7ff', dark: '#4d2266',
    desc: 'Leaps highest, dances widest. Grace with claws.',
    stats: { spd: 4, pow: 3, hp: 3 },
  },
];

export const BASE_HP = 100;

// Keyboard map. P1 on the left hand, P2 on the right hand / arrows.
export const P1_KEYS = {
  left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
  punch: 'KeyF', kick: 'KeyG', special: 'KeyR',
};
export const P2_KEYS = {
  left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
  punch: 'KeyK', kick: 'KeyL', special: 'Semicolon',
};
export const GAME_KEYS = [
  'Enter', 'KeyP', 'KeyC',
  ...Object.values(P1_KEYS), ...Object.values(P2_KEYS),
];
