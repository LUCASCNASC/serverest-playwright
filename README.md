# ServeRest Playwright

**Languages / Idiomas:** English | [Português](README.pt-BR.md)

This project automates UI tests for ServeRest using Playwright and TypeScript, with API clients to prepare and verify test data.

The goal is to validate real user flows such as login, registration, navigation, and accessibility without relying on fixed users or manually maintained data.

## What the project covers

- login scenarios
- user registration
- user registration through the administrator area, including role verification in the users list
- required-field validation for product registration
- deletion of test-owned records, session persistence, and logout
- product search and details, and the shopping list
- access to the home page after authentication
- API clients that support E2E tests; a standalone API test suite has not been implemented
- accessibility checks with Axe and keyboard navigation
- execution reports and failure evidence

## Requirements

- Node.js 22.20.0 (the version used in CI)
- npm
- Chromium installed through Playwright
- internet access to the frontend and API URLs
- PowerShell on Windows or an equivalent terminal on Linux/macOS

Check the installed versions:

```powershell
node --version
npm --version
```

## Quick setup

From the project root, run:

```powershell
npm ci
npx playwright install chromium
```

## Environment configuration

The project uses these default URLs:

```text
WEB_BASE_URL=https://front.serverest.dev
API_BASE_URL=https://serverest.dev
```

Create a `.env` file in the project root with PowerShell:

```powershell
Copy-Item .env.example .env
```

On Linux/macOS:

```sh
cp .env.example .env
```

Notes:

- `.env` is local and must not be committed to Git
- change the URLs in `.env` only when using a different environment
- do not store real credentials, tokens, or sensitive data in the file
- the project loads this file automatically

## Project structure

```text
serverest-playwright/
├── .github/workflows/         # CI workflow
├── docs/                      # supporting documentation
├── scripts/                   # report and support utilities
├── src/
│   ├── api/                   # API clients used by tests
│   ├── config/                # environment configuration
│   ├── data/                  # factories and dynamic test data
│   ├── fixtures/              # shared Playwright fixtures
│   └── pages/                 # UI Page Objects
├── tests/
│   ├── api/                   # reserved for future API tests
│   ├── e2e/                   # UI tests organized by flow
│   └── fixtures/              # tests for shared fixture cleanup
├── .env.example               # local configuration template
├── eslint.config.js           # ESLint configuration
├── playwright.config.ts       # Playwright configuration
├── package.json               # scripts and dependencies
├── tsconfig.json              # TypeScript configuration
├── playwright-report/         # generated HTML report
├── test-results/              # failure evidence and artifacts
├── README.md                  # main documentation (English)
└── README.pt-BR.md            # Portuguese documentation
```

## How the project avoids fragile test data

Tests do not rely on fixed users stored in the application.

When a test uses the `user` fixture, it creates a new user with either the `normal` or `admin` role and attempts to delete that user by ID afterward. The `trackUser` and `trackProduct` fixtures track generated test data and attempt to remove matching records after the scenario. Management and catalog tests reuse records prepared in `src/fixtures/test-records.ts`.

The external environment deletes data every night, including users. Per-test cleanup avoids relying on the nightly reset; the reset is only a fallback for records that could not be removed, for example after an abrupt interruption.

Tests that verify fixture lifecycle and cleanup are in `tests/fixtures`; shared fixture implementations are in `src/fixtures`.

This strategy helps keep tests:

- independent of execution order
- more stable
- less likely to fail because of environment resets

## Main commands

### Run all tests

```powershell
npm test
```

### Run E2E tests

```powershell
npm run test:e2e
```

### Run login tests

```powershell
npm run test:login
```

### Run user registration tests

```powershell
npm run test:register:user
```

### Validate required product fields

```powershell
npm run test:register:product
```

### Run accessibility tests

```powershell
npm run test:a11y
```

### Test support scripts

```powershell
npm run test:scripts
```

There are currently no standalone API tests in `tests/api`.

### Update the HTML inventory

Edit `docs/INVENTARIO_CENARIOS.md`, then run `npm run inventory`. Use `npm run inventory:check` to verify that the generated HTML is in sync.

### Run with a visible browser

```powershell
npm run test:headed
```

### Open the Playwright UI

```powershell
npm run test:ui
```

### Run only on Chromium

```powershell
npm run test:chromium
```

### Type-check TypeScript

```powershell
npm run typecheck
```

### Run lint

```powershell
npm run lint
```

### Audit dependencies

```powershell
npm run audit
```

### Open the HTML report

```powershell
npm run report
```

## Reports and evidence

Test runs generate:

- an HTML report in `playwright-report/`
- evidence in `test-results/`
- screenshots for failures
- traces and error context, when collected

These artifacts can help investigate failures before changing test code.

## CI and quality

The workflow in `.github/workflows/playwright.yml` runs code quality checks, a dependency audit, and service health checks in separate jobs. The `test` job requires all three to succeed, runs Playwright with one worker, and publishes reports for seven days.

CI retries failed tests once for diagnostics, but fails the run if a test passes only on retry.

Evidence may contain data displayed by the application, including other users' data in the shared environment. Restrict access to artifacts according to repository policy and do not use real credentials in tests. Expected failures are reported separately and do not mean the underlying defects have been fixed.

Some scenarios use `test.fail()` to document known defects in the external frontend. These are expected failures, not proof that the defects were fixed or that every scenario passed.

## Troubleshooting

### The site is unavailable

Check the URLs manually:

```powershell
Invoke-WebRequest https://front.serverest.dev/login
Invoke-WebRequest https://serverest.dev/usuarios
```

### The browser is not installed

```powershell
npx playwright install chromium
```

### A test is flaky

Check:

- the HTML report
- the screenshot in `test-results/`
- the error context
- the external API availability
- dynamic user creation

## More information

The detailed [QA guide](docs/QA_GUIDE.md) and [scenario inventory](docs/INVENTARIO_CENARIOS.md) are currently available in Portuguese.
 