# FERAL Lab Website (`sarahbisbing.com`)

Static website for the **Bisbing Forest Ecology & Silviculture Lab (FERAL)** at the University of Nevada, Reno and the Whittell Forest & Wildlife Area.

## Project Structure

- `index.html` — Home page (mission, research pillars, recent publications, Whittell Forest & Join callouts)
- `research.html` — Research themes and Whittell Forest overview
- `people.html` — Principal Investigator, current lab members, mascot, and alumni
- `publications.html` — Searchable & filterable publications and long-term datasets
- `join.html` — Prospective student info and contact details
- `data/` — JSON data files (`people.json`, `publications.json`, `research.json`) for easy content updates without editing HTML
- `assets/` — Stylesheet (`css/styles.css`), client-side hydration (`js/main.js`), and SVG graphics (`images/`)
- `CNAME` & `.nojekyll` — GitHub Pages configuration for `sarahbisbing.com`

## Local Preview

Because the site loads `data/*.json` via `fetch()`, serve it over HTTP rather than opening `file://` directly:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Updating Content

- **People / Alumni**: Edit `data/people.json`
- **Publications / Datasets**: Edit `data/publications.json`
- **Research Themes**: Edit `data/research.json`

## Deploying to GitHub Pages

1. Push the `main` branch to GitHub.
2. In repository **Settings → Pages**, set **Source** to `Deploy from a branch` (`main`, `/ (root)`).
3. Ensure DNS for `sarahbisbing.com` points to GitHub Pages; the included `CNAME` file configures the custom domain automatically.
