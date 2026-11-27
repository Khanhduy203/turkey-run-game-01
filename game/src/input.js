// Turkey Run — keyboard, mouse and touch input.
// One object owns every control so the game loop only ever asks:
// "did the player just press jump?", "is slide held?", "where was clicked?"
// Keys: Space / ArrowUp / W = jump, ArrowDown / S = slide (duck),
// Enter = start / restart, R = restart, M = mute, P = pause.
export function createInput(canvas) {
  const input = {
    jumpQueued: false,
    slideHeld: false,
    clicked: null,
    clickQueued: false,
    keyHandlers: {},
  };

  function queueJump() {
    input.jumpQueued = true;
  }

  function onKeyDown(e) {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      queueJump();
      e.preventDefault();
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      input.slideHeld = true;
      e.preventDefault();
    } else if (e.code === 'Enter' || e.code === 'KeyR') {
      const fn = input.keyHandlers[e.code === 'Enter' ? 'enter' : 'restart'];
      if (fn) fn();
      e.preventDefault();
    } else if (e.code === 'KeyM') {
      const fn = input.keyHandlers.mute;
      if (fn) fn();
    } else if (e.code === 'KeyP') {
      const fn = input.keyHandlers.pause;
      if (fn) fn();
    }
  }

  function onKeyUp(e) {
    if (e.code === 'ArrowDown' || e.code === 'KeyS') input.slideHeld = false;
  }

  function onPointer(e) {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    input.clicked = { x, y };
    input.clickQueued = true;
    queueJump();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointer);

  input.consumeJump = function () {
    const j = input.jumpQueued;
    input.jumpQueued = false;
    return j;
  };

  input.consumeClick = function () {
    const c = input.clickQueued ? input.clicked : null;
    input.clickQueued = false;
    return c;
  };

  input.on = function (name, fn) {
    input.keyHandlers[name] = fn;
  };

  return input;
}
