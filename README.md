# UniBlueprint website

The public website, member portals and backend for UniBlueprint (UBP), at uniblueprint.ie. UBP is a nationwide network across Ireland for students, apprentices and workers. The phone app lives in `app/` and has its own build.

## What is where

* `src/`: the website (Vite, React 18, react-router, Tailwind). Public pages are in `src/pages` and `src/pages/newlook`. Portals are in `src/components/portal` and `src/components/studio`.
* `supabase/migrations/`: database changes. They are applied by hand to the live project, never automatically.
* `supabase/functions/`: edge functions (Deno): Stripe checkout, form emails, Foundation generators.
* `supabase/seed/`: SQL for people to run by hand. Nothing here is a migration.
* `docs/release/`: launch and store review notes. Start with `release-checklist.md`.
* `CLAUDE.md`: product vocabulary and copy rules. Read it before writing any words on a screen.

## Run it

```
npm install
npm run dev        # local site
npm test           # vitest
npm run build      # production build into dist/
```

The site needs `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in a local `.env` (public keys only). Never put a secret key in the repository.

## Launch switches

Store links, Foundation ordering and Pro checkout are switches in the database table `app_flags`, edited in the phone portal (Tools tab). The website reads them live, so changing one needs no deploy. See `docs/release/switch-on-checklist.md`.
