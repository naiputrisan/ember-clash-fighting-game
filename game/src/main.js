// Ember Clash — boot and the fixed-step game loop.
// ?shot=title|select|fight|ko|win&seed=N stages a scene for screenshots
// and sets window.__shotReady after two paints.
import { CANVAS_W, CANVAS_H } from './config.js';
import { Input } from './input.js';
import { World } from './world.js';
import { Renderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 7);
const shotMode = params.get('shot');

const canvas = document.getElementById('game');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');

const world = new World(seed);
const renderer = new Renderer(world);
const input = new Input();
input.onFirstKey = () => world.sfx.unlock();

// window.__ember is the live handle the verifier reads.
window.__ember = { state: world.state, world };

if (shotMode) {
  stageShot(world, shotMode);
}

const STEP = 1 / 60;
let acc = 0;
let last = performance.now();
let paints = 0;

function frame(now) {
  const elapsed = Math.min(0.25, (now - last) / 1000);
  last = now;
  acc += elapsed;
  let guard = 0;
  while (acc >= STEP && guard < 5) {
    if (!shotMode) world.update(STEP, input);
    input.endFrame();
    acc -= STEP;
    guard += 1;
  }
  renderer.render(ctx, now / 1000);
  paints += 1;
  if (shotMode && paints >= 2) window.__shotReady = true;
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
