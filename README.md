# Goalpaper

Make a wallpaper with your own goals on it, so you see them every time you unlock your phone.

- Pick a style, type up to five goals, choose a colour, download.
- Three layouts: a list, scattered for you (with a shuffle), or place each goal yourself.
- Private mode: show initials or your own code words, so only you can read it.
- Add your own photo as the background.
- Sizes for iPhone, Android and desktop.

Everything happens in your browser. Your goals and photos never leave your device, and there is no account and no server.

## Run it

```bash
pnpm install
pnpm dev        # start the app locally
pnpm test       # run the engine tests
pnpm lint       # lint
pnpm build      # type-check and build for production
```

## How it is put together

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Decisions and their reasons are in [docs/DECISIONS.md](docs/DECISIONS.md). Changes are listed in [CHANGELOG.md](CHANGELOG.md).

## Branches

Work happens on `dev`. `main` is what is live. Changes reach `main` by pull request from `dev`.
