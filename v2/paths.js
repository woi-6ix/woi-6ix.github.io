/* Presentation and accessible controls for the project-specific scenario models. */
(() => {
  "use strict";
  const $=s=>document.querySelector(s);
  const plot=$("#simulation"), ctx=plot.getContext("2d");
  const base=document.createElement("canvas"), pen=base.getContext("2d");
  const model=$("#model"), motion=$("#motion"), tip=$(".probe");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const configs={
    toronto:{
      label:"AETHER · Toronto", title:"Toronto · Real-time − day-ahead",
      desc:"LC + HMM scenario replay", sheet:"AETHER’s recorded LC + HMM forecasts, pressure probabilities and price spreads. Earlier errors from Nov 26–Dec 5 drive simulations for four evening hours each day from Dec 6–22, 2026. Simulated errors mean-revert within a day with occasional empirical shocks.",
      equation:"ΔP<sub>t</sub> = ½(LC<sub>t</sub> + μ<sub>z,t</sub>) + ε<sub>t</sub>",
      legend:"HMM · high pressure",source:"Mean reversion + jumps",ref:"#memo/toronto"
    },
    ercot:{
      label:"AETHER · ERCOT",title:"ERCOT West · Real-time − day-ahead",
      desc:"Weather-driven scenario replay",sheet:"AETHER’s wind and solar LC forecasts and historical price spreads. Earlier errors from Oct 1–Nov 29 drive simulations for three hours each day from Nov 30 to Dec 26, 2026. Simulated errors mean-revert within a day with occasional empirical shocks.",
      equation:"ΔP<sub>t</sub> = LC<sub>t</sub>(wind, solar, P) + ε<sub>t</sub>",
      source:"Mean reversion + jumps",ref:"#memo/ercot"
    },
    kairos:{
      label:"KAIROS · HMM",title:"Synthetic intraday regime paths",
      desc:"3-state Gaussian HMM",sheet:"A synthetic illustration of KAIROS’s Gaussian HMM forward-filtering method. It uses fixed illustrative return parameters, with no historical market data, trade signals or strategy returns.",
      equation:"α<sub>t,j</sub> ∝ p(r<sub>t</sub> | z<sub>t</sub>=j) ∑<sub>i</sub> α<sub>t−1,i</sub> A<sub>ij</sub>",
      legend:"Bear · Flat · Bull",source:"Synthetic returns",ref:"#memo/kairos"
    }
  };
  const colors={forecast:"#d2d9d4",low:"#344b3e",neutral:"#657b6d",high:"#91eaa9"};
  const N=scenarioModel.N;
  let result, cfg, featured, width,height,right,bottom,top,stripY,stripH,lo,hi,step,x,y,T;
  let seed=2197,active=!reduced.matches,visible=false,frame=0,last=0,elapsed=0,at=null;
  function signed(v,dec=1){return (v<0?"−":"")+Math.abs(v).toFixed(dec)}
  function dateLabel(str){const d=new Date(str+"T12:00:00Z");return d.toLocaleDateString("en-US",{month:"short",day:"numeric",timeZone:"UTC"})}
  function simulate() {
    const kind=model.value;
    cfg=configs[kind];
    result=scenarioModel.simulate(kind,scenarioData,seed);
    T=result.points.length-1;
    // Choose sample paths by terminal rank so individual trajectories are
    // visible. The shaded band uses quantiles of all 128 independent paths.
    const ranked=[...result.paths].sort((a,b)=>a[T]-b[T]);
    featured=[.05,.18,.36,.58,.77,.94].map(q=>ranked[Math.round(q*(N-1))]);
    if(kind==="kairos")featured=[result.trace,...featured.slice(1)];
    const values=[...result.paths.flat(),...(result.actual||[]),...(result.forecast||[])];
    const min=Math.min(...values),max=Math.max(...values), span=Math.max(1,max-min);
    const raw=span/5.6, magnitude=10**Math.floor(Math.log10(raw));
    step=([1,2,2.5,5,10].find(v=>v*magnitude>=raw)||10)*magnitude;
    lo=min-.038*span; hi=max+.045*span;
    $("#model-name").textContent=cfg.label;
    $("#chart-title").textContent=cfg.title;
    $("#chart-meta").textContent=kind==="kairos"?"Indexed price · 80 synthetic bars":kind==="toronto"?"CAD/MWh · HE17–20 EST · Dec 2026":"USD/MWh · HE13–15 CT · 2026";
    $("#equation").innerHTML=cfg.equation;
    $("#chart-caption").textContent=cfg.source;
    $("#chart-caption").title=cfg.sheet;
    $("#chart-caption").href=cfg.ref;
    $("#strip-label").textContent=cfg.legend||"";
    $("#strip-label").classList.toggle("regimes",kind==="kairos");
    if(kind==="kairos") $("#strip-label").innerHTML="<span>Bear</span><span>Flat</span><span>Bull</span>";
    $("#chart-caption").setAttribute("aria-label","Read "+cfg.label+" memo · "+cfg.source);
    $(".sim-detail").textContent=N+" simulations";
    $("#strip-label").hidden=!cfg.legend;
    $("#actual-key").hidden=!result.actual;
    $("#forecast-key").textContent=result.forecast?"Forecast":"Selected path";
    $("#graphHelp").textContent=cfg.sheet+" Hover, tap, or use the left and right arrow keys to inspect hours and P10, P50, P90. Use the model menu to switch and resample to generate another scenario.";
    plot.setAttribute("aria-label",cfg.title+", "+N+" simulated paths. "+cfg.sheet);
    $(".model").title="Change project simulation";
    $("#announcer").textContent=cfg.title+". "+cfg.desc+". "+N+" simulated paths.";
    at=null;tip.hidden=true;elapsed=0;render();sync();
  }
  function line(c,p,begin,end,color,thickness){
    c.strokeStyle=color;c.lineWidth=thickness;c.beginPath();
    for(let j=begin;j<=end;j++)c.lineTo(x(j),y(p[j]));
    c.stroke();
  }
  function dot(c,px,py,r,fill,glow=0){
    if(glow){c.shadowColor="#79efa1";c.shadowBlur=glow}
    c.fillStyle=fill;c.beginPath();c.arc(px,py,r,0,Math.PI*2);c.fill();c.shadowBlur=0;
  }
  function band(){
    pen.fillStyle="#78f6a918";pen.beginPath();
    result.bands.forEach((b,i)=>pen.lineTo(x(i),y(b[2])));
    for(let i=T;i>=0;i--)pen.lineTo(x(i),y(result.bands[i][0]));
    pen.closePath();pen.fill();
  }
  function strip(){
    if(!result.strip&&!result.posterior)return;
    const w=(right-x(0))/T;
    for(let i=0;i<=T;i++){
      const a=Math.max(x(0),x(i)-w/2),b=Math.min(right,x(i)+w/2),dx=b-a+.1;
      if(result.strip){
        const p=result.strip[i];
        pen.fillStyle="#23402d";pen.fillRect(a,stripY,dx,stripH);
        pen.fillStyle="#8df5af";pen.globalAlpha=.22+.63*p;
        pen.fillRect(a,stripY+stripH*(1-p),dx,stripH*p);pen.globalAlpha=1;
      }else{
        const post=result.posterior[i];
        let h=0;
        for(const [k,c] of [[0,colors.low],[1,colors.neutral],[2,colors.high]]){
          const sh=post[k]*stripH;
          pen.fillStyle=c;pen.fillRect(a,stripY+stripH-h-sh,dx,sh);h+=sh;
        }
      }
    }
  }
  function render() {
    if(!result)return;
    const dpr=Math.min(devicePixelRatio||1,2);
    width=plot.clientWidth;height=plot.clientHeight;if(width<2||height<2)return;
    for(const canvas of [base,plot]){canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr)}
    pen.setTransform(dpr,0,0,dpr,0,0);ctx.setTransform(dpr,0,0,dpr,0,0);
    const tight=width<450,left=12;right=width-(tight?34:42);
    top=9;stripH=result.posterior?17:9;
    bottom=height-27-(result.strip||result.posterior?stripH+9:0);
    stripY=bottom+7;
    x=i=>left+(right-left)*i/T;
    y=v=>top+(hi-v)/(hi-lo)*(bottom-top);
    pen.font=(tight?11:12)+"px DM, monospace";
    pen.textBaseline="middle";pen.textAlign="right";pen.lineWidth=1;
    for(let v=Math.ceil(lo/step)*step;v<=hi+1e-8;v+=step){
      pen.strokeStyle=Math.abs(v)<1e-6?"#4a6252":"#252d28";
      pen.setLineDash(Math.abs(v)<1e-6?[]:[2,4]);pen.beginPath();
      pen.moveTo(left,y(v));pen.lineTo(right,y(v));pen.stroke();
      pen.fillStyle="#84948a";pen.fillText(signed(v,step%1?1:0),width-1,y(v));
    }
    const ticks=[];
    const maxTicks=tight?3:5;
    if(result.kind==="kairos"){
      for(let i=0;i<maxTicks;i++){const k=Math.round(T*i/(maxTicks-1));ticks.push([k,k===T?k+" bars":String(k)])}
    }else{
      const dayStarts=result.points.map((r,i)=>i===0||r.date!==result.points[i-1].date?i:null).filter(i=>i!==null);
      for(let j=0;j<maxTicks;j++){const i=j===maxTicks-1?T:dayStarts[Math.round((dayStarts.length-1)*j/(maxTicks-1))];ticks.push([i,dateLabel(result.points[i].date)])}
    }
    for(const [i,label] of ticks){
      pen.strokeStyle="#26342a";pen.setLineDash([2,4]);pen.beginPath();pen.moveTo(x(i),top);pen.lineTo(x(i),bottom);pen.stroke();
      pen.textAlign=i===0?"left":i===T?"right":"center";pen.fillStyle="#89948c";
      pen.fillText(label,x(i),height-6);
    }
    pen.setLineDash([]);pen.lineJoin="round";
    band();
    // Faint individual paths remain visible behind the brighter model lines.
    for(const p of result.paths)line(pen,p,0,T,"#72dca308",.75);
    for(const p of featured)line(pen,p,0,T,"#7efcaf55",1);
    line(pen,result.bands.map(b=>b[1]),0,T,"#8df6aff0",1.7);
    if(result.actual){
      line(pen,result.forecast,0,T,colors.forecast,1.15);
      pen.setLineDash([3,3]);line(pen,result.actual,0,T,"#f5faf5e0",1.4);pen.setLineDash([]);
      const peak=result.actual.indexOf(Math.max(...result.actual));
      const px=x(peak),py=y(result.actual[peak]);
      dot(pen,px,py,3,"#f4fff8",5);
      if(result.kind==="toronto"&&py>top+32){
        const txt="Observed +"+signed(result.actual[peak],2);
        pen.textAlign="center";pen.fillStyle="#dcebe2";pen.strokeStyle="#84948a";
        pen.beginPath();pen.moveTo(px,py-6);pen.lineTo(px,py-19);pen.stroke();
        pen.fillText(txt,px,py-28);
      }
    }else line(pen,result.trace,0,T,"#edf8f0ca",1.3);
    strip();
    draw();
  }
  function draw(){
    if(!x||!width)return;
    ctx.clearRect(0,0,width,height);ctx.drawImage(base,0,0,width,height);
    if(at!==null){
      const px=x(at), p=result.points[at], marks=result.bands[at];
      ctx.strokeStyle="#b6dfc585";ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(px,top);ctx.lineTo(px,bottom);ctx.stroke();
      for(const v of marks)dot(ctx,px,y(v),3.1,"#bdffcf",5);
      if(result.forecast)dot(ctx,px,y(p.forecast),3.2,"#f4f6f4");
      if(result.actual)dot(ctx,px,y(p.actual),3.2,"#c8d6ce");
      return;
    }
    if(!active)return;
    // Animate a restrained scan over the already estimated paths.
    const t=(elapsed/13500)%1, j=Math.min(T-1,Math.floor(t*T)), f=t*T-j;
    const px=x(t*T);
    ctx.strokeStyle="#8af3a943";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(px,top);ctx.lineTo(px,bottom);ctx.stroke();
    featured.forEach((p,i)=>{
      const py=y(p[j]*(1-f)+p[j+1]*f);
      const begin=Math.max(0,j-3);
      ctx.strokeStyle="#aaffc681";ctx.lineWidth=1.35;ctx.lineJoin="round";
      ctx.beginPath();ctx.moveTo(x(begin),y(p[begin]));
      for(let m=begin+1;m<=j;m++)ctx.lineTo(x(m),y(p[m]));
      ctx.lineTo(px,py);ctx.stroke();
      dot(ctx,px,py,i%2===0?2.8:2.1,"#d0ffda",i%2===0?6:2);
    });
    dot(ctx,px,y(result.bands[j][1]*(1-f)+result.bands[j+1][1]*f),2.6,"#c7ffda",7);
  }
  function tick(now){if(now-last>33){elapsed+=Math.min(now-last,80);last=now;draw()}frame=requestAnimationFrame(tick)}
  function sync(){cancelAnimationFrame(frame);last=performance.now();if(active&&visible&&at===null&&!document.hidden)frame=requestAnimationFrame(tick)}
  function setMotion(go){
    active=go;motion.querySelector("use").setAttribute("href",go?"#pause":"#play");
    motion.title=go?"Pause animation":"Play animation";motion.setAttribute("aria-label",motion.title);draw();sync();
  }
  function probe(k){
    if(k===at)return;
    at=k;sync();draw();
    const [l,m,h]=result.bands[k],p=result.points[k];
    let lines;
    if(result.kind==="kairos"){
      const q=result.posterior[k];
      lines=["Bar "+k+" · simulated","P90      "+signed(h,2),"Median   "+signed(m,2),"P10      "+signed(l,2),"Bear "+Math.round(q[0]*100)+"% · Flat "+Math.round(q[1]*100)+"% · Bull "+Math.round(q[2]*100)+"%","Selected path "+signed(result.trace[k],2)];
    }else{
      lines=[dateLabel(p.date)+" · HE"+p.hour+" "+(result.kind==="toronto"?"EST":"CT"),result.unit,
        "P90      "+signed(h,2),"Median   "+signed(m,2),"P10      "+signed(l,2),
        "Forecast "+signed(p.forecast,2),"Observed "+signed(p.actual,2)];
      if(result.strip)lines.push("High pressure "+(100*p.p).toFixed(1)+"%");
    }
    const values=lines.join("\n");
    tip.textContent=values;tip.hidden=false;
    const px=x(k),w=tip.offsetWidth;
    tip.style.left=Math.max(0,Math.min(width-w,px+w+12<width?px+12:px-w-12))+"px";
    if(document.activeElement===plot)$("#announcer").textContent=values;
  }
  function clearProbe(){at=null;tip.hidden=true;sync();draw()}
  function inspect(e){if(!x)return;probe(Math.round(Math.max(0,Math.min(1,(e.clientX-plot.getBoundingClientRect().left-x(0))/(right-x(0))))*T))}
  plot.addEventListener("pointermove",inspect);plot.addEventListener("pointerdown",inspect);
  plot.addEventListener("pointerleave",e=>{if(e.pointerType!=="touch")clearProbe()});
  plot.addEventListener("pointercancel",clearProbe);plot.addEventListener("blur",clearProbe);
  document.addEventListener("pointerdown",e=>{if(e.target!==plot&&at!==null)clearProbe()});
  plot.addEventListener("keydown",e=>{
    if(e.key==="Escape")return clearProbe();
    const k=at??Math.round(T/2),amount=e.shiftKey?8:1;
    const next={ArrowLeft:k-amount,ArrowRight:k+amount,Home:0,End:T}[e.key];
    if(next===undefined)return;e.preventDefault();probe(Math.max(0,Math.min(T,next)));
  });
  motion.onclick=()=>setMotion(!active);
  $("#resample").onclick=()=>{seed=(seed+7253)>>>0;simulate()};
  model.onchange=simulate;
  reduced.addEventListener("change",e=>setMotion(!e.matches));
  new ResizeObserver(()=>{clearProbe();render()}).observe(plot);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(plot);
  document.addEventListener("visibilitychange",sync);
  simulate();setMotion(active);document.fonts.ready.then(render);
})();
