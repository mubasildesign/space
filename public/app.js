{
const J=i=>JSON.parse(document.getElementById(i).textContent),T=J('data'),SITE=J('site'),$=i=>document.getElementById(i),ART=window.ART||{};
const e=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const col=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#dfe5fb',src=u=>/^(\/api\/img\/|covers\/|icons\/)[\w.-]+$/.test(u)?u:'',url=u=>/^https?:\/\//i.test(u)?e(u):'#';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,mac=/Mac|iP(hone|ad)/.test(navigator.platform||navigator.userAgent),small=()=>innerWidth<=860;
const ico=t=>`<span class="ico" style="--c:${col(t.color)}">${src(t.icon)?`<img src="${src(t.icon)}" alt="" draggable="false">`:e([...t.name][0]||'?')}</span>`;
const verb=t=>/code/i.test(t.links?.[0]?.label||'')?'Code':'Open',go=t=>`href="${url(t.links?.[0]?.url)}" target="_blank" rel="noopener"`;
const STAGE_LBL={live:'Live',experiment:'Experiment','in-progress':'In progress'};
const stagePill=t=>SITE.showStatus!==false&&t.showStage!==false&&STAGE_LBL[t.stage]?`<span class="stg ${e(t.stage)}">${STAGE_LBL[t.stage]}</span>`:'';
const fresh=t=>!t.hideNew&&(t.newUntil?Date.now()<=new Date(t.newUntil+'T23:59:59'):t.added&&Date.now()-new Date(t.added)<21*864e5),by=s=>T.find(t=>t.slug==s);const X='<svg width="9" height="9" viewBox="0 0 10 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="',lights=(a,b,c)=>`<div class="lights">${[[a,'Close','M2 2 8 8M8 2 2 8'],[b,'Minimise','M1.5 5H8.5'],[c,'Fill the screen','M5 1.5V8.5M1.5 5H8.5']].map(l=>l[0]?`<button data-w="${l[0]}" aria-label="${l[1]}">${X}${l[2]}"/></svg></button>`:'<i></i>').join('')}</div>`;
document.querySelectorAll('.kk').forEach(k=>k.textContent=mac?'⌘K':'Ctrl K');document.querySelector('.kc').textContent=mac?'⌘↵':'Ctrl ↵';
if(SITE.name)document.title=SITE.name;if(SITE.headline)$('ttl').textContent=SITE.headline;if(SITE.tagline)$('tag').textContent=SITE.tagline;

// live pieces: only the ones on screen run
const run=new Set(),io=new IntersectionObserver(E=>E.forEach(x=>x.target.classList.toggle('live',x.isIntersecting)),{rootMargin:'60px'});
// apps without their own piece get their icon as a small stack that follows the pointer
const AUTO=st=>{const I=[...st.querySelectorAll('.auto>*')],o={x:0,y:0,s:0};return(t,p)=>{o.x+=((p.on?p.x:Math.sin(t/1700)*.5)-o.x)*.08;o.y+=((p.on?p.y:Math.cos(t/2100)*.4)-o.y)*.08;o.s+=((p.on?1:.55)-o.s)*.08;I.forEach((n,i)=>{const k=i-1,d=i==2?0:i?1:-1;n.style.transform=`translate(${d*o.s*62+o.x*(i==2?9:4)}%,${(i==2?0:7)+o.y*(i==2?7:3)}%) rotate(${d*o.s*13+o.x*3}deg) scale(${i==2?1:.86})`})}};
const put=(st,t)=>{const a=ART[t.slug],p={x:0,y:0,on:false},r={st,p};st.style.setProperty('--bg',col(t.color));st.innerHTML=a?a.html:`<div class="auto">${ico(t).repeat(3)}</div>`;r.f=a?a.run?.(st):AUTO(st);
  st.onpointermove=v=>{if(v.pointerType=='touch')return;const b=st.getBoundingClientRect();p.x=Math.max(-1,Math.min(1,(v.clientX-b.left)/b.width*2-1));p.y=Math.max(-1,Math.min(1,(v.clientY-b.top)/b.height*2-1));p.on=true};st.onpointerleave=()=>p.on=false;run.add(r);io.observe(st);return r};
const drop=r=>{if(r){run.delete(r);io.unobserve(r.st)}};
const tick=t=>{const s=$('sheet').open,cov=scrollY>innerHeight*.96;for(const r of run)if(r.f&&r.st.classList.contains('live')){if(s?!r.sheet:cov&&r.desk)continue;r.f(t,r.p)}requestAnimationFrame(tick)};
const morph=f=>{if(!document.startViewTransition||calm)return f();const v=document.startViewTransition(f);v.ready.catch(()=>{});return v};

/* desktop: everything here stays inside the first screen */
const FD=(L)=>`<span class="fd">${[L[1]||L[0],L[2]||L[0],L[0]].slice(L.length>2?0:L.length>1?1:2).map(t=>`<u>${ico(t)}</u>`).join('')}</span>`;
const PRE=document.documentElement.dataset.preview!==undefined,dockT=(T.some(t=>t.dock)?T.filter(t=>t.dock):T).slice(0,9),W=new Map(),K=$('desk'),BAR=46;let z=10;const sw=()=>K.clientWidth,sh=()=>K.clientHeight;
const inF=(t,c)=>(t.folders?.length?t.folders:[t.cat]).includes(c),TOP=['Tools','Skills','Experiments'],cats=[...new Set(T.flatMap(t=>t.folders?.length?t.folders:[t.cat]))].sort((a,b)=>(TOP.indexOf(a)+1||9)-(TOP.indexOf(b)+1||9)),first=t=>t.links?.[0]?.url||'';
$('dock').innerHTML='<button class="you" data-d="me" aria-label="Mubasil"><span class="ico"></span></button>'+dockT.map(t=>`<button data-d="${e(t.slug)}" aria-label="${e(t.name)}">${ico(t)}</button>`).join('')+`<hr><button class="all" data-go="store" aria-label="All apps"><span class="ico"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="2.2"/><rect x="13" y="3" width="8" height="8" rx="2.2"/><rect x="3" y="13" width="8" height="8" rx="2.2"/><rect x="13" y="13" width="8" height="8" rx="2.2"/></svg></span></button>`;
$('fold').innerHTML=cats.map(c=>`<button data-f="${e(c)}">${FD(T.filter(t=>inF(t,c)))}<em>${e(c)}</em></button>`).join('');
/* folders sit wherever you leave them; spots are remembered in this browser, separately for phone and desktop */
let spots={};try{spots=JSON.parse(localStorage.spots||'{}')||{}}catch{}
const FO=$('fold'),fb=[...FO.children],mode=()=>small()?'m':'d',held=()=>spots[mode()]||(spots[mode()]={});let moved=0;
const COL0=['Tools','Skills','Experiments','For designers','Made for India'],COL1=['AI','Games and maps'];
const lay=()=>{const m=small(),w=m?Math.min(96,(sw()-10)/4|0):108,top=BAR+28,c0=COL0.filter(c=>cats.includes(c)),c1=[...COL1.filter(c=>cats.includes(c)),...cats.filter(c=>!COL0.includes(c)&&!COL1.includes(c))],h=m?100:Math.max(88,Math.min(108,Math.floor((sh()-top-24)/Math.max(1,c0.length)))),cols=Math.max(1,Math.floor((sw()-8)/w)),cap=Math.max(1,Math.floor((sh()-top-16)/h)),S=held();fb.forEach((b,i)=>{const f=b.dataset.f,s=S[f];b.style.width=w+'px';if(s)b.p=[s[0]*sw(),s[1]*sh()];else if(m)b.p=[(sw()-Math.min(cols,fb.length)*w)/2+i%cols*w,54+(i/cols|0)*h];else{const i0=c0.indexOf(f);if(i0>=0)b.p=[18,top+i0*h];else{const i1=c1.indexOf(f);b.p=[18+(1+(i1/cap|0))*116,top+(i1%cap)*h]}}spot(b)});$('tidy').hidden=!Object.keys(S).length};
const spot=b=>{b.p[0]=Math.max(4,Math.min(sw()-b.offsetWidth-4,b.p[0]));b.p[1]=Math.max(BAR+4,Math.min(sh()-b.offsetHeight-8,b.p[1]));b.style.transform=`translate(${b.p[0]}px,${b.p[1]}px)`};
const save=b=>{held()[b.dataset.f]=[b.p[0]/sw(),b.p[1]/sh()];$('tidy').hidden=false;try{localStorage.spots=JSON.stringify(spots)}catch{}};
const tidy=()=>{spots[mode()]={};try{localStorage.spots=JSON.stringify(spots)}catch{}FO.classList.add('go');lay();setTimeout(()=>FO.classList.remove('go'),520)};
fb.forEach(b=>{let s=null,on=0,hold;const lift=()=>{on=1;b.classList.add('lift');FO.append(b);try{b.setPointerCapture(s[4])}catch{}},end=()=>{clearTimeout(hold);if(on){save(b);b.classList.remove('lift');moved=Date.now()}s=null;on=0};
  b.onpointerdown=v=>{if(v.button)return;s=[v.clientX,v.clientY,b.p[0],b.p[1],v.pointerId];if(v.pointerType=='touch')hold=setTimeout(()=>s&&lift(),280)};
  b.onpointermove=v=>{if(!s)return;const x=v.clientX-s[0],y=v.clientY-s[1];if(!on){if(Math.hypot(x,y)<6)return;if(v.pointerType=='touch'){clearTimeout(hold);s=null;return}lift()}b.p=[s[2]+x,s[3]+y];spot(b)};
  b.onpointerup=b.onpointercancel=end;b.addEventListener('touchmove',v=>on&&v.cancelable&&v.preventDefault(),{passive:false});b.oncontextmenu=v=>v.preventDefault();b.ondragstart=()=>false;
  b.addEventListener('keydown',v=>{const k={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]}[v.key];if(k){v.preventDefault();b.p=[b.p[0]+k[0],b.p[1]+k[1]];spot(b);save(b)}})});
