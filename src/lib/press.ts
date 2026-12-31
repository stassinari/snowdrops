let pressed = false

if (typeof window !== 'undefined') {
  addEventListener('pointerdown', () => { pressed = true }, true)
  for (const end of ['pointerup', 'pointercancel']) addEventListener(end, () => { pressed = false }, true)
}

/**
 * Runs once any press under way has ended. Leaving a field by pressing a button would otherwise
 * show the error at once, move the button, and lose the press.
 */
export function afterPress(run: () => void) {
  if (!pressed) return void setTimeout(run)
  const done = () => {
    removeEventListener('pointerup', done)
    removeEventListener('pointercancel', done)
    setTimeout(run)
  }
  addEventListener('pointerup', done)
  addEventListener('pointercancel', done)
}
