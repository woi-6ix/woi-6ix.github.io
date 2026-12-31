(()=>{
const $=s=>document.querySelector(s), el=$('#land'),ctx=el.getContext('2d'),spin=$('#spin'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
let phase=0,offset=0,drag=null,playing=!reduce.matches,last=0,frame,w,h;
function draw(){
 if(!w)return;
 ctx.clearRect(0,0,w,h);
 const a=.32+offset+.12*Math.sin(phase),dx=Math.sin(a),dy=Math.cos(a);
 const project=([x,y,z])=>[w*(.5+.33*x*dy+.31*y*dx),h*(.64+.19*x*dx-.19*y*dy-z*1.1)];
 const points=terrain.map(project);
 for(let i=0;i<68;i++){
  const row=points.slice(i*81,i*81+81);
  ctx.beginPath();row.forEach(([x,y])=>ctx.lineTo(x,y));
  const base=project([1,1-i/33.5,0]),start=project([-1,1-i/33.5,0]);
  ctx.lineTo(...base);ctx.lineTo(...start);ctx.closePath();ctx.fillStyle='#020a06';ctx.fill();
  ctx.beginPath();row.forEach(([x,y])=>ctx.lineTo(x,y));
  const g=ctx.createLinearGradient(0,h*.18,0,h*.82);
  g.addColorStop(0,'#d1ffe9');g.addColorStop(.55,'#6adb9c');g.addColorStop(1,'#20553a');
  ctx.lineWidth=i%4===0?1.05:.68;ctx.strokeStyle=g;ctx.stroke();
  if(i){ctx.beginPath();for(let j=0;j<=80;j+=4){ctx.moveTo(...points[(i-1)*81+j]);ctx.lineTo(...row[j])}
  ctx.strokeStyle='#84f7ae48';ctx.lineWidth=.65;ctx.stroke()}
 }
 ctx.font='11px DM,monospace';ctx.fillStyle='#a3b8ad';ctx.textAlign='center';
 for(const v of [-60,-30,0,30]){const [x,y]=project([(v+10)/60,-1,0]);ctx.fillText(String(v),x,y+16)}
 ctx.fillText('RT − DA  (CAD/MWh)',w*.5,h-5)
}
function tick(t){if(t-last>32){phase+=Math.min(60,t-last)*.00048;last=t;draw()}frame=requestAnimationFrame(tick)}
function sync(){cancelAnimationFrame(frame);spin.setAttribute('aria-label',playing?'Pause rotation':'Play rotation');spin.querySelector('use').setAttribute('href',playing?'#pause':'#play');draw();if(playing&&!document.hidden&&!$('#surface').hidden&&!drag)frame=requestAnimationFrame(tick)}
new ResizeObserver(()=>{w=el.clientWidth;h=el.clientHeight;const d=Math.min(2,devicePixelRatio);el.width=w*d;el.height=h*d;ctx.setTransform(d,0,0,d,0,0);draw()}).observe(el);
spin.onclick=()=>{playing=!playing;sync()};
el.onpointerdown=e=>{drag=[e.clientX,offset];el.setPointerCapture(e.pointerId);sync()};
function rotate(x){offset=Math.max(-.84,Math.min(.36,x));draw()}
el.onpointermove=e=>{if(drag)rotate(drag[1]+(e.clientX-drag[0])/w*2)};
el.onlostpointercapture=()=>{drag=null;sync()};
el.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();rotate(offset+(e.key==='ArrowLeft'?-.08:.08))}};
function view(surface){$('#surface').hidden=!surface;$('.simulation').hidden=surface;$('#surfaceTab').setAttribute('aria-pressed',surface);$('#pathsTab').setAttribute('aria-pressed',!surface);sync()}
$('#surfaceTab').onclick=()=>view(true);$('#pathsTab').onclick=()=>view(false);
reduce.onchange=()=>{playing=!reduce.matches;sync()};document.addEventListener('visibilitychange',sync);sync()
})();
