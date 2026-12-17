/**
 * Fade-out duration of the pre-paint loader. Keep in sync with the
 * `transition: opacity 300ms ease` on `#app-loader` in `index.html`.
 */
export const APP_LOADER_FADE_MS = 300

/**
 * Fade out and remove the loader that `index.html` paints before the app
 * mounts. It is a no-op when the node is already gone (unit mounts, or a
 * second call after the failsafe ran).
 */
export function dismissAppLoader(): void {
  const loader = document.getElementById('app-loader')
  if (loader === null) {
    return
  }
  loader.classList.add('app-loader--leaving')
  window.setTimeout(() => {
    loader.remove()
  }, APP_LOADER_FADE_MS)
}
