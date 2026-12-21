/* All scenes are drawn locally. Market, signal and grid animations are illustrations. */
window.portfolioArt = (() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const pi = Math.PI, tau = 2*pi, rad = pi/180;
  const { sin, cos, sqrt, min, max, abs, pow, floor, hypot } = Math;
  const rand = seed => () => {seed = (Math.imul(1664525,seed) + 1013904223) >>> 0; return seed/4294967296};
  const D = () => min(devicePixelRatio || 1,2);
  const offscreen = (w,h) => {
    const c = document.createElement('canvas'); c.width=w; c.height=h; return c;
  };
  function surface(c) {
    const w=c.clientWidth,h=c.clientHeight,d=D();
    if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)) {
      c.width=Math.round(w*d); c.height=Math.round(h*d);
    }
    const ctx=c.getContext('2d');
    ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
    return {ctx,w,h,d};
  }
  function dot(c,x,y,r,color){
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill();
  }
  function line(c,x,y,X,Y,color,width=1) {
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function glow(c,x,y,r,col,alpha=1){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    for(const [k,m] of [[0,1],[.16,.66],[.42,.24],[.72,.06],[1,0]])
      g.addColorStop(k,'rgba('+col+','+alpha*m+')');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
  function spark(c,x,y,a,tone='62,168,255',flare=false){
    glow(c,x,y,12*a,tone,.5);
    glow(c,x,y,4.2*a,tone,1);
    if(flare){
      const g=c.createLinearGradient(x-17*a,y,x+17*a,y);
      g.addColorStop(0,'#a5dbff00');g.addColorStop(.5,'#dcfcffff');g.addColorStop(1,'#a5dbff00');
      line(c,x-17*a,y,x+17*a,y,g,.65);line(c,x,y-4*a,x,y+4*a,'#e9ffffb8',.55);
    }
    dot(c,x,y,a,'#f9ffff');
  }
  const noiseSource=rand(46), ns=Float32Array.from({length:256*256},noiseSource);
  const nAt=(x,y)=>ns[(x&255)+((y&255)<<8)];
  function noise(x,y){
    const i=floor(x),j=floor(y);let u=x-i,v=y-j;
    u=u*u*(3-2*u);v=v*v*(3-2*v);
    return (nAt(i,j)*(1-u)+nAt(i+1,j)*u)*(1-v)+(nAt(i,j+1)*(1-u)+nAt(i+1,j+1)*u)*v;
  }
  function cloud(x,y) {
    let s=0,amp=.53;
    for(let k=0;k<7;k++){
      s+=noise(x,y)*amp;
      const a=1.62*x+1.23*y;y=1.62*y-1.23*x;x=a; amp*=.52;
    }
    return s;
  }
  const palette={orbit:'112,204,255',neural:'176,152,255',markets:'78,228,206',energy:'255,185,105'};
  let mode='orbit',clock=0,drag=0,dx=0,dy=0,targetX=0,targetY=0,paused=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let sky,stars=[],width,height,cx,cy,R,nebula;
  const space=$('#space'),scene=$('#scene');
  function prepareSky(){
    const b=space.getBoundingClientRect(),r=scene.getBoundingClientRect();
    width=b.width;height=b.height;cx=r.x-b.x+r.width*.5;cy=r.y-b.y+r.height*.482;
    R=min(r.height*.419,r.width*.396);
    const ratio=D(),rng=rand(918),fog=offscreen(540,380),f=fog.getContext('2d');
    const p=f.createImageData(540,380),d=p.data,base=palette[mode].split(',').map(Number);
    if(!nebula){
      nebula=new Uint8ClampedArray(540*380);
      for(let j=0;j<380;j++){
      for(let i=0;i<540;i++){
        const x=(i-270)/95,y=(j-190)/95;
        const a=cloud(x*1.8+77,y*1.8+18),v=cloud(x*3+3*a+8,y*3+.6*a+23);
        const w=pow(max(0,1-(x*x*.133+y*y*.265)),2.3);
        const m=pow(max(0,a+.45*v-.37),2.2)*w*(.22+1.3*Math.exp(-pow((y+x*.49+.27*sin(x*3))*1.8,2)));
        nebula[j*540+i]=m*235;
        }
      }
    }
    for(let i=0;i<nebula.length;i++){
      const id=i*4;
      d[id]=base[0]*.32;d[id+1]=base[1]*.58;d[id+2]=base[2];d[id+3]=nebula[i];
    }
    f.putImageData(p,0,0);
    sky=offscreen(Math.round(width*ratio),Math.round(height*ratio));
    const c=sky.getContext('2d');c.scale(ratio,ratio);
    c.drawImage(fog,cx-R*2.9,cy-R*2,5.8*R,4*R);
    c.globalCompositeOperation='lighter';
    glow(c,cx,cy,R*1.8,palette[mode],.07);
    stars=[];
    const mobile=width<=760;
    for(let i=0;i<width*height/323;i++){
      const x=rng()*width,y=rng()*height;
      const s=pow(rng(),6),atten= mobile?(y<cy-R*1.25?.23:1):(.27+.73*min(1,max(0,(x/width-.32)*3.3)));
      const alpha=(.16+rng()*.66)*atten*min(1,(height-y)/42);
      const r=.23+s*.88;
      if(s>.93&&rng()>.43){stars.push([x,y,r,alpha,rng()*tau]);continue}
      c.globalAlpha=alpha;
      dot(c,x,y,r,i%3===0?'#72bfff':'#d1e7ff');
    }
    c.globalAlpha=1;
    for(let i=0;i<1100;i++){
      const u=(rng()-.5)*4.7,v=(rng()+rng()+rng()-1.5)*.47;
      const x=cx+R*u,y=cy+R*(v-.47*u+.12*sin(u*4));
      c.globalAlpha=rng()*.35;
      dot(c,x,y,.19+rng()*.4,'#88caff');
    }
  }
  // Rasterize Natural Earth coastlines once, then sample a roughly equal-area dot mesh.
  const land=[],sea=[];
  function makeWorld(){
    const W=1440,H=720,c=offscreen(W,H).getContext('2d',{willReadFrequently:true});
    for(const ring of window.coasts || []){
      c.beginPath();
      for(let i=0;i<ring.length;i+=2)c.lineTo(W/2+ring[i]*.4,H/2-ring[i+1]*.4);
      c.closePath();c.fill();
    }
    const mask=c.getImageData(0,0,W,H).data;
    const rng=rand(314);
    for(let j=0;j<=266;j++){
      const lat=(j/267-.5)*pi, n=Math.round(534*cos(lat));
      const phase=rng();
      for(let i=0;i<n;i++){
        const lng=(i+phase)/n*tau-pi;
        const x=floor((lng/tau+.5)*W),y=floor((.5-lat/pi)*H);
        const k=4*(y*W+x)+3;
        const ground=mask[k]>110;
        if(!ground && rng()>.29)continue;
        const coast=ground && (!mask[k-8]||!mask[k+8]||!mask[k+W*8]||!mask[k-W*8]);
        const la=lat+(rng()-.5)*.004,lo=lng+(rng()-.5)*.005;
        const l=(rng()+noise(x*.032,y*.032)+.65*noise(x*.125,y*.125))*.34;
        (ground?land:sea).push(sin(lo)*cos(la),sin(la),cos(lo)*cos(la),coast?.89+rng()*.21:l);
      }
    }
  }
  makeWorld();
  const cities=[[-79.4,43.7],[-74,40.7],[-.12,51.5],[2.3,48.9],[139.7,35.7],[103.8,1.3],[72.9,19.1],[-122.4,37.8],[-118.2,34.1],[-99,19.4],[-46.6,-23.5],[18.4,-33.9],[55.3,25.2],[151.2,-33.9],[116.4,39.9],[-3.7,40.4],[-58.3,-34.6],[-87.6,41.9],[13.4,52.5],[31.2,30.1],[3.4,6.5],[36.8,-1.3],[-74.1,4.7],[-21.9,64.1],[-95.4,29.8],[-123,49.3],[126.9,37.5],[37.6,55.7],[-157.8,21.3],[114.2,22.3]];
  const routes=[[0,2],[1,15],[7,0],[9,1],[1,10],[10,20],[20,3],[3,12],[2,6],[5,6],[4,5],[13,5],[4,7],[25,28],[16,10],[9,22],[11,21],[18,4],[2,23],[8,17],[26,29],[18,19],[12,21],[10,11],[0,23],[14,27],[8,24],[22,10],[4,28],[7,9]];
  function routePoints(a,b,k){
    const A=cities[a],B=cities[b];
    const xyz=([l,p])=>[cos(p*rad)*sin(l*rad),sin(p*rad),cos(p*rad)*cos(l*rad)];
    const v=xyz(A),u=xyz(B),h=min(.38,hypot(...v.map((el,i)=>el-u[i]))*(.13+k%4*.045));
    return Array.from({length:55},(_,i)=>{
      const t=i/54,z=v.map((el,j)=>el*(1-t)+t*u[j]);
      const s=(1+h*sin(pi*t))/hypot(...z);return z.map(el=>el*s);
    });
  }
  const flights=routes.map(([a,b],k)=>routePoints(a,b,k));
  // A tilted orthographic camera. Each point rotates in 3D before projection.
  function planet(c,r,t) {
    const lon=(-25*rad)-t*.041+drag+dx*.15;
    const tilt=.39+dy*.14,sl=sin(lon),cl=cos(lon),st=sin(tilt),ct=cos(tilt);
    const project=(a,b,z)=>{
      const depth=sl*a+cl*z;
      return [(cl*a-sl*z)*r,(-b*ct+depth*st)*r,b*st+depth*ct];
    };
    const geo=(l,p)=>project(sin(l*rad)*cos(p*rad),sin(p*rad),cos(l*rad)*cos(p*rad));
    const rings=[[-.36,1.63,.344,.69,1.91,.32],[-.53,1.44,.22,.46,3.35,.215],[.38,1.36,.485,.25,5.75,-.195]];
    function ring(info,front){
      const [angle,a,b,alpha,shift,vel]=info,phase=(shift+t*vel+tau*500)%tau;
      c.save();c.rotate(angle);
      const path=(start,end,col,thickness)=>{
        c.beginPath();c.ellipse(0,0,r*a,r*b,0,start,end);c.lineWidth=thickness;c.strokeStyle=col;c.stroke();
      };
      c.globalAlpha=alpha;
      path(front?0:pi,front?pi:tau,'#79bfff',front?1:.8);
      if((phase<pi)===front){
        c.globalAlpha=1;
        for(let k=0;k<24;k++){
          const p=phase-k*.019*Math.sign(vel);
          path(p-.011,p+.011,'rgba(151,224,255,'+(.92-k/27)+')',2.1-k*.069);
        }
        spark(c,r*a*cos(phase),r*b*sin(phase),max(1.65,r*.0145),'39,157,255',true);
      }
      c.restore();
    }
    const band=c.createRadialGradient(0,0,r*.93,0,0,r*1.34);
    band.addColorStop(0,'#0f6bff80');band.addColorStop(.17,'#127bff60');band.addColorStop(.42,'#034fcb25');band.addColorStop(1,'#1347dc00');
    dot(c,0,0,r*1.34,band);
    rings.forEach(a=>ring(a,false));
    c.save();c.beginPath();c.arc(0,0,r,0,tau);c.clip();
    const water=c.createRadialGradient(r*.16,r*.28,r*.14,0,0,r);
    water.addColorStop(0,'#030d24');water.addColorStop(.55,'#041738');water.addColorStop(.83,'#07316a');water.addColorStop(.95,'#0955a6');water.addColorStop(1,'#5eaffd');
    c.fillStyle=water;c.fillRect(-r,-r,2*r,2*r);
    glow(c,-r*.76,-r*.58,r*1.24,'0,141,255',.38);
    const curve=(start,end,pts,F)=>{
      let on=false;c.beginPath();
      for(let i=0;i<=pts;i++){
        const [x,y,d]=F(start+(end-start)*i/pts);
        if(d<0){on=false;continue}
        if(on)c.lineTo(x,y);else c.moveTo(x,y);
        on=true;
      }c.stroke();
    };
    c.strokeStyle='#6ebeff30';c.lineWidth=.55;
    for(let j=-75;j<=75;j+=15)curve(-180,180,90,k=>geo(k,j));
    for(let j=-180;j<180;j+=15)curve(-90,90,60,k=>geo(j,k));
    function mesh(data,ocean) {
      const colors=ocean?['#2b84fc48']:['#1261ce','#1976ef','#238cfc','#34a5ff','#63c9ff','#a6edff','#ddfbff'];
      const buckets=colors.map(()=>[]);
      for(let i=0;i<data.length;i+=4){
        const a=data[i],b=data[i+1],z=data[i+2],depth=sl*a+cl*z;
        const d=b*st+depth*ct;
        if(d<=0)continue;
        const x=cl*a-sl*z,y=-b*ct+depth*st;
        const lit=data[i+3]-.095*y-.108*x+.16*(1-d);
        const id=ocean?0:max(0,min(6,floor((lit-.23)*7.35)));
        buckets[id].push(x*r,y*r);
      }
      buckets.forEach((buf,j)=>{
        const size=ocean?max(.57,r*.0037):max(.83,r*(.0051+j*.00053));
        c.fillStyle=colors[j];
        for(let i=0;i<buf.length;i+=2)c.fillRect(buf[i]-size*.5,buf[i+1]-size*.5,size,size);
      });
    }
    mesh(sea,true);mesh(land,false);
    const shadow=c.createLinearGradient(-r*.55,-r*.83,r*.55,r*.83);
    shadow.addColorStop(0,'#24adff22');shadow.addColorStop(.45,'#0012360e');shadow.addColorStop(.8,'#01062770');shadow.addColorStop(1,'#0502142e');
    c.fillStyle=shadow;c.fillRect(-r,-r,2*r,2*r);
    c.restore();
    c.beginPath();c.arc(0,0,r,0,tau);c.lineWidth=1.35;c.strokeStyle='#8cdfffba';c.stroke();
    c.save();c.globalCompositeOperation='lighter';
    flights.forEach((path,k)=>{
      const pts=path.map(v=>project(...v));
      const pos=((t*(.125+k%5*.018)+k*.387)%1)*54;
      let on=false;c.beginPath();
      pts.forEach(([x,y,z],i)=>{
        if(z<0&&x*x+y*y<r*r){on=false;return}
        if(on)c.lineTo(x,y);else c.moveTo(x,y);
        on=true;
      });
      c.strokeStyle=k%3?'#51a9ff9a':'#8de7ffbf';c.lineWidth=k%4===0?1.2:.78;c.stroke();
      const [x,y,d]=pts[floor(pos)];
      if(d>.09)spark(c,x,y,1.12,'0,139,255');
    });
    cities.forEach(([l,p],i)=>{
      const [x,y,d]=geo(l,p);if(d<.08)return;
      const f=sin(t*2+i*41),a=max(1,r*.0082)*(1+f*.17);
      spark(c,x,y,i%5===0?a*1.65:a,'16,135,255',i%5===0);
      c.beginPath();c.arc(x,y,5+f*1.7,0,tau);c.strokeStyle='#6cf3ff82';c.lineWidth=.6;c.stroke();
    });
    c.restore();
    rings.forEach(a=>ring(a,true));
    c.save();c.globalCompositeOperation='lighter';
    glow(c,-.66*r,-.747*r,r*.28,'18,128,255',.55);
    spark(c,-.66*r,-.747*r,r*.012,'41,170,255',true);
    c.restore();
  }
  function network(c,r,t){
    const rng=rand(818),nodes=[],rot=t*.12+drag+dx*.29;
    glow(c,0,0,r*1.45,'102,50,255',.32);
    for(let i=0;i<245;i++){
      const z=rng()*2-1,a=i*2.39996+rot;
      const radius=r*(.32+.7*pow(rng(),.42)+.045*sin(t+i));
      const d=radius*sqrt(1-z*z),q=sin(a)*d/r;
      nodes.push([d*cos(a)*1.13,radius*z+q*dy*35,q,i]);
    }
    c.save();c.globalCompositeOperation='lighter';c.rotate(-.2);
    nodes.sort((a,b)=>a[2]-b[2]);
    nodes.forEach(([x,y,d,k],i)=>{
      for(let j=i+1;j<nodes.length;j++){
        const [X,Y,D2]=nodes[j];
        if(abs(d-D2)>.48)break;
        const p=1-sqrt((X-x)**2+(Y-y)**2+((D2-d)*r)**2)/(.476*r);
        if(p<=0)continue;
        c.globalAlpha=min(1,(.35+(d+1)*.35)*p);
        line(c,x,y,X,Y,j%4===0?'#42adff':'#8f67ff',k%9===0?1.6:.85);
        if((j+k)%19===0){
          const progress=(t*.36+j*.817)%1;
          spark(c,x+(X-x)*progress,y+(Y-y)*progress,1.4,'110,127,255');
        }
      }
      c.globalAlpha=.5+.48*d;
      const size=1.9+1.1*sin(t+k)+.6*d;
      if(k%5===0)spark(c,x,y,size*1.3,k%2?'153,73,252':'41,131,255',k%15===0);
      else dot(c,x,y,max(.5,size*.8),'#b192ff');
    });
    c.restore();
  }
  function graphGrid(c,w,h,color){
    const g=w/13;
    c.strokeStyle=color;c.lineWidth=.7;c.beginPath();
    for(let x=0;x<w;x+=g){c.moveTo(x,0);c.lineTo(x,h)}
    for(let y=h/2%g;y<h;y+=g){c.moveTo(0,y);c.lineTo(w,y)}
    c.stroke();
  }
  function chart(c,w,h,t,hero=false){
    c.save();
    const rng=rand(563);
    if(!hero){
      c.fillStyle='#04132d';c.fillRect(0,0,w,h);glow(c,w*.68,h*.52,w*.82,'0,103,255',.36);
    }else glow(c,w*.6,h*.49,w*.62,'5,140,175',.25);
    graphGrid(c,w,h,hero?'#6bc5cf22':'#408fff40');
    const n=hero?40:31,step=w/n;
    const tone=hero?'26,237,199':'39,167,255';
    const trend=u=>h*(.77-.51*u+sin(u*14.7+.3)*.085+sin(u*40+.18)*.036+.032*sin(u*25+t));
    const series=Array.from({length:n+3},(_,i)=>{
      const u=(i-1)/n;
      return trend(u)+(rng()-.46)*h*.14+.014*h*sin(t*1.5+i*77);
    });
    const area=c.createLinearGradient(0,h*.27,0,h);
    area.addColorStop(0,'rgba('+tone+',.31)');area.addColorStop(1,'rgba('+tone+',0)');
    c.beginPath();c.moveTo(-1,h);
    series.forEach((y,i)=>c.lineTo((i-.5)*step,y));
    c.lineTo(w+5,h);c.fillStyle=area;c.fill();
    for(let i=0;i<n;i++){
      const x=(i+.52)*step,open=series[i+1],end=series[i+2],up=open>end;
      const col=hero?(up?'#41f1ce':'#ff7895'):(up?'#61e2ff':'#3184ff');
      c.fillStyle=col;c.globalAlpha=.1+rng()*.17;
      c.fillRect(x-step*.31,h,step*.62,-h*(rng()*.2+.022));
      c.globalAlpha=1;
      line(c,x,min(open,end)-h*rng()*.091,x,max(open,end)+h*rng()*.09,col,max(.7,w/380));
      c.shadowColor=col;c.shadowBlur=up?7:2;
      c.fillRect(x-step*.275,min(open,end),step*.55,max(1.9,abs(open-end)));c.shadowBlur=0;
    }
    for(let k=0;k<3;k++){
      const curve=u=>trend(u-.045*k)*.47+h*(.82-.56*u)*.53+h*(.075*k-.04)+h*.028*sin(20*u-t*.6+k);
      c.beginPath();
      for(let j=0;j<=150;j++)c.lineTo(j/150*w,curve(j/150));
      c.strokeStyle=k===0?'#d0fbff':k===1?(hero?'#26ffe6':'#32bcff'):'#3e76ff';
      c.lineWidth=(k===0?1.35:.95)*max(.95,w/340);
      c.shadowColor='rgb('+tone+')';c.shadowBlur=7;c.stroke();c.shadowBlur=0;
      if(k===0){
        const u=.1+(t*.06+.55)%.8;spark(c,u*w,curve(u),max(1.9,w*.008),tone,true);
      }
    }
    c.restore();
  }
  function radar(c,w,h,t){
    c.save();c.fillStyle='#100d29';c.fillRect(0,0,w,h);
    const r=min(h*.49,w*.345),rng=rand(114),a=t*.48-1.05;
    glow(c,w*.5,h*.5,w*.82,'91,39,225',.44);
    graphGrid(c,w,h,'#a598ff19');
    c.translate(w/2,h*.51);
    c.globalCompositeOperation='lighter';
    for(let i=0;i<180;i++){
      dot(c,(rng()-.5)*w,(rng()-.5)*h,rng()*.9,'#9c6efa69');
    }
    for(let i=1;i<=9;i++){
      const q=i*.182*r;
      c.beginPath();c.arc(0,0,q,0,tau);c.strokeStyle=i<7?'#996aff6e':'#9e7bfa30';c.lineWidth=i===5?1.4:.7;c.stroke();
      if(i%2===0){
        const p=i*1.45+(i%4===0?t:-t)*.12;
        c.beginPath();c.arc(0,0,q,p,p+.87);c.strokeStyle='#cc9affbe';c.lineWidth=1.6;c.stroke();
      }
    }
    for(let j=0;j<144;j++){
      const k=j/144*tau;
      const size=j%6===0?1.08:1.024;
      line(c,cos(k)*r,sin(k)*r,cos(k)*r*size,sin(k)*r*size,'#ac8bffae',.8);
      if(j%18===0)line(c,0,0,cos(k)*w,sin(k)*w,'#b3aaff38',.75);
    }
    for(let j=0;j<64;j++){
      c.beginPath();c.moveTo(0,0);c.arc(0,0,r,a-.022*j-.022,a-.022*j+.003);c.closePath();
      c.fillStyle='rgba(124,67,255,'+.47*(1-j/64)**2+')';c.fill();
    }
    line(c,0,0,r*cos(a),r*sin(a),'#cdb9ff',1.45);
    for(let j=0;j<13;j++){
      const p=rng()*tau,z=(.15+.83*rng())*r;
      const x=z*cos(p),y=z*sin(p),q=(a-p+20*tau)%tau;
      spark(c,x,y,1.12+2.15*Math.exp(-q*1.3),'146,68,255');
      if(q<2){c.beginPath();c.arc(x,y,2+q*6,0,tau);c.strokeStyle='rgba(185,159,255,'+(1-q*.5)+')';c.stroke()}
    }
    spark(c,0,0,2.6,'138,64,255',true);c.restore();
  }
  function waves(c,w,h,t,footer=false){
    c.save();
    if(!footer){c.fillStyle='#02191f';c.fillRect(0,0,w,h)}
    const tone=footer?'44,119,250':'12,232,206';
    glow(c,w*.52,h*(footer?.93:.5),w*.77,tone,footer?.17:.22);
    const rng=rand(27);
    for(let i=0;i<(footer?780:230);i++){
      const x=rng()*w,y=rng()*h;
      c.globalAlpha=rng()*.55;dot(c,x,y,.2+rng()*.84,footer?'#86bfff':'#66ffe9');
    }
    c.globalAlpha=1;c.globalCompositeOperation='lighter';
    for(let j=0;j<55;j++){
      const s=j/54;
      c.beginPath();
      for(let k=0;k<=190;k++){
        const u=k/190;
        const amp=sin(pi*u)**2;
        const y=footer?.74+.073*s+(.042+.08*s)*sin(6*u+1.5*s+t*.22)+.037*cos(13*u-s+t*.3) :
          .49+(.04+.19*amp)*sin(12*u+1.6+t*.58+3*s)+.084*cos(20*u-4*s-t*.29)+.11*(s-.5);
        c.lineTo(u*w,y*h);
      }
      c.lineWidth=j%10===0?1.25:.66;
      c.strokeStyle='rgba('+tone+','+(footer?.12:.37)*(j%10===0?1.7:1)+')';c.stroke();
    }
    c.restore();
  }
  function pylon(c,x,y,h,color,width){
    c.save();c.translate(x,y);c.scale(h,h);
    c.strokeStyle=color;c.lineWidth=width/h;c.lineJoin='round';c.beginPath();
    for(let sign of [-1,1]){
      const segment=(u,v,X,Y)=>{c.moveTo(sign*u,v);c.lineTo(sign*X,Y)};
      const ax=[.117,.075,.044,.038,.055,.014,0],ay=[0,-.22,-.43,-.56,-.71,-.87,-1];
      for(let j=0;j<6;j++){
        const a=ax[j],b=ax[j+1],u=ay[j],v=ay[j+1];
        segment(a,u,b,v);segment(a,u,-b,v);segment(a,u,0,u);
        segment(a,u,0,(u+v)*.5);segment(b,v,0,(u+v)*.5);
      }
      for(let j=0;j<3;j++){
        const y=-.56-j*.155,k=.269-j*.038;
        segment(0,y,k,y);segment(k,y,.035,y-.093);
        segment(.035,y-.093,.11,y);segment(.11,y,.146,y-.04);segment(k,y,k,y+.054);
      }
    }
    c.stroke();c.restore();
  }
  function power(c,w,h,t,hero=false){
    const orb=hero?.154:.177;
    c.save();
    if(!hero){
      const g=c.createLinearGradient(0,0,0,h);
      g.addColorStop(0,'#130e20');g.addColorStop(.46,'#763134');g.addColorStop(.72,'#f97c3e');g.addColorStop(1,'#29122c');
      c.fillStyle=g;c.fillRect(0,0,w,h);
    }
    const x=w*.43,y=h*.565;
    glow(c,x,y,w*.55,'255,95,39',.65);glow(c,x,y,w*.29,'255,176,66',.83);
    dot(c,x,y,h*orb,'#fff2bf');
    const rng=rand(155);
    for(let i=0;i<160;i++)dot(c,rng()*w,rng()*h*.74,rng()*.88,'#ffd7a968');
    for(let i=0;i<4;i++){
      c.beginPath();c.moveTo(0,h);let a=0;
      for(let j=0;j<=150;j++){
        a=a*.82+rng()*.025;
        c.lineTo(j/150*w,h*(.765+i*.059-a+.052*sin(j*.086+i)));
      }
      c.lineTo(w,h);c.fillStyle=['#87343cca','#52223a','#2e182f','#0e1026'][i];c.fill();
    }
    const towers=[[-.14,.94,1.17],[.21,.89,.48],[.49,.86,.315],[.72,.95,.83],[1.14,1,.55]];
    towers.forEach(([u,v,size],j)=>{
      const high=h*size;
      const ink=hero?'#ffb657':'#120d1d';
      pylon(c,w*u,h*v,high,ink,max(.6,size*w*.0045));
      if(j===0)return;
      const [a,b,H]=towers[j-1];
      for(let k=0;k<3;k++){
        for(let dir of [-1,1]){
          const o=dir*(.269-.038*k),z=.506+.155*k;
          const x1=w*a+H*h*o,y1=h*(b-H*z),x2=w*u+high*o,y2=h*v-high*z;
          const f=m=>y1*(1-m)+y2*m+(.09+size*.035)*h*sin(m*pi);
          c.beginPath();
          for(let m=0;m<=40;m++)c.lineTo(x1+(x2-x1)*m/40,f(m/40));
          c.strokeStyle=hero?'#ffbc72a6':'#1d1025';c.lineWidth=max(.61,w/540);c.stroke();
          if(dir===1&&k!==1){const p=(.72*t+k*.38+j*.13)%1;spark(c,x1+(x2-x1)*p,f(p),hero?2.1:1.32,'255,124,26')}
        }
      }
      spark(c,u*w,(v-size)*h,1.36,'255,99,37',true);
    });
    c.restore();
  }
  function field(c,r,t){
    c.save();
    c.translate(dx*r*.05,dy*r*.05);c.transform(1,-.105,0,1,0,0);
    const w=r*2.57,h=r*1.77;
    c.translate(-w*.5,-h*.47);
    c.beginPath();c.rect(0,0,w,h);c.clip();
    if(mode==='markets')chart(c,w,h,t+drag,true);else power(c,w,h,t+drag,true);
    const fade=c.createLinearGradient(0,0,w,0);
    for(const [x,a] of [[0,1],[.14,0],[.86,0],[1,1]])fade.addColorStop(x,'rgba(5,9,18,'+a+')');
    c.fillStyle=fade;c.fillRect(0,0,w,h);
    const shade=c.createLinearGradient(0,0,0,h);
    for(const [y,a] of [[0,1],[.17,0],[.8,0],[1,1]])shade.addColorStop(y,'rgba(5,9,18,'+a+')');
    c.fillStyle=shade;c.fillRect(0,0,w,h);
    c.restore();
  }
  function satellite(c,w,h,t){
    const rng=rand(131);
    for(let i=0;i<215;i++){
      const x=rng()*w,y=rng()*h;
      c.globalAlpha=.52*abs(sin(i+t*.5));
      if(i%42===0)spark(c,x,y,1.7,'60,144,252',true);else dot(c,x,y,rng()*1.2,'#9dccff');
    }
    c.globalAlpha=1;
    glow(c,w*.5,h*.56,w*.56,'20,109,234',.23);
    c.save();c.translate(w*.49,h*(.48+sin(t*.53)*.028));c.rotate(-.38+.047*sin(t*.38));
    const s=min(w/426,h/245);c.scale(s,s);
    c.beginPath();c.ellipse(0,0,192,80,.12,0,tau);c.lineWidth=.85;c.strokeStyle='#529efa78';c.stroke();
    spark(c,192*cos(t*.33)*.993-80*sin(t*.33)*.12,192*cos(t*.33)*.12+80*sin(t*.33)*.993,2.35,'45,135,255',true);
    const scroll=1-($('#satellite').getBoundingClientRect().top+h/2)/innerHeight;
    const a=.24+.56*sin(t*.29+scroll*2.3),tilt=.38+.21*sin(t*.23);
    const P=([x,y,z])=>[x*cos(a)-z*sin(a),(z*cos(a)+x*sin(a))*sin(tilt)+y*cos(tilt),(z*cos(a)+x*sin(a))*cos(tilt)-y*sin(tilt)];
    const faces=[];
    function block(x,y,z,l,b,d,col,panel=false){
      const A=[[x-l,y-b,z-d],[x+l,y-b,z-d],[x+l,y+b,z-d],[x-l,y+b,z-d],[x-l,y-b,z+d],[x+l,y-b,z+d],[x+l,y+b,z+d],[x-l,y+b,z+d]].map(P);
      [[0,1,2,3],[4,5,6,7],[0,1,5,4],[3,2,6,7],[0,3,7,4],[1,2,6,5]].forEach((seq,i)=>{
        const pts=seq.map(j=>A[j]);
        faces.push({pts,depth:pts.reduce((k,v)=>k+v[2],0)/4,color:col[i%col.length],panel:panel&&i<2});
      });
    }
    const frame=['#284367','#536d8e','#bdd7e6','#132033','#88a1bd','#879bb2'];
    block(0,0,0,37,50,35,['#122a53','#224b83','#b9d5ec','#253855','#614b2f','#b58a52']);
    for(const dir of [-1,1]){
      block(dir*98,0,0,68,3,3,frame);
      for(const gap of [0,1])block(dir*(79+gap*57),0,0,27,42,2,['#103578','#144593','#adc9ef','#3a6595','#2c5277','#788dac'],true);
      block(0,dir*48,0,40,4,38,frame);
      block(0,0,dir*35,30,39,1,['#21477c','#103976','#c6d6ea'],true);
      block(dir*33,0,0,3,49,36,frame);
    }
    faces.sort((a,b)=>a.depth-b.depth).forEach(({pts,color,panel})=>{
      c.beginPath();pts.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fillStyle=color;c.fill();c.lineWidth=.88;c.strokeStyle='#93c9fa9a';c.stroke();
      if(panel){
        for(let i=1;i<7;i++){
          const v=i/7,w=1-v;
          for(let j=0;j<2;j++){
            const [a,b,d,e]=[0,1,2,3].map(k=>pts[(j+k)%4]);
            line(c,a[0]*w+b[0]*v,a[1]*w+b[1]*v,e[0]*w+d[0]*v,e[1]*w+d[1]*v,'#79aff975',.75);
          }
        }
      }
    });
    c.restore();
  }
  function paintHero(){
    const {ctx:c,w,h}=surface(space);
    if(!sky||w!==width||h!==height)prepareSky();
    c.drawImage(sky,0,0,w,h);
    stars.forEach(([x,y,r,alpha,k])=>{
      c.globalAlpha=alpha*(.68+.31*sin(k+clock*1.6));
      spark(c,x+dx*2,y+dy*2,r,'102,176,255',k<.65);
    });c.globalAlpha=1;
    c.translate(cx+dx*7,cy+dy*5);
    if(mode==='orbit')planet(c,R,clock);
    else if(mode==='neural')network(c,R,clock);
    else field(c,R,clock);
  }
  const visible=new Set(),items=new Map(),reduce=matchMedia('(prefers-reduced-motion:reduce)');
  let task=0,previous=0;
  function render(){
    dx+=(targetX-dx)*.065;dy+=(targetY-dy)*.065;
    const modal=$('#detail').open;
    for(const canvas of visible){
      if(modal&&canvas.id!=='detail-art'&&canvas.width!==300)continue;
      if(canvas===space){paintHero();continue}
      const {ctx,w,h}=surface(canvas);
      if(!w||!h)continue;
      const name=items.get(canvas);
      if(name==='satellite')satellite(ctx,w,h,clock);
      else if(name==='footer')waves(ctx,w,h,clock,true);
      else if(name==='kairos')chart(ctx,w,h,clock);
      else if(name==='argus')radar(ctx,w,h,clock);
      else if(name==='iris')waves(ctx,w,h,clock);
      else if(name==='aether')power(ctx,w,h,clock);
    }
  }
  function tick(now) {
    task=0;
    if(!paused&&!document.hidden&&visible.size){
      const elapsed=now-previous;
      if(elapsed>1000/33){clock+=min(.07,elapsed/1000);previous=now;render()}
      task=requestAnimationFrame(tick);
    }
  }
  const run=()=>{if(!task&&!paused&&!document.hidden&&visible.size)task=requestAnimationFrame(tick)};
  const observer=new IntersectionObserver(changes=>{
    changes.forEach(e=>e.isIntersecting?visible.add(e.target):visible.delete(e.target));
    if(visible.size){render();run()}
  },{rootMargin:'50px'});
  function register(canvas,name){
    items.set(canvas,name);observer.observe(canvas);
  }
  function unregister(canvas){
    visible.delete(canvas);items.delete(canvas);observer.unobserve(canvas);
  }
  register(space,'space');register($('#satellite'),'satellite');register($('#horizon'),'footer');
  const pause=$('.pause');
  function setPaused(value){
    paused=value;
    document.body.classList.toggle('paused',paused);
    const label=paused?'Play animations':'Pause animations';
    pause.setAttribute('aria-label',label);pause.title=label;
    pause.querySelector('use').setAttribute('href',paused?'#play':'#pause');
    if(!paused)run();
  }
  setPaused(paused);
  pause.addEventListener('click',()=>setPaused(!paused));
  reduce.addEventListener('change',e=>setPaused(e.matches));
  document.addEventListener('visibilitychange',run);
  document.querySelectorAll('[data-mode]').forEach(btn=>btn.addEventListener('click',()=>{
    if(btn.dataset.mode===mode)return;
    mode=btn.dataset.mode;drag=0;
    document.documentElement.style.setProperty('--accent',palette[mode]);
    document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b===btn?'true':'false'));
    prepareSky();render();
    if(!paused)space.animate([{opacity:.35},{opacity:1}],{duration:460,easing:'ease-out'});
  }));
  let grab=null;
  scene.addEventListener('pointerdown',e=>{
    grab={id:e.pointerId,x:e.clientX,init:drag};scene.setPointerCapture(e.pointerId);
  });
  scene.addEventListener('lostpointercapture',()=>{grab=null});
  scene.addEventListener('pointermove',e=>{
    if(grab&&grab.id===e.pointerId){
      drag=grab.init-(e.clientX-grab.x)*.008;if(paused)render();
    }
  });
  document.addEventListener('pointermove',e=>{
    if(paused||e.pointerType!=='mouse'||!visible.has(space))return;
    targetX=(e.clientX/innerWidth-.5)*2;targetY=(e.clientY/innerHeight-.5)*2;
  },{passive:true});
  let resizing;
  new ResizeObserver(()=>{
    cancelAnimationFrame(resizing);
    resizing=requestAnimationFrame(()=>{prepareSky();render()});
  }).observe(scene);
  return {register,unregister,render};
})();
