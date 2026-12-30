# Sathwik Juttada · Quantitative research

[Portfolio V2](https://woi-6ix.github.io/v2/) · [Portfolio V1](https://woi-6ix.github.io/) · [V1 source](https://github.com/woi-6ix/woi-6ix.github.io/tree/v1)

A static portfolio for power markets, options research and trading systems. To preview both versions, run `python3 -m http.server 8000` from the repository root and open [localhost:8000/v2/](http://localhost:8000/v2/). The site has no build step or external JavaScript dependencies.

## Research

- [ERCOT West Hub](https://woi-6ix.github.io/v2/#memo/ercot) · [Notebook](ercot.ipynb) · [Forecast code and ledger](https://github.com/woi-6ix/AETHER-Power-LC-Engine/tree/bb565effb56a59381dcc104d8c0f7af505d8afc1/ercot). The notebook reconstructs spreads from quarter-hour prices, scores four rules and verifies the trade counts, P&L, unannualized daily Sharpe and drawdown. The study assumes full fills. The $1/MWh cost is illustrative.
- [Toronto virtual zone](https://woi-6ix.github.io/v2/#memo/toronto) · [Notebook](toronto.ipynb) · [IESO inputs](https://github.com/woi-6ix/AETHER-Power-LC-Engine/tree/bb565effb56a59381dcc104d8c0f7af505d8afc1/data). The distribution uses the four evening delivery hours on each of 90 days. The normal comparison is in-sample. The separate AETHER decision replay covers the last 27 days.
- [KAIROS](https://woi-6ix.github.io/v2/#memo/kairos) · [V5 strategy and Python tests](https://github.com/woi-6ix/KAIROS-Lorentzian-ML-Swing-Engine_JXS/tree/739b65128d5acb59cbd0d0941d344048ccbc1fb7). To rerun the nine numerical tests, use `python3 -m unittest test_kairos_v41_regimes.HMMTests` inside the KAIROS `tests` directory. These check the Python reference, independently of Pine Script compilation and trade performance.
- [ARGUS](https://woi-6ix.github.io/v2/#memo/argus) · [Paper trading system](https://github.com/woi-6ix/ARGUS-Live-Trading-Monitor_JXS). The memo describes how signal records, orders and fills differ. The site has no broker connection.

Both notebooks include executed outputs. Run their cells in order in a Python 3.11+ kernel. They use only the standard library and read the [pinned AETHER snapshot](https://github.com/woi-6ix/AETHER-Power-LC-Engine/tree/bb565effb56a59381dcc104d8c0f7af505d8afc1) over HTTPS, or local CSV files if launched from the root of that checkout. Running `python3 v2/verify.py` from the portfolio root reruns both notebooks without Jupyter and checks the data used on the page.

## Simulation

[paths.js](paths.js) uses 128 independent sequences of standard normal draws over 252 time steps in one model year. The starting level is 100. The menu reuses the same draws to compare processes. Resampling changes the seed. Each highlighted line is a sample path selected by terminal rank, or midpoint rank for the bridge. The pointwise percentiles use all 128 paths.

| Process | Parameters | Update |
| --- | --- | --- |
| [Geometric Brownian motion](https://www.randomservices.org/random/brown/Geometric.html) | μ = 0.04, σ = 0.18 | Exact lognormal transition |
| [Ornstein–Uhlenbeck](https://www.quantstart.com/articles/Basics-of-Statistical-Mean-Reversion-Testing/) | θ = 4, μ = 100, σ = 28 | Exact Gaussian transition |
| [Brownian bridge](https://randomservices.org/random/brown/Bridge.html) | Endpoints 100, scale 28 | Subtract the line joining the Brownian endpoints |

These parameters are illustrative. The moving dots follow existing simulated paths. Hover, tap or use the left and right keys to inspect a day. Hold Shift to move 21 steps. Home and End select the two endpoints. Escape clears the readout. Reduced-motion preferences stop playback by default.

## Files

- [index.html](index.html) contains the profile, research index, resume, navigation and contact links.
- [research.js](research.js) contains shareable memos, filters and SVG charts. The two electricity thumbnails use the published samples. The KAIROS and ARGUS thumbnails are schematic.
- [data.js](data.js) holds the daily replay results, ERCOT hourly prices and Toronto spread observations. The page works without additional data requests.
- [site.css](site.css) and [fonts](fonts/) contain responsive styles and local Latin font subsets with their SIL Open Font Licenses.
