/* All scenes are drawn locally. Market, signal and grid animations are illustrations. */
window.originalHeroArt = (() => {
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
  function satelliteLink(c,r,t){
    c.save();
    c.translate(-r*.20,r*.17);
    planet(c,r*.72,t);
    const a=-.88+.28*sin(t*.24+drag), x=r*1.48*cos(a), y=r*1.22*sin(a);
    const d=hypot(x,y), gx=x/d*r*.72, gy=y/d*r*.72;
    const beam=c.createLinearGradient(x,y,gx,gy);beam.addColorStop(0,'#9edaffaa');beam.addColorStop(1,'#64baff08');
    c.beginPath();c.moveTo(x,y);c.lineTo(gx-gy*.12,gy+gx*.12);c.lineTo(gx+gy*.12,gy-gx*.12);c.closePath();c.fillStyle=beam;c.fill();
    c.save();c.setLineDash([4,6]);line(c,x,y,gx,gy,'#b5e7ffb0',1);c.restore();
    for(let i=0;i<4;i++){const p=(t*.65+i*.25)%1;spark(c,x+(gx-x)*p,y+(gy-y)*p,1.8,'75,196,255',true);}
    for(let i=0;i<3;i++){const p=(t*.55+i/3)%1;c.beginPath();c.ellipse(gx,gy,r*.16*p,r*.07*p,a+pi/2,0,tau);c.strokeStyle='rgba(130,218,255,'+(1-p)*.8+')';c.lineWidth=1;c.stroke();}
    c.save();c.translate(x,y);c.rotate(.28+.09*sin(t*.4));c.scale(r/150,r/150);
    glow(c,0,0,60,'74,157,255',.24);
    for(const dir of [-1,1]){
      line(c,dir*15,0,dir*72,0,'#b7d3e8',3);
      const l=dir<0?-76:28;
      c.fillStyle='#153d75';c.fillRect(l,-17,48,34);c.strokeStyle='#8dbce9';c.lineWidth=1;c.strokeRect(l,-17,48,34);
      for(let j=1;j<6;j++)line(c,l+j*8,-17,l+j*8,17,'#6b9ed0',.7);
      for(let j=1;j<3;j++)line(c,l,-17+j*34/3,l+48,-17+j*34/3,'#6b9ed0',.7);
    }
    c.fillStyle='#b7cbdc';c.fillRect(-18,-21,36,42);c.strokeStyle='#e4f4ff';c.strokeRect(-18,-21,36,42);
    c.fillStyle='#536e89';c.fillRect(-13,-15,26,27);c.fillStyle='#d6ad6b';c.fillRect(-10,-12,20,7);
    line(c,0,20,0,31,'#c4d9e9',2);
    c.beginPath();c.ellipse(0,32,17,6,0,0,tau);c.fillStyle='#d5e7f5';c.fill();line(c,0,32,0,43,'#b6d9ff',1.5);
    spark(c,0,43,2,'78,191,255',true);c.restore();c.restore();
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
    if(mode==='orbit')satelliteLink(c,R,clock);
    else if(mode==='neural')network(c,R,clock);
    else field(c,R,clock);
  }
  return {pointer(x,y){targetX=x;targetY=y;},paint(nextMode,t,rotation){dx+=(targetX-dx)*.065;dy+=(targetY-dy)*.065;if(!space.clientWidth||!space.clientHeight)return;if(mode!==nextMode){mode=nextMode;sky=null}clock=t;drag=rotation;paintHero();}};
})();

