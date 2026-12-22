# Sathwik Juttada · JXS

My personal portfolio of quantitative research, energy projects, machine learning and engineering.

[Open the portfolio](https://woi-6ix.github.io/) · [Explore my repositories](https://github.com/woi-6ix?tab=repositories)

## Run locally

From this folder, run `python -m http.server 8000` and open [localhost:8000](http://localhost:8000). The site is plain HTML, CSS and JavaScript. It has no build step, package installation or API keys.

## Update the portfolio

- Edit `projects.js` for descriptions, tags and project links. Keep each ID stable so shared links like `#project/kairos` keep working.
- Edit `index.html` for the introduction, work history, profile and contact links.
- Edit `skills.js` to update the compact skill categories and related projects.
- `style.css` sets the responsive black-and-teal minimalist layout. `main.js` handles navigation, project-linked skill cards, scroll progress, category filters and project dialogs.
- `lab.js` implements four expandable interactive model examples (KNN, Gaussian kernel smoothing, HMM filtering and a schematic LSTM sequence).
- `scenes.js` draws the four interactive environments and the project art with Canvas. Drag the globe to rotate it, or use the pause control to stop motion. The site respects the system’s reduced-motion setting.
- GitHub Pages can serve the repository root on `main`.

## Artwork and data

Charts, market signals, paths and monitoring visuals are illustrative. Model demos use synthetic observations and fixed illustrative parameters; the LSTM illustration is not a trained model. This site has no connection to trading accounts or live market feeds.

The globe uses [Natural Earth](https://www.naturalearthdata.com/) public-domain land polygons at 1:110m, quantized to tenths of a degree. [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans) is bundled as a Latin webfont subset under the [SIL Open Font License](assets/OFL.txt).
