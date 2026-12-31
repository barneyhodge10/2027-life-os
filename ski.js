'use strict';
/* [name, category, difficulty 1-5, learn this first] */
const TRICKS=[['Straight air','Jumps',1],['180','Spins',1,'Straight air'],['Switch 180','Spins',2,'Switch skiing'],['360','Spins',2,'180'],['Switch 360','Spins',3,'Switch 180'],['540','Spins',3,'360'],['Frontside 540','Spins',3,'360'],['720','Spins',4,'540'],['900','Spins',5,'720'],['1080','Spins',5,'900'],
['Switch skiing','Basics',1],['Ollie','Basics',1],['Nose butter','Butters',2,'Ollie'],['Tail butter','Butters',2,'Ollie'],['Butter 360','Butters',3,'Nose butter'],
['Safety grab','Grabs',1,'Straight air'],['Mute grab','Grabs',2,'Safety grab'],['Japan grab','Grabs',2,'Safety grab'],['Tail grab','Grabs',2,'Safety grab'],['Blunt grab','Grabs',3,'Tail grab'],
['50-50 box','Rails',1],['Boardslide','Rails',2,'50-50 box'],['270 on','Rails',3,'Boardslide'],['Switch up','Rails',3,'Boardslide'],['Rail to 180','Rails',2,'50-50 box'],['270 out','Rails',3,'Rail to 180'],['450 on','Rails',4,'270 on'],
['Cork 360','Off-axis',3,'360'],['Cork 540','Off-axis',4,'Cork 360'],['Cork 7','Off-axis',4,'Cork 540'],['Double Cork 7','Off-axis',5,'Cork 7'],
['Backflip','Flips',4,'360'],['Frontflip','Flips',4,'360']];
const SKIRANKS=[['First tracks',0],['Park regular',50],['Spin doctor',120],['Rail rider',220],['Air master',340],['Slopestyle threat',480],['Podium material',650]];
let skiTab='mine',skiCat='Spins',skiClock;
const known=n=>db.tricks.find(t=>t.name===n);
const info=n=>TRICKS.find(t=>t[0]===n);
const confident=n=>known(n)?.status==='Confident';
const skiPoints=()=>sum(db.tricks,t=>(info(t.name)?.[2]||3)*10*(t.status==='Confident'?1:t.status==='Developing consistency'?.5:0));
function suggest(){
  const ready=TRICKS.filter(t=>!confident(t[0])&&(!t[3]||confident(t[3])));
  /* work back from season goals to the first step still missing */
  const steps=db.tricks.filter(t=>t.goal&&t.status!=='Confident').map(g=>{let n=g.name;while(info(n)?.[3]&&!confident(info(n)[3]))n=info(n)[3];return info(n)}).filter(Boolean);
  const pool=[...new Set(steps.length?steps:ready.sort((a,b)=>a[2]-b[2]).slice(0,4))];
  return pool[Math.floor(parse(today())/864e5)%pool.length];
}
const clock=()=>{const s=Math.floor((Date.now()-db.skiStart)/1000);return `${Math.floor(s/3600)}:${String(Math.floor(s/60)%60).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`};
function ski(){
  const p=Math.round(skiPoints()),i=SKIRANKS.findLastIndex(r=>p>=r[1]),next=SKIRANKS[i+1],tip=suggest(),lands=sum(db.tricks,t=>t.lands),goalsList=db.tricks.filter(t=>t.goal);
  clearInterval(skiClock);if(db.skiStart)skiClock=setInterval(()=>{const c=$('#clock');c?c.textContent=clock():clearInterval(skiClock)},1000);
  const hero=`<section class="card hero"><div style="flex:1"><div class="small mute">Rank</div><div class="big" style="font-size:24px">${SKIRANKS[i][0]}</div><div class="small mute">${p} points${next?` · ${next[1]-p} to ${next[0]}`:''}</div><div class="bar"><i style="width:${next?(p-SKIRANKS[i][1])/(next[1]-SKIRANKS[i][1])*100:100}%"></i></div></div></section>`+
  card('Session',db.skiStart?`<div class="clock" id="clock">${clock()}</div><button class="btn p w" data-a="skistop">Finish session</button><div class="small mute center">Tap “Landed” on a trick below to count it.</div>`:`<div class="row"><button class="btn p" data-a="skistart">Start session timer</button><button class="btn" data-a="ski">Log past session</button></div>`)+
  tabrow(skiTab,'stab',[['mine','My tricks'],['library','Library'],['badges','Badges'],['log','Journal']]);
  if(skiTab==='mine')return hero+(tip?card('Today’s suggestion',`<div class="ch" style="margin:0"><div><b>${tip[0]}</b><div class="small mute">${tip[1]} · difficulty ${'●'.repeat(tip[2])}</div></div>${known(tip[0])?'':`<button class="chip" data-a="track" data-v="${tip[0]}">Track it</button>`}</div>${tip[2]>=4?'<p class="small mute">Big one. Learn it with a coach, ideally on an airbag or trampoline first.</p>':''}`):'')+
    card(`Season goals (${goalsList.length}/5)`,goalsList.map(t=>item(t.name,t.status)).join('')||'<div class="empty">Tap ☆ on up to five tricks you want this season.</div>')+
    card('Progression',db.tricks.map(t=>{const l=Math.max(0,LEVELS.indexOf(t.status));return `<div class="trick"><div class="ch" style="margin:0"><button class="x" data-a="goalstar" data-id="${t.id}" aria-label="Season goal" style="${t.goal?'color:var(--warn)':''}">${t.goal?'★':'☆'}</button><button class="g" data-a="level" data-id="${t.id}"><b>${esc(t.name)}</b><span class="small mute">${t.status} · tap to change</span></button><button class="chip land" data-a="land" data-id="${t.id}">Landed ${t.lands||0}</button>${del('tricks',t.id)}</div><div class="steps">${[1,2,3].map(s=>`<i class="${l>=s?'on':''}"></i>`).join('')}</div></div>`}).join('')||'<div class="empty">Add tricks from the library.</div>',`<button class="chip" data-a="trick">+ Custom</button>`);
  if(skiTab==='library'){const cats=[...new Set(TRICKS.map(t=>t[1]))];return hero+`<div class="pills">${cats.map(c=>`<button class="chip ${c===skiCat?'sel':''}" data-a="scat" data-v="${c}">${c}</button>`).join('')}</div>`+card(skiCat,TRICKS.filter(t=>t[1]===skiCat).sort((a,b)=>a[2]-b[2]).map(t=>`<div class="item"><div class="g"><b>${t[0]}</b><span class="small mute">${'●'.repeat(t[2])}${'○'.repeat(5-t[2])}${t[3]?' · after '+t[3]:''}</span></div>${known(t[0])?`<span class="chip">✓ Tracking</span>`:`<button class="chip sel" data-a="track" data-v="${t[0]}">+ Add</button>`}</div>`).join(''))}
  if(skiTab==='badges'){const c=db.tricks.filter(t=>t.status==='Confident'),h=sum(db.ski,s=>s.hours);const B=[['First session',db.ski.length>=1],['10 sessions',db.ski.length>=10],['10 hours',h>=10],['First trick locked in',c.length>=1],['Five locked in',c.length>=5],['100 landings',lands>=100],['Spin to win: 540',confident('540')||confident('Frontside 540')],['Rail ready',c.filter(t=>info(t.name)?.[1]==='Rails').length>=3],['Grab bag',c.filter(t=>info(t.name)?.[1]==='Grabs').length>=3]];return hero+card('Badges',`<div class="ranks">${B.map(([n,got])=>`<div class="center ${got?'':'locked'}">${badge(got?.9:0,52)}<div class="small">${n}</div></div>`).join('')}</div>`)}
  return hero+card('Totals',tiles([[db.ski.length,'Sessions'],[Math.round(sum(db.ski,s=>s.hours)*10)/10,'Hours'],[lands,'Landings']]))+card('Session journal',history('ski',x=>[x.focus,x.location].filter(Boolean).join(' · ')||'Ski session',x=>`${nice(x.date)}${x.hours?` · ${x.hours} h`:''}${x.notes?' · '+x.notes:''}`));
}
const byId=b=>db.tricks.find(x=>String(x.id)===b.dataset.id);
Object.assign(ACTIONS,{
  stab:b=>{skiTab=b.dataset.v;render()},scat:b=>{skiCat=b.dataset.v;render()},
  track:b=>{db.tricks.push({id:uid(),name:b.dataset.v,category:info(b.dataset.v)[1],status:'Learning',lands:0});save();render();toast('Added to My tricks')},
  goalstar:b=>{const t=byId(b);if(!t.goal&&db.tricks.filter(x=>x.goal).length>=5)return toast('Five season goals is the limit');t.goal=!t.goal;save();render()},
  land:b=>{const t=byId(b);t.lands=(t.lands||0)+1;if(t.status==='Not started')t.status='Learning';save();render()},
  skistart:()=>{db.skiStart=Date.now();save();render()},
  skistop:()=>{const hrs=Math.round((Date.now()-db.skiStart)/36e4)/10;form('Finish session',inp('location','Where')+sel('focus','Focus',['Park','Jumps','Rails','Halfpipe','All-mountain','Technique'])+inp('hours','Hours','number',hrs,'step="0.1" min="0" inputmode="decimal"')+area('notes','Notes'),f=>{db.ski.unshift({id:uid(),date:today(),...f,hours:+f.hours||0});db.skiStart=0})},
  ski:()=>form('Ski session',inp('date','Date','date',today(),'required')+inp('location','Where')+sel('focus','Focus',['Park','Jumps','Rails','Halfpipe','All-mountain','Technique'])+inp('hours','Hours','number','','step="0.5" min="0" inputmode="decimal"')+area('notes','Notes'),f=>{db.ski.unshift({id:uid(),...f,hours:+f.hours||0})})
});
const LEVELS=['Not started','Learning','Developing consistency','Confident'];
Object.assign(ACTIONS,{
  level:b=>{const t=byId(b);t.status=LEVELS[(LEVELS.indexOf(t.status)+1)%4];save();render()},
  trick:()=>form('Custom trick',inp('name','Trick name','text','','required'),f=>{db.tricks.push({id:uid(),name:f.name,category:'Custom',status:'Learning',lands:0})})
});
