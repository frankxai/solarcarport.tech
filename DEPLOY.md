# Deploying solarcarport.tech

Target: one Vercel project from `frankxai/solarcarport.tech`, root directory `.`.
Not deployed. The live domain currently serves an IONOS Website Builder page.

## The gate (not optional)

1. A row in `starlight/ecosystem.json` for this surface.
2. Frank approves first publication.
3. A decision on the hero asset: today it is a dimensioned SVG diagram, deliberately, because the
   four JPEGs in `public/images` are AI visualisations and the brief forbids shipping a fabricated
   building. Either real install photographs arrive, or the diagram stays.

## Commands

```powershell
npm ci
npm run build          # 4 static routes; type check runs inside the build
node node_modules\next\dist\bin\next start -p 4315
node --test tests/planning.test.mjs   # 5 tests: catalogue-derived planning
node scripts/harvest-catalog.mjs      # refresh data/catalog.observed.json
```

Vercel settings:

| Setting | Value |
| --- | --- |
| Framework | Next.js |
| Root Directory | `.` |
| Install Command | `npm ci` |
| Build Command | `npm run build` |
| Node | 20.9 or newer |

## DNS cutover

`solarcarport.tech` resolves to 217.160.0.146 (IONOS). Do not change DNS until a preview deployment
has been reviewed on a phone. Cut over by pointing the apex and `www` at Vercel, keeping the IONOS
page reachable at a temporary host so a rollback is a DNS change, not a rebuild.

## What this site does not do

No cart. No prices. No lead submission to a CRM. The configurator produces a planning indication and
the visitor leaves through a documented contact path. Adding a checkout here before the structure
table exists would sell a product nobody has verified.
