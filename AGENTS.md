# Repository Instructions

Client project: SolarCarport.tech storefront for the PV Lager / Rial Energy family business (Frank's brother). Kept separate from the Starlight estate on purpose.

## Boundaries

- Client work. No estate memory, strategy notes or other brands' content in this repo.
- Nothing from this repo goes into `starlight-memory-vault`, the Starlight registries or public posts without Frank's say-so.
- Visibility, domains, pricing, customer messages and publishing stay with Frank and the client.
- Ownership split between Frank and the client is undecided. Do not move, fork or rename the repo.

## Stack

Next.js static export (`out/`) served by the `solarcarport-storefront` Cloudflare Worker (`worker/index.mjs`, assets plus a KV namespace for inquiries). `vercel.json` and `DEPLOY.md` describe the deploy paths. Read `DEPLOY.md` before touching either.

## Agent rules

- Read this file before editing. Preserve existing dirty work.
- Branch `agent/<harness>/<scope>`, draft PRs only, one writer per worktree, explicit pathspecs.
- `pnpm` is the package manager. Run `pnpm lint` and `pnpm build` before handoff when RAM allows.
- Never commit secrets, lead data from the KV namespace, or `.env*`. Server logs are ignored.
- `data/catalog.observed.json` is harvested from the client's own shop with `scripts/harvest-catalog.mjs`. Re-run the script instead of hand-editing it.

## Handoff

Summarize changed files, checks run, risks and follow-ups.
