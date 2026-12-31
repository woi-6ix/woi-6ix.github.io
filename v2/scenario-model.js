/* Portfolio scenario models. AETHER inputs are frozen historical forecasts.
 * Residual stress scenarios are a separate illustrative model, not engine
 * forecasts, a confidence interval, or a new backtest. */
const scenarioModel = (() => {
  const N = 128;
  const mean = a => a.reduce((t,v)=>t+v,0)/a.length;
  const sorted = a => [...a].sort((a,b)=>a-b);
  const percentile = (a,q) => {
    const i=(a.length-1)*q, l=Math.floor(i), h=Math.ceil(i);
    return a[l]+(a[h]-a[l])*(i-l);
  };
  const median = a => percentile(sorted(a),.5);
  function rng(seed){
    let s=seed>>>0;
    const uniform=()=>{
      s=(Math.imul(1664525,s)+1013904223)>>>0;
      return (s+.5)/4294967296;
    };
    const normal=()=>Math.sqrt(-2*Math.log(uniform()))*Math.cos(2*Math.PI*uniform());
    return {uniform,normal};
  }
  function prepare(rows,kind) {
    const on=kind==="toronto";
    return rows.map(r=>({
      date:r[0],hour:r[1], forecast:r[on?6:2],actual:r[on?7:3],
      ...(on?{lc:r[2],low:r[3],high:r[4],p:r[5]}:{})
    }));
  }
  function fitResiduals(rows) {
    const errors=rows.map(r=>r.actual-r.forecast);
    const center=median(errors);
    const deviations=errors.map(v=>v-center);
    const scale=Math.max(.01,1.4826*median(deviations.map(Math.abs)));
    const cutoff=2.5*scale;
    const jumps=deviations.filter(v=>Math.abs(v)>cutoff);
    const pairs=[];
    for(let i=1;i<rows.length;i++){
      if(rows[i].date===rows[i-1].date &&
         rows[i].hour===rows[i-1].hour+1 &&
         Math.abs(deviations[i-1])<=cutoff && Math.abs(deviations[i])<=cutoff)
        pairs.push([deviations[i-1],deviations[i]]);
    }
    // Fit an AR(1) on central within-day residuals, enforcing mean reversion.
    const denom=pairs.reduce((s,[a])=>s+a*a,0);
    const phi=Math.max(0,Math.min(.95,denom>0?pairs.reduce((s,[a,b])=>s+a*b,0)/denom:0));
    const innovations=pairs.map(([a,b])=>b-phi*a);
    const sigma=Math.max(.01,innovations.length>=3?
        Math.sqrt(mean(innovations.map(v=>v*v))):scale*Math.sqrt(1-phi*phi));
    return {center,scale,cutoff,jumps,rate:jumps.length/errors.length,phi,sigma,
            calibrationHours:rows.length,calibrationDays:new Set(rows.map(r=>r.date)).size,
            from:rows[0].date,through:rows.at(-1).date};
  }
  function powerScenarios(kind,data,seed) {
    const on=kind==="toronto";
    // Toronto: first 10 days. ERCOT: first 60 days. The displayed window
    // follows that calibration period. Evaluation prices never enter the fit.
    const split=on?40:180, rows=prepare(data[kind],kind);
    const calibration=rows.slice(0,split), points=rows.slice(split);
    const params=fitResiduals(calibration), random=rng(seed);
    const {center,phi,sigma,jumps,rate}=params;
    const stationary=sigma/Math.sqrt(1-phi*phi);
    const paths=Array.from({length:N},()=>{
      let lastDate="", high=false, previous=0;
      return points.map(r=>{
        const newDay=r.date!==lastDate;
        if(newDay){
          lastDate=r.date;
          // One pressure-state draw per delivery date using the published
          // filtered AETHER probability, not a refitted HMM in the browser.
          high=on&&random.uniform()<r.p;
        }
        const baseline=on ? .5*(r.lc+(high?r.high:r.low)) : r.forecast;
        const jump=jumps.length&&random.uniform()<rate?jumps[Math.floor(random.uniform()*jumps.length)]:0;
        previous=(newDay?stationary*random.normal():phi*previous+sigma*random.normal())+jump;
        return baseline+center+previous;
      });
    });
    return {kind,points,paths,params,forecast:points.map(r=>r.forecast),
      actual:points.map(r=>r.actual),strip:on?points.map(r=>r.p):null,
      unit:on?"CAD/MWh":"USD/MWh"};
  }
  const hmm = {
    // Illustrative parameters, not fitted to real SPY or QQQ prices.
    means:[-.45,0,.45], deviations:[.70,.28,.70],
    transition:[[.94,.045,.015],[.04,.92,.04],[.015,.045,.94]],
    prior:[1/3,1/3,1/3]
  };
  function forward(observation,prior,model=hmm) {
    const logWeights=model.means.map((m,j)=>{
      const sd=model.deviations[j];
      const pred=prior.reduce((sum,p,i)=>sum+p*model.transition[i][j],0);
      return Math.log(Math.max(pred,1e-100))-Math.log(sd)-.5*((observation-m)/sd)**2;
    });
    const largest=Math.max(...logWeights);
    const weights=logWeights.map(v=>Math.exp(v-largest)), total=weights.reduce((a,b)=>a+b,0);
    return weights.map(v=>v/total);
  }
  function category(weights,u) {
    let cumulative=0;
    for(let i=0;i<weights.length;i++)if(u<(cumulative+=weights[i]))return i;
    return weights.length-1;
  }
  function kairosScenarios(seed) {
    const random=rng(seed), steps=80;
    const traces=Array.from({length:N},()=>{
      let state=category(hmm.prior,random.uniform()), posterior=[...hmm.prior], price=100;
      const values=[price], posteriors=[posterior];
      for(let t=1;t<=steps;t++){
        state=category(hmm.transition[state],random.uniform());
        const obs=hmm.means[state]+hmm.deviations[state]*random.normal();
        posterior=forward(obs,posterior);
        price*=Math.exp(.002*obs);
        values.push(price);
        posteriors.push(posterior);
      }
      return {values,posteriors};
    });
    // Select by draw order, independent of the terminal return.
    const representative=traces[0];
    return {kind:"kairos",paths:traces.map(r=>r.values),
      points:Array.from({length:steps+1},(_,i)=>({bar:i})),
      trace:representative.values, posterior:representative.posteriors,
      unit:"index (100 = start)"};
  }
  function bands(paths) {
    return paths[0].map((_,i)=>{
      const values=sorted(paths.map(p=>p[i]));
      return [.1,.5,.9].map(q=>percentile(values,q));
    });
  }
  function simulate(kind,data,seed) {
    const result=kind==="kairos"?kairosScenarios(seed):powerScenarios(kind,data,seed);
    return {...result,bands:bands(result.paths)};
  }
  return {N,simulate,fitResiduals,forward,hmm,percentile};
})();
if (typeof module !== "undefined") module.exports = scenarioModel;
