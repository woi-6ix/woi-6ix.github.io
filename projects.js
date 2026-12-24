/* Each entry has a stable slug for shareable links, for example #project/kairos.
   The first four projects use the animated covers in scenes.js. */
window.work = (() => {
  const repo = path => ['View on GitHub','https://github.com/woi-6ix/'+path];
  const app = name => ['Streamlit demo','https://'+name+'.streamlit.app/'];
  const discuss = ['Connect on LinkedIn','https://www.linkedin.com/in/satya-sathwik-juttada-6ix/'];
  return [
    {
      id:'aether',title:'AETHER',sub:'Power trading · LC, HMM & LSTM',group:'Energy',art:'aether',tone:'255,153,94',status:'Research replay · v0.3',
      text:['I forecast the difference between real-time and day-ahead electricity prices in Toronto for four evening hours each day.',
        'Lorentzian Classification (LC) finds seven similar past hours. A two-state hidden Markov model (HMM) estimates grid pressure. I compare their average forecast with a long short-term memory network (LSTM) and a blend of all three.',
        'LC + HMM beat the LSTM but trailed selling every hour in both replays. In the 27-day sample it sold 105 times, skipped three hours and never bought. This short sample offers little evidence of a trading edge.',
        'Both fixed-point blends matched all 108 decisions in simulation for the Tang Nano 9K FPGA. Physical board testing is pending.'],
      replay:[['LC + HMM',625.07,463.49],['LC + HMM + LSTM',564.51,402.94],['LSTM',537.47,375.90],['Always sell',653.91,492.34]],
      tags:['Ontario power','Lorentzian Classification','HMM','LSTM','FPGA'],links:[['Private report · Vercel sign-in','https://jxs-aether.vercel.app/'],discuss]
    },
    {
      id:'kairos', title:'KAIROS', sub:'ML swing trading engine', group:'Trading', art:'kairos', tone:'68,169,255',
      text:['When a price trend turns, how much evidence should a trading system require before it acts? KAIROS V5 uses statistical kernel regression to identify swings, then checks the signal against similar historical patterns using Lorentzian classification.',
        'A hidden Markov model estimates the current market regime. The TradingView strategy shows which entry checks passed and sends alerts to ARGUS for review.'],
      tags:['Pine Script v6','Python','TradingView','Hidden Markov models'],
      links:[repo('KAIROS-Lorentzian-ML-Swing-Engine_JXS'),['Explore V5','https://github.com/woi-6ix/KAIROS-Lorentzian-ML-Swing-Engine_JXS/blob/main/KAIROS_LC_Swing_Engine_V5_JXS_918.pine']]
    },
    {
      id:'argus', title:'ARGUS', sub:'Live trading monitor', group:'Trading', art:'argus', tone:'161,119,255',
      text:['I built ARGUS to answer a question that comes up after a trading signal fires. Did the order reach the broker, get rejected or fill at a different price?',
        'The dashboard follows KAIROS alerts through execution, connects fills to open positions and lets me review backtests alongside the event log. Automated orders run in Alpaca’s paper-trading environment.'],
      tags:['Python','TradingView','Alpaca Paper','Backtesting'],
      links:[repo('ARGUS-Live-Trading-Monitor_JXS')]
    },
    {
      id:'iris', title:'IRIS', sub:'FinBERT sentiment console', group:'AI & ML', art:'iris', tone:'55,227,204',
      text:['IRIS looks at how financial news lines up with stock returns. Enter a ticker and a keyword to see which headlines FinBERT reads as positive, neutral or negative.',
        'I combine the sentiment scores with technical indicators and historical prices. An XGBoost model then estimates returns, letting me compare the model’s output with the underlying news.'],
      tags:['FinBERT','XGBoost','Python','Streamlit'],
      links:[repo('IRIS_FinBERT_Console_JXS'),app('iris-finbert-console-jxs')]
    },
    {
      id:'helios',title:'HELIOS',sub:'Options matrix dashboard',group:'Trading',
      text:['HELIOS scans option chains for spread candidates, including same-day iron condors. It puts approximate Greeks, a market regime estimate and news sentiment next to each setup.','An XGBoost ranker uses paper trades to compare candidates. The dashboard is a research tool for simulated trading.'],
      tags:['Python','Streamlit','FinBERT','Options'],links:[repo('HELIOS_Options_Matrix_JXS'),['Setup guide','https://github.com/woi-6ix/HELIOS_Options_Matrix_JXS#1-clone-the-repository']]
    },
    {
      id:'ares',title:'ARES Redline',sub:'TradingView strategy comparisons',group:'Trading',
      text:['ARES separates three entry rules so I can test what each one contributes. One engine confirms an existing signal, one follows the Lorentzian classifier, and one responds to changes in a kernel regression curve.'],
      tags:['Pine Script','Python','QuantConnect'],links:[repo('ARES_Redline_Engine_JXS')]
    },
    {
      id:'delphi',title:'DELPHI',sub:'Early swing strategies and backtests',group:'Trading',status:'Archive',
      text:['DELPHI is the archive of my earlier intraday strategies. The Pine Script studies sit alongside Python backtests that document how the rules behaved on SPY shares. Those tests did not simulate options fills.'],
      tags:['QuantConnect','Python','Pine Script'],links:[repo('ARES_Redline_Engine_JXS/tree/main/legacy/delphi')]
    },
    {
      id:'garch',title:'GARCH Storm',sub:'Volatility and moving averages',group:'Trading',
      text:['A Pine Script experiment that pairs a machine learning moving average with a GARCH-style volatility estimate. I adapted the original LuxAlgo moving average to study how volatility changes the way a strategy interprets a trend.'],
      tags:['TradingView','Pine Script','Volatility'],links:[repo('GARCH-Storm-Indicator_JXS')]
    },
    {
      id:'prophet',title:'PROPHET',sub:'Stock forecasting dashboard',group:'AI & ML',
      text:['This interactive dashboard fits a Prophet time-series model to historical stock prices. Choose a ticker and a forecast window to compare the projected path with moving averages and inspect how well the model fits the history.'],
      tags:['Prophet','Python','Streamlit'],links:[repo('PROPHET_Prediction_StockBot_JXS'),app('prophet-stockbot-jxs')]
    },
    {
      id:'sarimax',title:'Ollama + SARIMAX',sub:'News sentiment in a time-series model',group:'AI & ML',
      text:['This experiment asks whether financial headlines add information beyond a stock’s own price history. A local language model classifies the headlines, and the resulting sentiment scores become an extra input to a SARIMAX forecast.'],
      tags:['Ollama','SARIMAX','Python'],links:[repo('Sentiment_Ollama_SARIMAX_StockBot_JXS')]
    },
    {
      id:'boost',title:'FinBERT + XGBoost',sub:'Financial sentiment prototype',group:'AI & ML',
      text:['A prototype for scoring financial headlines and aligning the results with trading days. I used it to explore how to account for news published on weekends and holidays before fitting a returns model.'],
      tags:['Hugging Face','XGBoost','Streamlit'],links:[repo('HG_XGBoost_Test_JXS')]
    },
    {
      id:'moving-average',title:'ML Stock Predictor',sub:'Moving average crossover signals',group:'AI & ML',
      text:['One of my first market modelling projects. I used historical data to explore how short and long moving averages cross and what those changes might tell us about the next move in a stock.'],
      tags:['Machine learning','Time series'],links:[repo('Stock_Predictor_ML_Bot_JXS')]
    },
    {
      id:'opg',title:'Energy tariff tracker',sub:'Canada–U.S. trade policy at OPG',group:'Energy',
      text:['At Ontario Power Generation, I developed a tool to track changes in cross-border energy trade policy and help the commercial team follow developments affecting Canada and the United States.','My other projects there included contract dashboards for New Nuclear, an automated Excel reporting pipeline and an early document retrieval tool for ChatOPG.'],
      tags:['Python','Power Apps','Power Automate','Excel'],links:[discuss]
    },
    {
      id:'finch',title:'FINCH',sub:'Crop residue mapping from orbit',group:'Engineering',
      text:['With the University of Toronto Aerospace Team, I worked on a CubeSat mission designed to map crop residue. The project uses hyperspectral imaging to distinguish plant material left on a field after harvest from the soil underneath.'],
      tags:['UTAT Space Systems','Hyperspectral imaging','CubeSat'],links:[['Mission overview','https://www.utat.ca/space-systems'],['Team GitHub','https://github.com/utat-ss']]
    },
    {
      id:'e-parali',title:'e-Parali',sub:'Shared access to farm equipment',group:'Engineering',
      text:['I led a team that designed a rental app to help farmers in India share equipment for clearing rice stubble. The idea was to make an alternative to burning crop residue affordable for smaller farms.','Our team placed first out of 72 at Imperial College London’s Global Challenge Lab in 2022.'],
      tags:['Product design','Agriculture','Climate'],links:[['U of T feature','https://news.engineering.utoronto.ca/app-for-empowering-farmers-in-india-propels-cheme-student-to-first-place-finish-at-international-hackathon/'],['Read the interview','https://www.futurize.studio/blog/satya-sathwik-juttada-building-e-parali-an-application-to-support-indian-farmers']]
    },
    {
      id:'methanivore',title:'Methanivore',sub:'Methane capture research',group:'Engineering',
      text:['I led dry lab modelling for iGEM Toronto’s 2023 research project on methane capture. Our team studied the potential for reducing emissions from landfills and presented our model at the iGEM Jamboree in Paris.'],
      tags:['iGEM Toronto','Modelling','Sustainability'],links:[['Team project','https://2023.igem.wiki/toronto/description']]
    },
    {
      id:'oak-wilt',title:'Oak wilt detection',sub:'A field test for a forest disease',group:'Engineering',
      text:['In my first year with iGEM Toronto, I worked on a team developing a portable test for oak wilt. We wanted to help people identify affected trees in the field.'],
      tags:['iGEM Toronto','Conservation','Field testing'],links:[['Meet the team','https://2022.igem.wiki/toronto/team']]
    },
    {
      id:'lift',title:'Lift n’ Go',sub:'MedSprint trolley design',group:'Engineering',
      text:['At MedSprint, my team developed a trolley concept called Lift n’ Go during a two-day design challenge. Our design earned second place.'],
      tags:['MedSprint','Engineering design'],links:[discuss]
    },
    {
      id:'atoms',title:'ATOMS Lab',sub:'Environmental exposure and childhood leukemia',group:'Research',
      text:['I analysed roughly 24,000 records to study the relationship between benzene exposure and childhood leukemia in Windsor, Ontario. I used causal forests, structural equation modelling and simulation to investigate the assumptions behind our estimates.'],
      tags:['R','Python','Causal inference','Monte Carlo'],links:[['Research profile','https://atoms.mie.utoronto.ca/satya-sathwik-juttada/'],repo('Leukemia-RFA-Background')]
    },
    {
      id:'sefi',title:'Engineering education',sub:'A paper on causal inference in the classroom',group:'Research',
      text:['I co-authored “A Causation-driven Approach to Engineering Education Using Data Analytics and Machine Learning Tools” with Daniela Galatro and Kai Hashimoto. We used examples from engineering to show how students can investigate cause and effect with data.','Published in the SEFI Journal of Engineering Education Advancement, volume 1, issue 1, 2024.'],
      tags:['Publication','Data analysis','Causal inference'],links:[['Read the paper','https://doi.org/10.62492/sefijeea.v1i1.15']]
    },
    {
      id:'essence',title:'Essence',sub:'Android car launcher',group:'Engineering',
      text:['I customised the Essence / OpenLauncher project for aftermarket Android head units. My version adds three independent home screens, adjusts map connectivity over cellular data and automates Android builds with GitHub Actions.'],
      tags:['Android','Kotlin','Jetpack Compose','GitHub Actions'],links:[repo('Essence_Car-Launcher_JXS')]
    },
    {
      id:'jxs',title:'JXS Portfolio',sub:'The interactive site you’re exploring',group:'Engineering',
      text:['I wanted the same space to show my work in markets, energy and aerospace. This portfolio draws its rotating Earth from Natural Earth coastline data and uses the browser’s Canvas API for all four interactive scenes. The charts and paths are illustrations.'],
      tags:['HTML','CSS','JavaScript','Canvas'],links:[repo('woi-6ix.github.io')]
    }
  ];
})();
