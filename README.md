# ORBIT — Space Exploration Experience

An interactive multilingual space exploration web app built with React, Three.js and Vite. Wander the solar system, meet its stars up close, learn about planets, moons and missions, and get a daily Astronomy Picture of the Day — all in a cinematic, dark-sky interface.

## Features

- Interactive 3D solar system built with React Three Fiber
- Live 3D planet on the home page hero
- Detail pages for every planet, moon and star
- Space mission profiles and a timeline of exploration history
- Compare planets and moons side by side
- Favorites saved locally in your browser
- 15 languages with full RTL support for Persian, Arabic and Hebrew
- APOD feed from NASA's free API (demo entries if no key is set)

## Tech Stack

- [React 18](https://react.dev) + [Vite](https://vitejs.dev)
- [React Three Fiber](https://docs.pmnd.rs/react-three-fiber) + [drei](https://drei.pmnd.rs) + [Three.js](https://threejs.org)
- [GSAP](https://gsap.com) for animations
- [Lenis](https://lenis.darkroom.engineering) for smooth scrolling
- [React Router](https://reactrouter.com) for routing

## Getting Started

```bash
# Install dependencies
npm install

# Start the dev server (http://127.0.0.1:5173)
npm run dev

# Production build
npm run build

# Preview the production build
npm run preview
```

## Environment Variables

Copy `.env.example` to `.env` and fill in the values you want:

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_NASA_API_KEY` | No | Free NASA key from https://api.nasa.gov. Enables the real Astronomy Picture of the Day; without it a demo entry is served. |
| `VITE_CHAT_API_URL` | No | URL of your backend chat endpoint for the Space Navigator. The endpoint receives `POST { messages, prompt }` and returns `{ reply }`. Without it the chat uses built-in demo replies. |

Never put API keys directly in the client code — always load them through environment variables.

## Internationalization (i18n)

The UI is translated into 15 locales:

`en` · `fa-IR` · `fa-AF` · `ar` · `he` · `az` · `tr` · `uz` · `fa-TJ` · `zh-CN` · `hi` · `de` · `es` · `fr` · `ru`

Translations live in two places:

- `src/i18n/translations/group*.js` — base translation groups shared by all locales
- `src/i18n/strings/<locale>.js` — per-locale overlay files

The runtime files in `src/i18n/locales-data/` are **generated** — do not edit
them by hand. After changing any translation, regenerate them:

```bash
# Merge translation groups + locale overlays into src/i18n/locales-data/
node scripts/build-locales.mjs

# Optional: validate that a locale file matches the en.js structure exactly
node scripts/check-locale.mjs fa-IR
```

To add a new language, create `src/i18n/strings/<code>.js`, register it in
`src/i18n/index.js`, and run the build script.

## Project Structure

```
├── public/          # Static assets (audio, images)
├── scripts/         # Locale build/validation scripts
├── src/
│   ├── components/  # UI + 3D components (planets, moons, stars, hero)
│   ├── data/        # Planet, moon, star, sun and mission data
│   ├── hooks/       # Custom React hooks
│   ├── i18n/        # 15-language localization system
│   ├── pages/       # Route pages
│   ├── services/    # API clients (NASA, chat)
│   ├── styles/      # CSS
│   └── utils/       # Helpers (search, planet textures)
└── index.html
```

## Contributing

Contributions — especially new translations and bug fixes — are welcome:

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes.
4. Push to the branch: `git push origin feature/my-feature`
5. Open a pull request.

If your change touches translations, run
`node scripts/build-locales.mjs` before opening the PR.

## License

All rights reserved. This project is publicly available **for code review and
contribution only**. You may view, fork, and modify the code solely to prepare
and submit a pull request to the official repository. Use, deployment,
distribution, and any commercial use are strictly prohibited. Contributions
are assigned to the copyright holder. See [LICENSE](LICENSE) for the full
terms.