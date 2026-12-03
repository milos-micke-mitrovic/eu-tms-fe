// The only module that imports @sentry/react. monitoring.ts loads it with a
// dynamic import; named imports here keep the lazy chunk tree-shaken (importing
// the whole namespace dynamically would pull in replay, tracing, etc.).
export {
  init,
  setUser,
  setTag,
  withScope,
  captureException,
} from '@sentry/react'
