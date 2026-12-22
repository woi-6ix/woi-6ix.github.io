/* Resume-style skill categories; LSTM is an active development area. */
window.skillGroups = [
  {
    title:'Programming & Libraries', icon:'code',
    sections:[
      {title:'Languages',items:['Python','JavaScript','R','SQL','HTML','CSS','Pine Script','Java','MATLAB','Scala','Kotlin']},
      {title:'Python libraries',items:['Pandas','NumPy','scikit-learn','Transformers','XGBoost','PyTorch','TensorFlow','Statsmodels']}
    ]
  },
  {
    title:'Machine Learning & Quantitative Modelling',icon:'neural',
    sections:[
      {title:'Machine learning',items:['K-nearest neighbors (KNN)','Approximate nearest neighbors (ANN)','Lorentzian classification','Convolutional neural networks (CNNs)','Decision trees','Causal forests','Feature engineering','Causal inference','Structural equation modelling']},
      {title:'Natural language processing',items:['NLP','FinBERT','Hugging Face','Sentiment analysis','Semantic search','Ollama / Llama','LangChain']},
      {title:'Time series & quantitative methods',items:['HMM / GARCH','Statistical kernel regression','ARIMA / SARIMAX','Prophet','Monte Carlo simulation','Options backtesting','Technical indicators'],learning:['LSTM · in development']}
    ]
  },
  {
    title:'Tools & Systems',icon:'grid',
    sections:[
      {title:'Software & data',items:['Streamlit','SQLite','REST APIs / webhooks','Git / GitHub','GitHub Actions','Flask','Selenium','VS Code','Jetpack Compose','ETL pipelines']},
      {title:'Trading & research',items:['Alpaca API','TradingView','QuantConnect','R / grf']},
      {title:'Analytics & engineering',items:['Power BI','Power Apps','Power Automate','Excel','Siemens NX','SolidWorks']}
    ]
  }
];
