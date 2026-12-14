# DJ BHANU | Electronic Presskit (2025–2026)

Mobile-first interactive Electronic Presskit built with HTML, CSS, JavaScript, and static media assets under `public/`.

## Local Preview
```bash
npm run dev
# http://127.0.0.1:4173
```

## Deploy to Cloudflare (Workers Static Assets or Pages)

### Option 1: Cloudflare Workers Builds (`npx wrangler deploy`)
`wrangler.jsonc` is configured for Workers Static Assets (`"directory": "./public"`), and `wrangler` is included in `devDependencies`:
- **Build command:** *(none required, or `npm ci`)*
- **Deploy command:** `npx wrangler deploy`

### Option 2: Cloudflare Pages (Direct Upload / Dashboard)
- **Framework preset:** `None`
- **Build command:** *(leave empty)*
- **Build output directory:** `public`
- Or run `npm run deploy:pages` via CLI.
