export type User = {
  id: number
  firstName: string
  lastName: string
  email: string
  // The backend's roles are SUPER_ADMIN, ADMIN, SPEDITER, ACCOUNTING, READONLY
  // and DRIVER; MANAGER, DISPATCHER and USER are older names kept for now.
  role:
    | 'SUPER_ADMIN'
    | 'ADMIN'
    | 'SPEDITER'
    | 'READONLY'
    | 'MANAGER'
    | 'DISPATCHER'
    | 'DRIVER'
    | 'ACCOUNTING'
    | 'USER'
  tenantId: number | null
  companyId?: number
  department?: string
  status: string
}

export type LoginCredentials = {
  email: string
  password: string
}

export type LoginResponse = {
  accessToken: string
  refreshToken: string
  tokenType: string
  expiresIn: number
  role: string
  firstName: string
  lastName: string
}

export type RefreshTokenRequest = {
  refreshToken: string
}

export type RefreshTokenResponse = {
  accessToken: string
  refreshToken: string
  tokenType: string
  expiresIn: number
}

export type JwtPayload = {
  sub: string
  tenant_id: number | null
  role: string
  first_name: string
  last_name: string
  email: string
  company_id?: number
  exp: number
  iat: number
}

export type AuthState = {
  user: User | null
  token: string | null
  refreshToken: string | null
  isAuthenticated: boolean
}
