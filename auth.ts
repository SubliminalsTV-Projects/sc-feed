import NextAuth, { type DefaultSession } from 'next-auth'
import Google from 'next-auth/providers/google'
import Twitch from 'next-auth/providers/twitch'
import Discord from 'next-auth/providers/discord'
import { verifiedEmail } from '@/lib/verified-email'

declare module 'next-auth' {
  interface Session {
    user: {
      role: 'owner' | 'guest'
    } & DefaultSession['user']
  }
}

// Same model + same OAuth apps as subliminal.gg (so accounts are shared across
// *.subliminal.gg). Anyone can sign in — that's the Phase-2 guest tier (settings/feed sync
// per account). Only the emails below are 'owner', which is what gates the RSI-token push
// endpoint (app/api/owner/*). A guest signing in NEVER gains owner access, so a guest's RSI
// cookie can never be stored. To onboard another owner, add their email here.
const ROLES: Record<string, 'owner'> = {
  'sub@subliminal.gg': 'owner',
  'subliminal1988@gmail.com': 'owner',
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  providers: [
    Google({ clientId: process.env.AUTH_GOOGLE_ID, clientSecret: process.env.AUTH_GOOGLE_SECRET }),
    Twitch({ clientId: process.env.TWITCH_CLIENT_ID, clientSecret: process.env.TWITCH_CLIENT_SECRET }),
    // issuer: Discord names itself in its replies since 2026-12-29. Without it, Auth.js expects its own
    // placeholder name and refuses every Discord sign-in.
    Discord({ issuer: 'https://discord.com', clientId: process.env.DISCORD_OAUTH_CLIENT_ID, clientSecret: process.env.DISCORD_OAUTH_CLIENT_SECRET }),
  ],
  pages: { signIn: '/login', error: '/login' },
  callbacks: {
    async signIn({ account, profile }) {
      // Any account with a confirmed email may sign in. Without one, the login page says what to do.
      const provider = account?.provider ?? ''
      if (verifiedEmail(provider, profile)) return true
      return `/login?signin_error=${encodeURIComponent(provider)}`
    },
    async jwt({ token, account, profile }) {
      const t = token as Record<string, unknown>
      if (account) {
        const email = verifiedEmail(account.provider, profile)
        t.role = (email && ROLES[email]) || 'guest'
        t.emailVerified = !!email
      } else if (t.emailVerified !== true && String(t.picture ?? '').startsWith('https://cdn.discordapp.com/')) {
        // A Discord session from before the check above. It renews itself and its role is stored in
        // it, so end it: signing in again goes through the check. Those sessions don't record the
        // provider, but Auth.js gives every Discord user (and nobody else) a picture on this host.
        return null
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = ((token as Record<string, unknown>).role ?? 'guest') as 'owner' | 'guest'
      }
      return session
    },
  },
})
