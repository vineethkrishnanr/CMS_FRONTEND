# Clinic Management System - Frontend (Angular 22)

## Setup
    npm install
    npm start          # http://localhost:4200

## Ownership
- `src/app/features/doctor/` : doctor module owner only.
- Everything else            : the other developer.
- Ask before editing `app.routes.ts`, `app.config.ts`, `core/`, `shared/` or `package.json`.

## Tests
    npm test

## Git workflow
- Never commit directly to `main`. Use `feature/<name>` branches and pull requests.
- Pull `main` before starting work.

## Creating doctor screens
    npx ng g c features/doctor/queue
    npx ng g s features/doctor/services/doctor --type=service
