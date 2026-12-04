// Veil Reach — input: keyboard flight and mouse targeting.
// W/Up thrusts, A/D or Left/Right turn, S brakes. The mouse picks a
// destination (click a system to set a nav target), E scans, H harvests,
// F docks at a station, M mutes, P pauses.

export function createInput() {
  return {
    keys: { up: false, down: false, left: false, right: false, harvest: false },
    mouse: { x: 0, y: 0, worldX: 0, worldY: 0 },
    clicked: null,
    pressed: new Set(),
  };
}

const KEY_MAP = {
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  KeyH: 'harvest',
};

export function bindInput(input, canvas, handlers) {
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const mapped = KEY_MAP[event.code];
    if (mapped) {
      input.keys[mapped] = true;
      event.preventDefault();
    }
    if (event.code === 'KeyE') handlers.scan();
    if (event.code === 'KeyF') handlers.dock();
    if (event.code === 'KeyM') handlers.mute();
    if (event.code === 'KeyP' || event.code === 'Escape') handlers.pause();
    if (event.code === 'Enter' || event.code === 'Space') handlers.confirm();
    input.pressed.add(event.code);
  });
  window.addEventListener('keyup', (event) => {
    const mapped = KEY_MAP[event.code];
    if (mapped) input.keys[mapped] = false;
    input.pressed.delete(event.code);
  });
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = event.clientX - rect.left;
    input.mouse.y = event.clientY - rect.top;
  });
  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = event.clientX - rect.left;
    input.mouse.y = event.clientY - rect.top;
    handlers.click(input.mouse.x, input.mouse.y);
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
}

// Convert screen pixels to world coordinates through the camera.
export function screenToWorld(input, camera) {
  input.mouse.worldX = camera.x + input.mouse.x / camera.zoom;
  input.mouse.worldY = camera.y + input.mouse.y / camera.zoom;
}
