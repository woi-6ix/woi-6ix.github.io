/* Interactive model examples with synthetic data. No live market data or trained production models. */
(() => {
  function init(){
    const $=s=>document.querySelector(s),C=$('#model-canvas'),ctx=C.getContext('2d'),slider=$('#lab-slider');
    const palette=['#8bc1ce','#dbab72','#92be9d'],bg=['#2c4858','#4a3d2d','#2b4739'];
    let active='knn',point=[.52,.53],lastPanel=null;
    const settings={knn:5,kernel:10,hmm:78,lstm:3};
    const specs={
      knn:{desc:'K-nearest neighbors assigns a class by voting among nearby samples. Change k or move the query point. KAIROS uses a related approximate neighbor method with a logarithmic Lorentzian-style distance.',label:'Number of neighbors (k)',range:[1,9,2],caption:'Synthetic samples · Click or tap to move the query. Arrow keys work when focused.',project:'kairos',name:'KAIROS'},
      kernel:{desc:'A Gaussian kernel weights nearby observations more strongly. Adjust the bandwidth to see how a noisy series can be smoothed. KAIROS uses statistical kernel regression as a trend signal.',label:'Bandwidth',range:[2,25,1],caption:'Synthetic observations · Gaussian kernel estimate, for illustration.',project:'kairos',name:'KAIROS'},
      hmm:{desc:'A three-state Gaussian hidden Markov model estimates the likely market state from observed returns. Increase persistence to make transitions less likely. AETHER uses two states for grid pressure instead of the three shown here.',label:'State persistence',range:[40,95,1],caption:'Synthetic returns · Forward-filtered state probabilities with fixed example parameters.',project:'kairos',name:'KAIROS'},
      lstm:{desc:'An LSTM processes a sequence, carrying a hidden state and cell memory into the next time step. Explore the input window used by a conceptual forecasting network. AETHER compares its LSTM with LC and a two-state HMM for Toronto electricity prices.',label:'Input sequence length',range:[2,5,1],caption:'Architecture illustration · No trained network or actual forecast is shown.',project:'aether',name:'AETHER'}
    };
    const rng=s=>()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296};
    const rand=rng(918);
    const pts=Array.from({length:42},(_,i)=>{const c=i<21?0:1;return [Math.min(.94,Math.max(.06,(c?.64:.35)+(rand()+rand()-1)*.45)),Math.min(.94,Math.max(.06,(c?.65:.35)+(rand()+rand()-1)*.56)),c]});
    const series=Array.from({length:39},(_,i)=>.48+.24*Math.sin(i*.135-.6)+.13*Math.sin(i*.51)+.16*(rand()-.5));
    const obs=Array.from({length:36},(_,i)=> (i<9?.64:i<19?.03:i<29?-.64:.53)+(rand()-.5)*.77);
    function line(x,y,X,Y,col,width=1){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke()}
    function dot(x,y,r,col,stroke=null){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=col;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.1;ctx.stroke()}}
    function box(x,y,w,h,col,border,r=5){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=col;ctx.fill();if(border){ctx.strokeStyle=border;ctx.lineWidth=1;ctx.stroke()}}
    function text(str,x,y,size=12,col='#b6cbd2',align='left'){ctx.fillStyle=col;ctx.font='600 '+size+'px Jakarta,Arial,sans-serif';ctx.textAlign=align;ctx.fillText(str,x,y)}
    function plot(points,col,width){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke()}
    function base(w,h){
      const p={x:39,y:29,w:Math.max(100,w-57),h:Math.max(100,h-74)};
      for(let i=0;i<=4;i++){line(p.x,p.y+i*p.h/4,p.x+p.w,p.y+i*p.h/4,'#344c54');line(p.x+i*p.w/4,p.y,p.x+i*p.w/4,p.y+p.h,'#344c54')}
      line(p.x,p.y,p.x,p.y+p.h,'#68868e');line(p.x,p.y+p.h,p.x+p.w,p.y+p.h,'#68868e');
      return p;
    }
    // Keep model outputs fixed while moving highlights over a cached plot.
    const still=document.createElement('canvas');
    let highlight=null;
    C.drawMotion=t=>{
      if(!highlight||!still.width||C.width!==still.width||C.height!==still.height)return;
      ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(still,0,0);ctx.restore();
      if(document.body.classList.contains('paused'))return;
      ctx.save();ctx.shadowBlur=9;ctx.shadowColor='#8ee9d9';highlight(t);ctx.restore();
    };
    function tracer(x,y){dot(x,y,5,'#7fe0c7','#ffffff')}
    function draw(){
      const w=C.clientWidth,h=C.clientHeight;if(!w||!h)return;
      const d=Math.min(devicePixelRatio||1,2);C.width=Math.round(w*d);C.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);ctx.fillStyle='#172229';ctx.fillRect(0,0,w,h);ctx.lineJoin='round';ctx.lineCap='round';
      if(active==='knn'){
        const p=base(w,h);lastPanel=p;
        const [qx,qy]=point, q=[p.x+p.w*qx,p.y+p.h*(1-qy)];
        const neighbors=[...pts].sort((a,b)=>Math.hypot(a[0]-qx,a[1]-qy)-Math.hypot(b[0]-qx,b[1]-qy)).slice(0,settings.knn);
        highlight=t=>{
          neighbors.forEach(([a,b],i)=>{
            const u=(t*.55+i/neighbors.length)%1;
            dot(q[0]+(p.x+p.w*a-q[0])*u,q[1]+(p.y+p.h*(1-b)-q[1])*u,2.5,'#ecfff6');
          });
        };
        let votes=neighbors.filter(v=>v[2]===1).length;
        const a=neighbors.length-votes,b=votes, winner=b>a?1:0;
        for(const v of neighbors){
          const x=p.x+p.w*v[0],y=p.y+p.h*(1-v[1]);line(q[0],q[1],x,y,'#83a2ad',1.2);
          ctx.beginPath();ctx.arc(x,y,8,0,Math.PI*2);ctx.strokeStyle='#95bcc6';ctx.stroke();
        }
        pts.forEach(([x,y,k])=>dot(p.x+p.w*x,p.y+p.h*(1-y),4.5,palette[k],'#172229'));
        // Diamond distinguishes the query point.
        ctx.beginPath();ctx.moveTo(q[0],q[1]-8);ctx.lineTo(q[0]+8,q[1]);ctx.lineTo(q[0],q[1]+8);ctx.lineTo(q[0]-8,q[1]);ctx.closePath();ctx.fillStyle=palette[winner];ctx.fill();ctx.strokeStyle='#eff7f4';ctx.lineWidth=1.4;ctx.stroke();
        text('Feature 1',p.x+p.w/2,h-10,12,'#a9c0ca','center');ctx.save();ctx.translate(13,p.y+p.h/2);ctx.rotate(-Math.PI/2);text('Feature 2',0,0,12,'#a9c0ca','center');ctx.restore();
        dot(53,14,4,palette[0]);text('Class A',62,18,11);dot(127,14,4,palette[1]);text('Class B',136,18,11);
        $('#lab-status').textContent='Class '+(winner?'B':'A')+' · '+a+' A votes, '+b+' B votes.';
        C.setAttribute('aria-label','KNN demonstration. Classified as '+(winner?'B':'A')+'. Use arrow keys to move the query point.');
      } else if(active==='kernel'){
        const p=base(w,h),X=i=>p.x+i*p.w/(series.length-1),Y=v=>p.y+(1-v)*p.h,sigma=settings.kernel/100*(series.length-1);
        series.forEach((v,i)=>dot(X(i),Y(v),3.2,'#83a5ad'));
        const fitted=series.map((_,i)=>{let num=0,den=0;series.forEach((v,j)=>{const k=Math.exp(-((j-i)**2)/(2*sigma*sigma));num+=k*v;den+=k});return num/den});
        highlight=t=>{
          const i=t*6%(fitted.length-1),j=Math.floor(i);
          tracer(X(i),Y(fitted[j]+(fitted[j+1]-fitted[j])*(i-j)));
        };
        plot(fitted.map((v,i)=>[X(i),Y(v)]),'#a0d5cf',2.5);
        text('Observed samples',p.x,18,11);line(Math.min(w-116,175),14,Math.min(w-96,195),14,'#a0d5cf',2.5);
        text('Smoothed trend',w-16,18,11,'#a0d5cf','right');text('Time',p.x+p.w/2,h-10,12,'#a9c0ca','center');
        $('#lab-status').textContent='Bandwidth '+(settings.kernel/100).toFixed(2)+' · '+(settings.kernel<8?'More responsive':settings.kernel<16?'Moderate smoothing':'Smoother trend');
      } else if(active==='hmm'){
        const p=base(w,h);let prob=[1/3,1/3,1/3];const persist=settings.hmm/100,means=[-.6,0,.6];
        const post=obs.map(value=>{
          let a=means.map((mu,i)=>(prob[i]*persist+(1-prob[i])*(1-persist)/2)*Math.exp(-.5*((value-mu)/.34)**2));
          const den=a.reduce((s,x)=>s+x,0);return prob=a.map(v=>v/den)
        });
        const step=p.w/obs.length;
        highlight=t=>{
          const i=Math.floor(t*5)%obs.length,x=p.x+step*(i+.5);
          line(x,p.y,x,p.y+p.h,'#99ead580',1.4);tracer(x,p.y+p.h*(.5-obs[i]*.41));
        };
        post.forEach((pr,i)=>{const j=pr.indexOf(Math.max(...pr));ctx.fillStyle=bg[j];ctx.fillRect(p.x+step*i,p.y,step+.3,p.h)});
        plot(obs.map((v,i)=>[p.x+step*(i+.5),p.y+p.h*(.5-v*.41)]),'#e0eaee',1.7);
        obs.forEach((v,i)=>dot(p.x+step*(i+.5),p.y+p.h*(.5-v*.41),2.3,'#e0eaee'));
        ['Down','Neutral','Up'].forEach((n,i)=>{dot(p.x+i*p.w/3,14,4,palette[i]);text(n,p.x+8+i*p.w/3,18,11)});
        text('Observations over time',p.x+p.w/2,h-10,11,'#a9c0ca','center');
        const idx=prob.indexOf(Math.max(...prob));$('#lab-status').textContent='Latest state: '+['Down','Neutral','Up'][idx]+' · '+Math.round(prob[idx]*100)+'% illustrative probability.';
      } else {
        const n=settings.lstm,pad=18,step=(w-pad*2)/n,y=h*.42,bw=Math.min(64,step*.73),bh=47;
        const x=i=>pad+step*(i+.5);
        highlight=t=>{
          const u=(t*.26)%1;
          tracer(x((n-1)*u),y-34);
        };
        line(x(0),y-34,x(n-1),y-34,'#86a7b9',1.6);
        text('Cell memory',w/2,y-43,12,'#b7cbd2','center');
        for(let i=0;i<n;i++){
          const X=x(i);box(X-bw/2,y-bh/2,bw,bh,'#2a444c','#7b9da6',7);
          text('LSTM',X,y+4,Math.min(11,bw*.2),'#dceeed','center');
          line(X,y+bh/2,X,y+67,'#86a7ae',1.2);dot(X,y+67,3.1,'#a5c7be');
          text('x'+(i+1),X,y+88,12,'#b7cbd2','center');
          line(X,y-bh/2,X,y-34,'#86a7ae');
          if(i<n-1){line(X+bw/2,y,x(i+1)-bw/2,y,'#9fbdc8',1.5);dot(x(i+1)-bw/2,y,2,'#9fbdc8')}
        }
        line(x(n-1),y-34,x(n-1),y-68,'#dbab72',1.4);box(x(n-1)-bw/2,y-97,bw,25,'#4c3e2b','#a28b66',5);
        text('Output',x(n-1),y-81,Math.min(11,bw*.18),'#f1d5a9','center');
        $('#lab-status').textContent=n+' historical inputs → recurrent state → next-step output.';
      }
      still.width=C.width;still.height=C.height;still.getContext('2d').drawImage(C,0,0);
    }
    function select(next){
      active=next;
      document.querySelectorAll('[data-lab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lab===next)));
      const s=specs[next];$('#lab-description').textContent=s.desc;$('#lab-label').textContent=s.label;$('#lab-caption').textContent=s.caption;
      const [min,max,step]=s.range;Object.assign(slider,{min,max,step,value:settings[next]});
      $('#lab-value').textContent=next==='kernel'?(settings[next]/100).toFixed(2):settings[next]+(next==='hmm'?'%':'');
      $('#lab-project').dataset.project=s.project;$('#lab-project').textContent='Explore '+s.name;
      C.classList.toggle('clickable',next==='knn');C.tabIndex=next==='knn'?0:-1;
      C.setAttribute('aria-label',s.caption);draw();
    }
    document.querySelectorAll('[data-lab]').forEach(b=>b.addEventListener('click',()=>select(b.dataset.lab)));
    slider.addEventListener('input',()=>{settings[active]=+slider.value;$('#lab-value').textContent=active==='kernel'?(+slider.value/100).toFixed(2):slider.value+(active==='hmm'?'%':'');draw()});
    const clamp=v=>Math.max(.02,Math.min(.98,v));
    C.addEventListener('click',e=>{if(active!=='knn'||!lastPanel)return;const b=C.getBoundingClientRect(),p=lastPanel;point=[clamp((e.clientX-b.left-p.x)/p.w),clamp(1-(e.clientY-b.top-p.y)/p.h)];draw()});
    C.addEventListener('keydown',e=>{if(active!=='knn'||!e.key.startsWith('Arrow'))return;e.preventDefault();let x=0,y=0;
      if(e.key==='ArrowLeft')x=-.04;if(e.key==='ArrowRight')x=.04;if(e.key==='ArrowUp')y=.04;if(e.key==='ArrowDown')y=-.04;
      point=[clamp(point[0]+x),clamp(point[1]+y)];draw()
    });
    new ResizeObserver(draw).observe(C);select('knn');window.portfolioArt.register(C,'demo');
  }
  document.addEventListener('DOMContentLoaded',init);
})();
