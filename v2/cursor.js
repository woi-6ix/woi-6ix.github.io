(() => {
  const ring=document.querySelector('#ring'), motion=document.querySelector('#motion');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const hide=()=>ring.hidden=true;
  addEventListener('pointermove',e=>{
    if(reduced.matches||motion.title!=='Pause animation'||e.pointerType!=='mouse'||e.target.closest('dialog,#simulation'))return hide();
    ring.hidden=false;
    ring.style.transform='translate('+(e.clientX-15)+'px,'+(e.clientY-15)+'px)';
  });
  document.documentElement.addEventListener('pointerleave',hide);
  addEventListener('blur',hide);
  reduced.addEventListener('change',hide);
  motion.addEventListener('click',hide);
})();
