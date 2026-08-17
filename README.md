# ORBIT — Space Exploration Experience

An interactive, bilingual (English / Persian) space exploration web app built with React, Three.js and Vite. Wander the solar system, learn about planets, moons and missions, and get a daily Astronomy Picture of the Day — all in a cinematic, dark-sky interface.

## Features

- Interactive 3D solar system built with React Three Fiber
- Detail pages for every planet and moon
- Space mission profiles and a timeline of exploration history
- Compare planets side by side
- Favorites saved locally in your browser
- Bilingual UI (English and Persian)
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

## Project Structure

```
├── public/          # Static assets (audio, images)
├── scripts/         # Dev/build helper scripts
├── src/
│   ├── components/  # UI + 3D components
│   ├── data/        # Planet, moon and mission data
│   ├── hooks/       # Custom React hooks
│   ├── i18n/        # English / Persian localization
│   ├── pages/       # Route pages
│   ├── services/    # API clients (NASA, chat)
│   ├── styles/      # CSS
│   └── utils/       # Helpers
└── index.html
```

## Contributing

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes.
4. Push to the branch: `git push origin feature/my-feature`
5. Open a pull request.

## License

All rights reserved. This project is publicly available **for code review and
contribution only**. You may view, fork, and modify the code solely to prepare
and submit a pull request to the official repository. Use, deployment,
distribution, and any commercial use are strictly prohibited. Contributions
are assigned to the copyright holder. See [LICENSE](LICENSE) for the full
terms.