# JXS Quant Portfolio

[Live portfolio](https://jxs-quant-portfolio.vercel.app/) · [GitHub Pages](https://woi-6ix.github.io/v2/)

A static portfolio for power markets, options research and trading systems. To preview both versions, run `python3 -m http.server 8000` from the repository root and open [localhost:8000/v2/](http://localhost:8000/v2/). The site has no build step or external JavaScript dependencies.

## Research

- [ERCOT West Hub](https://woi-6ix.github.io/v2/#memo/ercot) · [Notebook](ercot.ipynb) · [Forecast code and ledger](https://github.com/woi-6ix/AETHER-Power-LC-Engine/tree/bb565effb56a59381dcc104d8c0f7af505d8afc1/ercot). The notebook reconstructs spreads from quarter-hour prices, scores four rules and verifies the trade counts, P&L, unannualized daily Sharpe and drawdown. The study assumes full fills. The $1/MWh cost is illustrative.
- [Toronto virtual zone](https://woi-6ix.github.io/v2/#memo/toronto) · [Notebook](toronto.ipynb) · [IESO inputs](https://github.com/woi-6ix/AETHER-Power-LC-Engine/tree/bb565effb56a59381dcc104d8c0f7af505d8afc1/data). The distribution uses the four evening delivery hours on each of 90 days. The normal comparison is in-sample. The separate AETHER decision replay covers the last 27 days.
- [KAIROS](https://woi-6ix.github.io/v2/#memo/kairos) · [V5 strategy and Python tests](https://github.com/woi-6ix/KAIROS-Lorentzian-ML-Swing-Engine_JXS/tree/739b65128d5acb59cbd0d0941d344048ccbc1fb7). To rerun the nine numerical tests, use `python3 -m unittest test_kairos_v41_regimes.HMMTests` inside the KAIROS `tests` directory. These check the Python reference, independently of Pine Script compilation and trade performance.
- [ARGUS](https://woi-6ix.github.io/v2/#memo/argus) · [Paper trading system](https://github.com/woi-6ix/ARGUS-Live-Trading-Monitor_JXS). The memo describes how signal records, orders and fills differ. The site has no broker connection.

Both notebooks include executed outputs. Run their cells in order in a Python 3.11+ kernel. They use only the standard library and read the [pinned AETHER snapshot](https://github.com/woi-6ix/AETHER-Power-LC-Engine/tree/bb565effb56a59381dcc104d8c0f7af505d8afc1) over HTTPS, or local CSV files if launched from the root of that checkout. Running `python3 v2/verify.py` from the portfolio root reruns both notebooks without Jupyter and checks the data used on the page.

## Project-specific stochastic scenarios

The hero uses [scenario-model.js](scenario-model.js) and [scenario-data.js](scenario-data.js). The source data is pinned to AETHER commit `bb565effb56a59381dcc104d8c0f7af505d8afc1` ([Toronto signals](https://github.com/woi-6ix/AETHER-Power-LC-Engine/blob/bb565effb56a59381dcc104d8c0f7af505d8afc1/results/signals.csv), [IESO data](https://github.com/woi-6ix/AETHER-Power-LC-Engine/tree/bb565effb56a59381dcc104d8c0f7af505d8afc1/data), [ERCOT ledger](https://github.com/woi-6ix/AETHER-Power-LC-Engine/blob/bb565effb56a59381dcc104d8c0f7af505d8afc1/ercot/ledger.csv)).

| Mode | Inputs | Display window |
| --- | --- | --- |
| AETHER · Toronto | Real LC forecast, HMM state means and high-pressure probabilities, blended forecast; observed hourly RT minus DA spread | Dec 6–22, 2026, four evening delivery hours per day |
| AETHER · ERCOT | Real weather-based LC spread forecast and observed RT minus DA spread | Nov 30–Dec 26, 2026, three delivery hours per day |
| KAIROS · HMM | Synthetic state-dependent returns and forward-filtered probabilities | 80 simulated bars, initial index 100 |

Each power model uses earlier forecast errors for calibration. The first 40 Toronto hours cover Nov 26–Dec 5 and the first 180 ERCOT hours cover Oct 1–Nov 29. The residual center and robust scale are the median and 1.4826 × MAD. Fit a mean-reverting AR(1) to consecutive within-day central residuals, excluding observations outside 2.5 robust scales. Sample the empirical extreme signed deviations independently with their observed frequency, and reset residuals at the first selected hour of each day. Toronto draws one pressure state per day from the recorded HMM probability and averages its state mean with LC. ERCOT uses the recorded weather-model forecast directly.

The 128 draws show conditional scenarios around frozen retrospective forecasts. They do not reproduce AETHER's production forecasting engine, provide live forecasts, or establish validated coverage of a prediction interval. The bands are pointwise 10th, 50th and 90th percentiles. The chart connects selected delivery hours, not a continuous full-day time series. The residual calibration excludes outcomes from the display window.

KAIROS uses a persistent three-state Markov chain and synthetic Gaussian emissions, followed by a forward probability update equivalent in form to the Python reference filter. The parameters are illustrative. The lower strip shows filtered state probabilities for the first path, selected before its return is known. In Toronto the strip shows the recorded probability of high grid pressure. Neither mode estimates the chance of a profitable trade.

The dropdown switches projects. Resample changes the deterministic seed. Play/Pause controls the scan over already simulated paths. Hover, tap or use the arrow keys to inspect a point. Home/End select endpoints, Shift moves eight points, and Escape clears inspection. Reduced-motion settings pause playback initially.

Run `node scenario-model.test.cjs` from this directory to verify determinism, source-field preservation, calibration isolation, finite paths, ordered percentiles and normalized HMM probabilities.

## Files

- [index.html](index.html) contains the profile, research index, resume, navigation and contact links.
- [research.js](research.js) contains shareable memos, filters and SVG charts. The two electricity thumbnails use the published samples. The KAIROS and ARGUS thumbnails are schematic.
- [data.js](data.js) holds the daily replay results, ERCOT hourly prices and Toronto spread observations. The page works without additional data requests.
- [site.css](site.css) and [fonts](fonts/) contain responsive styles and local Latin font subsets with their SIL Open Font Licenses.

## Blender surface

Price paths opens first. The 3D surface shows a fixed Toronto simulation (seed 2197) independent of chart resampling. Each row represents one evening delivery hour, starting December 6 at the back and ending December 22 at the front. Height represents relative density with a Gaussian kernel of bandwidth 6 CAD/MWh and five smoothing passes. Drag or use the arrow keys to rotate.

From this directory with Blender 4.3 and Node available, run `blender -b -P blender/surface.py` to regenerate the editable Blender scene and browser mesh.
