// Ember Clash — keyboard input with per-frame edge detection.
// `down(code)` is true while held; `pressed(code)` is true only on the
// frame the key went down, and is consumed by the frame's end.
import { GAME_KEYS } from './config.js';

export class Input {
  constructor() {
    this.downSet = new Set();
    this.pressedSet = new Set();
    this.onKeyDown = (e) => {
      if (GAME_KEYS.includes(e.code)) e.preventDefault();
      if (!e.repeat) {
        this.pressedSet.add(e.code);
        if (this.onFirstKey) this.onFirstKey();
      }
      this.downSet.add(e.code);
    };
    this.onKeyUp = (e) => {
      this.downSet.delete(e.code);
    };
    // Set by the game boot: first key press unlocks WebAudio.
    this.onFirstKey = null;
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  down(code) {
    return this.downSet.has(code);
  }

  pressed(code) {
    return this.pressedSet.has(code);
  }

  // Call once per frame, after the world has read the edges.
  endFrame() {
    this.pressedSet.clear();
  }
}