/* Canvas illustrations for the portfolio. Data paths, prices and signal traces are illustrative. */
window.portfolioArt = (() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const TAU=Math.PI*2, RAD=Math.PI/180, {sin,cos,min,max,abs,sqrt}=Math;
  const colors={ink:'#c4d7de',muted:'#a6bbc4',line:'#3c515e',blue:'#8db7c6',green:'#90b5a4',warm:'#d1a575',white:'#253744'};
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
  const mark=(c,x,y,r=4)=>{segment(c,x-r,y,x+r,y,'#66828f');segment(c,x,y-r,x,y+r,'#66828f')};
  function backdrop(c,w,h,col){c.fillStyle=col;c.fillRect(0,0,w,h)}
  function dashed(c,draw){c.save();c.setLineDash([5,6]);draw();c.restore()}
  function grid(c,w,h,step=33,col='#344957'){
    c.beginPath();for(let x=0;x<w;x+=step){c.moveTo(x,0);c.lineTo(x,h)}for(let y=0;y<h;y+=step){c.moveTo(0,y);c.lineTo(w,y)}
    c.strokeStyle=col;c.lineWidth=.8;c.stroke();
  }
  function fit(c,w,h,W,H){
    const s=min(w/W,h/H);c.translate((w-W*s)/2,(h-H*s)/2);c.scale(s,s);
  }
  function satellite(c,x,y,scale,angle=0){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
    for(const dir of [-1,1]){
      rect(c,dir<0?-81:24,-3,57,6,'#839aa7',null,1);
      const l=dir===-1?-85:31;
      rect(c,l,-20,54,40,'#52798b','#90aab8',3);
      for(let i=1;i<6;i++)segment(c,l+i*9,-20,l+i*9,20,'#a1b8c2',.65);
      for(let i=1;i<4;i++)segment(c,l,-20+i*10,l+54,-20+i*10,'#a1b8c2',.65);
    }
    path(c,[[-19,-23],[18,-23],[30,-13],[-8,-13]],'#849ca8',1,'#bacbd1');
    path(c,[[18,-23],[30,-13],[30,20],[18,25]],'#91a8b1',1,'#66818b');
    rect(c,-19,-23,37,48,'#d5e1e4','#728f9f',2);
    rect(c,-13,-17,25,11,'#76929b','#9cb8ba',1);
    rect(c,-13,-1,25,18,'#7f9ba9','#a2bac3',1);
    segment(c,0,-23,0,-37,'#b1c8d1',1.6);
    circle(c,0,-37,3,'#c9a477','#e4c69c');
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
  let mode='neural',time=0,drag=0,paused=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const scene=$('#scene'),space=$('#space');
  function planet(c,w,h,t){
    backdrop(c,w,h,'#1d2933');
    const cx=w/2,cy=h*.51,r=min(w*.29,h*.35);
    c.save();c.translate(cx,cy);
    const lon=-.47+t*.055+drag,tilt=.27,sl=sin(lon),cl=cos(lon),st=sin(tilt),ct=cos(tilt);
    const project=(a,b,z)=>{const d=sl*a+cl*z;return [(cl*a-sl*z)*r,(-b*ct+d*st)*r,b*st+d*ct]};
    const geo=(l,p)=>project(sin(l*RAD)*cos(p*RAD),sin(p*RAD),cos(l*RAD)*cos(p*RAD));
    circle(c,0,0,r*1.34,null,'#344b58');
    circle(c,0,0,r*1.53,null,'#2b3d49');
    c.save();c.rotate(-.39);dashed(c,()=>{c.beginPath();c.ellipse(0,0,r*1.67,r*.45,0,0,TAU);c.strokeStyle='#77949e';c.stroke()});c.restore();
    circle(c,0,0,r,'#233944','#7599a8',1.25);
    c.save();c.beginPath();c.arc(0,0,r-.4,0,TAU);c.clip();
    c.fillStyle='#86a9ac';
    const unit=max(.93,r*.017);
    for(const v of land){const [x,y,d]=project(...v);if(d>.012)c.fillRect(x-unit*.5,y-unit*.5,unit,unit)}
    function curve(ps){let on=false;c.beginPath();for(const [x,y,d] of ps){if(d<0){on=false;continue}if(on)c.lineTo(x,y);else c.moveTo(x,y);on=true}c.strokeStyle='#9ebfc444';c.lineWidth=.75;c.stroke()}
    for(let p=-60;p<=60;p+=30)curve(Array.from({length:145},(_,i)=>geo(-180+i*2.5,p)));
    for(let l=-180;l<180;l+=30)curve(Array.from({length:73},(_,i)=>geo(l,-90+i*2.5)));
    [[-79.4,43.7],[-.12,51.5],[139.7,35.7],[-122,37.8]].forEach(([l,p])=>{const [x,y,d]=geo(l,p);if(d>0){circle(c,x,y,3,'#c1d7d7','#e7efef',1);circle(c,x,y,6,null,'#aac9ca88',.75)}});
    c.restore();
    c.save();c.rotate(-.39);c.beginPath();c.ellipse(0,0,r*1.67,r*.45,0,0,Math.PI);c.strokeStyle='#789ba9';c.lineWidth=1.15;c.stroke();
    const a=t*.26+1.25,x=r*1.67*cos(a),y=r*.45*sin(a);
    circle(c,x,y,r*.043,'#d0a36d','#233742',1.3);
    c.restore();
    satellite(c,r*1.27,-r*.92,r*.0039,-.4+sin(t*.32)*.08);
    mark(c,-r*1.47,-r*.87,5);mark(c,r*1.46,r*.85,4);mark(c,-r*.9,r*1.27,4);
    c.restore();
    label(c,'EARTH / LOW ORBIT',w*.055,h*.94,11,'#aabcc4');
  }
  function network(c,w,h,t){
    const nodes=[],layers=[3,5,4,2],xs=[.17,.39,.63,.83];
    backdrop(c,w,h,'#1c2a32');
    const r=min(w,h)*.037;
    for(let j=0;j<layers.length;j++){
      let list=[];
      for(let k=0;k<layers[j];k++){list.push([w*xs[j],h*(.20+.62*(k+.5)/layers[j])])}
      nodes.push(list);
    }
    for(let j=0;j<3;j++){
      for(let a=0;a<nodes[j].length;a++)for(let b=0;b<nodes[j+1].length;b++){
        const [x,y]=nodes[j][a],[X,Y]=nodes[j+1][b];
        segment(c,x,y,X,Y,'#7999ad85',.85);
        if((a+b+j)%5===0){const p=(t*.25+a*.31+b*.15+j*.23)%1;circle(c,x+(X-x)*p,y+(Y-y)*p,2.4,'#9dcfc0')}
      }
    }
    nodes.forEach((list,j)=>list.forEach(([x,y],i)=>{
      const active=(Math.floor(t*1.1+j)%list.length)===i;
      circle(c,x,y,r,active?'#659c91':'#263d48',j===3?'#94c3b2':'#83a5b2',1.3);
      circle(c,x,y,r*.32,active?'#e7efef':j===3?'#9dc9bb':'#7c9fac');
    }));
    ['Inputs','Hidden layers','Outputs'].forEach((v,i)=>label(c,v,w*[.17,.51,.83][i],h*.94,min(13,w*.036),colors.blue,'center'));
  }
  function market(c,w,h,t,cover=false){
    backdrop(c,w,h,'#1e2d38');
    c.save();fit(c,w,h,500,300);
    const left=cover?34:45,right=cover?467:455,top=50,bottom=255,W=right-left,H=bottom-top,N=26;
    rect(c,left-8,top-14,W+16,H+30,'#243741','#425966',8);
    for(let i=0;i<=4;i++)segment(c,left,top+i*H/4,right,top+i*H/4,'#364b56',.8);
    const rng=rand(48),price=Array.from({length:N+1},(_,i)=>.73-.49*i/N+.07*sin(i*.54)+.07*(rng()-.5)+.019*sin(i*.4+t*.65));
    const pos=v=>top+v*H;
    for(let i=0;i<N;i++){
      const step=W/N,x=left+(i+.5)*step,a=pos(price[i]),b=pos(price[i+1]),up=a>b;
      const col=up?'#84b8a7':'#c68f84';
      segment(c,x,min(a,b)-5-rng()*9,x,max(a,b)+6+rng()*10,col,1.25);
      rect(c,x-step*.25,min(a,b),step*.5,max(3,abs(a-b)),col,null,1);
    }
    const sm=Array.from({length:N},(_,i)=>{const z=price.slice(max(0,i-3),min(N+1,i+3));return [left+(i+.5)*W/N,pos(z.reduce((a,b)=>a+b,0)/z.length)]});
    path(c,sm,'#c9a175',2);
    if(!cover){label(c,'ILLUSTRATIVE PRICE SERIES',left,25,12);label(c,'Kernel estimate',right,286,13,'#d2b183','right')}
    c.restore();
  }
  function monitor(c,w,h,t){
    backdrop(c,w,h,'#202b35');c.save();fit(c,w,h,500,300);
    rect(c,41,31,418,236,'#263540','#455965',12);
    rect(c,51,42,398,28,'#30424c',null,6);
    [0,1,2].forEach(i=>circle(c,64+i*12,56,3,i===0?'#98b9b3':'#718c97'));
    label(c,'ARGUS',435,60,12,'#b3c9d1','right');
    rect(c,60,82,172,169,'#1d303c','#435965',7);
    c.save();c.translate(146,164);
    for(let i=1;i<=4;i++)circle(c,0,0,i*17,null,'#587c86');
    segment(c,-70,0,70,0,'#466772');segment(c,0,-70,0,70,'#466772');
    const a=t*.53; c.beginPath();c.moveTo(0,0);c.arc(0,0,68,a-.8,a);c.closePath();c.fillStyle='#a8daca47';c.fill();
    segment(c,0,0,68*cos(a),68*sin(a),'#96cbb9',1.4);
    [[-21,-33],[44,-9],[13,39],[-43,11]].forEach(([x,y])=>circle(c,x,y,4,'#9bc6b6','#e7efef',1.2));c.restore();
    ['Signal received','Order submitted','Position tracked'].forEach((s,i)=>{
      const y=82+58*i;rect(c,243,y,198,52,'#2b3d48','#435962',6);
      circle(c,260,y+22,5,i===Math.floor(t)%3?'#d3a776':'#8dbdaf');
      label(c,s,273,y+20,12,'#d4e1e4');rect(c,273,y+28,104-18*i,4,'#2b3d49',null,2);
    });c.restore();
  }
  function sentiment(c,w,h,t){
    backdrop(c,w,h,'#20322e');c.save();fit(c,w,h,500,300);
    rect(c,37,29,426,242,'#293d39','#4a625a',10);
    const tones=['#41796b','#806d4b','#885d59'],names=['Positive','Neutral','Negative'];
    for(let i=0;i<3;i++){
      const y=48+i*68;
      rect(c,56,y,245,54,'#304740','#48645b',6);
      rect(c,70,y+12,13,18,'#74978b',null,2);
      rect(c,94,y+12,173-20*i,5,'#a2bbaf',null,2);rect(c,94,y+22,130+15*i,4,'#6b897f',null,2);rect(c,94,y+31,100-8*i,4,'#78978a',null,2);
      segment(c,301,y+27,326,y+27,'#789c91');circle(c,302+24*((t*.28+i*.24)%1),y+27,2.6,tones[i]);
      rect(c,326,y+11,116,33,tones[i],null,5);label(c,names[i],384,y+32,13,'#e7efef','center');
    }c.restore();
  }
  function tower(c,x,y,h,tone){
    c.save();c.translate(x,y);c.scale(h,h);
    const col=tone||'#a39c89';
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
    backdrop(c,w,h,'#2c2e32');
    c.save();fit(c,w,h,500,300);
    circle(c,170,109,49,'#b99a70');
    for(let j=0;j<3;j++){
      const ps=[[0,300]];
      for(let i=0;i<=60;i++)ps.push([i/60*500,193+20*j-13*sin(i*.16+j)+8*cos(i*.079+j*2)]);
      ps.push([500,300]);path(c,ps,null,1,['#38423c','#485c51','#60776a'][j]);
    }
    const ts=[[55,235,119],[205,216,75],[354,250,155],[495,232,107]];
    ts.forEach(([x,y,h],i)=>{tower(c,x,y,h,'#b2c7be');if(i===0)return;
      const [X,Y,H]=ts[i-1];
      for(let j=0;j<3;j++)for(const d of [-1,1]){
        const u=X+d*H*(.29-j*.047),v=Y+H*(-.49-j*.15),U=x+d*h*(.29-j*.047),V=y+h*(-.49-j*.15);
        const points=Array.from({length:26},(_,k)=>{const a=k/25;return [u+(U-u)*a,v+(V-v)*a+17*sin(a*Math.PI)]});
        path(c,points,'#a2b8ae',1);if(d===1&&j===1){const a=(t*.28+i*.27)%1;circle(c,u+(U-u)*a,v+(V-v)*a+17*sin(a*Math.PI),3.1,'#d3ac72','#4d6258',1)}
      }
    });
    if(!cover){label(c,'TRANSMISSION GRID',24,281,11,'#c7d9cf')}
    c.restore();
  }
  function craft(c,w,h,t){
    backdrop(c,w,h,'#1d2933');c.save();fit(c,w,h,470,340);c.translate(235,165);
    circle(c,0,0,101,null,'#405763');
    circle(c,0,0,125,null,'#344853');
    c.save();c.rotate(-.33);dashed(c,()=>{c.beginPath();c.ellipse(0,0,199,75,0,0,TAU);c.strokeStyle='#789da9';c.lineWidth=1.3;c.stroke()});const a=.5+t*.31;circle(c,199*cos(a),75*sin(a),4.2,'#d6ac78');c.restore();
    satellite(c,0,sin(t*.8)*7,1.43,-.33+sin(t*.56)*.12);
    for(const [x,y] of [[-161,-92],[178,70],[122,-112],[-179,95]])mark(c,x,y,5);
    c.restore();
  }
  function causal(c,w,h,t){
    backdrop(c,w,h,'#1c292b');c.save();fit(c,w,h,500,300);
    const nodes=[[85,75,'Exposure'],[85,225,'Covariates'],[250,150,'Causal model'],[415,150,'Outcome']];
    for(const [a,b] of [[0,2],[1,2],[2,3],[1,3]]){const [x,y]=nodes[a],[u,v]=nodes[b];segment(c,x,y,u,v,'#668e91',1.4);const p=(t*.35+a*.2+b*.13)%1;circle(c,x+(u-x)*p,y+(v-y)*p,3,'#b6d8cf');}
    nodes.forEach(([x,y,n])=>{rect(c,x-65,y-23,130,46,'#263d40','#789e9e',7);label(c,n,x,y+4,13,'#d4e5e2','center')});c.restore();
  }
  function horizon(c,w,h,t){
    const rng=rand(21);c.fillStyle='#000000';c.fillRect(0,0,w,h);
    for(let j=0;j<11;j++){
      const ps=[];for(let k=0;k<=130;k++){const x=k/130,u=x*TAU;ps.push([x*w,h*(.77+j*.02+.05*sin(u*.85+j*.11+t*.12)+.027*cos(u*1.5+.6+j*.1))])}
      path(c,ps,j%5===0?'#3b565e':'#2a414b',.95);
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
      case 'space':window.originalHeroArt.paint(mode,time,drag);break;
      case 'experience-aion':market(c,w,h,time,true);break;
      case 'experience-opg':energy(c,w,h,time,true);break;
      case 'experience-atoms':causal(c,w,h,time);break;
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
  register(space,'space');register($('#experience-aion'),'experience-aion');register($('#experience-opg'),'experience-opg');register($('#experience-atoms'),'experience-atoms');register($('#satellite'),'satellite');register($('#horizon'),'footer');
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
  let grab=null;scene.addEventListener('pointerdown',e=>{grab={x:e.clientX,drag};scene.setPointerCapture(e.pointerId)});
  scene.addEventListener('pointermove',e=>{if(!grab)return;drag=grab.drag-(e.clientX-grab.x)*.008;paint(space)});
  scene.addEventListener('lostpointercapture',()=>grab=null);
  document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!paused)window.originalHeroArt.pointer((e.clientX/innerWidth-.5)*2,(e.clientY/innerHeight-.5)*2)},{passive:true});
  return {register,unregister,render};
})();
