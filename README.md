# AutoBC

Premium automotive inventory and sales management platform.

## Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Architecture

- `src/app`: Next.js App Router routes and API handlers
- `src/components`: reusable layout and UI components
- `src/models`: Mongoose domain models
- `src/lib`: database, authentication, integrations, validation and services
- `src/hooks`: reusable client hooks
- `src/types`: shared TypeScript types
- `src/services`: application-domain services