lay();
const home=k=>[...$('dock').children].find(b=>b.dataset.d==k)||[...$('fold').children].find(b=>'f:'+b.dataset.f==k)||document.querySelector('.dock .all');
const info=t=>`<div class="who">${ico(t)}<div><h2>${e(t.name)}</h2><span class="meta">${e(t.type||t.cat)}, free${stagePill(t)}</span></div></div><p>${e(t.about||t.line)}</p>${t.points?.length?`<ul>${t.points.map(p=>`<li>${e(p)}</li>`).join('')}</ul>`:''}<div class="lk">${(t.links||[]).map(l=>`<a class="pill" target="_blank" rel="noopener" href="${url(l.url)}">${e(l.label)}</a>`).join('')}</div>`;
const front=w=>{W.forEach(o=>o.el.classList.toggle('top',o==w));w.el.style.zIndex=++z};
const place=w=>{const m=w.max;w.el.style.transform=m?`translate(0,${BAR}px)`:`translate(${w.x}px,${w.y}px)`;w.el.style.width=(m?sw():w.w)+'px';w.el.style.height=(m?sh()-BAR:w.h)+'px';w.el.classList.toggle('max',!!m)};
const keep=w=>{w.w=Math.min(w.w,sw());w.h=Math.min(w.h,sh()-BAR);w.x=Math.max(90-w.w,Math.min(sw()-90,w.x));w.y=Math.max(BAR,Math.min(sh()-60,w.y));place(w)};
const ease=(w,f)=>{w.el.classList.add('ease');f();place(w);clearTimeout(w.t8);w.t8=setTimeout(()=>w.el.classList.remove('ease'),450)};
const fly=(w,out)=>{if(calm)return;const b=home(w.k)?.getBoundingClientRect(),r=w.el.getBoundingClientRect(),a=w.el.style.transform,k=[{transform:`translate(${b.left+b.width/2-r.left-r.width/2}px,${b.top+b.height/2-r.top-r.height/2}px) ${a} scale(.08)`,opacity:.1},{transform:a,opacity:1}];return w.el.animate(out?k.reverse():k,{duration:out?300:440,easing:out?'cubic-bezier(.5,0,.8,.4)':'cubic-bezier(.22,1,.36,1)'})};
const slot=(w,h)=>{const n=W.size%4;return{w:sw()*w,h:sh()*h,x:sw()*(1-w)/2+n*20-20,y:Math.max(BAR+8,(sh()-86)*(1-h)/2+BAR/2+n*16-16)}};
// the call window always keeps its shape
const AR=1.36,shape=(w,q,R)=>{w.w=Math.max(190,Math.min(q,R?R-8:sw()-w.x-8,(sh()-w.y-8)/AR));w.h=w.w*AR};
const make=(k,name,body,o,right='')=>{const el=document.createElement('article'),w={k,el,...o};el.className='win';el.setAttribute('aria-label',name);el.innerHTML=`<div class="tb">${lights('x','m',k!='me'&&'z')}<span>${e(name)}</span><div class="tr">${right}</div></div><div class="wb">${body}</div><div class="rs"></div><div class="rs lf"></div>`;
  $('wins').append(el);W.set(k,w);place(w);front(w);home(k)?.dataset.d==k&&home(k).classList.add('run');el.addEventListener('pointerdown',()=>front(w));
  const drag=(h,f)=>h.addEventListener('pointerdown',v=>{if(v.target.closest('button,a')||v.button||w.max)return;v.preventDefault();K.classList.add('drag');const s=[v.clientX,v.clientY,w.x,w.y,w.w,w.h];h.setPointerCapture(v.pointerId);const m=q=>{f(q.clientX-s[0],q.clientY-s[1],s);place(w)},u=()=>{K.classList.remove('drag');h.removeEventListener('pointermove',m);keep(w)};h.addEventListener('pointermove',m);h.addEventListener('pointerup',u,{once:true});h.addEventListener('pointercancel',u,{once:true})});
  drag(el.querySelector('.tb'),(x,y,s)=>{w.x=s[2]+x;w.y=Math.max(BAR,s[3]+y)});drag(el.querySelector('.lf'),(x,y,s)=>{const R=s[2]+s[4];if(k=='me')shape(w,s[4]+(y/AR-x)/(1+1/AR),R);else{w.w=Math.max(230,Math.min(R,s[4]-x));w.h=Math.max(180,s[5]+y)}w.x=R-w.w});drag(el.querySelector('.rs'),(x,y,s)=>{w.w=Math.max(230,s[4]+x);w.h=Math.max(180,s[5]+y);if(k=='me')shape(w,s[4]+(x+y/AR)/(1+1/AR)*1)});
  const full=()=>k!='me'&&ease(w,()=>w.max=!w.max);el.querySelector('.tb').ondblclick=v=>v.target.closest('button,a')||full();
  el.querySelector('.lights').onclick=v=>{let b=v.target.closest('button')?.dataset.w;if(b=='x'&&k=='me')b='m';if(b=='z')full();if(b=='m'){const a=fly(w,1);w.min=1;a?a.onfinish=()=>el.hidden=true:el.hidden=true}if(b=='x'){const a=calm?0:el.animate([{opacity:1},{opacity:0}],{duration:140}),d=()=>{drop(w.r);el.remove();W.delete(k);home(k)?.classList.remove('run')};a?a.onfinish=d:d()}};
  return w};
