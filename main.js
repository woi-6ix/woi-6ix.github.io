(() => {
  'use strict';
  const $=s=>document.querySelector(s);
  const $$=s=>[...document.querySelectorAll(s)];
  const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
  const art=window.portfolioArt, projects=window.work;
  const menu=$('.menu-button'),nav=$('#nav'),drawer=$('#detail'),cover=$('#detail-art');
  // Highlight core skills in compact groups with a related project.
  for(const group of window.skillGroups){
    const card=document.createElement('article');
    card.className='skill-card';
    const heading=document.createElement('div');
    heading.className='skill-head';
    heading.innerHTML='<span class="skill-icon">'+icon(group.icon)+'</span>';
    const title=document.createElement('h3');
    title.textContent=group.title;
    heading.append(title);
    const pills=document.createElement('div');
    pills.className='skill-pills';
    for(const item of group.items){
      const pill=document.createElement('span');pill.textContent=item;pills.append(pill);
    }
    for(const item of group.learning||[]){
      const pill=document.createElement('span');pill.className='learning';pill.textContent=item;pills.append(pill);
    }
    card.append(heading,pills);
    const project=projects.find(p=>p.id===group.project);
    if(project){
      const button=document.createElement('button');
      button.className='inline-link';button.dataset.project=project.id;
      button.setAttribute('aria-haspopup','dialog');
      button.textContent='Explore '+project.title;
      card.append(button);
    }
    $('#skill-grid').append(card);
  }
  function menuOpen(value){
    menu.setAttribute('aria-expanded',String(value));
    menu.setAttribute('aria-label',value?'Close navigation':'Open navigation');
    menu.querySelector('use').setAttribute('href',value?'#cross':'#menu');nav.classList.toggle('open',value);
  }
  menu.addEventListener('click',()=>menuOpen(!nav.classList.contains('open')));
  document.addEventListener('click',e=>{if(!e.composedPath().includes(menu)&&nav.classList.contains('open'))menuOpen(false)});
  menu.addEventListener('keydown',e=>{
    if(e.key==='Tab'&&!e.shiftKey&&nav.classList.contains('open')){
      e.preventDefault();nav.querySelector('a').focus();
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&nav.classList.contains('open')){menuOpen(false);menu.focus()}
  });
  document.addEventListener('focusin',e=>{if(!e.target.closest('.nav-row')&&nav.classList.contains('open'))menuOpen(false)});
  const anchors=$$('#nav a').map(a=>[a,$(a.hash)]);
  function track(){
    document.documentElement.style.setProperty('--progress',Math.min(100,Math.max(0,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)*100))+'%');
    let at='home';
    for(const [,el] of anchors)if(el.getBoundingClientRect().top<innerHeight*.31)at=el.id;
    if(document.documentElement.scrollHeight-innerHeight-scrollY<6)at='contact';
    for(const [a,el] of anchors){
      if(el.id===at)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
    }
    $('.topbar').classList.toggle('solid',scrollY>16);
  }
  addEventListener('scroll',track,{passive:true});addEventListener('resize',track);
  document.querySelector('.model-disclosure').addEventListener('toggle',track);
  const zone=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',hour:'2-digit',minute:'2-digit',hour12:false,timeZoneName:'short'});
  function localTime(){
    const now=new Date();$('#clock').dateTime=now.toISOString();$('#clock').textContent=zone.format(now);
  }
  localTime();setInterval(localTime,15000);
  $('#year').textContent=new Date().getFullYear();
  const browse=$('#browse'),filters=$('#filters'),featured=$('#featured'),archive=$('#archive');
  const groups=['All',...new Set(projects.map(p=>p.group))];
  const symbols={'AI & ML':'neural',Trading:'markets',Energy:'energy',Engineering:'code',Research:'science'};
  let expanded=false;
  function select(group){
    const list=projects.filter(p=>(p.art||expanded)&&(group==='All'||p.group===group));
    for(const b of filters.children)b.setAttribute('aria-pressed',String(b.dataset.group===group));
    for(const canvas of featured.querySelectorAll('canvas'))art.unregister(canvas);
    featured.replaceChildren();archive.replaceChildren();
    for(const p of list){
      const button=document.createElement('button');
      button.dataset.project=p.id;button.setAttribute('aria-haspopup','dialog');
      const plus='<span class="open-icon">'+icon('plus')+'</span>';
      if(p.art&&group==='All'){
        button.className='project';button.style.setProperty('--tone',p.tone);button.style.setProperty('--i',featured.children.length);
        button.innerHTML='<canvas aria-hidden="true"></canvas><span class="info"><b>'+p.title+'</b><span class="desc">'+p.sub+'</span>'+plus+'</span>';
        featured.append(button);art.register(button.firstElementChild,p.art);
      }else{
        button.className='archive-row';
        button.innerHTML=icon(symbols[p.group])+'<b>'+p.title+'</b><small>'+p.sub+'</small><span class="meta">'+p.group+'</span>'+plus;
        archive.append(button);
      }
    }
    archive.hidden=!archive.children.length;
    track();
  }
  groups.forEach(group=>{
    const b=document.createElement('button');b.dataset.group=group;
    const count=projects.filter(p=>group==='All'||p.group===group).length;
    b.innerHTML=group+'<span>'+count+'</span>';
    b.addEventListener('click',()=>select(group));
    filters.append(b);
  });
  function setCollection(open){
    expanded=open;filters.hidden=!open;browse.setAttribute('aria-expanded',String(open));
    $('#project-title').innerHTML=(open?'All projects':'Selected projects')+'<span>.</span>';
    browse.innerHTML=icon(open?'cross':'grid')+'<span>'+(open?'Show featured':'View all projects')+'</span>';
    select('All');
  }
  browse.addEventListener('click',()=>{
    setCollection(!expanded);
    $('#projects').scrollIntoView({block:'start'});
  });
  setCollection(false);
  let returnTo=null,localDialog=false;
  function show(p){
    if(!p)return;
    if(drawer.open)art.unregister(cover);
    cover.hidden=!p.art;
    if(p.art)art.register(cover,p.art);
    $('#detail-title').textContent=p.title;
    $('#detail-sub').textContent=p.sub;
    $('#detail-type').textContent=p.group+(p.status?' · '+p.status:'');
    $('#detail-text').replaceChildren(...p.text.map(t=>{
      const el=document.createElement('p');el.textContent=t;return el;
    }));
    if(p.replay){
      const section=document.createElement('section');
      section.innerHTML=`
        <label>Simulated net P&amp;L · CAD
          <select style="display:block;margin:12px 0;width:100%;font:inherit;color:inherit;background:#15232d;border:1px solid #48606c;border-radius:8px;padding:10px">
            <option value="1">Nov 26 – Dec 22, 2026 · 108 hours</option>
            <option value="2">Nov 22 – Dec 22, 2026 · 124 hours</option>
          </select>
        </label>
        <div aria-live="polite"></div>
        <p>Both windows end on the same day. Each simulated trade assumes 1 MW for one hour and CAD 1/MWh in costs. No live orders.</p>`;
      const select=section.querySelector('select'),results=section.querySelector('div');
      function compare(){
        results.replaceChildren(...p.replay.map(row=>{
          const line=document.createElement('div'),amount=document.createElement('strong');
          line.style.cssText='display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-bottom:1px solid var(--border);font-variant-numeric:tabular-nums';
          amount.textContent='$'+row[Number(select.value)].toFixed(2);
          line.append(row[0],amount);
          return line;
        }));
      }
      select.addEventListener('change',compare);
      compare();
      $('#detail-text').append(section);
    }
    $('#detail-tags').replaceChildren(...p.tags.map(t=>{
      const el=document.createElement('span');el.textContent=t;return el;
    }));
    $('#detail-links').replaceChildren(...p.links.map(([label,url],i)=>{
      const el=document.createElement('a');
      el.href=url;el.target='_blank';el.rel='noopener noreferrer';el.className=i===0?'primary':'';
      if(label.includes('GitHub'))el.innerHTML=icon('git');
      if(label.includes('LinkedIn'))el.innerHTML=icon('in');
      el.append(label);return el;
    }));
    if(p.links.some(([,url])=>new URL(url).hostname.endsWith('.streamlit.app'))){
      const note=document.createElement('small');
      note.className='demo-hint';
      note.textContent='If the demo is asleep, select the wake-up button on Streamlit. It can take a few minutes to start.';
      $('#detail-links').append(note);
    }
    if(!drawer.open)drawer.showModal();
    drawer.scrollTop=0;
  }
  function close(){
    if(!drawer.open)return;
    drawer.close();art.unregister(cover);
    if(returnTo?.isConnected)returnTo.focus({preventScroll:true});
    returnTo=null;localDialog=false;art.render();
  }
  function dismiss(){
    if(localDialog&&history.state?.detail){history.back()}
    else{history.replaceState(null,'','#projects');close();$('#projects').scrollIntoView()}
  }
  function fromLocation(){
    const p=projects.find(x=>location.hash==='#project/'+x.id);
    if(p){localDialog=Boolean(history.state?.detail);show(p)}else close();
    track();
  }
  document.addEventListener('click',e=>{
    const trigger=e.target.closest('[data-project]');
    if(trigger){
      const p=projects.find(x=>x.id===trigger.dataset.project);
      if(!p)return;
      returnTo=trigger;localDialog=true;
      history.pushState({detail:true},'','#project/'+p.id);
      show(p);
    }
  });
  drawer.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
  drawer.addEventListener('click',e=>{if(e.target===drawer||e.target.closest('.close'))dismiss()});
  addEventListener('hashchange',fromLocation);
  fromLocation();
})();
