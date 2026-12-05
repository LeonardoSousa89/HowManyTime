# Version control and deployment

Extract `howmanytime.zip`, open the `howmanytime` folder, and use Node.js 22+.

```bash
npm install
npm run check
npm test
npm run build
```

The development and build commands use the Node.js/TypeScript stack. They do not require Python, WSL, or shell-specific copy commands. Java 21+ is required only for `npm run test:rules`.

## Existing repository

Preserve the history and check the remote before publishing. Migration commit example:

```bash
git add .
git commit -m "refactor: migrate HowManyTime to Next.js and layered Flux architecture"
git push origin main
```

Adapt the branch to your workflow. Do not rewrite history to apply this refactoring.

## New repository

```bash
git init
git add .
git commit -m "feat: introduce HowManyTime with Next.js and Flux"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/HowManyTime.git
git push -u origin main
```

The commands are examples; this package does not perform operations on your GitHub account.

## Files

Version `src/`, `tests/`, `docs/`, `public/`, the README, and configuration files. Do not publish `.env.local`, installed dependencies, `.next/`, `out/`, failure screenshots, or administrative credentials. `.env.example` contains only configuration names and empty values.

## Hosting

- Installation: `npm install`.
- Build: `npm run build`.
- Next.js output: `.next/`; use `npm start` on the Node server.
- Optional static export: `npm run build:static`, output `out/`.
- Variables: `NEXT_PUBLIC_*`, configured in the dashboard before the build.

Netlify, Vercel, and GitHub Actions are described in the README. The calculator does not require its own server. Voluntary submission depends on the remote configuration and separately published rules. For GitHub Pages under a subdirectory, configure `basePath` before building. The project does not include an open-source license; choose a license if you wish to authorize public reuse.