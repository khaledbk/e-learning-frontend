# Frontend

Next.js 14 web application for the Quebec elementary school e-learning platform.

## Structure

- `src/app/` app router layout, placeholder home page, and global styles
- `src/components/` shared UI shell components
- `src/lib/` Apollo client and correlation ID utilities
- `src/types/` shared type re-exports from `@e-learning/types`

## Setup

```bash
npm install
npm run test
npm run build
npm run dev
```

The app runs on `http://localhost:3001` and points GraphQL requests at
`NEXT_PUBLIC_GRAPHQL_ENDPOINT`, which defaults to `http://localhost:3000/graphql`.

## Current Scope

Sprint 2 includes only the root layout, shared providers, navigation shell, and
a placeholder landing page. Feature pages and production GraphQL queries land in
later sprints.
