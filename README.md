# OptiDrive

Upload an image once, then ask for any size, crop, format or watermark by changing its URL. OptiDrive is a multi-tenant image service with a dashboard, a REST API, team roles and subscription billing.

**[Try the live demo of the URL parameters](https://optidrive.app)** · [API documentation](https://optidrive.app/api-docs)

![The OptiDrive home page: an image URL with editable parameters above the resulting photo and its file size](docs/landing.webp)

The photo above is a 1.82 MB JPEG. The same 2400 × 1600 pixels served as WebP at the default quality take 437 KB. The [script that produced these files](apps/backend/scripts/generate-landing-images.ts) is in the repository.

## What it does

- **Images from a URL.** Resize, crop, convert to WebP, AVIF, JPEG, PNG or GIF, and add a watermark: `/api/public/media/view/:id?w=800&h=600&f=avif&q=80`.
- **Media library.** Folders, tags, search, trash with restore, and a visual editor for cropping and watermarks.
- **Teams.** Workspaces with invitations, custom roles and an activity log.
- **REST API.** Hashed API keys, rate limits, signed webhooks with a delivery history, and share links with a password or an expiry date.
- **Billing.** Stripe subscriptions, plan limits, and a grace period after a failed payment.
- **Your own storage.** A workspace can move its files to any S3-compatible bucket, and back.

![The editor: a crop frame and a rotated text watermark over an image, with the generated URL below](https://github.com/user-attachments/assets/807453f9-045e-40c3-993c-cf9d6ff52781)

## Architecture

```mermaid
flowchart LR
    Browser --> Web["Next.js on Vercel"]
    Client["API client"] --> API
    Web -->|"/api rewrites"| API["Express on Render"]
    API --> DB[("PostgreSQL on Neon")]
    API --> R2[("Cloudflare R2")]
    API --> Own[("Customer's S3 bucket")]
    API <-->|"checkout, signed webhooks"| Stripe
    API -->|"signed webhooks"| Hooks["Customer's server"]
```

| Part | Built with |
| :--- | :--- |
| [`apps/frontend`](apps/frontend) | Next.js 16, React 19, Tailwind CSS 4 |
| [`apps/backend`](apps/backend) | Express 5, Prisma 6, sharp, AWS SDK, Stripe |
| [`packages/shared`](packages/shared) | Plan limits and types used by both sides |

The repository is a pnpm workspace built with Turborepo. Everything is written in TypeScript.

## Three problems worth reading

### Moving a library between buckets without losing files

A migration can fail halfway: a network error, a full bucket, one unreadable file. The first version deleted each original right after copying it, so a failure left files split between two buckets.

Now a migration copies everything first, switches the workspace only if every copy succeeded, and deletes the originals last. A failed run can be repeated, because files that already arrived are recognised. Uploads and edits are blocked while it runs.

[`storage-migration.service.ts`](apps/backend/src/services/storage-migration.service.ts) · [tests](apps/backend/tests/storage.test.ts) · [`migration.middleware.ts`](apps/backend/src/middlewares/migration.middleware.ts)

### Watermarks on animated images

An animated GIF or WebP reaches sharp as one tall strip with all frames stacked. A watermark placed once would appear on the first frame only, so it is drawn again at the offset of every frame. Crop and resize run first, and the watermark is sized from the result, so it keeps its proportions at any output width.

[`public-media.controller.ts`](apps/backend/src/controllers/public-media.controller.ts)

### Plan limits when a payment fails

A failed card should not break a customer's site the same minute. The workspace keeps its paid limits for three days after the first failed payment and then falls back to the free ones. The API checks limits before it processes an upload, and the pricing page reads the same definitions, so the two cannot disagree.

[`quota.middleware.ts`](apps/backend/src/middlewares/quota.middleware.ts) · [`stripe-webhook.controller.ts`](apps/backend/src/controllers/stripe-webhook.controller.ts) · [`plans.ts`](packages/shared/src/plans.ts)

## Known limits

- The API runs on a free Render instance that sleeps when idle. The first request after a quiet period takes about a minute; the interface says so instead of loading silently.
- Transformed images are cached by the browser but not stored on the server, so each new visitor triggers a new render.
- Storage migrations run inside the API process. A restart interrupts them without losing files, and the owner has to start them again.
- Automated tests cover the backend rules listed below. The interface has no automated tests.

## Run it locally

You need Node.js 22.12 or newer, pnpm 9 and a PostgreSQL database.

```bash
git clone https://github.com/Mik00000/OptiDrive.git
cd OptiDrive
pnpm install
cp apps/backend/.env.example apps/backend/.env
```

Fill in `apps/backend/.env`:

| Variables | Needed for |
| :--- | :--- |
| `DATABASE_URL`, `JWT_SECRET` | Starting the server |
| `STRIPE_SECRET_KEY` | Starting the server; any placeholder works until you use billing |
| `FRONTEND_URL=http://localhost:3000` | Requests from the browser |
| `MAILTRAP_USER`, `MAILTRAP_PASS` | Receiving the sign-up code |
| `R2_*` | Uploading images |
| `GOOGLE_*`, `GITHUB_*` | Signing in with Google or GitHub |

Then create the tables and start both apps:

```bash
pnpm --filter @optidrive/backend exec prisma db push
pnpm dev
```

The site opens at `http://localhost:3000`, the API at `http://localhost:3001`.

## Tests

```bash
pnpm --filter @optidrive/backend test
```

The tests cover Stripe events and their retries, plan limits and the grace period, storage migrations that fail or stop halfway, and blocking of requests to private networks. [GitHub Actions](.github/workflows/ci.yml) runs them on every push, together with the type checks, the linter and the build.

## License

[Business Source License 1.1](LICENSE). Each version becomes available under GPL 3.0 or later on 8 July 2030. The bridge photo is by [Ramiro Checchi](https://unsplash.com/photos/BpN4qo98j-Y).
