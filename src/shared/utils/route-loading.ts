/**
 * Counts page chunks that are still downloading, so the top progress bar
 * (`RouteProgressBar`) can show while a lazy page loads. Page loaders wrap
 * their `import()` in `trackRouteLoad()`; React.lazy only calls the loader the
 * first time, so cached pages never show the bar.
 */
type Listener = () => void

let pending = 0
const listeners = new Set<Listener>()

function emit() {
  listeners.forEach((listener) => listener())
}

export function trackRouteLoad<T>(load: Promise<T>): Promise<T> {
  pending += 1
  emit()
  const done = () => {
    pending -= 1
    emit()
  }
  load.then(done, done)
  return load
}

export function subscribeRouteLoading(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function isRouteLoading(): boolean {
  return pending > 0
}
