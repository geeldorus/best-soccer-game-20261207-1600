// Keyboard and mouse, translated into one plain input object per frame:
// movement, sprint, pass, through ball, charged shot, tackle, switch, and
// mouse clicks that either press a button or pick a pass.
import { VIEW } from './render-pitch.js';

export const keys = new Set();
export const mouse = { x: 640, y: 360, down: false };
let pressedQueue = [];
let clickQueue = [];
let shootWasHeld = false;

export function attachInput(canvas, onKey) {
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
      event.preventDefault();
    }
    if (!keys.has(key)) pressedQueue.push(key);
    keys.add(key);
    if (onKey) onKey(key);
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.key.toLowerCase());
  });
  window.addEventListener('blur', () => keys.clear());
  canvas.addEventListener('mousemove', (event) => {
    const point = toGamePoint(canvas, event);
    mouse.x = point.x;
    mouse.y = point.y;
  });
  canvas.addEventListener('mousedown', (event) => {
    const point = toGamePoint(canvas, event);
    mouse.x = point.x;
    mouse.y = point.y;
    mouse.down = true;
    clickQueue.push(point);
  });
  window.addEventListener('mouseup', () => { mouse.down = false; });
  canvas.addEventListener('touchstart', (event) => {
    const touch = event.touches[0];
    const point = toGamePoint(canvas, touch);
    mouse.x = point.x;
    mouse.y = point.y;
    clickQueue.push(point);
    event.preventDefault();
  }, { passive: false });
}

function toGamePoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.w,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.h,
  };
}

export function takeClicks() {
  const clicks = clickQueue;
  clickQueue = [];
  return clicks;
}

export function wasPressed(key) {
  return pressedQueue.includes(key);
}

export function buildMatchInput() {
  const mx = (keys.has('d') || keys.has('arrowright') ? 1 : 0)
    - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
  const my = (keys.has('s') || keys.has('arrowdown') ? 1 : 0)
    - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
  const shootHeld = keys.has('k') || keys.has('x');
  const input = {
    mx, my,
    sprint: keys.has('shift'),
    passPressed: pressedQueue.includes('j') || pressedQueue.includes('z'),
    throughPressed: pressedQueue.includes('l') || pressedQueue.includes('c'),
    pressCommand: keys.has('l') || keys.has('c'),
    tacklePressed: pressedQueue.includes('k') || pressedQueue.includes('x'),
    switchPressed: pressedQueue.includes(' ') || pressedQueue.includes('q'),
    shootHeld,
    shootReleased: shootWasHeld && !shootHeld,
    mouseY: mouse.y,
    mousePass: null,
  };
  shootWasHeld = shootHeld;
  pressedQueue = [];
  return input;
}

export function clearPressed() {
  pressedQueue = [];
}