const back=w=>{w.el.hidden=false;front(w);if(w.min){w.min=0;fly(w)}return w};
// an app window: 'peek' shows the live piece, 'run' loads the real tool, 'info' shows the details
const appWin=(t,mode,o)=>{const w=make(t.slug,t.name,`<div class="st" title="Open ${e(t.name)}"></div><aside class="side">${info(t)}</aside>`,o,`<button data-i aria-label="Details" aria-pressed="false"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.1"/></svg></button><a ${go(t)} aria-label="Open in a new tab"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg></a>`);
  const i=w.el.querySelector('[data-i]'),st=w.el.querySelector('.st');w.info=on=>{w.el.classList.toggle('info',on);i.setAttribute('aria-pressed',on)};i.onclick=()=>w.info(!w.el.classList.contains('info'));
  w.r=put(st,t);w.r.desk=1;st.onclick=()=>launch(t);w.mode=mode;if(mode=='info')w.info(true);if(mode=='run')start(w,t);return w};
const start=(w,t)=>{w.mode='run';drop(w.r);w.r=null;const d=document.createElement('div');d.className='run';d.style.setProperty('--bg',col(t.color));w.el.querySelector('.st').replaceWith(d);const own=PRE&&document.documentElement.dataset.preview.split(' ').includes(t.slug);
  if(PRE&&!own){d.classList.add('no');d.innerHTML=`<div class="ld">${ico(t)}<b>${e(t.name)} runs right here on your live site</b><p>This private preview is not allowed to load other websites. Pocket Grid is packed inside it, so you can try that one.</p><a class="pill" ${go(t)}>Open in a new tab</a></div>`;return}
  d.innerHTML=`<div class="ld">${ico(t)}<span>Opening ${e(t.name)}</span></div>`;const f=document.createElement('iframe');f.title=t.name;f.allow='fullscreen; clipboard-write; microphone; autoplay';if(!own)f.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads');f.onload=()=>{d.classList.add('ok');f.focus()};f.src=own?`run/${t.slug}/index.html`:first(t);d.append(f)};
const web=t=>t.run&&/^https:/i.test(first(t));
// the one way an app opens: web tools run here, tools that refuse to be framed open in a tab, the rest show what they are
const tabbed=t=>!t.run&&/^web app/i.test(t.type)&&verb(t)=='Open'&&/^https?:/i.test(first(t));
const launch=t=>{P.open&&P.close();if(tabbed(t))return link(first(t));if(small())return web(t)?link(first(t)):show(t.slug);if(D.open)shut();
  const f=()=>{const w=W.get(t.slug);if(w){back(w);if(w.mode=='peek'){const s=web(t)?slot(.76,.76):slot(.6,.64);ease(w,()=>Object.assign(w,s));web(t)?start(w,t):(w.mode='info',w.info(true))}return}
    const n=appWin(t,web(t)?'run':'info',web(t)?slot(.76,.76):slot(.6,.64));fly(n)};
  if(scrollY>40){scrollTo({top:0,behavior:calm?'auto':'smooth'});setTimeout(f,calm?0:480)}else f()};
const folder=c=>{if(small()){cat=c;draw();return $('store').scrollIntoView()}const k='f:'+c,w=W.get(k);if(w)return back(w);const n=make(k,c,`<div class="fg">${T.filter(t=>inF(t,c)).map(t=>`<button data-l="${e(t.slug)}">${ico(t)}${e(t.name)}</button>`).join('')}</div>`,slot(.38,.46));fly(n)};
/* the maker, on a small video call. On a phone the same call sits above the dock. */
{const q=Math.max(216,Math.min(256,sw()*.17));make('me','Mubasil','',{x:sw()-q-28,y:BAR+24,w:q,h:q*AR}).el.classList.add('mine')}
const seat=()=>{const p=small()?$('slot'):W.get('me').el.querySelector('.wb');if($('call').parentNode!=p)p.append($('call'));$('wins').hidden=small()};seat();
let silk='';SILK.on((n,c)=>{silk=n;$('paint').lastChild.textContent=n;K.style.setProperty('--wp',c);document.querySelector('meta[name=theme-color]').content=c});SILK.add($('sk'),0,()=>scrollY>innerHeight*.99);SILK.add($('sk2'),.72);
K.addEventListener('click',v=>{const b=v.target.closest('button');if(b?.dataset.l)launch(by(b.dataset.l));if(b?.dataset.f&&Date.now()-moved>80)folder(b.dataset.f)});
$('dock').onclick=v=>{const b=v.target.closest('button');if(!b?.dataset.d)return;if(b.dataset.d=='me'){const w=W.get('me');return w.min||!w.el.classList.contains('top')?back(w):w.el.querySelector('[data-w=m]').click()}const t=by(b.dataset.d),w=W.get(t.slug);if(w&&!w.min&&w.mode!='peek'&&w.el.classList.contains('top'))return w.el.querySelector('[data-w=m]').click();b.classList.remove('hop');if(!w){void b.offsetWidth;b.classList.add('hop')}launch(t)};
$('dock').onpointermove=v=>{if(v.pointerType=='touch'||calm||small())return;const l=$('dock').getBoundingClientRect().left,r=$('dock').offsetHeight*1.75;[...$('dock').querySelectorAll('button')].forEach(b=>{const k=Math.max(0,1-Math.abs(v.clientX-l-b.offsetLeft-b.offsetWidth/2)/r),s=1+k*k*.5;b.style.transform=`scale(${s})`;b.style.setProperty('--s',s);b.style.zIndex=k*10|0})};$('dock').onpointerleave=()=>[...$('dock').querySelectorAll('button')].forEach(b=>{b.style.transform='';b.style.removeProperty('--s')});let lw=sw(),lh=sh();addEventListener('resize',()=>{const a=sw()/lw,c=sh()/lh;lw=sw();lh=sh();$('wins').hidden=small();lay();seat();W.forEach(w=>{w.x*=a;w.w*=a;w.y*=c;w.h*=c;if(w.k=='me')shape(w,w.w);keep(w)})});
const clock=()=>$('clk').textContent=new Date().toLocaleString([],small()?{hour:'numeric',minute:'2-digit'}:{weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}).replace(/,/g,'');clock();setInterval(clock,1e4);

/* listing */
let cat='All';
const hay=t=>[t.name,t.slug,t.type,t.cat,t.line,t.about,...(t.tags||[]),...(t.points||[])].join(' ').toLowerCase();
const card=new Map(T.map(t=>{const n=document.createElement('article');n.className='app';n.innerHTML=`<div class="st"></div><div class="inf">${ico(t)}<div><h3><button data-s="${e(t.slug)}">${e(t.name)}</button>${fresh(t)?'<span class="new">New</span>':''}${stagePill(t)}</h3><p>${e(t.line)}</p></div>${!t.links?.length?'':web(t)?`<button class="pill" data-l="${e(t.slug)}" aria-label="Open ${e(t.name)} here">Open</button>`:`<a class="pill" ${go(t)} aria-label="${e(t.links[0].label+', '+t.name)}">${verb(t)}</a>`}</div>`;const st=n.firstChild;put(st,t);st.onclick=()=>show(t.slug);return[t.slug,n]}));
$('chips').innerHTML=['All',...cats].map(c=>`<button data-c="${e(c)}">${e(c)}<small>${c=='All'?T.length:T.filter(t=>inF(t,c)).length}</small></button>`).join('');
const draw=anim=>{const q=$('q').value.trim().toLowerCase(),L=T.filter(t=>(cat=='All'||inF(t,cat))&&q.split(/\s+/).every(w=>hay(t).includes(w)));
  const f=()=>{if(cat=='All'&&!q){const x=L.findIndex(t=>t.feat);if(x>0)L.unshift(...L.splice(x,1))}const lead=cat=='All'&&!q&&L.length>3&&L[0].feat?1:0,m=L.length-lead,two=m%3==2?2:m%3==1&&m>3?4:0;const F=document.createDocumentFragment();L.forEach((t,i)=>{const n=card.get(t.slug);const j=i-lead;n.classList.toggle('lead',j<0);n.classList.toggle('big',two>0&&j>=m-two);F.append(n)});
    if(!L.length){const d=document.createElement('div');d.className='none';d.innerHTML='<div class="me" style="--m:170px;margin:0 auto 20px;cursor:default"><i class="mood" style="background-position:50% 100%"></i></div><h3>I haven’t built that yet</h3><p>Try another word, or <button id="clr">show everything</button></p>';F.append(d)}$('grid').replaceChildren(F);
    $('cnt').textContent=L.length==T.length?`${T.length} so far, all free`:`${L.length} of ${T.length}`;document.querySelectorAll('#chips button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c==cat));$('sttl').textContent=cat=='All'?'Explore the shelf':cat};
  if(!anim)return f();card.forEach((n,s)=>{const r=n.getBoundingClientRect();n.style.viewTransitionName=card.size<40?'a-'+s:''});const v=morph(f),off=()=>card.forEach(n=>n.style.viewTransitionName='');v?.finished?v.finished.then(off,off):off()};
let w8;$('q').oninput=()=>{clearTimeout(w8);w8=setTimeout(()=>draw(1),140)};
$('chips').onclick=v=>{const b=v.target.closest('button');if(b){cat=b.dataset.c;draw(1)}};

/* app page, in a window */
const D=$('sheet');let cur=null,sr=null,from=null;
const fill=t=>{drop(sr);sr=null;
  D.innerHTML=`<div class="tb">${lights('x',0,0)}<span>${e(t.name)}</span><span></span></div><div class="bod"><div class="vis"></div><div class="det"><div class="who">${ico(t)}<div><h2 id="dn">${e(t.name)}</h2><span class="meta">${e(t.type||t.cat)}, free${stagePill(t)}</span></div></div><p>${e(t.about||t.line)}</p>${t.points?.length?`<ul>${t.points.map(p=>`<li>${e(p)}</li>`).join('')}</ul>`:''}<div class="lk">${web(t)&&!small()?`<button class="pill" data-l="${e(t.slug)}">Open it here</button>`:''}${(t.links||[]).map(l=>`<a class="pill" target="_blank" rel="noopener" href="${url(l.url)}">${e(l.label)}</a>`).join('')}</div><div class="tags">${(t.tags||[]).map(g=>`<button data-tag="${e(g)}">${e(g)}</button>`).join('')}</div></div></div>`;
  const v=D.querySelector('.vis');v.innerHTML='<div class="st live"></div>';sr=put(v.firstChild,t);sr.sheet=1};
const show=s=>{const t=by(s);if(!t)return;$('pal').close();
  if(D.open){cur=t;history.replaceState(null,'','#'+s);return morph(()=>fill(t))}cur=t;history.replaceState(null,'','#'+s);
  from=card.get(s)?.querySelector('.st');const r=from?.getBoundingClientRect();if(!r||!r.width||r.bottom<0||r.top>innerHeight)from=null;if(from)from.style.viewTransitionName='open';
  morph(()=>{if(from)from.style.viewTransitionName='';fill(t);D.showModal();document.documentElement.style.overflow='hidden'})};
const shut=()=>{if(!D.open)return;const f=from?.isConnected?from:null;history.replaceState(null,'',location.pathname+location.search);const v=morph(()=>{D.close();drop(sr);sr=null;D.innerHTML='';document.documentElement.style.overflow='';if(f)f.style.viewTransitionName='open'}),off=()=>f&&(f.style.viewTransitionName='');v?.finished?v.finished.then(off,off):off()};
D.addEventListener('cancel',v=>{v.preventDefault();shut()});D.addEventListener('click',v=>{if(v.target==D||v.target.closest('[data-w=x]'))shut();const g=v.target.closest('[data-tag]');if(g){shut();cat='All';$('q').value=g.dataset.tag;draw();$('store').scrollIntoView()}});

/* search, Cmd or Ctrl K */
const P=$('pal');let opts=[],at=0;
const lucky=()=>launch(T[Math.random()*T.length|0]);
const acts=[['Surprise me','Open something random',lucky,'?'],['Browse all apps','Jump to the list',()=>$('store').scrollIntoView(),'▦'],...cats.map(c=>['Open '+c,'Folder',()=>{cat=c;$('q').value='';draw();$('store').scrollIntoView()},c[0]]),['Visit mubasil.me','Portfolio and blog','https://mubasil.me/','↗'],['Email Mubasil','mubasilcreatives@gmail.com','mailto:mubasilcreatives@gmail.com','@']];
const score=(t,q)=>{const n=t.name.toLowerCase(),h=hay(t);if(n.startsWith(q))return 4;if(n.includes(q))return 3;if((t.tags||[]).join(' ').toLowerCase().includes(q))return 2;return q.split(/\s+/).every(w=>h.includes(w))?1:0};
const find=()=>{const q=$('pq').value.trim().toLowerCase(),A=q?T.map(t=>[score(t,q),t]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]):T.slice(0,6),B=acts.filter(a=>!q||(a[0]+a[1]).toLowerCase().includes(q)).slice(0,q?5:3);
  opts=[...A.map(t=>({t})),...B.map(a=>({a}))];at=0;let i=0;const li=(h,n,s)=>`<li role="option" id="o${i}" data-i="${i++}">${h}<div><b>${e(n)}</b><span class="s">${e(s)}</span></div></li>`;
  $('res').innerHTML=(A.length?`<li role="presentation">Apps</li>`+A.map(t=>li(ico(t),t.name,t.line)).join(''):'')+(B.length?`<li role="presentation">Actions</li>`+B.map(a=>li(`<span class="ico" style="--c:#e6e9f7">${e(a[3])}</span>`,a[0],a[1])).join(''):'')||`<li role="presentation">Nothing matches “${e($('pq').value)}”.</li>`;mark()};
const mark=()=>{document.querySelectorAll('#res [role=option]').forEach((o,i)=>{o.setAttribute('aria-selected',i==at);if(i==at)o.scrollIntoView({block:'nearest'})});$('pq').setAttribute('aria-activedescendant','o'+at)};
const link=u=>{const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';a.click()};
const pick=(i,tab)=>{const o=opts[i];if(!o)return;P.close();if(o.t)return tab&&o.t.links?.[0]&&/^https?:/i.test(o.t.links[0].url)?link(o.t.links[0].url):launch(o.t);typeof o.a[2]=='string'?link(o.a[2]):o.a[2]()};
const ask=()=>{if(P.open)return P.close();if(D.open)shut();$('pq').value='';find();P.showModal();$('pq').focus()};
$('pq').oninput=find;$('pq').onkeydown=v=>{if(v.key=='ArrowDown'||v.key=='ArrowUp'){v.preventDefault();at=(at+(v.key=='ArrowDown'?1:-1)+opts.length)%(opts.length||1);mark()}if(v.key=='Enter'){v.preventDefault();pick(at,v.metaKey||v.ctrlKey)}};
$('res').onpointermove=v=>{const o=v.target.closest('[data-i]');if(o&&+o.dataset.i!=at){at=+o.dataset.i;mark()}};$('res').onclick=v=>{const o=v.target.closest('[data-i]');if(o)pick(+o.dataset.i,v.metaKey||v.ctrlKey)};P.onclick=v=>{if(v.target==P)P.close()};
addEventListener('keydown',v=>{if((v.metaKey||v.ctrlKey)&&v.key.toLowerCase()=='k'){v.preventDefault();ask()}else if(v.key=='/'&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)){v.preventDefault();ask()}});

document.addEventListener('click',v=>{const b=v.target.closest('button');if(!b)return;if(b.dataset.s)show(b.dataset.s);if(b.dataset.l&&!K.contains(b))launch(by(b.dataset.l));if(b.id=='clr'){$('q').value='';cat='All';draw(1)}const g=b.dataset.go;if(g=='store')$('store').scrollIntoView();if(g=='about')$('about').scrollIntoView();if(g=='top')scrollTo({top:0});if(g=='find')ask();if(g=='lucky')lucky();if(g=='tidy')tidy();if(g=='paint')SILK.next()});
addEventListener('hashchange',()=>location.hash?show(location.hash.slice(1)):shut());
/* the host: looks at the pointer, reacts, and introduces whatever you hover */
{const me=$('me'),f=me.firstChild,bub=$('bub'),HI=bub.innerHTML=matchMedia('(hover:none)').matches?'<b>Hi, I’m Mubasil.</b>Welcome to my lab. Hold a folder to move it, or tap anything to explore.':bub.innerHTML,M={happy:0,heart:1,spark:2,wow:3,star:4,blush:5,sleep:6,dizzy:7,laugh:8};let busy=0,at='',hush;
const cell=(el,n)=>el.style.backgroundPosition=`${n%3*50}% ${(n/3|0)*50}%`,pop=el=>{if(calm)return;el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop')};
const look=(x,y)=>{if(busy)return;const r=me.getBoundingClientRect(),dx=x-r.left-r.width/2,dy=y-r.top-r.height*.5,c=Math.abs(dx)<r.width*.42?1:dx<0?0:2,w=Math.abs(dy)<r.height*.42?1:dy<0?0:2;f.className=w==2?'dn':'';cell(f,w*3+c)};
const mood=(m,ms=900)=>{clearTimeout(busy);f.className='mood';cell(f,M[m]);busy=setTimeout(()=>{busy=0;f.className='';cell(f,4)},ms)};
const say=h=>{if(h==at)return;at=h;bub.innerHTML=h;pop(bub);clearTimeout(hush)};
addEventListener('pointermove',v=>v.pointerType!='touch'&&scrollY<innerHeight&&look(v.clientX,v.clientY),{passive:true});
K.addEventListener('pointerover',v=>{if(v.pointerType=='touch')return;const b=v.target.closest('[data-d],[data-l],[data-f],[data-go],.logo');if(!b){if(at&&at!=HI){clearTimeout(hush);hush=setTimeout(()=>say(HI),900)}return}
  const t=by(b.dataset.d||b.dataset.l),c=b.dataset.f;if(t)say(`<b>${e(t.name)}</b>${e(t.line)}`);else if(c){const n=T.filter(x=>inF(x,c)).length;say(`<b>${e(c)}</b>${n} ${n==1?'thing':'things'} in here. Drag it anywhere you like.`)}else if(b.dataset.go=='lucky')say('<b>Feeling lucky?</b>I’ll pick one for you.');else if(b.dataset.go=='paint')say(`<b>${e(silk)} silk</b>The wallpaper changes slowly. Click for the next colour.`);else if(b.dataset.go=='tidy')say('<b>Tidy up?</b>I’ll line the folders up again.');else if(b.className=='logo')say('<b>That’s my main site.</b>My work, blog and more.');else if(b.dataset.go=='store')say('<b>All apps</b>The full list, with filters.')});
K.addEventListener('click',v=>{const b=v.target.closest('[data-d],[data-l],[data-f],[data-go=lucky]');if(b)mood(b.dataset.f?'happy':b.dataset.go?'star':'wow')});
const L=[['heart','<b>Thanks for coming by.</b>Open anything you like.'],['laugh','<b>That tickles.</b>Open something instead.'],['spark','<b>I made all of this.</b>With design, code and AI.'],['blush','<b>You’re too kind.</b>Tell a friend?']];let n=0;me.onclick=()=>{const l=L[n++%L.length];mood(l[0],1600);say(l[1]);pop(me)};
const m2=$('me2'),g=m2.firstChild;cell(g,M.sleep);let t2;const wake=()=>{clearTimeout(t2);cell(g,M.wow);pop(m2);$('b2').hidden=false;pop($('b2'));t2=setTimeout(()=>{cell(g,M.laugh);t2=setTimeout(()=>{cell(g,M.sleep);$('b2').hidden=true},2600)},700)};m2.onclick=wake;m2.onpointerenter=v=>v.pointerType!='touch'&&wake()}
$('cp').onclick=async()=>{const x=$('cp').lastChild;try{await navigator.clipboard.writeText('mubasilcreatives@gmail.com');x.textContent='Copied'}catch{x.textContent='Select it';getSelection().selectAllChildren($('cp'))}setTimeout(()=>x.textContent='Copy',1800)};
draw();requestAnimationFrame(tick);if(location.hash)show(location.hash.slice(1));
}
