/**
 * The email address a sign-in provider has CONFIRMED belongs to this person, lower-cased, or null.
 *
 * The owner role, the Saved list and synced settings are all decided by email address, so an address
 * nobody has confirmed must count as no address at all. Same rule as subliminal.gg's
 * lib/verifiedEmail.ts. What each provider sends (their docs, 2026-12-29):
 *
 *   discord  `verified`: true only once the address is confirmed. The address is sent either way,
 *            so anything but `true` is refused.
 *   google   `email_verified`, sent beside the address.
 *   twitch   sends no address at all until it is confirmed. `email_verified` is only sent when asked
 *            for, and we don't ask, so a missing flag is normal.
 */
export function verifiedEmail(provider: string, profile: object | null | undefined): string | null {
  const p = (profile ?? {}) as { email?: unknown; verified?: unknown; email_verified?: unknown }
  const email = typeof p.email === 'string' ? p.email.trim().toLowerCase() : ''
  if (!email) return null
  if (provider === 'discord') return p.verified === true ? email : null
  if (provider === 'google' || provider === 'twitch') {
    return p.email_verified === undefined || p.email_verified === true ? email : null
  }
  return null
}
