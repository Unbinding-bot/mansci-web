# mansci-web

Root site for **Mandaue City Science National High School** — deployed at
`https://mansci.vercel.app/`. Owns the domain and proxies `/library/*`
(Ordo Librorum club → the Librarity app) to its sibling Vercel project.

Stack: Vite 5 + React 19 + React Router 7 + Tailwind CSS 4, Supabase for
announcements/events with an admin panel (club-officer self-serve planned).
Full plans and decisions: `PLANS.md` (kept out of the repo — see handoff
notes in the sibling librarity repo under `handoff-mansci/`).

## Development

```bash
npm install
npm run dev      # local dev server
npm run build    # production build to dist/
```

## Deploy notes

- One Vercel project per repo; this project owns `mansci.vercel.app`.
- `vercel.json` rewrites `/library/:path*` externally to
  `https://mansci-library.vercel.app/library/:path*` — **verify that
  destination** against the Librarity project's actual URL once assigned.
- Never create a root-level `library/` folder here; it would shadow the
  external rewrite (Vercel checks the filesystem first).
- Keep all URLs relative/domain-agnostic; the domain may become a real
  school domain later.
