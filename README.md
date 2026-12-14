# Grove (marketplace frontend)

The web client for an OLX-style marketplace: browse and search listings, sell, cart and
checkout, orders, chat and reviews. It's a mobile-first Progressive Web App built with
Next.js (App Router), TypeScript and Tailwind CSS.

It talks to the Django REST API in
[marketplace-backend](https://github.com/Xenax33/marketplace-backend).

## Requirements

- Node.js 26 (the version is pinned in `.nvmrc`; with nvm, run `nvm use`)
- The backend running at `http://localhost:8000`

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

The app runs at [http://localhost:3000](http://localhost:3000).

## Environment variables

| Name                  | Example                 | Purpose                     |
| --------------------- | ----------------------- | --------------------------- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | Base URL of the backend API |

## Scripts

| Command                 | What it does                                        |
| ----------------------- | --------------------------------------------------- |
| `npm run dev`           | Start the development server                        |
| `npm run build`         | Build for production                                |
| `npm run start`         | Serve the production build                          |
| `npm run lint`          | Run ESLint (warnings fail too)                      |
| `npm run lint:fix`      | Run ESLint and apply automatic fixes                |
| `npm run format`        | Format every file with Prettier                     |
| `npm run format:check`  | Check formatting without changing files             |
| `npm run typecheck`     | Type-check the project with the TypeScript compiler |
| `npm test`              | Run the tests once                                  |
| `npm run test:watch`    | Run the tests and re-run them on every change       |
| `npm run test:coverage` | Run the tests once with a coverage report           |
| `npm run generate:api`  | Regenerate the API types from the running backend   |

Git hooks (installed automatically by `npm install`): before each commit, ESLint and
Prettier run on the staged files; before each push, the type check and the tests run.

API types in `src/lib/api/schema.d.ts` are generated from the backend's OpenAPI schema
(`http://localhost:8000/api/schema/`) and committed. Regenerate them whenever the API changes.

Grove is installable (PWA). The service worker only runs in production builds, so to try
installing or offline mode run `npm run build` and then `npm run start`.

Tests use Vitest, React Testing Library and MSW. Any request a test hasn't mocked fails
the test, so tests never reach the real API.
