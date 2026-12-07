# Contributing to Whisker Haven

Thank you for wanting to help Whisker Haven — a mobile app for adult cat rescue and shelter operations: cat intake and profiles, health and medical tracking, a shelter workflow board, a daily operations checklist, adoption applications, and the AI Adoption Bio Generator.

Please read the [Code of Conduct](CODE_OF_CONDUCT.md) first. Be kind, be patient, and remember the people using this app are caring for real cats.

## Ways to contribute

- **Report a bug** — use the bug report issue template, and include what you were doing, what you expected, what happened instead, and how to reproduce it.
- **Request a feature** — use the feature request issue template, and describe the rescue problem it solves, not just the button you want.
- **Fix a bug or build a feature** — pick an open issue, or open one first for a larger change so we can agree on the approach before you write code.
- **Improve the docs** — README fixes, clearer setup steps, and typo fixes are welcome.

## Getting started

You need Node.js and npm ([install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)).

```sh
git clone <this-repository-url>
cd whisker-haven
npm i
npm run dev
```

This project was built with [Lovable](https://lovable.dev) — changes made in the Lovable editor are committed straight to this repository, and pushing to `main` on GitHub syncs back into Lovable.

## Workflow

1. Create a branch from `main` — for example `fix/medication-time` or `feature/adoption-filter`.
2. Make one focused change per pull request. Small, reviewable PRs get merged faster than large ones.
3. Open a pull request against `main`. Describe what changed, why, and how you tested it. Link the issue it closes, if there is one.
4. For UI changes, include a screenshot or short screen recording showing before and after.

## Before you open a pull request

Run these locally and fix anything they flag:

```sh
npm run lint
npm run test
npm run build
npm run format
```

- `npm run lint` — ESLint
- `npm run test` — Vitest
- `npm run build` — production build
- `npm run format` — Prettier

## Code style

- TypeScript throughout, following the patterns already in `src/`.
- Keep the existing design language: warm, cat-friendly palette with terracotta `#E07A5F` as the primary accent, warm cream background, and deep slate text. Use the existing components and Tailwind classes rather than introducing new ones for the same job.
- Keep copy plain and rescue-friendly — shelter staff and volunteers should understand every label without guessing.

## Privacy and secrets

- Never commit secrets, API keys, passwords, or `.env` files.
- Never include real people's personal information (names, emails, phone numbers, addresses) in code, tests, screenshots, or example data. Use clearly made-up example data instead.

## Security

Do not open a public issue for a security vulnerability. See [SECURITY.md](SECURITY.md) for how to report it.

## License

By contributing, you agree your contributions will be licensed under the [MIT License](LICENSE).
