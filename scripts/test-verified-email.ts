/**
 * `npm run test:verified-email` — an address the provider has not confirmed opens nothing.
 *
 * Drives the REAL sign-in handlers (auth.ts). Only the providers' servers are fake. No network, no
 * database. Ported from subliminal.gg's scripts/test-verified-email.ts.
 */
import { readFileSync } from 'node:fs'
import { exportJWK, generateKeyPair, SignJWT } from 'jose'
import { encode } from 'next-auth/jwt'
import { NextRequest } from 'next/server'

const SITE = 'https://site.test'
const SECRET = 'test-secret-'.repeat(4)
Object.assign(process.env, {
  AUTH_SECRET: SECRET, AUTH_URL: SITE, NEXTAUTH_URL: SITE,
  AUTH_GOOGLE_ID: 'g-id', AUTH_GOOGLE_SECRET: 's',
  TWITCH_CLIENT_ID: 't-id', TWITCH_CLIENT_SECRET: 's',
  DISCORD_OAUTH_CLIENT_ID: 'd-id', DISCORD_OAUTH_CLIENT_SECRET: 's',
})

let fails = 0
const check = (name: string, ok: boolean) => { if (!ok) fails++; console.log(`  ${ok ? 'ok  ' : 'FAIL'}  ${name}`) }

type Provider = 'google' | 'twitch' | 'discord'
type Profile = Record<string, unknown>

// ── The providers' servers ──
const ISSUER = { google: 'https://accounts.google.com', twitch: 'https://id.twitch.tv/oauth2' }
let person: Profile = {}
let idToken = ''
let jwks: object = {}
const json = (body: unknown) => new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' } })
globalThis.fetch = (async (input: RequestInfo | URL) => {
  const url = String(input instanceof Request ? input.url : input)
  for (const issuer of Object.values(ISSUER)) {
    if (url === `${issuer}/.well-known/openid-configuration`) {
      return json({ issuer, authorization_endpoint: `${issuer}/authorize`, token_endpoint: `${issuer}/token`, jwks_uri: `${issuer}/keys`, userinfo_endpoint: `${issuer}/userinfo`, id_token_signing_alg_values_supported: ['RS256'] })
    }
    if (url === `${issuer}/keys`) return json(jwks)
  }
  if (url.includes('/users/@me')) return json(person)
  if (url.endsWith('/token')) return json({ access_token: 'a', token_type: 'bearer', expires_in: 3600, ...(idToken && { id_token: idToken }) })
  throw new Error(`unexpected request to ${url}`)
}) as typeof fetch

