/* Stochastic process demonstration. No market data enters these paths.
   All three views use the same standard normal increments until resampled. */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const plot = $("#simulation"), ctx = plot.getContext("2d");
  const base = document.createElement("canvas"), pen = base.getContext("2d");
  const model = $("#model"), motion = $("#motion"), tip = $(".probe");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const N = 128, T = 252, dt = 1/T, start = 100;
  const equations = {
    gbm: "dS<sub>t</sub> = μS<sub>t</sub> dt + σS<sub>t</sub> dW<sub>t</sub>",
    ou: "dX<sub>t</sub> = θ (μ − X<sub>t</sub>) dt + σ dW<sub>t</sub>",
    bridge: "X<sub>t</sub> = 100 + 28(W<sub>t</sub> − tW<sub>1</sub>)"
  };
  const parameters = {
    gbm: "S₀ = 100, μ = 0.04, σ = 0.18",
    ou: "X₀ = 100, θ = 4, μ = 100, σ = 28",
    bridge: "100 + 28 Bₜ, fixed endpoints"
  };
  let seed = 2197, paths, featured, lo, hi, step, x, y, width, height, right, bottom;
  let active = !reduced.matches, visible = false, frame = 0, last = 0, elapsed = 0, at = null;
  function gaussianStream(s) {
    // A fixed first draw makes the demonstration repeatable.
    function uniform() {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return (s + .5) / 4294967296;
    }
    return () => Math.sqrt(-2*Math.log(uniform())) * Math.cos(2*Math.PI*uniform());
  }
  function simulate() {
    const normal = gaussianStream(seed), process = model.value;
    const reversion = Math.exp(-4*dt), sd = 28*Math.sqrt((1-reversion*reversion)/8);
    paths = Array.from({length:N}, () => {
      const p = [start];
      for(let k=1;k<=T;k++){
        const z = normal(), prev = p[k-1];
        if(process === "gbm") p.push(prev*Math.exp((.04-.18**2/2)*dt + .18*Math.sqrt(dt)*z));
        else if(process === "ou") p.push(100 + (prev-100)*reversion + sd*z);
        else p.push(prev+28*Math.sqrt(dt)*z);
      }
      if(process === "bridge"){
        const drift = p[T]-start;
        for(let k=1;k<=T;k++) p[k] -= drift*k/T;
      }
      return p;
    });
    const sortAt = process === "bridge" ? T/2 : T;
    paths.sort((a,b) => a[sortAt]-b[sortAt]);
    const min = Math.min(...paths.map(p=>Math.min(...p))), max = Math.max(...paths.map(p=>Math.max(...p)));
    step = max-min > 82 ? 20 : 10;
    lo = Math.floor((min-1)/step)*step;
    hi = Math.ceil((max+1)/step)*step;
    featured = [1,20,43,72,99,119,126].map(i=>paths[i]);
    const name = model.selectedOptions[0].textContent;
    $("#model-name").textContent = name;
    $("#equation").innerHTML = equations[process];
    plot.setAttribute("aria-label", name + ". 128 simulated paths over 252 days. "+parameters[process]);
    $(".model").title = "Change model · " + parameters[process];
    $("#announcer").textContent = name + ". Simulated 128 paths. " + parameters[process];
    clearProbe();
    render();
  }
  function line(c, p, begin, end, color, thickness) {
    c.strokeStyle = color; c.lineWidth = thickness;
    c.beginPath();
    for(let j=begin;j<=end;j++) c.lineTo(x(j),y(p[j]));
    c.stroke();
  }
  function dot(c, px, py, r, fill, glow=0) {
    if(glow){c.shadowColor="#69efa4"; c.shadowBlur=glow}
    c.fillStyle=fill;c.beginPath();c.arc(px,py,r,0,Math.PI*2);c.fill();
    c.shadowBlur=0;
  }
  function render() {
    const dpr = Math.min(devicePixelRatio || 1,2);
    width=plot.clientWidth; height=plot.clientHeight;
    if(width<2 || !paths) return;
    for(const sheet of [base,plot]){
      sheet.width=Math.round(width*dpr);sheet.height=Math.round(height*dpr);
    }
    pen.setTransform(dpr,0,0,dpr,0,0);ctx.setTransform(dpr,0,0,dpr,0,0);
    const left = 14, top = 11, tight=width<450;
    right=width-(tight?36:43);bottom=height-27;
    x = j=> left+(right-left)*j/T;
    y = v=> top+(hi-v)/(hi-lo)*(bottom-top);
    pen.font='12px DM, monospace';
    pen.textBaseline="middle";
    pen.setLineDash([2,4]);
    pen.lineWidth=1;
    pen.textAlign="right";
    for(let j=lo;j<=hi;j+=step) {
      pen.strokeStyle=j===100?"#3a4b40":"#202a23";
      pen.beginPath();pen.moveTo(left,y(j));pen.lineTo(right,y(j));pen.stroke();
      pen.fillStyle=j===100?"#a6bfae":"#839188";
      pen.fillText(j,width-2,y(j));
    }
    for(let j=0;j<=T;j+=63) {
      pen.strokeStyle="#232d26";
      pen.beginPath();pen.moveTo(x(j),top);pen.lineTo(x(j),bottom);pen.stroke();
      pen.fillStyle="#89948c";pen.textAlign="center";
      pen.fillText(j===252?"252d":j,x(j),height-7);
    }
    pen.setLineDash([]);
    pen.lineJoin="round";
    const tints = ["#62f79b39","#7ff6ad35","#8fffc43a","#54eb9b33","#5be59842","#78dba536"];
    for(let i=0;i<N;i++){
      const p=paths[i];
      line(pen,p,0,T,tints[i%tints.length],tight?.72:.83);
      if(model.value!=="bridge")dot(pen,right,y(p[T]),1.06,"#76fba775");
    }
    featured.forEach((p,i)=>{
      const strong = i===5 || i===1;
      const color = strong?"#adffcbf5":i===3?"#6aff9dbd":"#75f1a49c";
      line(pen,p,0,T,color,strong?1.35:1.04);
      dot(pen,right,y(p[T]),strong?2.9:1.9,strong?"#c6ffda":"#76e79f",strong?7:0);
    });
    dot(pen,left,y(start),7,"#8dffc026");
    dot(pen,left,y(start),3.55,"#bcffd2",9);
    draw();
  }
  function quantiles(k){
    const a=paths.map(p=>p[k]).sort((a,b)=>a-b);
    return [.1,.5,.9].map(q=>{
      const n=(a.length-1)*q, i=Math.floor(n);
      return a[i]+(a[i+1]-a[i])*(n-i);
    });
  }
  function draw(){
    if(!x || !width)return;
    ctx.clearRect(0,0,width,height);
    ctx.drawImage(base,0,0,width,height);
    if(at!==null){
      const px=x(at), marks=quantiles(at);
      ctx.strokeStyle="#b4ecc498";ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(px,10);ctx.lineTo(px,bottom);ctx.stroke();
      for(const v of marks)dot(ctx,px,y(v),3.5,"#d5ffdf",5);
      return;
    }
    if(!active)return;
    featured.forEach((p,i)=>{
      const t=(elapsed/(12200+i*630)+.136*i+.047)%1, j=Math.floor(t*T), weight=t*T-j;
      const py=y(p[j]*(1-weight)+p[j+1]*weight);
      line(ctx,p,Math.max(0,j-8),j,"#b1ffc99f",1.35);
      dot(ctx,x(t*T),py,2.35,"#e1ffe6",8);
    });
  }
  function tick(now){
    if(now-last>33){
      elapsed+=Math.min(now-last,80);last=now;draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    last=performance.now();
    if(active && visible && at===null && !document.hidden) frame=requestAnimationFrame(tick);
  }
  function setMotion(go){
    active=go;
    motion.querySelector('use').setAttribute("href",go?"#pause":"#play");
    motion.title=go?"Pause animation":"Play animation";
    motion.setAttribute("aria-label",motion.title);
    draw();sync();
  }
  function probe(k){
    if(k===at) return;
    at=k;sync();draw();
    const [l,m,h]=quantiles(at);
    const values = "Day "+k+" · simulated\nP90   "+h.toFixed(2)+"\nP50   "+m.toFixed(2)+"\nP10   "+l.toFixed(2);
    tip.textContent=values;tip.hidden=false;
    const px=x(at), w=tip.offsetWidth;
    tip.style.left=Math.max(0,Math.min(width-w,px+w+13<width?px+13:px-w-13))+"px";
    if(document.activeElement===plot)$("#announcer").textContent=values;
  }
  function clearProbe(){at=null;tip.hidden=true;sync();draw()}
  function inspect(e){
    const px=e.clientX-plot.getBoundingClientRect().left;
    probe(Math.round(Math.max(0,Math.min(1,(px-x(0))/(right-x(0))))*T));
  }
  plot.addEventListener("pointermove",inspect);
  plot.addEventListener("pointerdown",inspect);
  plot.addEventListener("pointerleave",e=>{if(e.pointerType!=="touch")clearProbe()});
  plot.addEventListener("pointercancel",clearProbe);
  plot.addEventListener("blur",clearProbe);
  document.addEventListener("pointerdown",e=>{if(e.target!==plot&&at!==null)clearProbe()});
  plot.addEventListener("keydown",e=>{
    if(e.key==="Escape")return clearProbe();
    const k=at??126;
    const amount=e.shiftKey?21:1;
    const target={ArrowLeft:k-amount,ArrowRight:k+amount,Home:0,End:T}[e.key];
    if(target===undefined)return;
    e.preventDefault();probe(Math.max(0,Math.min(T,target)));
  });
  motion.onclick=()=>setMotion(!active);
  $("#resample").onclick=()=>{seed=(seed+7253)>>>0;simulate()};
  model.onchange=simulate;
  reduced.addEventListener("change",e=>setMotion(!e.matches));
  new ResizeObserver(()=>{clearProbe();render()}).observe(plot);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(plot);
  document.addEventListener("visibilitychange",sync);
  simulate();setMotion(active);
  document.fonts.ready.then(render);
})();
