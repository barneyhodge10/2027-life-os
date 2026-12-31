'use strict';
const KEY='lifeos_nebula_2027'; // same key as the old site, so saved entries carry over
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const today=()=>iso(new Date());
const parse=s=>new Date(s+'T12:00:00');
const addDays=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return iso(d)};
const monday=s=>addDays(s,-((parse(s).getDay()+6)%7));
const nice=(s,o={weekday:'short',day:'numeric',month:'short'})=>parse(s).toLocaleDateString('en-GB',o);
const uid=()=>Date.now()*1000+Math.floor(Math.random()*1000);
const count=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const sum=(a,f)=>a.reduce((t,x)=>t+(+f(x)||0),0);

/* ---------- data ---------- */
const DEFAULTS={name:'Barney',theme:'nebula',goals:[],checks:{},reviews:[],events:[],gym:[],rugby:[],kicks:[],ski:[],tricks:[],clothes:[],outfits:{},saved:[],wish:[],meals:[],body:{},sleep:[],jobs:[],money:[],chat:[],
matches:[],journal:[],lifts:{},routine:{split:'Push Pull Legs'},packing:[],inspo:[],skiStart:0,bw:0,
targets:{gym:5,rugby:3,protein:100,water:2500,invest:1000,save:500},intake:{}};
const STARTER=[['Apply for or follow up one job','Job'],['Train (gym or rugby)','Fitness'],['Hit protein target','Health'],['Work on a skiing skill','Skiing'],['Rate my day','Personal']];
const OLD_STARTER=['Plan my day','Move and train appropriately','Make progress on a priority'];
function migrate(raw){
  const d=Object.assign(structuredClone(DEFAULTS),raw||{});
  d.targets=Object.assign({},DEFAULTS.targets,d.targets);
  if(!d.name)d.name='Barney';
  const untouched=d.goals.length===3&&d.goals.every(g=>OLD_STARTER.includes(g.name))&&!Object.keys(d.checks).length;
  if(!d.v&&(!d.goals.length||untouched))d.goals=STARTER.map(([name,category],i)=>({id:i+1,name,category,active:true}));
  if(!d.tricks.length&&!d.v)d.tricks=['360','Frontside 540','Backflip','Rail to 180'].map((name,i)=>({id:i+10,name,category:'Freestyle',status:'Not started'}));
  d.v=2;return d;
}
let db;
try{db=migrate(JSON.parse(localStorage.getItem(KEY)))}catch(e){
  try{localStorage.setItem(KEY+'_unreadable',localStorage.getItem(KEY))}catch(_){}
  db=migrate()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(db));return true}catch(e){toast('Storage full: back up now');return false}}

/* photos live in IndexedDB: localStorage is too small for them */
const photos={};
const idb=new Promise((ok,no)=>{const r=indexedDB.open('lifeos-photos',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const store=async m=>(await idb).transaction('p',m).objectStore('p');
const done=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function loadPhotos(){try{const s=await store('readonly'),[k,v]=await Promise.all([done(s.getAllKeys()),done(s.getAll())]);k.forEach((x,i)=>photos[x]=v[i])}catch(e){}}
async function putPhoto(id,data){photos[id]=data;try{await done((await store('readwrite')).put(data,id))}catch(e){toast('Photo could not be saved')}}
async function delPhoto(id){delete photos[id];try{await done((await store('readwrite')).delete(id))}catch(e){}}
function shrink(file,max=640){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),i=new Image();i.onload=()=>{const k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.82))};i.onerror=no;i.src=u})}

