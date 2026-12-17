<div align="center">

<img src="images/favicon.svg" width="64" alt="Memflix icon" />

<h1>Memflix</h1>

<p>
  Zero-backend celebration and memory showcase built with a streaming catalog interface and URL-based personalization.
</p>

<p>
  <a href="index.html"><img src="https://img.shields.io/badge/HTML5-SPA-E34F26?style=flat-square&logo=html5&logoColor=white" alt="HTML5 SPA" /></a>
  <a href="css/style.css"><img src="https://img.shields.io/badge/CSS3-Streaming_UI-1572B6?style=flat-square&logo=css3&logoColor=white" alt="CSS3 Streaming UI" /></a>
  <a href="js/app.js"><img src="https://img.shields.io/badge/JavaScript-Vanilla_ES-F7DF1E?style=flat-square&logo=javascript&logoColor=141414" alt="Vanilla JavaScript" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-E50914?style=flat-square" alt="License MIT" /></a>
</p>

<p>
  <a href="#features">Features</a> &middot;
  <a href="#url-parameters">URL Parameters</a> &middot;
  <a href="#tech-stack">Tech Stack</a> &middot;
  <a href="#quickstart">Quickstart</a> &middot;
  <a href="#project-structure">Project Structure</a> &middot;
  <a href="#license">License</a>
</p>

</div>

Memflix is a static single-page web application written in HTML5, CSS3, and vanilla JavaScript. Visitors can enter with one click through the Guest Access button or open a customized link with query parameters (`?name=`, `?title=`, `?age=`) to personalize profiles, hero metadata, synopses, and the finale tribute without editing code or running a backend.

## Features

- Dark streaming interface styled with `#141414` and `#000000` backgrounds, `#E50914` primary red accents, `#46D369` match indicators, `Bebas Neue` display headings, and `Plus Jakarta Sans` / `Inter` body text.
- One-click **Guest Access / One-Click Demo** entry on the sign-in screen so visitors do not need credentials to explore the app.
- Interactive profile selector (`Who's Watching?`) with four viewer profiles (`Guest of Honor` dynamically labeled via `?name=`, `Inner Circle`, `Family & VIPs`, and `Guest Viewer`) and synthesized transition audio.
- Full-width billboard hero featuring a `TOP 10 TODAY` badge, `Play` action, and `More Info` details drawer.
- Three horizontal 16:9 widescreen rows: `Season Highlights` (six episode cards: *The Golden Hour*, *Midnight Cinema Club*, *Main Character Energy*, *Coffee & Unscripted Plans*, *A Table for the Crew*, and *Starlight & New Horizons* with hover zoom, runtime labels, progress bars, and synopses), `Top 10 Moments Today` (ranked cards `1` to `5`), and `My List` (interactive session watchlist).
- Built-in 4-chapter visual story player and an HTML5 Canvas finale fireworks sequence backed by an ambient audio track (`audio/ambient-theme.mp3`).
- In-app **Personalize URL** composer in the top bar for updating parameters live and copying a shareable link.

## URL Parameters

Customize the recipient, feature title, and milestone age by appending query parameters to the URL:

| Parameter | Purpose | Default Fallback | Example |
| :--- | :--- | :--- | :--- |
| `?name=` | Honoree name shown in the primary profile, credits, synopsis, and finale | `Guest of Honor` / `YOU` | `?name=Alex` |
| `?title=` | Main feature title shown on the billboard hero and player | `The Celebration Special` | `?title=The+Birthday+Special` |
| `?age=` | Milestone age or season number shown in metadata badges and finale | `LIMITED SERIES` / `ALL AGES` | `?age=20` |

### Example URLs

- Universal default:
  ```text
  http://localhost:8080/
  ```
- Personalized celebration:
  ```text
  http://localhost:8080/?name=Alex&title=The+Birthday+Special&age=20
  ```

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Structure | Single-page HTML5 (`index.html`) |
| Styling | Custom CSS3 (`css/style.css`), Google Fonts (`Bebas Neue`, `Plus Jakarta Sans`, `Inter`) |
| Logic & Effects | Vanilla JavaScript (`js/app.js`), HTML5 Canvas fireworks, Web Audio API + MP3 playback |
| Build & Backend | None required (static files only) |

## Quickstart

Clone the repository and serve the directory over HTTP:

```bash
git clone https://github.com/4jeeh/memflix.git
cd memflix
python -m http.server 8080
```

Open `http://localhost:8080` for the default view, or `http://localhost:8080/?name=Alex&title=The+Birthday+Special&age=20` for a personalized session.

### Deploying to GitHub Pages

1. Push the repository to GitHub (`https://github.com/4jeeh/memflix`).
2. Open **Settings > Pages** and select **Deploy from a branch** (`main`, `/ (root)`).
3. Once published, access the site at `https://4jeeh.github.io/memflix/` with optional query parameters.

## Project Structure

```text
memflix/
├── audio/
│   └── ambient-theme.mp3           # Ambient celebration soundtrack
├── css/
│   └── style.css                   # Streaming UI layout, tokens, and responsive rules
├── images/
│   ├── candlelight-dinner.jpg      # Episode artwork
│   ├── celestial-aurora.jpg        # Episode artwork
│   ├── cinema-night.jpg            # Episode artwork
│   ├── cozy-cafe.jpg               # Episode artwork
│   ├── favicon.svg                 # Custom vector brand icon
│   ├── golden-sunset.jpg           # Episode artwork
│   ├── midnight-fireworks.jpg      # Sign-in and finale backdrop
│   ├── sparkler-celebration.jpg    # Hero and episode artwork
│   └── starry-sky.jpg              # Ambient background asset
├── js/
│   └── app.js                      # URL parser, SPA navigation, carousels, player, and fireworks
├── index.html                      # Main SPA entry point
├── LICENSE                         # MIT License
└── README.md
```

## License

Released under the [MIT License](LICENSE).
