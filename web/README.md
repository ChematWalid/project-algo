# Service selection solver (web)

A browser front end for the C++ solver in `../solver`. The solver is compiled to WebAssembly and runs in a Web Worker, so a long search never freezes the page and can be stopped.

## Run it

Needs Node 24 and pnpm.

```bash
pnpm install
pnpm dev
```

Other scripts: `pnpm build`, `pnpm test`, `pnpm lint`, `pnpm preview`.

## Rebuild the solver

The compiled solver is committed in `src/solver/generated/rsd_web.mjs`, so the app builds without Emscripten. After changing the C++ code, rebuild it with Emscripten active:

```bash
source ~/.local/share/emsdk/emsdk_env.sh
pnpm build:wasm
```

## Layout

- `src/domain`: the problem model, JSON reading and writing, the random problem generator
- `src/state`: the editor reducer and saved state
- `src/solver`: the worker, its client and the generated WebAssembly module
- `src/components`: one folder per tab (`editor`, `graph`, `solve`, `compare`, `tree`), plus `layout`, `common` and the shadcn `ui` kit
- `src/i18n`: French and English text
- `src/tests`: Vitest tests

## Deploy

- GitHub Pages: `.github/workflows/pages.yml` builds `web/` on every push to `master`.
- Vercel: a project whose root directory is `web` (Vite preset, `pnpm build`, output `dist`). `vercel.json` sends every path to `index.html`.

Each tab has its own address (`/problem`, `/graph`, `/solve`, `/compare`, `/tree`). The site is served from `/` by default; set `BASE_PATH` at build time to serve it from a sub-folder, as the Pages workflow does with `/project-algo/`. Pages has no rewrites, so the workflow copies `index.html` to `404.html`.
