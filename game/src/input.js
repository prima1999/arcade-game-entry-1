// Keyboard, mouse and touch input. The game reads this module's snapshot
// once per frame, so a key held between frames still steers the ship.

export const keys = new Set();

export const pointer = {
  active: false,
  x: 0,
  y: 0,
  pressed: false,
};

let pulseQueued = false;
let startQueued = false;

export function armInput(canvas) {
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    keys.add(event.code);
    if (event.code === 'Space') {
      pulseQueued = true;
      event.preventDefault();
    }
    if (event.code === 'Enter') startQueued = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.code);
  });
  window.addEventListener('blur', () => {
    keys.clear();
    pointer.active = false;
  });

  const track = (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = (event.clientX - rect.left) * (canvas.width / rect.width);
    pointer.y = (event.clientY - rect.top) * (canvas.height / rect.height);
    pointer.active = true;
  };
  canvas.addEventListener('pointermove', track);
  canvas.addEventListener('pointerdown', (event) => {
    track(event);
    pointer.pressed = true;
    pulseQueued = true;
    startQueued = true;
  });
  canvas.addEventListener('pointerup', () => {
    pointer.pressed = false;
  });
  canvas.addEventListener('pointerleave', () => {
    pointer.active = false;
    pointer.pressed = false;
  });
}

export function consumePulse() {
  const queued = pulseQueued;
  pulseQueued = false;
  return queued;
}

export function consumeStart() {
  const queued = startQueued;
  startQueued = false;
  return queued;
}

export function steerVector() {
  let x = 0;
  let y = 0;
  if (keys.has('ArrowLeft') || keys.has('KeyA')) x -= 1;
  if (keys.has('ArrowRight') || keys.has('KeyD')) x += 1;
  if (keys.has('ArrowUp') || keys.has('KeyW')) y -= 1;
  if (keys.has('ArrowDown') || keys.has('KeyS')) y += 1;
  if (x !== 0 && y !== 0) {
    const len = Math.hypot(x, y);
    x /= len;
    y /= len;
  }
  return { x, y };
}

export function wantsPause() {
  return keys.has('KeyP') || keys.has('Escape');
}

export function wantsMute() {
  return keys.has('KeyM');
}
