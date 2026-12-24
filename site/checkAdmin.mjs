import assert from 'node:assert/strict'
import { createSession, isSession, sessionSeconds } from './lib/session.ts'

const secret = 'a'.repeat(32)
const session = createSession(1, secret, 0)
assert.ok(isSession(session, 1, secret, 1))
assert.ok(!isSession(session, 2, secret, 1), 'another account')
assert.ok(!isSession(session, 1, 'b'.repeat(32), 1), 'another secret')
assert.ok(!isSession(session, 1, secret, sessionSeconds * 1000), 'an old session')
assert.ok(!isSession(session.replace(/^1\.\d+/, '1.9999999999999'), 1, secret, 1), 'a longer session')
assert.ok(!isSession('', 1, secret, 1), 'no session')

const base = (process.argv[2] ?? 'http://localhost:3000').replace(/\/$/, '')
const cookie = ['admin', '__Host-admin'].map(name => `${name}=${session}`).join('; ')
const pages = ['', 'notes/', 'notes/new/', 'notes/the-bugs-between-requests/', 'projects/', 'projects/tw-fuse/', 'media/', 'settings/']
await Promise.all(pages.flatMap(page => [{}, { cookie }].map(async headers => {
  const response = await fetch(`${base}/admin/${page}`, { headers, redirect: 'manual' })
  assert.equal(response.status, 307, `/admin/${page} answered ${response.status}`)
  assert.match(response.headers.get('location'), /\/admin\/login\/$/)
})))

const login = await fetch(`${base}/admin/login/`)
assert.equal(login.status, 200)
assert.match(login.headers.get('content-security-policy'), /script-src 'self' 'nonce-/)
assert.match(await login.text(), /<meta name="robots" content="noindex/)

const forged = await fetch(`${base}/api/auth/callback/?code=x&state=y`, { redirect: 'manual' })
assert.match(forged.headers.get('location'), /error=failed$/)
assert.equal((await fetch(`${base}/media/2026/no-such-picture.webp`)).status, 404)

console.log(`Admin ok: ${base}`)
