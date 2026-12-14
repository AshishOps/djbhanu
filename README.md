# DJ BHANU | Electronic Presskit (2025–2026)

Mobile-first interactive Electronic Presskit built with HTML, CSS, JavaScript, and static media assets under `public/`.

## Local Preview
```bash
npm run dev
# http://127.0.0.1:4173
```

## Deploy to Cloudflare Pages

### Option 1: Git Integration (Cloudflare Dashboard)
1. Connect this GitHub repository in **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
2. Set:
   - **Framework preset:** `None`
   - **Build command:** *(leave empty)*
   - **Build output directory:** `public`
3. Deploy — all assets in `public/` are pre-optimized under Cloudflare Pages' 25 MiB per-file limit, with caching and security rules configured in `public/_headers`.

### Option 2: Wrangler CLI
```bash
npm run deploy:pages
```
