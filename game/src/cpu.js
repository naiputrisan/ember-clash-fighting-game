// Ember Clash — a simple CPU opponent for player 2. It walks into range,
// throws punches and kicks, sometimes blocks when the opponent winds up,
// and fires its special the moment the meter is full.
export class Cpu {
  constructor(random) {
    this.random = random;
    this.thinkT = 0;
    this.plan = { left: false, right: false, jump: false, block: false, punch: false, kick: false, special: false };
    this.planT = 0;
  }

  // Returns a fresh control object for this frame. Edge flags (punch,
  // kick, special, jump) fire once per plan, holds persist while planned.
  controls(me, foe) {
    const out = { left: false, right: false, jump: false, block: false, punch: false, kick: false, special: false };
    this.thinkT -= 1;
    if (this.thinkT > 0 && this.planT > 0) {
      this.planT -= 1;
      return { ...this.plan, punch: false, kick: false, special: false, jump: false };
    }
    // Re-plan every ~0.25s.
    this.thinkT = 15;
    const dist = Math.abs(foe.x - me.x);
    const toward = foe.x > me.x ? 'right' : 'left';
    const p = { left: false, right: false, jump: false, block: false, punch: false, kick: false, special: false };
    const foeAttacking = ['punch', 'kick', 'special'].includes(foe.state);
    if (me.meter >= 100 && dist < 260 && this.random.chance(0.8)) {
      p.special = true;
    } else if (foeAttacking && dist < 260 && this.random.chance(0.35)) {
      p.block = true;
      this.planT = 12;
    } else if (dist > 190) {
      p[toward] = true;
      this.planT = 14;
      if (this.random.chance(0.08)) p.jump = true;
    } else if (dist > 130) {
      p[toward] = true;
      this.planT = 8;
      if (this.random.chance(0.3)) p.punch = true;
    } else {
      const r = this.random.next();
      if (r < 0.4) p.punch = true;
      else if (r < 0.7) p.kick = true;
      else if (r < 0.8) p.block = true;
      else p[toward === 'right' ? 'left' : 'right'] = true;
      this.planT = 10;
    }
    this.plan = p;
    return { ...p };
  }
}
