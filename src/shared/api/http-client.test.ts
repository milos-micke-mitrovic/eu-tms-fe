import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AUTH_STORAGE_KEY } from '@/shared/utils/constants'
import { refreshAccessToken } from '@/features/auth/api'
import { HttpError, httpClient } from './http-client'

vi.mock('@/features/auth/api', () => ({ refreshAccessToken: vi.fn() }))

const refresh = vi.mocked(refreshAccessToken)

function json(status: number, body?: unknown): Response {
  return new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function authHeader(call: unknown[]): string | null {
  const init = call[1] as RequestInit
  return new Headers(init.headers).get('Authorization')
}

let fetchMock: ReturnType<typeof vi.fn>

/** The rejection of a request that must fail, typed as HttpError. */
const rejection = (p: Promise<unknown>) =>
  p.then(
    () => {
      throw new Error('expected the request to fail')
    },
    (e: unknown) => e as HttpError
  )
let logout: ReturnType<typeof vi.fn<(e: Event) => void>>

beforeEach(() => {
  localStorage.setItem(
    AUTH_STORAGE_KEY,
    JSON.stringify({ user: { id: 1 }, token: 'old', refreshToken: 'r1' })
  )
  fetchMock = vi.fn()
  vi.stubGlobal('fetch', fetchMock)
  logout = vi.fn<(e: Event) => void>()
  window.addEventListener('auth:logout', logout)
  refresh.mockReset()
})

afterEach(() => {
  window.removeEventListener('auth:logout', logout)
  vi.unstubAllGlobals()
  localStorage.clear()
})

describe('httpClient', () => {
  it('sends the stored token and parses JSON', async () => {
    fetchMock.mockResolvedValueOnce(json(200, { id: 7 }))
    await expect(httpClient.get('/vehicles/7')).resolves.toEqual({ id: 7 })
    expect(authHeader(fetchMock.mock.calls[0])).toBe('Bearer old')
  })

  it('returns null for 204 and empty bodies', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }))
    await expect(httpClient.delete('/vehicles/7')).resolves.toBeNull()
  })

  it('throws HttpError with the error body for other failures', async () => {
    fetchMock.mockResolvedValueOnce(json(400, { message: 'bad plate' }))
    const err = await rejection(httpClient.post('/vehicles', {}))
    expect(err).toBeInstanceOf(HttpError)
    expect(err.status).toBe(400)
    expect(err.data).toEqual({ message: 'bad plate' })
  })

  it('on 401 refreshes once, stores the new tokens and retries with them', async () => {
    refresh.mockResolvedValueOnce({
      accessToken: 'new',
      refreshToken: 'r2',
      tokenType: 'Bearer',
      expiresIn: 900,
    })
    fetchMock
      .mockResolvedValueOnce(json(401))
      .mockResolvedValueOnce(json(200, { ok: true }))

    await expect(httpClient.put('/vehicles/7', {})).resolves.toEqual({
      ok: true,
    })
    expect(refresh).toHaveBeenCalledWith('r1')
    expect(authHeader(fetchMock.mock.calls[1])).toBe('Bearer new')
    expect(JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY)!)).toMatchObject({
      token: 'new',
      refreshToken: 'r2',
    })
    expect(logout).not.toHaveBeenCalled()
  })

  it('logs out when the refresh fails', async () => {
    refresh.mockRejectedValueOnce(new Error('expired'))
    fetchMock.mockResolvedValueOnce(json(401))
    const err = await rejection(httpClient.get('/vehicles'))
    expect(err).toBeInstanceOf(HttpError)
    expect(err.status).toBe(401)
    expect(logout).toHaveBeenCalledTimes(1)
  })

  it('shares one refresh between concurrent 401s', async () => {
    let resolve!: (v: Awaited<ReturnType<typeof refreshAccessToken>>) => void
    refresh.mockReturnValueOnce(new Promise((r) => (resolve = r)))
    fetchMock
      .mockResolvedValueOnce(json(401))
      .mockResolvedValueOnce(json(401))
      .mockImplementation(() => Promise.resolve(json(200, {})))

    const both = Promise.all([httpClient.get('/a'), httpClient.get('/b')])
    await vi.waitFor(() => expect(refresh).toHaveBeenCalled())
    resolve({
      accessToken: 'new',
      refreshToken: 'r2',
      tokenType: 'Bearer',
      expiresIn: 900,
    })
    await both
    expect(refresh).toHaveBeenCalledTimes(1)
  })

  it('does not refresh or log out on 403 (permission denied)', async () => {
    fetchMock.mockResolvedValueOnce(json(403, { message: 'forbidden' }))
    const err = await rejection(httpClient.delete('/users/1'))
    expect(err).toBeInstanceOf(HttpError)
    expect(err.status).toBe(403)
    expect(refresh).not.toHaveBeenCalled()
    expect(logout).not.toHaveBeenCalled()
  })

  it('retries uploads with the refreshed token', async () => {
    refresh.mockResolvedValueOnce({
      accessToken: 'new',
      refreshToken: 'r2',
      tokenType: 'Bearer',
      expiresIn: 900,
    })
    fetchMock
      .mockResolvedValueOnce(json(401))
      .mockResolvedValueOnce(json(200, { id: 1 }))
    await httpClient.postFormData('/documents', new FormData())
    expect(authHeader(fetchMock.mock.calls[0])).toBe('Bearer old')
    expect(authHeader(fetchMock.mock.calls[1])).toBe('Bearer new')
  })
})
