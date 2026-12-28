# GDCCLUB
website for game development club 

## Member profile photos

GitHub avatars are resolved automatically from `github.com/<username>.png`.
Profile photos from the other social links in `data/member.json` (Instagram, LinkedIn, Discord, YouTube, itch.io) are extracted with a script and stored locally in `public/images/members/`:

```bash
pnpm run avatars                 # fetch missing avatars
pnpm run avatars -- --force      # refresh already downloaded avatars
pnpm run avatars -- --dry-run    # test extraction without writing files
pnpm run avatars -- --ids 1,6    # process specific member ids
pnpm run avatars -- --provider youtube
```

The script updates the `image` field of matching members in `data/member.json`.
Some platforms require credentials, which can be placed in `.env.local` (or the shell environment):

```env
INSTAGRAM_SESSIONID=...   # Instagram `sessionid` cookie value (or INSTAGRAM_COOKIE)
LINKEDIN_COOKIE=...       # e.g. li_at=...; JSESSIONID=...
DISCORD_BOT_TOKEN=...     # Discord bot token (or DISCORD_TOKEN)
```

YouTube channel pages can be read without credentials. Instagram, LinkedIn and Discord commonly block unauthenticated server requests; when extraction fails, the community page keeps the existing GitHub avatar or initials fallback.

