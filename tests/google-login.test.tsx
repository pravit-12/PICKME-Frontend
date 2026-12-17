// @vitest-environment jsdom
import React from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { AxiosError, type AxiosAdapter } from 'axios'
import App from '../src/App'
import { api } from '../src/services/api'
import { token, sessionUser } from '../src/services/session'
import type { GoogleIdentity } from '../src/services/google'

const originalAdapter = api.defaults.adapter
let callback: Parameters<GoogleIdentity['initialize']>[0]['callback']
let rejectExchange = false
let malformed = false
const calls: { url: string; body: unknown }[] = []
const initialize = vi.fn<GoogleIdentity['initialize']>((options) => {
  callback = options.callback
})
const renderButton = vi.fn<GoogleIdentity['renderButton']>((element) => {
  // DOM-only stand-in for the Google-managed control; never used in the app.
  const button = document.createElement('button')
  button.type = 'button'
  button.textContent = 'Google SDK test button'
  element.append(button)
})
const mock: AxiosAdapter = async (config) => {
  const url = String(config.url)
  const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data
  calls.push({ url, body })
  const respond = (data: unknown, status = 200) => ({
    data,
    status,
    statusText: 'OK',
    headers: {},
    config,
  })
  if (url === '/login/google/challenge')
    return respond({ challengeId: 'challenge-1', nonce: 'server-nonce' })
  if (url === '/login/google') {
    if (rejectExchange)
      throw new AxiosError(
        'Invalid Google credential',
        'ERR_BAD_REQUEST',
        config,
        undefined,
        respond({ message: 'Google verification failed' }, 403),
      )
    if (malformed) return respond({ payload: { id: 10, role: 'CUSTOMER' } })
    return respond({
      token: 'pickme-app-token',
      payload: { id: 10, role: 'CUSTOMER', email: 'google@example.test' },
    })
  }
  return respond([])
}
beforeEach(() => {
  calls.length = 0
  initialize.mockClear()
  renderButton.mockClear()
  rejectExchange = false
  malformed = false
  sessionStorage.clear()
  localStorage.clear()
  vi.stubEnv('VITE_ENABLE_DEMO', 'false')
  vi.stubEnv('VITE_ENABLE_GOOGLE_LOGIN', 'true')
  vi.stubEnv('VITE_GOOGLE_CLIENT_ID', 'test.apps.googleusercontent.com')
  vi.stubGlobal('google', { accounts: { id: { initialize, renderButton } } })
  api.defaults.adapter = mock
  window.history.replaceState({}, '', '/login')
})
afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  api.defaults.adapter = originalAdapter
})
function app() {
  render(
    <BrowserRouter>
      <App />
    </BrowserRouter>,
  )
}
async function googleCredential() {
  await screen.findByRole('button', { name: 'Google SDK test button' })
  await act(async () => {
    await callback({ credential: 'mock-google-id-token' })
  })
}
test('Google login is visibly disabled until both env configuration and backend are ready', () => {
  vi.stubEnv('VITE_ENABLE_GOOGLE_LOGIN', 'false')
  app()
  expect(
    (screen.getByRole('button', { name: 'เข้าสู่ระบบด้วย Google' }) as HTMLButtonElement).disabled,
  ).toBe(true)
  expect(initialize).not.toHaveBeenCalled()
  expect(calls).toHaveLength(0)
})
test('official SDK uses server nonce and exchanges credential for an app-owned session', async () => {
  app()
  await googleCredential()
  expect(initialize).toHaveBeenCalledWith(
    expect.objectContaining({
      client_id: 'test.apps.googleusercontent.com',
      nonce: 'server-nonce',
      auto_select: false,
    }),
  )
  expect(calls.find((c) => c.url === '/login/google')?.body).toEqual({
    credential: 'mock-google-id-token',
    challengeId: 'challenge-1',
  })
  await waitFor(() => expect(token()).toBe('pickme-app-token'))
  expect(sessionUser()?.id).toBe(10)
  expect(Object.values(sessionStorage)).not.toContain('mock-google-id-token')
})
test('rejected Google credential must not sign in, and retry obtains a new challenge', async () => {
  rejectExchange = true
  app()
  await googleCredential()
  expect(await screen.findByRole('alert')).toBeTruthy()
  expect(token()).toBeNull()
  expect(sessionUser()).toBeNull()
  rejectExchange = false
  fireEvent.click(screen.getByRole('button', { name: 'ลองเข้าสู่ระบบด้วย Google อีกครั้ง' }))
  await googleCredential()
  expect(calls.filter((c) => c.url === '/login/google/challenge')).toHaveLength(2)
  expect(token()).toBe('pickme-app-token')
})
test('Google verification response without PICKME token cannot create a login session', async () => {
  malformed = true
  app()
  await googleCredential()
  expect(await screen.findByRole('alert')).toBeTruthy()
  expect(token()).toBeNull()
})
