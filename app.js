const K='athleteos',$=s=>document.querySelector(s);
let D={},ok=true;try{D=JSON.parse(localStorage.getItem(K))||{}}catch(e){ok=false}
for(const k of ['habits','goals','events','gym','rugby','ski','review','food','clothes'])D[k]=D[k]||[];
const iso=(d=new Date)=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10),ago=n=>{const d=new Date;d.setDate(d.getDate()-n);return iso(d)};
const E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let tab='Home',sub='Gym',day=iso(),month=new Date;month.setDate(1);
function save(){if(ok)try{localStorage.setItem(K,JSON.stringify(D))}catch(e){alert('Storage is full. That change was not saved, so export a backup.')}render()}
function streak(h){let i=h.done.includes(iso())?0:1,n=0;while(h.done.includes(ago(i++)))n++;return n}
const card=(t,b)=>`<section class="card"><h2>${t}</h2>${b}</section>`;
const del=(k,i)=>`<button class="x" aria-label="Delete" onclick="if(this.dataset.s){D.${k}.splice(${i},1);save()}else{this.dataset.s=1;this.textContent='Delete?'}">✕</button>`;
const F={habits:[['name','Habit']],goals:[['name','Goal'],['date','Deadline','date']],events:[['name','Event'],['type','Type',['Training','Rugby','Skiing','School','Personal','Rest']],['time','Time','time']],
gym:[['name','Exercise'],['sets','Sets','number'],['reps','Reps','number'],['kg','Weight (kg)','number']],
rugby:[['name','Opponent or practice'],['pm','Penalties scored','number'],['pa','Penalties taken','number'],['cm','Conversions scored','number'],['ca','Conversions taken','number'],['note','Reflection','area']],
ski:[['name','Trick'],['stage','Stage',['Not started','Learning','Developing','Consistent','Mastered']],['note','Notes','area']],
review:[['name','Stars',['5','4','3','2','1']],['note','What went well?','area'],['next','Focus for tomorrow','area']],
food:[['name','What did you eat or drink?'],['meal','Meal',['Breakfast','Lunch','Dinner','Snack','Water']]]};
const form=(k,label)=>`<form onsubmit="add(event,'${k}')">`+F[k].map(([n,l,t])=>Array.isArray(t)?`<select name="${n}" aria-label="${l}">${t.map(o=>`<option>${o}</option>`).join('')}</select>`:t=='area'?`<textarea name="${n}" placeholder="${l}"></textarea>`:`<input name="${n}" aria-label="${l}" placeholder="${l}" type="${t||'text'}" ${t=='number'?'min="0" step="any" inputmode="decimal"':''} ${n=='name'?'required':''}>${t=='date'||t=='time'?`<small>${l}</small>`:''}`).join('')+`<button>${label}</button></form>`;
function add(e,k){e.preventDefault();const o=Object.fromEntries(new FormData(e.target));
if(k=='rugby'&&(+o.pm>+o.pa||+o.cm>+o.ca))return alert('Scored cannot be more than taken.');
o.d=k=='events'?day:iso();if(k=='habits')o.done=[];if(k=='goals')o.p=0;D[k].push(o);save()}
const list=(k,fn)=>D[k].map((o,i)=>`<div class="row">${fn(o,i)}${del(k,i)}</div>`).reverse().join('')||'<small>Nothing yet. Add your first one.</small>';
const habits=()=>list('habits',(h,i)=>`<button class="px ${h.done.includes(iso())?'on':''}" aria-label="Tick habit" onclick="tick(${i})"></button><span>${E(h.name)}<small>🔥 ${streak(h)} day streak</small></span>`);
function tick(i){const a=D.habits[i].done,x=a.indexOf(iso());x<0?a.push(iso()):a.splice(x,1);save()}
const events=d=>D.events.map((e,i)=>e.d==d?`<div class="row"><span>${E(e.name)}<small>${E(e.type)} ${E(e.time)}</small></span>${del('events',i)}</div>`:'').join('')||'<small>No events on this day.</small>';
const art=`<svg viewBox="0 0 400 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#130a25"/><stop offset=".7" stop-color="#7e22ce"/><stop offset="1" stop-color="#e9a8fc"/></linearGradient></defs><path fill="url(#s)" d="M0 0h400v230H0z"/><path fill="#6d3fb0" d="M0 190 90 110l50 40 120-105 80 90 60-35v130H0z"/><path fill="#e9ddff" d="m260 45 37 42-20-7-12 14-10-17-24 10zM90 110l25 20-20-5-12 10z"/><path fill="#2a1350" d="M0 230v-55l80-35 70 55 90-60 70 55 90-40v80z"/><path fill="#0d071a" d="M0 230v-25q100-35 200 0t200-15v40z"/><g stroke="#0d071a" stroke-width="5" stroke-linecap="round" fill="none"><path d="m285 118 70 24M300 100l45 55M320 100l5 20 14 8M322 110l-18 8"/><circle cx="318" cy="91" r="5"/></g></svg>`;
const V={
Home(){const n=D.habits.length,c=D.habits.filter(h=>h.done.includes(iso())).length,pc=n?Math.round(c/n*100):0,h=new Date().getHours();
const week=[6,5,4,3,2,1,0].map(i=>{const d=ago(i);return[d,D.gym.concat(D.rugby,D.ski).filter(x=>x.d==d).length]}),max=Math.max(1,...week.map(w=>w[1]));
return `<div class="hero">${art}<div><h1>2027<br>Athlete OS</h1>Good ${h<12?'morning':h<18?'afternoon':'evening'}, Barney 👋<small style="color:#fff">${new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})}</small></div></div><div class="grid">`+
card('Today',`<div class="ring" style="--v:${pc}"><b>${pc}%</b></div><p style="text-align:center">${c} of ${n} habits done</p>`)+card("Today's plan",habits()+events(iso()))+
card('Training this week',`<div class="bars">${week.map(([d,v])=>`<div><i style="height:${v/max*90}px"></i><small>${'SMTWTFS'[new Date(d+'T12:00').getDay()]}</small></div>`).join('')}</div>`)+
card('Goals',D.goals.map(g=>`<div class="row"><span>${E(g.name)}<progress max="100" value="${+g.p}" style="width:100%;accent-color:#a855f7"></progress></span>${+g.p}%</div>`).join('')||'<small>Set a goal in the Goals tab.</small>')+'</div>'},
Habits:()=>'<h1>Daily habits</h1><div class="grid">'+card('Tick them off',habits())+card('New habit',form('habits','Add habit'))+'</div>',
Goals:()=>'<h1>2027 goals</h1><div class="grid">'+card('Progress',list('goals',(g,i)=>`<span>${g.p==100?'🏆 ':''}${E(g.name)}<small>${g.p}% ${E(g.date)}</small><input type="range" step="5" value="${+g.p}" aria-label="Progress" onchange="D.goals[${i}].p=+this.value;save()"></span>`))+card('New goal',form('goals','Add goal'))+'</div>',
Calendar(){const y=month.getFullYear(),m=month.getMonth(),off=(month.getDay()+6)%7,len=new Date(y,m+1,0).getDate();let c='MTWTFSS'.split('').map(x=>`<small>${x}</small>`).join('')+'<i></i>'.repeat(off);
for(let i=1;i<=len;i++){const d=iso(new Date(y,m,i));c+=`<button class="${d==day?'on':''} ${D.events.some(e=>e.d==d)?'has':''}" onclick="day='${d}';render()">${i}</button>`}
return '<h1>Calendar</h1><div class="grid">'+card(month.toLocaleDateString('en-GB',{month:'long',year:'numeric'}),`<button onclick="move(-1)">‹ Previous</button> <button onclick="move(1)">Next ›</button><div class="cal">${c}</div>`)+card(day,events(day)+form('events','Add event'))+'</div>'},
Train(){let top='';if(sub=='Rugby'){const s=k=>D.rugby.reduce((a,r)=>a+ +r[k],0),p=(a,b)=>b?Math.round(a/b*100)+'%':'–';
top=card('Kicking accuracy',`<div class="ring" style="--v:${parseInt(p(s('pm')+s('cm'),s('pa')+s('ca')))||0}"><b>${p(s('pm')+s('cm'),s('pa')+s('ca'))}</b></div><p>Penalties ${p(s('pm'),s('pa'))}, conversions ${p(s('cm'),s('ca'))}<br>Kicking points: ${s('pm')*3+s('cm')*2}</p>`)}
const show={gym:o=>`<span>${E(o.name)}<small>${E(o.sets)} × ${E(o.reps)} at ${E(o.kg)} kg, ${o.d}</small></span>`,rugby:o=>`<span>${E(o.name)}<small>Pens ${+o.pm}/${+o.pa}, cons ${+o.cm}/${+o.ca}, ${o.d}<br>${E(o.note)}</small></span>`,ski:(o,i)=>`<span>${E(o.name)}<small>${E(o.note)}</small><select aria-label="Stage" onchange="D.ski[${i}].stage=this.value;save()">${F.ski[1][2].map(x=>`<option ${x==o.stage?'selected':''}>${x}</option>`).join('')}</select></span>`},k=sub=='Ski'?'ski':sub.toLowerCase();
return `<h1>Training</h1>${['Gym','Rugby','Ski'].map(x=>`<button class="${x==sub?'':'x'}" onclick="sub='${x}';render()">${x}</button>`).join(' ')}<div class="grid">${top}${card('Log '+sub.toLowerCase(),form(k,'Save'))}${card('History',list(k,show[k]))}</div>`},
More:()=>'<h1>Life</h1><div class="grid">'+card('Rate my day',form('review','Save review')+list('review',r=>`<span>${'★'.repeat(+r.name)}<small>${r.d}: ${E(r.note)} ${E(r.next)}</small></span>`))+
card('Food and water journal',form('food','Add entry')+list('food',f=>`<span>${E(f.name)}<small>${E(f.meal)}, ${f.d}</small></span>`))+
card('Wardrobe',`<label class="btn">Add clothing photo<input type="file" accept="image/*" hidden onchange="photo(this.files[0])"></label><div class="grid" style="grid-template-columns:repeat(3,1fr)">${D.clothes.map((c,i)=>`<div><img src="${E(c)}" alt="Clothing item">${del('clothes',i)}</div>`).join('')}</div>`)+
card('Backup',`<p><button onclick="backup()">Export backup</button></p><label class="btn">Restore backup<input type="file" accept=".json" hidden onchange="restore(this.files[0])"></label>`)+'</div>'};
function move(n){month.setMonth(month.getMonth()+n);render()}
function photo(f){const i=new Image;i.onload=()=>{const c=document.createElement('canvas'),s=Math.min(i.width,i.height);c.width=c.height=360;c.getContext('2d').drawImage(i,(i.width-s)/2,(i.height-s)/2,s,s,0,0,360,360);D.clothes.push(c.toDataURL('image/jpeg',.7));save()};i.src=URL.createObjectURL(f)}
function backup(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(D)],{type:'application/json'}));a.download='athlete-os-backup.json';a.click()}
async function restore(f){try{const x=JSON.parse(await f.text());if(!Array.isArray(x.habits))throw 0;if(confirm('Replace everything with this backup?')){for(const k in D)D[k]=Array.isArray(x[k])?x[k]:[];ok=true;save()}}catch(e){alert('That is not an Athlete OS backup.')}}
function render(){$('#v').innerHTML=(ok?'':'<p>Saved data could not be read. Changes will not be saved.</p>')+V[tab]();
$('#n').innerHTML=Object.keys(V).map((t,i)=>`<button class="${t==tab?'on':''}" onclick="tab='${t}';render();scrollTo(0,0)"><b>${'⌂☑◎▦⚡☰'[i]}</b>${t}</button>`).join('')}
render();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
