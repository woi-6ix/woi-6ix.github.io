/* The first two plots use published electricity data. The signal and
   execution sketches are illustrations of the algorithms. */
(() => {
  'use strict';
  const $ = s=>document.querySelector(s);
  const $$ = s=>[...document.querySelectorAll(s)];
  const gh = "https://github.com/woi-6ix/";
  const notes = gh+"woi-6ix.github.io/blob/main/v2/";
  const aether = gh+"AETHER-Power-LC-Engine";
  const kairos = gh+"KAIROS-Lorentzian-ML-Swing-Engine_JXS";
  const argus = gh+"ARGUS-Live-Trading-Monitor_JXS";
  const mint="#9af9ba", gray="#88948d";
  const icon = id=>'<svg aria-hidden="true" class="icon"><use href="#'+id+'"/></svg>';
  const link = (href,label,sym="git")=>'<a target="_blank" rel="noopener" href="'+href+'">'+icon(sym)+label+'</a>';
  const line=(d,c,w=1.2,attrs='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${attrs}/>`;
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  const route=(series,x,y)=>series.map((v,i)=>(i?'L':'M')+x(i).toFixed(2)+' '+y(v).toFixed(2)).join(' ');
  const sum = a=>a.reduce((s,v)=>s+v,0);
  const mean = a=>sum(a)/a.length;
  const sigma = (a,m)=>Math.sqrt(sum(a.map(v=>(v-m)**2))/(a.length-1));
  const spreads=samples.spreads, mu=mean(spreads), sd=sigma(spreads,mu);
  const normal = v=>Math.exp(-.5*((v-mu)/sd)**2)/(sd*Math.sqrt(2*Math.PI));
  function histogram(a,l,h,step) {
    const counts = Array(Math.round((h-l)/step)).fill(0);
    a.forEach(v=>{if(v>=l && v<h) counts[Math.floor((v-l)/step)]++});
    return counts;
  }
  // Integrate the standard Gaussian right tail. The controls stop at 4σ.
  function survival(z){
    let area=0;
    const n=400, dx=(10-z)/n;
    for(let i=0;i<=n;i++) area+=(i===0||i===n?1:i%2?4:2)*Math.exp(-.5*(z+i*dx)**2);
    return area*dx/3/Math.sqrt(2*Math.PI);
  }
  function thumbnail(kind){
    let svg="";
    for(let j=0;j<4;j++)svg+=line("M1 "+(9+j*24)+"h180","#26332a",.85,'stroke-dasharray="2 4"');
    if(kind==="ercot"){
      const x=i=>2+178*i/(samples.rt.length-1), y=v=>81-(v+23)*.71;
      const profile=route(samples.rt,x,y);
      svg+='<defs><linearGradient id="green-shade" x2="0" y2="1"><stop stop-color="#79f6a7" stop-opacity=".36"/><stop offset="1" stop-color="#79f6a7" stop-opacity="0"/></linearGradient></defs>';
      svg+='<path d="'+profile+' L180 85 H2Z" fill="url(#green-shade)"/>';
      svg+=line(route(samples.da,x,y),"#84918e",1.1)+line(profile,mint,1.13);
    }else if(kind==="toronto"){
      const span=histogram(spreads,-110,350,10);
      const x=i=>2+i*178/span.length;
      span.forEach((n,i)=>{
        if(n)svg+=rect(x(i),81-n*69/Math.max(...span),2.9,n*69/Math.max(...span),i>=26?mint:"#66cf94");
      });
      const fitted=Array.from({length:151},(_,i)=>normal(i*460/150-110));
      svg+=line(route(fitted,i=>2+178*i/150,v=>81-55*v/normal(mu)),"#d2efda",1.5);
    }else if(kind==="kairos"){
      // Illustrative sample and causal kernel smoother.
      const a=Array.from({length:70},(_,i)=>11*Math.sin(i/5)+7*Math.cos(i/3)+5*Math.sin(i*1.8)-.54*i);
      const k=a.map((_,i)=>{
        const weights=a.slice(0,i+1).map((_,j)=>Math.exp(-((j-i)**2)/24));
        return sum(weights.map((w,j)=>w*a[j]))/sum(weights);
      });
      const x=i=>2+i*178/69, y=v=>62+v*1.14;
      let up=false;
      k.forEach((v,i)=>{
        if(i&&v>k[i-1])svg+=rect(x(i)-2.5,7,2.6,74,"#112f20");
      });
      svg+=line(route(a,x,y),"#819089",1)+line(route(k,x,y),mint,1.7);
      k.forEach((v,i)=>{
        if(i && (v>k[i-1])!==up){svg+=dot(x(i),y(v),2.3,"#e1ffe7");up=!up}
      });
    }else{
      const points=[[5,66],[39,66],[39,45],[81,45],[81,25],[130,25],[130,12],[176,12]];
      const path=points.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(' ');
      svg+=line("M39 66H81V72H130V51H176","#718578",1.35,'stroke-dasharray="3 4"')+line(path,mint,1.65);
      for(const [x,y] of points.filter((_,i)=>i%2===0||i===7))svg+=dot(x,y,4,mint)+dot(x,y,2,"#0e1a12");
      svg+=dot(176,51,3,"#84988a");
    }
    return '<svg viewBox="0 0 182 88" preserveAspectRatio="none">'+svg+'</svg>';
  }
  $$(".mini").forEach(el=>{el.innerHTML=thumbnail(el.dataset.plot)});
  const menu=$(".menu"), nav=$("#nav");
  function setMenu(open){
    menu.setAttribute("aria-expanded",String(open));
    nav.classList.toggle("shown",open);
    menu.querySelector("use").setAttribute("href",open?"#x":"#menu");
  }
  menu.onclick=e=>{
    const open=!nav.classList.contains("shown");
    setMenu(open);
    if(open && e.detail===0)nav.querySelector("a").focus();
  };
  document.addEventListener("click",e=>{if(nav.classList.contains("shown") && !e.composedPath().includes(menu)) setMenu(false)});
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape" && nav.classList.contains("shown")){setMenu(false);menu.focus()}
  });
  document.addEventListener("focusin",e=>{if(nav.classList.contains("shown") && !e.target.closest("header")) setMenu(false)});
  matchMedia("(min-width:701px)").addEventListener("change",()=>setMenu(false));
  const filters=$$("[data-filter]");
  filters.forEach(b=>b.addEventListener("click",()=>{
    for(const btn of filters)btn.setAttribute("aria-pressed",String(b===btn));
    for(const s of $$(".study"))s.hidden=b.dataset.filter!=="all"&&!s.dataset.topics.split(" ").includes(b.dataset.filter);
  }));
  const gridText=(x,y,value,anchor="start")=>
    `<text x="${x}" y="${y}" fill="#abb9af" font-size="12" font-family="DM,monospace" text-anchor="${anchor}">${value}</text>`;
  function chart(w,h,label,content){
    return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${content}</svg>`;
  }
  function legend(entries){
    return '<div class="legend">'+entries.map(([key,value])=>`<span style="--key:${key}">${value}</span>`).join("")+'</div>';
  }
  function table(headers,rows){
    const tr=(row,tag)=>'<tr>'+row.map(x=>'<'+tag+'>'+x+'</'+tag+'>').join("")+'</tr>';
    return '<div class="table-wrap"><table><thead>'+tr(headers,"th")+'</thead><tbody>'+rows.map(row=>tr(row,"td")).join("")+'</tbody></table></div>';
  }
  const display=(v,n=2)=>(v<-.000001?'−':'')+((Math.round((Math.abs(v)+1e-8)*10**n))/(10**n)).toFixed(n);
  function replay(w){
    const x=i=>43+i*(w-57)/87, y=v=>10+(300-v)*.161;
    const series=[['prices','Price only','#838d88'],['buy','Always buy','#e2e8e4'],['ensemble','Wind + solar',mint]];
    let svg='';
    for(const tick of [-600,-300,0,300]){
      svg+=line('M43 '+y(tick)+'H'+(w-13),tick===0?'#435046':'#243028',1)+gridText(36,y(tick)+4,display(tick,0),"end");
    }
    const dates = w<345 ? [[1,"Oct 1"],[32,"Nov 1"],[87,"Dec 26"]] : [[1,"Oct 1"],[32,"Nov 1"],[62,"Dec 1"],[87,"Dec 26"]];
    for(const [i,d] of dates)svg+=gridText(x(i),211,d,i===87?"end":i===1?"start":"middle");
    series.forEach(([rule,label,c])=>{
      const a=[0];
      for(const p of samples.daily[rule])a.push(a[a.length-1]+p);
      svg+=line(route(a,x,y),c,rule==='ensemble'?2:1.25)+dot(x(87),y(a[87]),2.6,c);
    });
    return chart(w,216,"Cumulative simulated net profit and loss in USD, October through December 2026",svg)+legend(series.map(([,label,c])=>[c,label]));
  }
  function distribution(w,z){
    const min=-120, max=360, size=10, bins=histogram(spreads,min,max,size);
    const x=v=>34+(v-min)*(w-48)/(max-min), y=v=>177-v*155/Math.max(...bins);
    const cutoff=mu+z*sd;
    let svg='';
    for(const n of [0,30,60,90].filter(n=>y(n)>0)){
      svg+=gridText(26,y(n)+4,n,"end")+line('M34 '+y(n)+'H'+(w-14),'#26332b',1);
    }
    for(const n of [-100,0,100,200,300])svg+=gridText(x(n),198,display(n,0),"middle");
    bins.forEach((n,i)=>{
      if(n)svg+=rect(x(min+i*size),y(n),(w-48)/bins.length-1,177-y(n),"#6fd898");
    });
    const curve=Array.from({length:181},(_,i)=>normal(min+i*(max-min)/180)*spreads.length*size);
    svg+=line(route(curve,i=>x(min+i*(max-min)/180),y),"#ededf0",1.7);
    svg+=line('M'+x(cutoff)+' 30V177',mint,1.5,'stroke-dasharray="4 3"');
    svg+=gridText(x(cutoff),21,z.toFixed(1)+"σ","middle");
    return chart(w,207,"Count of Toronto spreads by CAD per MWh, fitted normal reference and selected upper threshold",svg)+legend([["#6fd898","Hours per $10 bin"],["#ededf0","Normal fit"]]);
  }
  const papers={
    ercot:{
      title:"Wind, solar and Texas power spreads",
      body:`<p class="lede">How much do wind and solar forecasts add to a model of Texas power prices? At ERCOT West Hub, they cut my simulated loss by $465.38 versus a price-only model. Buying every hour still did better.</p>
      <h3>From weather to a position</h3>
      <p>A shortfall in wind or solar generation can leave the grid short of the electricity scheduled a day earlier. I used NOAA ensemble forecasts at six Texas locations to find 15 past days with similar weather. Those days gave me estimates of typical wind and solar generation and the range between the 10th and 90th percentiles.</p>
      <p>For each delivery hour, I compared the latest inputs with earlier observations. I standardized each feature on those earlier rows and used the median real-time minus day-ahead spread of the seven closest matches. The logarithm limits the influence of one large difference.</p>
      <p class="math">d(x, y) = ∑<sub>j</sub> log(1 + |x<sub>j</sub> − y<sub>j</sub>|)</p>
      <p>At 9 a.m. Central on the prior day, I only used spreads that were at least two delivery days old. The model bought 1 MWh when the forecast exceeded +$2/MWh, sold below −$2/MWh and skipped the remaining hours.</p>
      <h3>87-day historical replay</h3>
      <p class="data-note">Oct 1 – Dec 26, 2026 · 261 hourly decisions · Cumulative net P&amp;L in USD</p>
      <div id="replay"></div>
      ${table(["Rule","Net USD","Sharpe","Max DD"],[["Wind + solar","−201.74","−0.098","241.91"],["Medians only","−239.98","−0.169","265.85"],["Price only","−667.11","−0.380","669.24"],["Always buy","+80.70","0.027","344.89"]])}
      <p class="data-note">Simulated full fills at $1 per traded MWh. Daily Sharpe includes idle days and is unannualized. Max DD measures the largest decline in end-of-day equity in USD.</p>
      <h3>Stochastic scenario display</h3>
      <p>The homepage uses the recorded weather-model forecasts and earlier errors to generate 128 possible spread trajectories. A within-day mean-reverting residual is combined with occasional shocks sampled from the largest historical errors. Fit: Oct 1–Nov 29; display: Nov 30–Dec 26 (three delivery hours per day, 2026). The dashed line tracks what happened. The shaded range covers the middle 80% of simulations at each hour. Its coverage on new data remains untested.</p>
      <p class="math">ε<sub>t</sub> = με + φ(ε<sub>t−1</sub> − με) + σZ<sub>t</sub> + J<sub>t</sub></p>
      <h3>What failed</h3>
      <p>Even before costs, the weather model lost $32.74. Its 169 trades added $169 in assumed fees. Across 5,000 resamples of seven-day blocks, the middle 95% of daily Sharpe estimates ran from −0.313 to +0.097. One season and potentially revised data leave the edge uncertain.</p>
      <div class="paper-links">${link(notes+'ercot.ipynb','Notebook','notebook')}${link(aether+'/tree/main/ercot','Source & data')}${link("https://jxs-aether.vercel.app/#ercot","AETHER report","book")}</div>`
    },
    toronto:{
      title:"Electricity price tail risk & FPGA inference",
      body:`<p class="lede">Toronto’s evening power spreads broke the three-sigma upper threshold nine times in 360 hours. A normal distribution fitted to those prices would put the count below one.</p>
      <h3>A one-hour exposure</h3>
      <p>For the Toronto virtual zone, I averaged the twelve five-minute real-time prices in each hour and subtracted the day-ahead price. Across 90 days the median spread was −9.42 CAD/MWh. On October 25, the hour ending at 18:00 reached +338.05 CAD/MWh.</p>
      <p class="math">x<sub>h</sub> = (1/12) ∑<sub>i</sub> P<sup>RT</sup><sub>h,i</sub> − P<sup>DA</sup><sub>h</sub></p>
      <h3>Where the normal fit breaks down</h3>
      <p class="data-note">Sep 24 – Dec 22, 2026 · 360 hours · HE17–20 EST · Spread in CAD/MWh</p>
      <div id="distribution"></div>
      <label class="tune">Threshold <input id="threshold" type="range" min="1" max="4" step=".1" value="3"><output for="threshold" id="z"></output></label>
      <div aria-live="polite" id="exceedances"></div>
      <p>At the three-sigma cutoff, the nine extreme hours fell on eight dates. Removing the six hours with flagged prices and refitting the distribution left all nine in the tail.</p>
      <h3>A missed spike</h3>
      <p>In a separate 27-day AETHER replay, my nearest-neighbor and hidden Markov models forecast −6.26 CAD/MWh for the hour ending at 19:00 on December 15. The actual spread was +85.26. The simulated sale lost CAD 86.26 after costs. The LSTM skipped that hour.</p>
      <p>I also tested a fixed-point version for the Tang Nano 9K FPGA. Its simulation matched all 108 decisions made by the original blend. Physical board testing is still pending.</p>
      <h3>Stochastic scenario display</h3>
      <p>For each simulated day, the chart samples low or high grid pressure using the probability recorded by AETHER’s HMM. The baseline averages that state’s estimated spread with the LC forecast. Mean-reverting residual noise and empirical price shocks are calibrated against the first ten days of replay errors (Nov 26–Dec 5); the chart displays the remaining 17 days (Dec 6–22, 2026). It covers four evening hours per day, with a fresh residual draw each day. The shaded range covers the middle 80% of simulations at each hour. Its coverage on new data remains untested.</p>
      <p class="math">ΔP<sub>t</sub> = ½(LC<sub>t</sub> + μ<sub>z,t</sub>) + ε<sub>t</sub></p>
      <h3>Limits of the comparison</h3>
      <p>The same observations set the threshold and measure the exceedances. Adjacent hours can share one grid shock. To test forecasting value, I would fit each hour separately using earlier dates and score the next month without changing the threshold.</p>
      <div class="paper-links">${link(notes+'toronto.ipynb','Notebook','notebook')}${link(aether+'/tree/main/data','IESO data')}${link(aether+"/tree/main/hardware","FPGA")}${link("https://jxs-aether.vercel.app/#toronto","Toronto replay","book")}</div>`
    },
    kairos:{
      title:"Regime filters for intraday signals",
      body:`<p class="lede">When a smoothed price turns, should an options strategy act immediately? KAIROS tests whether nearby historical patterns and the current return regime support that change on the same bar.</p>
      <h3>Detect a turn</h3>
      <p>On the underlying price series, I estimate the trend with a weighted average of current and earlier prices. A change in direction creates a candidate signal. A separate approximate neighbor classifier compares indicators with historical observations and votes on direction.</p>
      <p class="math">m̂<sub>t</sub> = ∑<sub>i</sub> w<sub>i</sub> P<sub>t−i</sub> / ∑<sub>i</sub> w<sub>i</sub></p>
      <h3>Estimate the regime</h3>
      <p>I scale each price change by the previous bar’s average true range (ATR). A three-state Gaussian hidden Markov model fits earlier returns, then updates state probabilities as each new return arrives. A blocked signal expires on that bar.</p>
      ${table(["V5 default","Value"],[["Rolling sample","300 observations"],["Refit interval","100 observations"],["Minimum probability","55%"],["Persistence","2 bars"],["Directional mean","At least 0.05 ATR in direction"]])}
      <h3>Regime simulation</h3>
      <p>The homepage simulates 128 synthetic intraday paths with persistent bear, neutral and bull states. Gaussian returns drive an indexed price series; each new return updates the forward-filtered HMM probabilities for the highlighted path. I chose illustrative parameters to show how the filter reacts as returns change. The probabilities describe the three regimes and say nothing about the odds of a profitable option trade.</p>
      <h3>What the tests cover</h3>
      <p>Nine Python tests passed for the reference regime model. They check the state probabilities against exact calculations on small examples, exclude the current bar from refits and verify that later bars leave earlier outputs unchanged.</p>
      <p>A 55% state probability describes a return cluster. To measure the odds of a profitable option trade, I would compare the same signals with and without the filter, using timestamped option bid and ask quotes and the same exit rules. The Python tests only check model logic.</p>
      <div class="paper-links">${link(kairos+"/blob/main/KAIROS_LC_Swing_Engine_V5_JXS_918.pine","V5 source")}${link(kairos+"/blob/739b65128d5acb59cbd0d0941d344048ccbc1fb7/tests/test_kairos_v41_regimes.py","Reference tests")}${link(kairos,"Method notes","book")}</div>`
    },
    argus:{
      title:"Tracing option signals to broker fills",
      body:`<p class="lede">A TradingView alert can reach a server even when no order fills. I built ARGUS to trace a KAIROS signal through each step of a same-day options paper trade.</p>
      <h3>Keep each event separate</h3>
      <p>The gateway validates the alert and writes it to a SQLite log. A supervised worker checks the signal’s age, the trading session, the contract and the premium limit. The dashboard records the broker’s response separately from the original intent.</p>
      ${table(["Event","What it establishes"],[["Alert logged","Signal received"],["Preflight passed","Eligible for submission"],["Order acknowledged","Broker received order"],["Fill confirmed","Executed price and quantity"]])}
      <h3>Reconcile the position</h3>
      <p>The useful quantity is the gap between what the broker reports and the signed sum of confirmed fills since the starting position. A partial fill changes the expected position by the filled quantity alone.</p>
      <p class="math">Δq = q<sub>broker</sub> − (q<sub>start</sub> + ∑<sub>i</sub> q<sub>fill,i</sub>)</p>
      <p>Suppose an order for five contracts fills two. The expected change is two. If the worker loses the acknowledgement, sending another five could duplicate the exposure. An uncertain order outcome calls for broker reconciliation before retrying.</p>
      <h3>Failure cases</h3>
      <p>The supervisor tests cover duplicate worker locks, disarmed starts and unexpected exits. Automated execution runs in Alpaca’s paper environment. A paper fill cannot establish the queue position, slippage or available size of a live order.</p>
      <div class="paper-links">${link(argus,"Repository")}${link(argus+"/blob/main/tests/test_paper_supervisor.py","Supervisor tests")}${link(argus+"/blob/main/README_AION_TV_WEBHOOK.md","Signal path","book")}</div>`
    }
  };
  function redraw(){
    const w=Math.max(255,Math.round($("#paper p").clientWidth));
    if($("#replay"))$("#replay").innerHTML=replay(w);
    if(!$("#distribution"))return;
    const z=Number($("#threshold").value), cut=mu+z*sd;
    const expected=spreads.length*survival(z), actual=spreads.filter(v=>v>cut).length;
    $("#z").textContent=z.toFixed(1)+"σ";
    $("#threshold").setAttribute("aria-valuetext",z.toFixed(1)+" standard deviations above the mean");
    $("#distribution").innerHTML=distribution(w,z);
    $("#exceedances").innerHTML=`<p class="metric">${actual} hours above ${cut.toFixed(2)} CAD/MWh</p><p class="data-note">The fitted normal distribution implies ${expected.toFixed(expected<.1?3:2)} hours above this threshold.</p>`;
  }
  const modal=$("#memo"), article=$("#paper"), originalTitle=document.title;
  function openFromURL(){
    const key=location.hash.split("/")[1];
    if(!location.hash.startsWith("#memo/")||!Object.hasOwn(papers,key)){
      if(modal.open)modal.close();
      document.title=originalTitle;
      return;
    }
    const info=papers[key];
    $("#memo-label").innerHTML=$('[data-plot="'+key+'"]').closest(".study").querySelector(".tag").innerHTML;
    article.innerHTML='<h2 id="memo-heading">'+info.title+'</h2>'+info.body;
    document.title=info.title+' — Sathwik Juttada';
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
    if($("#threshold"))$("#threshold").oninput=redraw;
    redraw();
  }
  $$(".study a[href^='#memo/'], #chart-caption, #surface a").forEach(a=>{
    a.addEventListener("click",e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      history.pushState({viaIndex:true},"",a.hash);
      openFromURL();
    });
  });
  function close(){
    if(history.state?.viaIndex){history.back();return}
    history.replaceState(null,"","#research");
    openFromURL();
    $("#research").scrollIntoView({behavior:"instant"});
  }
  modal.addEventListener("cancel",e=>{e.preventDefault();close()});
  $("#close").onclick=close;
  modal.addEventListener("click",e=>{
    const r=modal.getBoundingClientRect();
    if(e.target===modal && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))close();
  });
  window.addEventListener("resize",()=>{if(modal.open)redraw()});
  window.addEventListener("hashchange",openFromURL);
  openFromURL();
})();
