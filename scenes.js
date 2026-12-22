/* Canvas illustrations for the portfolio. Data paths, prices and signal traces are illustrative. */
window.portfolioArt = (() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const TAU=Math.PI*2, RAD=Math.PI/180, {sin,cos,min,max,abs,sqrt}=Math;
  const colors={ink:'#ded0f5',muted:'#b5a2d0',line:'#49385f',blue:'#b89be8',green:'#b9a0dc',warm:'#d2b4fb',white:'#21162e'};
  const surface=c=>{
    const w=c.clientWidth,h=c.clientHeight,d=min(devicePixelRatio||1,2);
    if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
    const ctx=c.getContext('2d');ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
    return {ctx,w,h};
  };
  const circle=(c,x,y,r,fill,stroke,lw=1)=>{
    c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
  };
  const path=(c,ps,stroke,width=1,fill=null)=>{
    c.beginPath();ps.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(fill){c.closePath();c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  };
  const rect=(c,x,y,w,h,fill,stroke,r=0)=>{
    c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke()}
  };
  const label=(c,s,x,y,size=14,color=colors.muted,align='left')=>{
    c.font='600 '+size+'px Jakarta, Arial, sans-serif';c.textAlign=align;c.fillStyle=color;c.fillText(s,x,y);
  };
  const segment=(c,x,y,u,v,col,w=1)=>path(c,[[x,y],[u,v]],col,w);
  const rand=(seed)=>()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
  const mark=(c,x,y,r=4)=>{segment(c,x-r,y,x+r,y,'#7a659a');segment(c,x,y-r,x,y+r,'#7a659a')};
  function backdrop(c,w,h,col){c.fillStyle=col;c.fillRect(0,0,w,h)}
  function dashed(c,draw){c.save();c.setLineDash([5,6]);draw();c.restore()}
  function grid(c,w,h,step=33,col='#3b2d50'){
    c.beginPath();for(let x=0;x<w;x+=step){c.moveTo(x,0);c.lineTo(x,h)}for(let y=0;y<h;y+=step){c.moveTo(0,y);c.lineTo(w,y)}
    c.strokeStyle=col;c.lineWidth=.8;c.stroke();
  }
  function fit(c,w,h,W,H){
    const s=min(w/W,h/H);c.translate((w-W*s)/2,(h-H*s)/2);c.scale(s,s);
  }
  function satellite(c,x,y,scale,angle=0){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
    for(const dir of [-1,1]){
      rect(c,dir<0?-81:24,-3,57,6,'#9f8bbf',null,1);
      const l=dir===-1?-85:31;
      rect(c,l,-20,54,40,'#745596','#b19ad1',3);
      for(let i=1;i<6;i++)segment(c,l+i*9,-20,l+i*9,20,'#b6a1d0',.65);
      for(let i=1;i<4;i++)segment(c,l,-20+i*10,l+54,-20+i*10,'#b6a1d0',.65);
    }
    path(c,[[-19,-23],[18,-23],[30,-13],[-8,-13]],'#a18cbe',1,'#d4c7e6');
    path(c,[[18,-23],[30,-13],[30,20],[18,25]],'#b3a1cd',1,'#8771a5');
    rect(c,-19,-23,37,48,'#e3d9f2','#9480b0',2);
    rect(c,-13,-17,25,11,'#9e87b6','#bda8d1',1);
    rect(c,-13,-1,25,18,'#9e83c0','#baaad0',1);
    segment(c,0,-23,0,-37,'#c8b7de',1.6);
    circle(c,0,-37,3,'#bb9bea','#ddc7fc');
    c.restore();
  }
  const land=[];
  (()=>{const w=720,h=360,mask=document.createElement('canvas');mask.width=w;mask.height=h;const c=mask.getContext('2d',{willReadFrequently:true});
    for(const ring of window.coasts||[]){c.beginPath();for(let i=0;i<ring.length;i+=2)c.lineTo(w/2+ring[i]*.2,h/2-ring[i+1]*.2);c.closePath();c.fill()}
    const data=c.getImageData(0,0,w,h).data;
    for(let j=1;j<178;j++){const lat=(j/178-.5)*Math.PI,n=Math.round(356*cos(lat));for(let i=0;i<n;i++){
      const lng=(i/n-.5)*TAU,x=Math.floor((lng/TAU+.5)*w),y=min(h-1,Math.floor((.5-lat/Math.PI)*h));
      if(data[(y*w+x)*4+3]>120)land.push([sin(lng)*cos(lat),sin(lat),cos(lng)*cos(lat)]);
    }}
  })();
  let mode='orbit',time=0,drag=0,paused=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const scene=$('#scene'),space=$('#space');
  function planet(c,w,h,t){
    backdrop(c,w,h,'#151021');
    const cx=w/2,cy=h*.51,r=min(w*.29,h*.35);
    c.save();c.translate(cx,cy);
    const lon=-.47+t*.055+drag,tilt=.27,sl=sin(lon),cl=cos(lon),st=sin(tilt),ct=cos(tilt);
    const project=(a,b,z)=>{const d=sl*a+cl*z;return [(cl*a-sl*z)*r,(-b*ct+d*st)*r,b*st+d*ct]};
    const geo=(l,p)=>project(sin(l*RAD)*cos(p*RAD),sin(p*RAD),cos(l*RAD)*cos(p*RAD));
    circle(c,0,0,r*1.34,null,'#3d2e55');
    circle(c,0,0,r*1.53,null,'#2a203b');
    c.save();c.rotate(-.39);dashed(c,()=>{c.beginPath();c.ellipse(0,0,r*1.67,r*.45,0,0,TAU);c.strokeStyle='#927cb7';c.stroke()});c.restore();
    circle(c,0,0,r,'#22172f','#8d6fb7',1.25);
    c.save();c.beginPath();c.arc(0,0,r-.4,0,TAU);c.clip();
    c.fillStyle='#a88bd0';
    const unit=max(.93,r*.017);
    for(const v of land){const [x,y,d]=project(...v);if(d>.012)c.fillRect(x-unit*.5,y-unit*.5,unit,unit)}
    function curve(ps){let on=false;c.beginPath();for(const [x,y,d] of ps){if(d<0){on=false;continue}if(on)c.lineTo(x,y);else c.moveTo(x,y);on=true}c.strokeStyle='#b29bd655';c.lineWidth=.75;c.stroke()}
    for(let p=-60;p<=60;p+=30)curve(Array.from({length:145},(_,i)=>geo(-180+i*2.5,p)));
    for(let l=-180;l<180;l+=30)curve(Array.from({length:73},(_,i)=>geo(l,-90+i*2.5)));
    [[-79.4,43.7],[-.12,51.5],[139.7,35.7],[-122,37.8]].forEach(([l,p])=>{const [x,y,d]=geo(l,p);if(d>0){circle(c,x,y,3,'#e2d4fa','#f1e8fc',1);circle(c,x,y,6,null,'#bba1e588',.75)}});
    c.restore();
    c.save();c.rotate(-.39);c.beginPath();c.ellipse(0,0,r*1.67,r*.45,0,0,Math.PI);c.strokeStyle='#997ebd';c.lineWidth=1.15;c.stroke();
    const a=t*.26+1.25,x=r*1.67*cos(a),y=r*.45*sin(a);
    circle(c,x,y,r*.043,'#d4b3ff','#241830',1.3);
    c.restore();
    satellite(c,r*1.27,-r*.92,r*.0039,-.4+sin(t*.32)*.08);
    mark(c,-r*1.47,-r*.87,5);mark(c,r*1.46,r*.85,4);mark(c,-r*.9,r*1.27,4);
    c.restore();
    label(c,'EARTH / LOW ORBIT',w*.055,h*.94,11,'#b8aad0');
  }
  function network(c,w,h,t){
    const nodes=[],layers=[3,5,4,2],xs=[.17,.39,.63,.83];
    backdrop(c,w,h,'#171121');
    const r=min(w,h)*.037;
    for(let j=0;j<layers.length;j++){
      let list=[];
      for(let k=0;k<layers[j];k++){list.push([w*xs[j],h*(.20+.62*(k+.5)/layers[j])])}
      nodes.push(list);
    }
    for(let j=0;j<3;j++){
      for(let a=0;a<nodes[j].length;a++)for(let b=0;b<nodes[j+1].length;b++){
        const [x,y]=nodes[j][a],[X,Y]=nodes[j+1][b];
        segment(c,x,y,X,Y,'#9578ba70',.85);
        if((a+b+j)%5===0){const p=(t*.25+a*.31+b*.15+j*.23)%1;circle(c,x+(X-x)*p,y+(Y-y)*p,2.4,'#c5acf6')}
      }
    }
    nodes.forEach((list,j)=>list.forEach(([x,y],i)=>{
      const active=(Math.floor(t*1.1+j)%list.length)===i;
      circle(c,x,y,r,active?'#9169c8':'#291b3b',j===3?'#c3a6f2':'#aa8bd2',1.3);
      circle(c,x,y,r*.32,active?'#f1e8fc':j===3?'#c2a5ed':'#9c80c0');
    }));
    ['Inputs','Hidden layers','Outputs'].forEach((v,i)=>label(c,v,w*[.17,.51,.83][i],h*.94,min(13,w*.036),colors.blue,'center'));
  }
  function market(c,w,h,t,cover=false){
    backdrop(c,w,h,'#171222');
    c.save();fit(c,w,h,500,300);
    const left=cover?34:45,right=cover?467:455,top=50,bottom=255,W=right-left,H=bottom-top,N=26;
    rect(c,left-8,top-14,W+16,H+30,'#241a32','#4c3962',8);
    for(let i=0;i<=4;i++)segment(c,left,top+i*H/4,right,top+i*H/4,'#392b50',.8);
    const rng=rand(48),price=Array.from({length:N+1},(_,i)=>.73-.49*i/N+.07*sin(i*.54)+.07*(rng()-.5)+.019*sin(i*.4+t*.65));
    const pos=v=>top+v*H;
    for(let i=0;i<N;i++){
      const step=W/N,x=left+(i+.5)*step,a=pos(price[i]),b=pos(price[i+1]),up=a>b;
      const col=up?'#bca0eb':'#c786a1';
      segment(c,x,min(a,b)-5-rng()*9,x,max(a,b)+6+rng()*10,col,1.25);
      rect(c,x-step*.25,min(a,b),step*.5,max(3,abs(a-b)),col,null,1);
    }
    const sm=Array.from({length:N},(_,i)=>{const z=price.slice(max(0,i-3),min(N+1,i+3));return [left+(i+.5)*W/N,pos(z.reduce((a,b)=>a+b,0)/z.length)]});
    path(c,sm,'#d2afe9',2);
    if(!cover){label(c,'ILLUSTRATIVE PRICE SERIES',left,25,12);label(c,'Kernel estimate',right,286,13,'#cfb4f0','right')}
    c.restore();
  }
  function monitor(c,w,h,t){
    backdrop(c,w,h,'#181225');c.save();fit(c,w,h,500,300);
    rect(c,41,31,418,236,'#241a34','#4b375f',12);
    rect(c,51,42,398,28,'#2f2142',null,6);
    [0,1,2].forEach(i=>circle(c,64+i*12,56,3,i===0?'#bfa5e3':'#927aaf'));
    label(c,'ARGUS',435,60,12,'#c6b5df','right');
    rect(c,60,82,172,169,'#1b142a','#49365e',7);
    c.save();c.translate(146,164);
    for(let i=1;i<=4;i++)circle(c,0,0,i*17,null,'#796099');
    segment(c,-70,0,70,0,'#5c4678');segment(c,0,-70,0,70,'#5c4678');
    const a=t*.53; c.beginPath();c.moveTo(0,0);c.arc(0,0,68,a-.8,a);c.closePath();c.fillStyle='#bd9ef547';c.fill();
    segment(c,0,0,68*cos(a),68*sin(a),'#c1a4f5',1.4);
    [[-21,-33],[44,-9],[13,39],[-43,11]].forEach(([x,y])=>circle(c,x,y,4,'#c1a6e9','#f1e8fc',1.2));c.restore();
    ['Signal received','Order submitted','Position tracked'].forEach((s,i)=>{
      const y=82+58*i;rect(c,243,y,198,52,'#2b1e3d','#4d3967',6);
      circle(c,260,y+22,5,i===Math.floor(t)%3?'#d3b2fa':'#ae92d7');
      label(c,s,273,y+20,12,'#e2d6f5');rect(c,273,y+28,104-18*i,4,'#2a203b',null,2);
    });c.restore();
  }
  function sentiment(c,w,h,t){
    backdrop(c,w,h,'#1c1426');c.save();fit(c,w,h,500,300);
    rect(c,37,29,426,242,'#2a1e38','#5b4470',10);
    const tones=['#67449a','#80679d','#88546f'],names=['Positive','Neutral','Negative'];
    for(let i=0;i<3;i++){
      const y=48+i*68;
      rect(c,56,y,245,54,'#30213f','#604875',6);
      rect(c,70,y+12,13,18,'#9677b6',null,2);
      rect(c,94,y+12,173-20*i,5,'#baa0d7',null,2);rect(c,94,y+22,130+15*i,4,'#8771a5',null,2);rect(c,94,y+31,100-8*i,4,'#9d81ba',null,2);
      segment(c,301,y+27,326,y+27,'#9b80be');circle(c,302+24*((t*.28+i*.24)%1),y+27,2.6,tones[i]);
      rect(c,326,y+11,116,33,tones[i],null,5);label(c,names[i],384,y+32,13,'#f1e8fc','center');
    }c.restore();
  }
  function tower(c,x,y,h,tone){
    c.save();c.translate(x,y);c.scale(h,h);
    const col=tone||'#aca0bc';
    for(const dir of [-1,1]){
      path(c,[[dir*.13,0],[dir*.053,-.42],[dir*.062,-.66],[0,-1]],col,.012);
      for(let j=0;j<3;j++){let a=-.56-j*.15,b=.29-j*.047;
        path(c,[[0,a-.09],[dir*b,a],[0,a]],col,.01);segment(c,dir*b,a,dir*b,a+.07,col,.012);
      }
      path(c,[[dir*.13,0],[-dir*.08,-.25],[dir*.053,-.42],[-dir*.06,-.66],[dir*.05,-.8],[0,-1]],col,.01);
    }
    for(const y of [0,-.25,-.42,-.66,-.8])segment(c,-.13*(1+y),y,.13*(1+y),y,col,.01);
    c.restore();
  }
  function energy(c,w,h,t,cover=false){
    backdrop(c,w,h,'#201828');
    c.save();fit(c,w,h,500,300);
    circle(c,170,109,49,'#b491da');
    for(let j=0;j<3;j++){
      const ps=[[0,300]];
      for(let i=0;i<=60;i++)ps.push([i/60*500,193+20*j-13*sin(i*.16+j)+8*cos(i*.079+j*2)]);
      ps.push([500,300]);path(c,ps,null,1,['#342644','#4b3860','#614d7a'][j]);
    }
    const ts=[[55,235,119],[205,216,75],[354,250,155],[495,232,107]];
    ts.forEach(([x,y,h],i)=>{tower(c,x,y,h,'#c3b0dd');if(i===0)return;
      const [X,Y,H]=ts[i-1];
      for(let j=0;j<3;j++)for(const d of [-1,1]){
        const u=X+d*H*(.29-j*.047),v=Y+H*(-.49-j*.15),U=x+d*h*(.29-j*.047),V=y+h*(-.49-j*.15);
        const points=Array.from({length:26},(_,k)=>{const a=k/25;return [u+(U-u)*a,v+(V-v)*a+17*sin(a*Math.PI)]});
        path(c,points,'#af9ac8',1);if(d===1&&j===1){const a=(t*.28+i*.27)%1;circle(c,u+(U-u)*a,v+(V-v)*a+17*sin(a*Math.PI),3.1,'#d3b4f4','#514167',1)}
      }
    });
    if(!cover){label(c,'TRANSMISSION GRID',24,281,11,'#d7c7ed')}
    c.restore();
  }
  function craft(c,w,h,t){
    backdrop(c,w,h,'#151021');c.save();fit(c,w,h,470,340);c.translate(235,165);
    circle(c,0,0,101,null,'#4e3b64');
    circle(c,0,0,125,null,'#3b2d50');
    c.save();c.rotate(-.33);dashed(c,()=>{c.beginPath();c.ellipse(0,0,199,75,0,0,TAU);c.strokeStyle='#987cb9';c.lineWidth=1.3;c.stroke()});const a=.5+t*.31;circle(c,199*cos(a),75*sin(a),4.2,'#d3b4fa');c.restore();
    satellite(c,0,sin(t*.8)*7,1.43,-.33+sin(t*.56)*.12);
    for(const [x,y] of [[-161,-92],[178,70],[122,-112],[-179,95]])mark(c,x,y,5);
    c.restore();
  }
  function horizon(c,w,h,t){
    const rng=rand(21);c.fillStyle='#100b18';c.fillRect(0,0,w,h);
    for(let j=0;j<11;j++){
      const ps=[];for(let k=0;k<=130;k++){const x=k/130,u=x*TAU;ps.push([x*w,h*(.77+j*.02+.05*sin(u*.85+j*.11+t*.12)+.027*cos(u*1.5+.6+j*.1))])}
      path(c,ps,j%5===0?'#3d2b55':'#2c203d',.95);
    }
    for(let i=0;i<10;i++){const x=w*(rng()*.14+(i<5?.01:.83)),y=h*(.12+rng()*.56);mark(c,x,y,3)}
  }
  const modes={orbit:['In orbit','Drag to rotate'],neural:['Neural network','Illustrative signal flow'],markets:['Market structure','Illustrative price series'],energy:['Power & energy','Illustrative transmission grid']};
  function hero(c,w,h,t){if(mode==='orbit')planet(c,w,h,t);else if(mode==='neural')network(c,w,h,t);else if(mode==='markets')market(c,w,h,t);else energy(c,w,h,t)}
  const visible=new Set(),items=new Map();let task=0,last=0;
  function paint(canvas){
    if(!canvas?.clientWidth||!canvas.clientHeight)return;
    const {ctx:c,w,h}=surface(canvas);c.lineJoin='round';c.lineCap='round';
    switch(items.get(canvas)){
      case 'space':hero(c,w,h,time);break;
      case 'satellite':craft(c,w,h,time);break;
      case 'footer':horizon(c,w,h,time);break;
      case 'kairos':market(c,w,h,time,true);break;
      case 'argus':monitor(c,w,h,time);break;
      case 'iris':sentiment(c,w,h,time);break;
      case 'aether':energy(c,w,h,time,true);break;
    }
  }
  function render(){for(const c of visible){if($('#detail').open&&c.id!=='detail-art')continue;paint(c)}}
  function tick(now){task=0;if(paused||document.hidden||!visible.size)return;if(now-last>=1000/28){time+=min(.07,(now-last)/1000);last=now;render()}run()}
  function run(){if(!task&&!paused&&!document.hidden&&visible.size)task=requestAnimationFrame(tick)}
  const intersection=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting){visible.add(e.target);paint(e.target)}else visible.delete(e.target)}run()},{rootMargin:'40px'});
  const resize=new ResizeObserver(entries=>{entries.forEach(e=>{if(items.has(e.target))paint(e.target)})});
  function register(c,name){if(!c)return;items.set(c,name);intersection.observe(c);resize.observe(c);paint(c)}
  function unregister(c){visible.delete(c);items.delete(c);intersection.unobserve(c);resize.unobserve(c)}
  register(space,'space');register($('#satellite'),'satellite');register($('#horizon'),'footer');
  const pause=$('.pause'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
  function setPaused(value){
    paused=value;document.body.classList.toggle('paused',paused);
    pause.setAttribute('aria-label',paused?'Play animations':'Pause animations');pause.title=paused?'Play animations':'Pause animations';
    pause.querySelector('use').setAttribute('href',paused?'#play':'#pause');if(!paused)run();
  }
  setPaused(paused);pause.addEventListener('click',()=>setPaused(!paused));reduce.addEventListener('change',e=>setPaused(e.matches));document.addEventListener('visibilitychange',run);
  document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{
    mode=b.dataset.mode;drag=0;scene.style.cursor=mode==='orbit'?'grab':'default';
    $('#scene-title').textContent=modes[mode][0];$('#scene-sub').textContent=modes[mode][1];
    document.querySelectorAll('[data-mode]').forEach(v=>v.setAttribute('aria-pressed',String(v===b)));paint(space);
  }));
  let grab=null;scene.addEventListener('pointerdown',e=>{if(mode!=='orbit')return;grab={x:e.clientX,drag};scene.setPointerCapture(e.pointerId)});
  scene.addEventListener('pointermove',e=>{if(!grab)return;drag=grab.drag+(e.clientX-grab.x)*.009;paint(space)});
  scene.addEventListener('lostpointercapture',()=>grab=null);
  return {register,unregister,render};
})();
