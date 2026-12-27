# miguelpitarch.com

Personal site of Miguel Pitarch, a solo founder building in public.

React, Vite, Tailwind CSS and [shadcn/ui](https://ui.shadcn.com). The build prerenders the page to static HTML.

## Update the site

MRR, projects, the log and social links all live in `src/data.ts`. For a new month, add a line to `mrr`:

```ts
export const mrr = {
  "2026-12": 0,
  "2027-01": 45,
}
```

## Run locally

```bash
npm install
npm run dev
```

`npm run build` checks types and writes the site to `dist/`.

The GitHub graph comes from `api/contributions.ts`, a Vercel function that reads the public contribution calendar and caches it for six hours. `npm run dev` doesn't serve it, so the page shows its fallback text there.
