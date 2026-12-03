import '@testing-library/jest-dom/vitest'
import { i18nReady } from '@/i18n'

// Translations load lazily (one chunk per language). Wait for them before any
// test renders, otherwise components using useTranslation suspend and render
// nothing — a race that passes on fast machines and fails on slower CI runners.
await i18nReady