async function main() {
  // A real owner address, read from auth.ts so the test can't drift from it. Never printed.
  const owner = readFileSync('auth.ts', 'utf8').match(/'([^'\s]+@[^'\s]+)':\s*'owner'/)?.[1] ?? ''
  if (!owner) throw new Error('no owner address found in auth.ts')

  const { handlers } = await import('../auth')
  const { publicKey, privateKey } = await generateKeyPair('RS256')
  jwks = { keys: [{ ...(await exportJWK(publicKey)), kid: 'k', alg: 'RS256', use: 'sig' }] }

  // One browser: keeps cookies between requests.
  function browser() {
    const jar = new Map<string, string>()
    const send = async (path: string, body?: Record<string, string>) => {
      const res = await (body ? handlers.POST : handlers.GET)(new NextRequest(SITE + path, {
        method: body ? 'POST' : 'GET',
        headers: {
          cookie: [...jar].map(([k, v]) => `${k}=${v}`).join('; '),
          ...(body && { 'content-type': 'application/x-www-form-urlencoded' }),
        },
        body: body && new URLSearchParams(body).toString(),
      }))
      for (const c of res.headers.getSetCookie()) {
        const [, k, v] = c.match(/^([^=]+)=([^;]*)/)!
        if (v) jar.set(k, v); else jar.delete(k)
      }
      return res
    }
    return { jar, send, session: async () => (await send('/api/auth/session')).json() }
  }

  // iss: Discord names itself in its reply since 2026-12-29. Not every reply has to carry it.
  async function signIn(provider: Provider, profile: Profile, iss = provider === 'discord' ? 'https://discord.com' : '') {
    person = profile
    const b = browser()
    const { csrfToken } = await (await b.send('/api/auth/csrf')).json()
    const start = await b.send(`/api/auth/signin/${provider}`, { csrfToken, callbackUrl: '/' })
    const asked = new URL(start.headers.get('location')!).searchParams
    idToken = provider === 'discord' ? '' : await new SignJWT({ ...profile, ...(asked.get('nonce') && { nonce: asked.get('nonce') }) })
      .setProtectedHeader({ alg: 'RS256', kid: 'k' }).setIssuer(ISSUER[provider]).setAudience(provider === 'google' ? 'g-id' : 't-id')
      .setSubject('42').setIssuedAt().setExpirationTime('1h').sign(privateKey)
    const state = asked.get('state')
    const done = await b.send(`/api/auth/callback/${provider}?code=c${state ? `&state=${encodeURIComponent(state)}` : ''}${iss && `&iss=${encodeURIComponent(iss)}`}`)
    const session = await b.session()
    return { to: done.headers.get('location') ?? '', user: session?.user ?? null, later: (await b.session())?.user ?? null }
  }
  const discord = (email: string | null, verified?: boolean, avatar: string | null = null): Profile =>
    ({ id: '42', username: 'someone', discriminator: '0', avatar, email, ...(verified !== undefined && { verified }) })

  console.log('Signing in')
  check('Discord, reply without its name: signed in', !!(await signIn('discord', discord('someone@site.test', true), '')).user)
  check("Discord, reply with somebody else's name: refused", !(await signIn('discord', discord('someone@site.test', true), 'https://evil.test')).user)
  // The allowed case first: if this fails, every "refused" below proves nothing.
  let r = await signIn('discord', discord(owner, true))
  check('Discord, confirmed owner address: owner, and still signed in on the next visit', r.user?.role === 'owner' && r.later?.role === 'owner')
  // The rule that ends old Discord sessions relies on this picture host.
  const pictures = [r.user?.image, (await signIn('discord', discord(owner, true, 'abc'))).user?.image]
  check('Discord, with or without an avatar: the picture is on cdn.discordapp.com', pictures.every((p) => String(p).startsWith('https://cdn.discordapp.com/')))
  for (const [what, profile] of [
    ['unconfirmed owner address', discord(owner, false)],
    ['owner address with no confirmed flag', discord(owner)],
    ['no address', discord(null, false)],
  ] as const) {
    r = await signIn('discord', profile)
    check(`Discord, ${what}: no session, no role`, r.user === null)
    check(`Discord, ${what}: sent to the login page's explanation`, r.to === `${SITE}/login?signin_error=discord`)
  }
  r = await signIn('discord', discord('someone@example.com', true))
  check('Discord, confirmed address: signed in as a guest', r.user?.role === 'guest')
  r = await signIn('google', { email: owner, email_verified: true, name: 'x' })
  check('Google, confirmed owner address: owner', r.user?.role === 'owner')
  r = await signIn('google', { email: owner, email_verified: false, name: 'x' })
  check('Google, unconfirmed owner address: refused', r.user === null && r.to.endsWith('signin_error=google'))
  r = await signIn('twitch', { email: 'someone@example.com', preferred_username: 'x' })
  check('Twitch, an address and no flag (what it really sends): signed in', r.user?.role === 'guest')
  r = await signIn('twitch', { email: null, preferred_username: 'x' })
  check('Twitch, no address: refused with an explanation', r.user === null && r.to.endsWith('signin_error=twitch'))

  console.log('Sessions from before the check')
  const SESSION = '__Secure-authjs.session-token'
  const old = async (claims: Record<string, unknown>) => {
    const b = browser()
    b.jar.set(SESSION, await encode({ secret: SECRET, salt: SESSION, token: { email: 'a@example.com', role: 'owner', ...claims } }))
    return { user: (await b.session())?.user ?? null, cookie: b.jar.has(SESSION) }
  }
  let o = await old({ picture: 'https://cdn.discordapp.com/embed/avatars/0.png' })
  check('Discord: ended, cookie removed', o.user === null && !o.cookie)
  o = await old({ picture: 'https://cdn.discordapp.com/embed/avatars/0.png', emailVerified: true })
  check('Discord, signed in since: kept', o.user?.role === 'owner')
  o = await old({ picture: 'https://lh3.googleusercontent.com/a/x' })
  check('Google: kept', o.user?.role === 'owner')
  o = await old({ picture: 'https://static-cdn.jtvnw.net/x.png' })
  check('Twitch: kept', o.user?.role === 'owner')

  console.log(fails ? `FAILED (${fails})` : 'PASS')
  process.exit(fails ? 1 : 0)
}
main().catch((e) => { console.error(e); process.exit(1) })
