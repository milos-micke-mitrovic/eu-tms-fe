import fs from 'node:fs'
import path from 'node:path'
import type { SmokeRole } from './routes'

export type SmokeUser = {
  label: string
  role: SmokeRole
  email: string
  password: string | undefined
  storageState: string
}

// The admin password is never stored here: take it from E2E_ADMIN_PASSWORD or
// read it at runtime from the backend checkout next to this repo.
function adminPassword(): string | undefined {
  if (process.env.E2E_ADMIN_PASSWORD) return process.env.E2E_ADMIN_PASSWORD
  const file = path.resolve(
    import.meta.dirname,
    '../../eu-tms-be/src/main/java/com/eutms/auth/init/SuperAdminInitRunner.java'
  )
  try {
    return fs
      .readFileSync(file, 'utf8')
      .match(/DEFAULT_PASSWORD\s*=\s*"([^"]+)"/)?.[1]
  } catch {
    return undefined
  }
}

const authFile = (label: string) =>
  path.resolve(import.meta.dirname, '.auth', `${label}.json`)

export const SMOKE_USERS: SmokeUser[] = [
  {
    // Demo dispatcher from the backend's dev seed data (see .env.example).
    label: 'marko',
    role: 'SPEDITER',
    email: process.env.TEST_USER_EMAIL ?? 'marko@demo.rs',
    password: process.env.TEST_USER_PASSWORD ?? 'demo123',
    storageState: authFile('marko'),
  },
  {
    label: 'admin',
    role: 'ADMIN',
    email: process.env.E2E_ADMIN_EMAIL ?? 'admin@eutms.com',
    password: adminPassword(),
    storageState: authFile('admin'),
  },
]