/* ---------- icons and graphics ---------- */
const P={home:'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',train:'M6 7v10M18 7v10M3 9v6M21 9v6M6 12h12',cal:'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',shirt:'M8 4L3 7l2 5 2-1v9h10v-9l2 1 2-5-5-3c-1 3-7 3-8 0z',more:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',gear:'M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',flame:'M12 3c1 4 6 6 6 11a6 6 0 01-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-8z',peak:'M2 20L9 7l4 7 3-4 6 10z',star:'M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.1-5.6-3.1L6.4 20l1.2-6.1L3 9.6l6.3-.8z',heart:'M12 20S3 14.500 3 8.500C3 4 9 3 12 7c3-4 9-3 9 1.500C21 14.500 12 20 12 20z'};
const icon=(n,s=22)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const ring=(pct,size,top,sub,col='var(--a)')=>{const r=size/2-7,c=2*Math.PI*r,p=Math.max(0,Math.min(100,pct||0));return `<div class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}"><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="rgba(255,255,255,.09)" stroke-width="8"/><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${c*p/100} ${c}" opacity="${p?1:0}" style="filter:drop-shadow(0 0 6px ${col})"/></svg><div><b>${top}</b><br><span class="small mute">${sub}</span></div></div>`};
const trophy=()=>{const m=['..yyyyyy..','yyywyyyyyy','y.ywyyyy.y','y.ywyyyy.y','.yywyyyyy.','...yyyy...','....yy....','....yy....','..oooooo..','..oooooo..'];return `<svg class="trophy" width="60" height="60" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true">${m.map((r,y)=>[...r].map((c,x)=>c==='.'?'':`<rect x="${x}" y="${y}" width="1" height="1" fill="${{y:'#ffc83d',w:'#fff1b0',o:'#b7791f'}[c]}"/>`).join('')).join('')}</svg>`};
function lineChart(pts,max,unit){
  if(pts.length<2)return '<div class="empty">Your line appears after two entries.</div>';
  const W=340,H=130,x0=new Date(parse(pts[0].d)).getTime(),span=parse(pts.at(-1).d).getTime()-x0||1;
  const xy=pts.map(p=>[8+(parse(p.d).getTime()-x0)/span*(W-16),H-10-p.v/max*(H-24)]);
  const path=xy.map((p,i)=>i?`C${(xy[i-1][0]+p[0])/2} ${xy[i-1][1]} ${(xy[i-1][0]+p[0])/2} ${p[1]} ${p[0]} ${p[1]}`:`M${p[0]} ${p[1]}`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${unit} over time"><defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop style="stop-color:var(--a);stop-opacity:.45"/><stop offset="1" style="stop-color:var(--a);stop-opacity:0"/></linearGradient></defs><path d="${path}L${xy.at(-1)[0]} ${H}L${xy[0][0]} ${H}Z" fill="url(#f)"/><path d="${path}" fill="none" style="stroke:var(--a);filter:drop-shadow(0 0 5px var(--a))" stroke-width="3"/>${xy.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#fff"/>`).join('')}</svg><div class="ch small mute" style="margin:0"><span>${nice(pts[0].d,{day:'numeric',month:'short'})}</span><span>${unit}</span><span>${nice(pts.at(-1).d,{day:'numeric',month:'short'})}</span></div>`}
function bars(vals,labels){const max=Math.max(1,...vals);return `<svg viewBox="0 0 340 120" width="100%" aria-hidden="true">${vals.map((v,i)=>{const w=340/vals.length,h=v/max*92;return `<rect x="${i*w+w*.2}" y="${100-Math.max(h,3)}" width="${w*.6}" height="${Math.max(h,3)}" rx="5" style="fill:var(--a)" opacity="${v?.9:.18}"/><text x="${i*w+w/2}" y="116" font-size="10" fill="#a29db8" text-anchor="middle">${labels[i]}</text>`}).join('')}</svg>`}

/* ---------- derived ---------- */
const goals=()=>db.goals.filter(g=>g.active!==false);
const checks=(d=today())=>db.checks[d]||{};
function activeDays(){const s=new Set(db.reviews.map(r=>r.date));for(const [d,m] of Object.entries(db.checks))if(Object.values(m).some(Boolean))s.add(d);return s}
function streak(){const s=activeDays();let d=today();if(!s.has(d))d=addDays(d,-1);let n=0;while(s.has(d)){n++;d=addDays(d,-1)}return n}
const thisWeek=a=>a.filter(x=>x.date>=monday(today())&&x.date<=today());
const rugbyCount=()=>new Set(thisWeek(db.rugby).map(x=>x.date)).size;

const MUSCLES=['Shoulders','Chest','Arms','Core','Back','Glutes','Quads','Hamstrings','Calves'];
/* rough estimate: each session loads muscles, load fades evenly over its recovery window */
function recovery(m){
  const o=db.body[m];if(o&&typeof o==='object'&&o.date===today())return o.pct;
  let load=0;const add=(date,amt,days)=>{const age=(parse(today())-parse(date))/864e5;if(age>=0&&age<days)load+=amt*(1-age/days)};
  db.gym.forEach(s=>{const hit=new Set((s.ex||[]).map(e=>e.muscle));if(hit.has(m))add(s.date,45,3)});
  db.rugby.forEach(s=>{const hard=s.type==='Match'?55:s.type==='Training'?30:0;if(hard&&['Quads','Hamstrings','Glutes','Calves','Core','Shoulders','Back'].includes(m))add(s.date,hard,3)});
  db.ski.forEach(s=>{if(['Quads','Glutes','Calves','Core'].includes(m))add(s.date,25,2)});
  return Math.max(20,Math.round(100-load));
}
const overall=()=>Math.round(sum(MUSCLES,recovery)/MUSCLES.length);
const colour=p=>p>=80?'var(--good)':p>=55?'var(--warn)':'var(--bad)';
const logged=()=>db.gym.length+db.rugby.length+db.ski.length>0;

/* ---------- UI state ---------- */
const ui={tab:'home',range:30,train:'gym',style:'week',cal:today().slice(0,7),day:today(),muscle:'Quads',side:'front',more:'menu',kickType:'Made'};
const head=(k,t,right='')=>`<header><div><div class="small mute">${k}</div><h1>${t}</h1></div>${right}</header>`;
const seg=(key,opts)=>`<div class="seg">${opts.map(([v,l])=>`<button class="${String(ui[key])===String(v)?'on':''}" data-a="ui" data-k="${key}" data-v="${v}">${l}</button>`).join('')}</div>`;
const card=(title,body,right='')=>`<section class="card"><div class="ch"><h2>${title}</h2>${right}</div>${body}</section>`;
const item=(title,sub,attrs='',right='')=>`<div class="item"><div class="g" ${attrs}><b>${esc(title)}</b><span class="small mute">${esc(sub||'')}</span></div>${right}</div>`;
const del=(list,id)=>`<button class="x" data-a="del" data-list="${list}" data-id="${id}" aria-label="Delete">×</button>`;
const history=(list,title,sub)=>db[list].length?db[list].map((x,i)=>({x,i})).sort((p,q)=>q.x.date.localeCompare(p.x.date)).slice(0,12).map(({x,i})=>item(title(x),sub(x),'',del(list,x.id??'i'+i))).join(''):'<div class="empty">Nothing logged yet.</div>';

/* ---------- screens ---------- */
function home(){
  const h=new Date().getHours(),g=goals(),c=checks(),n=g.filter(x=>c[x.id]).length,s=streak(),next=[7,14,30,50,100,200,365].find(x=>x>s)||s+100;
  const rev=db.reviews.filter(r=>!ui.range||r.date>addDays(today(),-ui.range)),byDay={};[...rev].reverse().forEach(r=>byDay[r.date]=r.rating);
  const pts=Object.keys(byDay).sort().map(d=>({d,v:byDay[d]})),mine=db.reviews.find(r=>r.date===today()),week=thisWeek(db.gym).length+rugbyCount();
  const next3=upcoming(3),days=Math.round((parse('2027-01-01')-parse(today()))/864e5);
  return head(nice(today(),{weekday:'long',day:'numeric',month:'long'}),`${h<12?'Morning':h<18?'Afternoon':'Evening'}, ${esc(db.name)}`,`<button class="ib" data-a="settings" aria-label="Settings">${icon('gear')}</button>`)+
  `<section class="card hero"><div style="flex:1"><div class="small mute">${days>0?`2027 starts in ${days} day${days>1?'s':''}`:'Keep pushing'}</div><div class="big">${s} day streak</div><div class="small mute">Next milestone: ${next} days</div><div class="bar"><i style="width:${s/next*100}%"></i></div></div>${ring(g.length?n/g.length*100:0,96,`${n}/${g.length}`,'today')}</section>
  <div class="two">
  <button class="card stat" data-a="go" data-tab="train" data-sub="gym">${icon('train')}<div class="big">${week}<span class="small mute"> / ${db.targets.gym+db.targets.rugby}</span></div><div class="small mute">Sessions this week</div></button>
  <button class="card stat" data-a="go" data-tab="train" data-sub="ski">${icon('peak')}<div class="big">${db.ski.length}</div><div class="small mute">Ski sessions</div></button>
  <button class="card stat" data-a="review">${icon('star')}<div class="big">${mine?mine.rating+'/5':'–'}</div><div class="small mute">Today's rating</div></button>
  <button class="card stat" data-a="go" data-tab="train" data-sub="body">${icon('heart')}<div class="big">${logged()?overall()+'%':'–'}</div><div class="small mute">Recovery estimate</div></button></div>`+
  `<button class="card yearlink" data-a="go" data-tab="year">${miniYear()}<span><b>Year in pixels</b><br><span class="small mute">Tick off your habits, day by day</span></span></button>`+
  card("Today's goals",`<div style="display:flex;gap:10px;align-items:center;margin-bottom:4px">${g.length&&n===g.length?trophy()+'<b class="good">Clean sweep. Well played.</b>':''}</div>`+(g.map(x=>`<button class="item" data-a="check" data-id="${x.id}" aria-pressed="${!!c[x.id]}"><span class="tick ${c[x.id]?'on':''}">${c[x.id]?'✓':''}</span><span class="g"><b>${esc(x.name)}</b><span class="small mute">${esc(x.category)}</span></span></button>`).join('')||'<div class="empty">Add your first goal.</div>'),`<button class="chip" data-a="goals">Edit</button>`)+
  card('Rate my day',`<div class="stars">${[1,2,3,4,5].map(i=>`<button class="${mine&&i<=mine.rating?'on':''}" data-a="rate" data-v="${i}" aria-label="${i} stars">★</button>`).join('')}</div><button class="btn w" data-a="review">${mine?'Edit notes':'Add notes'}</button>`)+
  card('Your progress',seg('range',[[7,'1W'],[30,'1M'],[90,'3M'],[365,'1Y']])+lineChart(pts,5,'Day rating'))+
  card('Coming up',next3.map(e=>item(e.title,`${nice(e.date)}${e.time?' · '+e.time:''}`)).join('')||'<div class="empty">Nothing planned.</div>',`<button class="chip" data-a="event">+ Add</button>`)+
  `<button class="btn p w" data-a="assistant">Ask your Life OS</button>`;
}

/* own muscle diagram, drawn for this app: one half, mirrored */
function figure(){
  const f=m=>`data-a="muscle" data-v="${m}" class="${ui.muscle===m?'sel':''}" style="fill:${colour(recovery(m))}"`;
  const both=x=>x+`<g transform="matrix(-1 0 0 1 200 0)">${x}</g>`;
  const p=(m,d)=>`<path ${f(m)} d="${d}"/>`;
  const base=`<path fill="rgba(255,255,255,.11)" d="M100 52L91 52Q91 66 80 70Q56 70 48 88Q42 104 42 122Q34 140 33 160Q27 180 24 204Q18 214 20 226Q27 232 33 224L36 210Q48 186 53 164Q62 146 63 122L70 110Q70 140 76 164Q76 180 72 196Q64 230 70 268Q74 288 74 300Q68 322 74 350L80 386Q70 396 74 400L94 400L93 384Q100 344 95 312L96 290Q101 250 100 214Z"/>`;
  const arm=p('Shoulders','M76 75Q56 72 50 90Q46 100 47 110Q56 110 62 101Q66 88 76 75Z')+
    p('Arms','M47 113Q56 114 62 106Q64 126 57 146Q50 156 42 152Q40 132 47 113Z')+
    p('Arms','M41 156Q49 160 56 153Q52 178 37 206L29 203Q30 176 41 156Z');
  const calf=p('Calves','M77 304Q86 298 93 306Q99 330 90 356L86 382L82 382Q70 346 72 328Q73 314 77 304Z');
  const front=both(base)+both(arm+
    p('Chest','M98 77L79 78Q66 88 65 104Q72 118 86 117Q96 115 98 108Z')+
    p('Core','M98 121Q90 120 86 123L85 139L98 139ZM98 142L85 142L85 159L98 159ZM98 162L86 162Q87 172 88 179L98 180ZM98 183L88 182Q92 198 98 206Z')+
    p('Core','M82 122L71 115Q72 145 79 166Q78 176 75 188L85 196Q81 160 82 122Z')+
    p('Quads','M74 198Q84 204 88 214Q84 252 85 288Q76 290 74 280Q62 236 74 198Z')+
    p('Quads','M91 217Q99 232 97 250Q96 272 93 290Q87 292 87 284Q87 248 91 217Z')+calf);
  const back=both(base)+both(arm+
    p('Back','M98 60Q94 70 78 74Q84 90 98 118Z')+
    p('Back','M76 80Q66 90 66 108Q70 134 84 156L96 146L96 122Q84 102 76 80Z')+
    p('Back','M98 126L98 180Q90 178 86 172Q88 158 98 126Z')+
    p('Glutes','M98 187Q82 180 75 188Q68 206 74 224Q86 234 98 224Z')+
    p('Hamstrings','M74 231Q82 236 86 233Q86 264 84 294L77 291Q66 260 74 231Z')+
    p('Hamstrings','M89 233Q94 232 98 229Q98 262 93 293L87 293Q89 262 89 233Z')+calf);
  return `<svg class="body" viewBox="14 6 172 400" aria-label="Muscle map, ${ui.side}"><ellipse cx="100" cy="32" rx="18" ry="22" fill="rgba(255,255,255,.16)"/>${ui.side==='front'?front:back}</svg>`;
}
function bodyScreen(){
  const m=ui.muscle,last=db.sleep[0];
  return card('Muscle map',seg('side',[['front','Front'],['back','Back']])+figure()+`<div class="center small mute" style="margin-top:8px">Tap a muscle. Green is fresh, amber is recovering, red is loaded.</div>`)+
  card(m,`<div style="display:flex;gap:14px;align-items:center">${ring(recovery(m),90,recovery(m)+'%','ready',colour(recovery(m)))}<div class="small mute">Estimated from your logged sessions. It is a rough guide, not a medical reading. Set it yourself if you feel different.</div></div><div class="row" style="margin-top:12px"><button class="btn" data-a="feel" data-v="100">Fresh</button><button class="btn" data-a="feel" data-v="65">Tired</button><button class="btn" data-a="feel" data-v="30">Sore</button></div>`)+
  card('All muscles',MUSCLES.map(x=>`<button class="item" data-a="muscle" data-v="${x}"><span class="g"><b>${x}</b><div class="bar"><i style="width:${recovery(x)}%;background:${colour(recovery(x))};box-shadow:none"></i></div></span><span class="small">${recovery(x)}%</span></button>`).join(''))+
  card('Sleep and readiness',last?item(`${last.hours?last.hours+' h · ':''}${last.quality}`,`${nice(last.date)}${last.notes?' · '+last.notes:''}`):'<div class="empty">No sleep logged yet.</div>',`<button class="chip" data-a="sleep">+ Log</button>`);
}
const train=()=>head('Train','Get after it')+seg('train',[['gym','Gym'],['rugby','Rugby'],['ski','Ski'],['body','Body']])+({gym,rugby,ski,body:bodyScreen})[ui.train]();

const money=k=>sum(db.money.filter(x=>x.kind===k),x=>x.amount);
const goalBar=(label,v,t,fmt=x=>x)=>`<div style="margin-bottom:14px"><div class="ch" style="margin:0"><b>${label}</b><span class="small mute">${fmt(v)} of ${fmt(t)}</span></div><div class="bar"><i style="width:${Math.max(0,Math.min(100,v/t*100))}%"></i></div></div>`;
const intake=()=>db.intake[today()]||{protein:0,water:0};
function more(){
  if(ui.more==='menu'){
    const gbp=x=>'£'+x.toLocaleString('en-GB'),hired=db.jobs.some(j=>j.status==='Got it');
    const healthDays=new Set([...db.gym,...db.rugby].filter(x=>x.date>=addDays(today(),-27)).map(x=>x.date)).size;
    return head('More','Your 2027')+card('2027 goals',`<div class="ch"><b>Get a job</b><span class="chip">${hired?'Done ✓':'In progress'}</span></div>`+goalBar('Invest',money('invest'),db.targets.invest,gbp)+goalBar('Save',money('save'),db.targets.save,gbp)+goalBar('Health and physique',healthDays,20,x=>x)+'<div class="small mute">Active days in the last 4 weeks</div>')+
    `<div class="two">${[['jobs','Job hunt',count(db.jobs.length,'application')],['money','Money','Invest and save'],['fuel','Nutrition',`${intake().protein} g protein today`],['journal','Journal',count(db.reviews.length,'review')]].map(([v,t,s])=>`<button class="card stat" data-a="ui" data-k="more" data-v="${v}"><b>${t}</b><div class="small mute">${s}</div></button>`).join('')}</div><button class="btn w" data-a="assistant">Assistant</button><button class="btn w" data-a="settings">Settings and backup</button>`;
  }
  const back=`<button class="ib" data-a="ui" data-k="more" data-v="menu" aria-label="Back">‹</button>`;
  if(ui.more==='jobs')return head('2027 goal','Job hunt',back)+`<button class="btn p w" style="margin:0 0 12px" data-a="job">Add application</button>`+card('Applications',db.jobs.map(j=>`<div class="item"><button class="g" style="text-align:left" data-a="stage" data-id="${j.id}"><b>${esc(j.role)}</b><span class="small mute">${esc(j.company)} · ${nice(j.date)}</span></button><button class="chip" data-a="stage" data-id="${j.id}">${j.status}</button>${del('jobs',j.id)}</div>`).join('')||'<div class="empty">Add your first application. Tap a status to move it on.</div>');
  if(ui.more==='money')return head('2027 goals','Money',back)+`<section class="card">${goalBar('Invested',money('invest'),db.targets.invest,x=>'£'+x)}${goalBar('Saved',money('save'),db.targets.save,x=>'£'+x)}<button class="btn p w" data-a="money">Add an amount</button></section>`+card('History',history('money',x=>`${x.kind==='invest'?'Invested':'Saved'} £${x.amount}`,x=>`${nice(x.date)}${x.note?' · '+x.note:''}`));
  if(ui.more==='fuel'){const t=intake();return head('Fuel','Nutrition',back)+`<div class="two">${[['protein','g',[10,25,40]],['water','ml',[250,500,750]]].map(([k,u,a])=>`<section class="card center">${ring(t[k]/db.targets[k]*100,100,t[k],u)}<div class="small mute" style="margin:6px 0">${k} · target ${db.targets[k]}</div><div class="three">${a.map(v=>`<button class="chip" style="min-height:36px;padding:4px" data-a="intake" data-k="${k}" data-v="${v}">+${v}</button>`).join('')}</div><button class="small mute" style="min-height:36px" data-a="intake" data-k="${k}" data-v="reset">Reset</button></section>`).join('')}</div>`+card('Meals',history('meals',x=>x.name,x=>`${nice(x.date)}${x.notes?' · '+x.notes:''}`),`<button class="chip" data-a="meal">+ Add</button>`)}
  return head('Reflect','Journal',back)+card('Daily reviews',db.reviews.map(r=>item(`${nice(r.date)} · ${r.rating}/5`,[r.well,r.learned,r.tomorrow].filter(Boolean).join(' · '))).join('')||'<div class="empty">No reviews yet.</div>');
}

const SCREENS={home:()=>home(),train:()=>train(),calendar:()=>calendar(),wardrobe:()=>wardrobe(),more:()=>more(),year:()=>year()};
function render(){
  document.documentElement.dataset.theme=db.theme;
  paintBackground();
  $('#view').innerHTML=SCREENS[ui.tab]();
  if(ui.tab==='calendar')afterCalendar();
  $('#tabs').innerHTML=[['home','home','Home'],['train','train','Train'],['calendar','cal','Calendar'],['wardrobe','shirt','Wardrobe'],['more','more','More']].map(([t,i,l])=>`<button class="${ui.tab===t?'on':''}" data-a="go" data-tab="${t}">${icon(i)}${l}</button>`).join('');
}

/* ---------- sheets and forms ---------- */
let onSubmit=null,draft=null;
function sheet(html,submit){$('#sheetbody').innerHTML=html;onSubmit=submit||null;$('#sheet').hidden=false;$('.panel').scrollTop=0;document.body.style.overflow='hidden'}
function close(){$('#sheet').hidden=true;document.body.style.overflow='';draft=null}
let tt;function toast(s){const t=$('#toast');t.textContent=s;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2200)}
const inp=(n,l,type='text',v='',extra='')=>`<label>${l}<input name="${n}" type="${type}" value="${esc(v)}" ${extra}></label>`;
const sel=(n,l,opts,v)=>`<label>${l}<select name="${n}">${opts.map(o=>`<option ${o===v?'selected':''}>${o}</option>`).join('')}</select></label>`;
const area=(n,l,v='')=>`<label>${l}<textarea name="${n}">${esc(v)}</textarea></label>`;
function form(title,fields,cb,label='Save'){sheet(`<h2>${title}</h2><form>${fields}<button class="btn p w">${label}</button></form>`,async f=>{if(await cb(f)===false)return;save();close();render();toast('Saved')})}

function review(rating){
  const r=db.reviews.find(x=>x.date===today())||{};
  form('Rate my day',sel('rating','Stars',['1','2','3','4','5'],String(rating||r.rating||3))+area('well','What went well?',r.well)+area('learned','What did I learn?',r.learned)+area('tomorrow','One thing for tomorrow',r.tomorrow),f=>setReview({rating:+f.rating,well:f.well,learned:f.learned,tomorrow:f.tomorrow}));
}
function setReview(v){const i=db.reviews.findIndex(x=>x.date===today());if(i<0)db.reviews.unshift({date:today(),...v});else Object.assign(db.reviews[i],v)}

function settings(){
  const t=db.targets;
  sheet(`<h2>Settings</h2><label>Colour theme</label><div class="row" style="margin-top:6px">${[['nebula','Nebula'],['ember','Ember'],['volt','Volt']].map(([v,l])=>`<button class="btn ${db.theme===v?'p':''}" data-a="theme" data-v="${v}">${l}</button>`).join('')}</div>
  <form>${inp('name','Your name','text',db.name)}<div class="two" style="margin:0">${inp('gym','Gym per week','number',t.gym,'min="1"')}${inp('rugby','Rugby per week','number',t.rugby,'min="1"')}${inp('protein','Protein (g)','number',t.protein,'min="1"')}${inp('water','Water (ml)','number',t.water,'min="1"')}${inp('invest','Invest goal (£)','number',t.invest,'min="1"')}${inp('save','Save goal (£)','number',t.save,'min="1"')}</div><button class="btn p w">Save settings</button></form>
  <h2 style="margin-top:22px">Backgrounds</h2><p class="small mute">Use your own photo behind any screen.</p>${Object.entries(SCENES).map(([k,l])=>`<div class="item"><div class="g"><b>${l}</b></div><label class="chip pickbg">${photos['bg-'+k]?'Change':'Choose photo'}<input type="file" accept="image/*" data-bg="${k}" hidden></label>${photos['bg-'+k]?`<button class="x" data-a="nobg" data-v="${k}" aria-label="Use built-in">×</button>`:''}</div>`).join('')}
  <h2 style="margin-top:22px">Backup</h2><p class="small mute">Everything stays on this phone, so save a backup to Files now and then. Photos are included.</p><button class="btn w" data-a="export">Back up my data</button><label>Restore from a backup<input type="file" id="restore" accept=".json,application/json"></label><button class="btn w danger" data-a="wipe">Erase everything</button>`,f=>{
    db.name=f.name.trim()||'Barney';for(const k in db.targets)db.targets[k]=Math.max(1,+f[k]||DEFAULTS.targets[k]);save();close();render();toast('Saved')});
}
async function share(name,type,text){
  const file=new File([text],name,{type});
  if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
/* offline helper: answers from saved data with simple rules, not a language model */
function reply(q){
  q=q.toLowerCase();const g=goals(),c=checks(),left=g.filter(x=>!c[x.id]).map(x=>x.name);
  if(/week|plan/.test(q)){const u=upcoming(5);return `This week: ${thisWeek(db.gym).length}/${db.targets.gym} gym, ${rugbyCount()}/${db.targets.rugby} rugby.\n${u.length?'Coming up:\n'+u.map(e=>`• ${nice(e.date)} ${e.title}`).join('\n'):'Nothing in your calendar yet. Add your usual training as weekly events.'}`}
  if(/kick/.test(q))return db.kicks.length?`${rate(db.kicks)} from ${db.kicks.length} kicks. See Train, Rugby for the side and distance split.`:'No kicks logged yet. Go to Train, Rugby and tap the pitch.';
  if(/recover|sore|train today|body/.test(q)){if(!logged())return 'Log a session first so I have something to go on.';const a=MUSCLES.map(m=>[m,recovery(m)]).sort((x,y)=>x[1]-y[1]);return `Most loaded: ${a[0][0]} (${a[0][1]}%). Freshest: ${a.at(-1)[0]} (${a.at(-1)[1]}%). This is an estimate from your logs, so go by how you feel.`}
  if(/outfit|wear/.test(q)){const o=db.outfits[today()];return o?'Today: '+Object.values(o).map(id=>piece(id)?.name).filter(Boolean).join(', '):'Nothing planned for today. Go to Wardrobe and tap Shuffle my week.'}
  if(/money|save|invest/.test(q))return `Invested £${money('invest')} of £${db.targets.invest}. Saved £${money('save')} of £${db.targets.save}.`;
  if(/goal|today|left|progress/.test(q))return left.length?'Still to do today:\n'+left.map(x=>'• '+x).join('\n'):'All of today’s goals are done.';
  return 'I can answer about your week, goals, goal kicking, recovery, outfit and money. I run on simple rules on your phone, so I can’t chat like a full AI.';
}
function assistant(){
  sheet(`<h2 style="margin-bottom:10px">Assistant</h2>${db.chat.slice(-8).map(m=>`<div class="msg ${m.me?'me':''}">${esc(m.t)}</div>`).join('')||'<p class="small mute">Offline helper. It reads what you have saved and nothing leaves your phone.</p>'}<div class="row">${['Plan my week','What is left today?','How is my kicking?','What should I wear?'].map(q=>`<button class="chip" style="min-height:36px" data-a="ask" data-v="${q}">${q}</button>`).join('')}</div><form>${inp('q','Ask','text','','autocomplete="off"')}<button class="btn p w">Send</button></form>`,f=>ask(f.q));
}
function ask(q){if(!q.trim())return;db.chat=[...db.chat,{me:1,t:q},{t:reply(q)}].slice(-30);save();assistant();$('.panel').scrollTop=1e5}

const ACTIONS={
  go:b=>{ui.tab=b.dataset.tab;if(b.dataset.sub)ui.train=b.dataset.sub;if(ui.tab==='more')ui.more='menu';close();render();scrollTo(0,0)},
  ui:b=>{const v=b.dataset.v;ui[b.dataset.k]=b.dataset.k==='range'?+v:v;const x=$('.week')?.scrollLeft;render();if(b.dataset.k==='more')scrollTo(0,0)},
  close,
  check:b=>{const d=db.checks[today()]||={};d[b.dataset.id]=!d[b.dataset.id];save();render()},
  rate:b=>{setReview({rating:+b.dataset.v});save();render();toast('Rated')},
  review:()=>review(),
  settings,assistant,
  ask:b=>ask(b.dataset.v),
  goals:()=>{sheet(`<h2>Daily goals</h2>${db.goals.map(g=>item(g.name,g.category,'',del('goals',g.id))).join('')}<form>${inp('name','New goal','text','','required')}${sel('category','Category',['Personal','Fitness','Health','Job','Money','Rugby','Skiing'])}<button class="btn p w">Add goal</button></form>`,f=>{db.goals.push({id:uid(),name:f.name,category:f.category,active:true});save();render();ACTIONS.goals()})},
  del:b=>{const {list,id}=b.dataset;if(!confirm('Delete this?'))return;const i=id[0]==='i'?+id.slice(1):db[list].findIndex(x=>String(x.id)===id);if(i>-1)db[list].splice(i,1);save();render();if(!$('#sheet').hidden){list==='goals'?ACTIONS.goals():close()}},
  muscle:b=>{ui.muscle=b.dataset.v||b.getAttribute('data-v');const inBack=['Back','Glutes','Hamstrings'],inFront=['Chest','Core','Quads'];if(inBack.includes(ui.muscle))ui.side='back';if(inFront.includes(ui.muscle))ui.side='front';render()},
  feel:b=>{db.body[ui.muscle]={date:today(),pct:+b.dataset.v};save();render();toast('Set for today')},
  sleep:()=>form('Sleep',inp('hours','Hours slept','number','','step="0.25" min="0" max="24" inputmode="decimal"')+sel('quality','Quality',['Restful','Okay','Restless'])+area('notes','Notes'),f=>{db.sleep.unshift({id:uid(),date:today(),...f})}),
  job:()=>form('Application',inp('role','Role','text','','required')+inp('company','Company','text','','required')+sel('status','Status',STAGES,'Applied')+inp('date','Date','date',today(),'required'),f=>{db.jobs.unshift({id:uid(),...f})}),
  stage:b=>{const j=db.jobs.find(x=>String(x.id)===b.dataset.id);j.status=STAGES[(STAGES.indexOf(j.status)+1)%STAGES.length];save();render()},
  money:()=>form('Add amount',sel('kind','Type',['Saved','Invested'])+inp('amount','Amount (£, use minus to take out)','number','','step="0.01" required')+inp('note','Note'),f=>{db.money.push({id:uid(),date:today(),kind:f.kind==='Saved'?'save':'invest',amount:+f.amount,note:f.note})}),
  intake:b=>{const {k,v}=b.dataset,t=db.intake[today()]||={protein:0,water:0};t[k]=v==='reset'?0:t[k]+ +v;save();render()},
  meal:()=>form('Meal',inp('name','Meal','text','','required')+area('notes','What was in it?'),f=>{db.meals.unshift({id:uid(),date:today(),...f})}),
  theme:b=>{db.theme=b.dataset.v;save();render();settings()},
  export:()=>share(`lifeos-backup-${today()}.json`,'application/json',JSON.stringify({...db,photos})),
  wipe:async()=>{if(!confirm('Erase all Life OS data on this phone? This cannot be undone.'))return;localStorage.removeItem(KEY);try{await done((await store('readwrite')).clear())}catch(e){}location.reload()}
};
const STAGES=['Saved','Applied','Interview','Offer','Got it','No'];
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)ACTIONS[b.dataset.a]?.(b,e)});
document.addEventListener('submit',e=>{e.preventDefault();onSubmit?.(Object.fromEntries(new FormData(e.target)))});
document.addEventListener('input',e=>{
  if(!draft)return;const t=e.target,{f,i,j}=t.dataset;
  if(f){j===undefined?draft.ex[i][f]=t.value:draft.ex[i].sets[j][f]=t.value}else if(t.name)draft[t.name]=t.value;else return;
  keepDraft();
});
document.addEventListener('change',e=>{
  if(e.target.id!=='restore')return;const file=e.target.files[0];if(!file)return;
  file.text().then(async text=>{
    const d=JSON.parse(text);if(!d||!Array.isArray(d.goals))throw 0;
    if(!confirm('Replace what is on this phone with this backup?'))return;
    for(const [k,v] of Object.entries(d.photos||{}))if(/^data:image\/[a-z]+;base64,[A-Za-z0-9+\/=]+$/.test(v))await putPhoto(/^\d+$/.test(k)?+k:k,v);
    delete d.photos;
    /* ids must be numbers: they are written into the page */
    for(const list of Object.keys(DEFAULTS))if(Array.isArray(DEFAULTS[list]))(d[list]||[]).forEach(x=>{if(x&&x.id!==undefined)x.id=+x.id||uid()});
    db=migrate(d);save();close();render();toast('Backup restored');
  }).catch(()=>toast('That is not a Life OS backup'));
});
/* new day while the app sat in the background */
let seen=today();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&today()!==seen){seen=ui.day=today();ui.cal=seen.slice(0,7);render()}});

