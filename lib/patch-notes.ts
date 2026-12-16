export type PatchNoteSection = {
  heading?: string
  items: string[]
}

export type PatchNote = {
  version: string
  date: string
  title?: string
  intro?: string
  sections: PatchNoteSection[]
}

export const PATCH_NOTES: PatchNote[] = [
  {
    version: '0.1.5',
    date: '2026-12-16',
    title: 'Squadron 42 on YouTube',
    sections: [
      {
        heading: "What's new",
        items: [
          '**Squadron 42 videos** — new videos from the official Squadron 42 YouTube channel now show in the SC YouTube column, next to the Star Citizen ones.',
          '**Discord bot ping menu** — the bot page now explains /feed menu, a pinned menu where each member picks which feeds ping them.',
        ],
      },
    ],
  },
  {
    version: '0.1.4',
    date: '2026-10-21',
    title: 'Quiet fixes',
    sections: [
      {
        heading: 'Fixes',
        items: [
          "**Links in What's New work** — links in these notes now open instead of showing as plain text.",
        ],
      },
      {
        heading: 'Under the hood',
        items: [
          '**Stored Discord posts are encrypted** — news relayed from Discord is now encrypted in our database. Nothing changes in how the feed looks.',
        ],
      },
    ],
  },
  {
    version: '0.1.3',
    date: '2026-10-14',
    title: 'SC Feed comes to Discord',
    intro:
      'Get Star Citizen news posted straight into your own Discord server.',
    sections: [
      {
        heading: "What's new",
        items: [
          '**The SC Feed Discord bot** — add it to your server from sc-feed.subliminal.gg/bot, run /feed setup in a channel and choose what to follow: news, patch notes, the dev tracker, Spectrum announcements, RSI on X, server status, the official YouTube channel and the PTU MOTD. Each item is posted once, with a link to the original source and a button to open it in SC Feed.',
          '**Role pings, your call** — /feed role sets a role to ping for a channel, or a different one for each category, or none. Up to five channels per server, each with its own selection.',
        ],
      },
      {
        heading: 'Fixes',
        items: [
          '**Old posts stay gone** — posts older than 30 days no longer come back for a minute after every refresh.',
        ],
      },
    ],
  },
  {
    version: '0.1.2',
    date: '2026-09-16',
    title: 'Your dashboard, your way',
    intro:
      'The biggest update since launch. Arrange the dashboard however you like, take it to every device, and read more without leaving the page.',
    sections: [
      {
        heading: "What's new",
        items: [
          '**Drag and resize panels** — grab a panel by its header to move it, or drag any edge to resize it. Panels snap to a grid, always fill the height of your screen, and scroll sideways when you add more. Width and height menus are gone; the layout is the menu now.',
          '**Your setup on every device** — sign in with Google, Discord or Twitch and your layout, presets, settings, custom feeds and read state follow you. Mark something read on your phone and it is read on your PC. Signing in is optional.',
          '**Save for later** — signed in, hit the bookmark on any card and it lands in your Saved feed.',
          '**Read it right here** — click a card to open it in a reader instead of a new tab. Comm-Links come with their hero image and full formatted article.',
          '**See what changed in the Knowledge Base** — when CIG updates a KB article, the card shows exactly which lines changed. Repeat pings for the same edit collapse into one card.',
          '**Dev replies with context** — Dev Tracker posts from Spectrum and Reddit now show what the dev was replying to, and Spectrum posts keep their headings, lists and emoji.',
          '**Layout presets you can share** — export your layout as text and import it anywhere. The 16:9 and 9:16 presets are still one click away.',
          '**Reworked header and Settings** — Settings slides in from the left in six sections, notifications slide in from the right, and the theme follows your system by default. The notification sound has mute and volume controls.',
          '**A month of history** — SC Feed moved to a new database and now keeps 30 days of posts instead of 15.',
          '**More reliable MOTDs** — the SC and Evocati MOTDs are captured a new way, so they stay current.',
          '**Better link previews** — sharing SC Feed on Discord or X now shows a proper preview card.',
        ],
      },
      {
        heading: 'Privacy update',
        items: [
          '**Signing in stores settings on your account** — if you sign in, your settings, read state and saved items are kept against your account email so they can sync. Signed out, everything stays in your browser like before.',
          '**Self-hosted analytics** — alongside Google Analytics, SC Feed now uses Umami, which we host ourselves. It sets no cookies and never shares data with anyone. Bots are filtered out of both. Full details on the [privacy page](/privacy).',
        ],
      },
    ],
  },
  {
    version: '0.1.1',
    date: '2026-06-15',
    title: 'New feed, faster loads, cleaner UI',
    intro:
      'More signal with less clutter — a new official source, a snappier dashboard, and a tidied-up interface.',
    sections: [
      {
        heading: "What's new",
        items: [
          '**RSI Twitter feed** — official @RobertsSpaceInd posts now flow straight into the feed, alongside Spectrum and the Discord pipelines.',
          '**Faster loads** — feed data is cached at the CDN edge, so the dashboard paints quicker and refreshes lighter.',
          '**Restructured header + unified notifications** — the two notification systems are merged into one, with a new Star Citizen community shortcut.',
          '**Tidier cards** — removed source pills and overflow clutter for a cleaner read.',
        ],
      },
      {
        heading: 'Privacy update',
        items: [
          '**Analytics added (and disclosed)** — SC Feed now uses Google Analytics for anonymous, aggregate page-view stats so we can see which feeds matter. No personal data is collected, and your preferences and read-state still live only in your browser. Full details on the [privacy page](/privacy).',
        ],
      },
    ],
  },
  {
    version: '0.1.0',
    date: '2026-05-01',
    title: 'Welcome to SC Feed',
    intro:
      'A real-time Star Citizen news dashboard — every official announcement, patch note, MOTD, and community signal in one place.',
    sections: [
      {
        heading: "What's in this release",
        items: [
          '**Live multi-source feed** — Spectrum (Announcements, Patch Notes, EVO + LIVE MOTDs), Discord community pipelines (CIG News, Pipeline, TrackerSC), RSI Status, YouTube channels, Twitch live status. Refreshes every 10 minutes.',
          '**Add your own feeds** — wire in any YouTube channel, Twitch streamer, or RSS URL from Settings.',
          '**Push notifications** — opt in for new posts on any source; works on desktop, Android, and iOS PWA.',
          '**Install as an app** — full PWA with offline-capable shell and a home-screen icon.',
          '**Customize the layout** — drag column order, resize widths and heights, hide feeds you don\'t care about. Save layouts as named presets.',
          '**Read-state tracking** — per-message read marks and a "mark all read" cutoff that survives reloads.',
          '**Spotlight search** — Cmd/Ctrl+K or / to search across every visible feed.',
          '**Light + dark themes** + short/long date formatting.',
          '**Privacy-first** — all preferences stored locally in your browser.',
        ],
      },
    ],
  },
]

export const CURRENT_VERSION = PATCH_NOTES[0].version
export const PATCH_NOTES_SEEN_KEY = 'sc-feed-patch-notes-seen'
