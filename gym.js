'use strict';
/* name, muscle, lift that would count as Elite (as a multiple of bodyweight) */
const LIB=[['Bench press','Chest',1.75],['Incline bench press','Chest',1.5],['Dumbbell press','Chest',.65],['Chest fly','Chest',.45],['Press-up','Chest',0],['Dips','Chest',0],
['Deadlift','Back',2.75],['Bent-over row','Back',1.5],['Lat pulldown','Back',1.4],['Seated cable row','Back',1.4],['Pull-up','Back',0],['Dumbbell row','Back',.7],
['Overhead press','Shoulders',1.15],['Dumbbell shoulder press','Shoulders',.5],['Lateral raise','Shoulders',.25],['Face pull','Shoulders',.6],['Shrug','Shoulders',1.8],
['Bicep curl','Arms',.7],['Hammer curl','Arms',.35],['Tricep pushdown','Arms',.8],['Skull crusher','Arms',.65],['Close-grip bench','Arms',1.5],
['Back squat','Quads',2.25],['Front squat','Quads',1.9],['Leg press','Quads',4],['Leg extension','Quads',1.5],['Walking lunge','Quads',.6],['Bulgarian split squat','Quads',.6],
['Romanian deadlift','Hamstrings',2.2],['Leg curl','Hamstrings',1],['Nordic curl','Hamstrings',0],
['Hip thrust','Glutes',3],['Glute bridge','Glutes',2.5],['Calf raise','Calves',2],['Seated calf raise','Calves',1.5],
['Plank','Core',0],['Hanging leg raise','Core',0],['Cable crunch','Core',1],['Ab wheel','Core',0],['Power clean','Back',1.6],['Farmer carry','Core',1.2],['Sled push','Quads',0],['Box jump','Quads',0]];
const TIERS=[['Rookie',0,'#8b8fa3'],['Bronze',.2,'#cd8b55'],['Silver',.35,'#cfd6e4'],['Gold',.5,'#ffcf4d'],['Platinum',.65,'#5ee7d8'],['Diamond',.8,'#69b7ff'],['Elite',.95,'#d08bff']];
const tierOf=s=>[...TIERS].reverse().find(t=>s>=t[1]);
const badge=(s,size=46)=>{const [n,,c]=tierOf(s),i=TIERS.findIndex(t=>t[0]===n);return `<svg width="${size}" height="${size}" viewBox="0 0 40 40" aria-label="${n}" style="flex:none;filter:drop-shadow(0 0 6px ${c}88)"><path d="M20 2l15 7v13c0 8-7 13-15 16C12 35 5 30 5 22V9z" fill="${c}33" stroke="${c}" stroke-width="2.5"/>${[...Array(Math.min(3,Math.ceil((i+1)/2)))].map((_,k)=>`<path d="M13 ${25-k*6}l7-5 7 5" fill="none" stroke="${c}" stroke-width="2.5"/>`).join('')}</svg>`};
const e1rm=(kg,reps)=>(+kg||0)*(reps>0?1+Math.min(+reps,12)/30:0);
const volume=s=>sum(s.ex||[],e=>sum(e.sets,t=>(+t.kg||0)*(+t.reps||0)));
function bests(){const b={};db.gym.forEach(s=>(s.ex||[]).forEach(e=>e.sets.forEach(t=>{const v=e1rm(t.kg,+t.reps);if(e.name&&v>(b[e.name]?.v||0))b[e.name]={v,kg:+t.kg,reps:+t.reps}})));return b}
const scoreOf=(name,v)=>{const l=LIB.find(x=>x[0].toLowerCase()===name.toLowerCase());return l&&l[2]&&db.bw?Math.min(1,v/(db.bw*l[2])):null};
function muscleScores(){const o={};for(const [n,b] of Object.entries(bests())){const l=LIB.find(x=>x[0].toLowerCase()===n.toLowerCase()),s=scoreOf(n,b.v);if(s!==null)o[l[1]]=Math.max(o[l[1]]||0,s)}return o}
const xp=()=>sum(db.gym,s=>100+sum(s.ex||[],e=>e.sets.length)*5);
const SPLITS={'Full body':['Full A','Full B','Full C'],'Upper / Lower':['Upper','Lower'],'Push Pull Legs':['Push','Pull','Legs'],'Arnold':['Chest and back','Shoulders and arms','Legs'],'Bro split':['Chest','Back','Legs','Shoulders','Arms']};
const DAYPLAN={'Full A':['Back squat','Bench press','Bent-over row','Plank'],'Full B':['Deadlift','Overhead press','Lat pulldown','Walking lunge'],'Full C':['Front squat','Incline bench press','Seated cable row','Hanging leg raise'],
Upper:['Bench press','Bent-over row','Overhead press','Lat pulldown','Bicep curl','Tricep pushdown'],Lower:['Back squat','Romanian deadlift','Hip thrust','Leg extension','Calf raise'],
Push:['Bench press','Overhead press','Incline bench press','Lateral raise','Tricep pushdown'],Pull:['Deadlift','Pull-up','Bent-over row','Face pull','Hammer curl'],Legs:['Back squat','Romanian deadlift','Bulgarian split squat','Leg curl','Calf raise'],
'Chest and back':['Bench press','Bent-over row','Incline bench press','Pull-up','Chest fly'],'Shoulders and arms':['Overhead press','Lateral raise','Bicep curl','Skull crusher','Hammer curl'],
Chest:['Bench press','Incline bench press','Chest fly','Dips'],Back:['Deadlift','Pull-up','Seated cable row','Dumbbell row'],Shoulders:['Overhead press','Lateral raise','Face pull','Shrug'],Arms:['Bicep curl','Close-grip bench','Hammer curl','Tricep pushdown']};
const muscleOf=n=>LIB.find(x=>x[0]===n)?.[1]||'Chest';
const nextDay=()=>{const d=SPLITS[db.routine.split]||SPLITS['Push Pull Legs'],last=db.gym.find(s=>d.includes(s.name));return d[last?(d.indexOf(last.name)+1)%d.length:0]};
let gymTab='today';
function gym(){
  const n=thisWeek(db.gym).length,x=xp(),lvl=Math.floor(Math.sqrt(x/150))+1,lo=(lvl-1)**2*150,hi=lvl**2*150;
  const ms=muscleScores(),vals=Object.values(ms),overallScore=vals.length?sum(vals,v=>v)/vals.length:0,b=bests();
  const hero=`<section class="card hero">${badge(overallScore,74)}<div style="flex:1"><div class="small mute">Level ${lvl} · ${x} XP</div><div class="big">${vals.length?tierOf(overallScore)[0]:'Unranked'}</div><div class="bar"><i style="width:${(x-lo)/(hi-lo)*100}%"></i></div></div></section>`;
  const tabs=`<div class="seg sub">${[['today','Today'],['ranks','Ranks'],['progress','Progress']].map(([v,l])=>`<button class="${gymTab===v?'on':''}" data-a="gymtab" data-v="${v}">${l}</button>`).join('')}</div>`;
  let body;
  if(gymTab==='today'){
    const nd=nextDay(),wkVol=sum(thisWeek(db.gym),volume);
    const quests=[['Train '+db.targets.gym+' times',n,db.targets.gym],['Lift 10,000 kg in total',wkVol,10000],['Hit 4 different muscles',new Set(thisWeek(db.gym).flatMap(s=>(s.ex||[]).map(e=>e.muscle))).size,4]];
    body=card('Next up: '+nd,DAYPLAN[nd].map(e=>item(e,muscleOf(e))).join('')+`<button class="btn p w" data-a="workout" data-v="${nd}">Start ${nd}</button>`,`<span class="chip">${db.routine.split}</span>`)+
    card('Routine',`<div class="pills">${Object.keys(SPLITS).map(k=>`<button class="chip ${k===db.routine.split?'sel':''}" data-a="split" data-v="${k}">${k}</button>`).join('')}</div><div class="two" style="margin:10px 0 0">${SPLITS[db.routine.split].map(d=>`<button class="btn" data-a="workout" data-v="${d}">${d}</button>`).join('')}<button class="btn" data-a="workout" data-v="Blank">Empty workout</button></div>`)+
    card('Weekly quests',quests.map(([l,v,t])=>goalBar(l,Math.min(v,t),t,q=>Math.round(q).toLocaleString('en-GB'))).join(''));
  }else if(gymTab==='ranks'){
    body=(db.bw?'':card('Set your bodyweight','<p class="small mute">Ranks compare your lifts with your bodyweight. It stays on this phone.</p><button class="btn p w" data-a="bw">Add bodyweight</button>'))+
    card('Muscle ranks',`<div class="ranks">${MUSCLES.map(m=>`<div class="center">${badge(ms[m]||0)}<div><b>${m}</b></div><div class="small mute">${m in ms?tierOf(ms[m])[0]:'Unranked'}</div></div>`).join('')}</div>`,db.bw?`<button class="chip" data-a="bw">${db.bw} kg</button>`:'')+
    card('Lift ranks',Object.entries(b).map(([k,v])=>{const s=scoreOf(k,v.v);return `<div class="item">${badge(s||0,38)}<div class="g"><b>${esc(k)}</b><span class="small mute">Best ${v.kg} kg × ${v.reps} · est. max ${Math.round(v.v)} kg</span>${s===null?'':`<div class="bar"><i style="width:${s*100}%"></i></div>`}</div></div>`}).join('')||'<div class="empty">Log a weighted set to get your first rank.</div>')+
    '<p class="small mute center">Ranks are this app’s own rough scale. Good form matters more than the badge.</p>';
  }else{
    const wk=[...Array(8)].map((_,i)=>addDays(monday(today()),-7*(7-i)));
    const split={};thisWeek(db.gym).forEach(s=>(s.ex||[]).forEach(e=>split[e.muscle]=(split[e.muscle]||0)+e.sets.length));
    body=card('Weekly volume (kg)',bars(wk.map(w=>sum(db.gym.filter(s=>s.date>=w&&s.date<addDays(w,7)),volume)),wk.map(w=>nice(w,{day:'numeric'}))))+
    card('Sets this week by muscle',Object.entries(split).map(([m,v])=>goalBar(m,v,Math.max(12,v),q=>q)).join('')||'<div class="empty">Nothing yet this week.</div>')+
    Object.keys(b).slice(0,4).map(k=>{const by={};db.gym.forEach(s=>(s.ex||[]).filter(e=>e.name===k).forEach(e=>e.sets.forEach(t=>by[s.date]=Math.max(by[s.date]||0,e1rm(t.kg,+t.reps)))));const p=Object.keys(by).sort().map(d=>({d,v:by[d]}));return card(esc(k),lineChart(p,Math.max(...p.map(q=>q.v))*1.1||1,'Est. max kg'))}).join('')+
    card('History',history('gym',s=>s.name,s=>`${nice(s.date)}${s.ex?` · ${Math.round(volume(s)).toLocaleString('en-GB')} kg`:''}${s.mins?` · ${s.mins} min`:''}${s.rpe?` · effort ${s.rpe}`:''}${s.notes?' · '+s.notes:''}`));
  }
  return hero+tabs+body;
}
function lastTime(name){for(const s of db.gym){const e=(s.ex||[]).find(x=>x.name.toLowerCase()===String(name).toLowerCase());if(e)return 'Last time: '+e.sets.map(t=>`${t.kg||0}×${t.reps||0}`).join(', ')}return ''}
function workout(){
  const d=draft;
  sheet(`<h2>Workout</h2><datalist id="lib">${LIB.map(l=>`<option value="${l[0]}">`).join('')}</datalist><form>${inp('name','Session name','text',d.name,'required')}${d.ex.map((e,i)=>`<div class="ex"><div class="ch" style="margin:0"><b>Exercise ${i+1}</b><button type="button" class="x" data-a="delex" data-i="${i}" aria-label="Remove exercise">×</button></div><input data-f="name" data-i="${i}" list="lib" value="${esc(e.name)}" placeholder="Search or type an exercise"><select data-f="muscle" data-i="${i}">${MUSCLES.map(m=>`<option ${m===e.muscle?'selected':''}>${m}</option>`).join('')}</select><div class="small mute" style="margin:6px 0">${esc(lastTime(e.name))}</div>${e.sets.map((t,j)=>`<div class="set"><button type="button" class="tick ${t.done?'on':''}" data-a="setdone" data-i="${i}" data-j="${j}" aria-label="Set done">${t.done?'✓':j+1}</button><input data-f="kg" data-i="${i}" data-j="${j}" inputmode="decimal" placeholder="kg" value="${esc(t.kg)}"><input data-f="reps" data-i="${i}" data-j="${j}" inputmode="numeric" placeholder="reps" value="${esc(t.reps)}"><button type="button" class="x" data-a="delset" data-i="${i}" data-j="${j}" aria-label="Remove set">×</button></div>`).join('')}<button type="button" class="btn w" data-a="addset" data-i="${i}">+ Set</button></div>`).join('')}<button type="button" class="btn w" data-a="addex">+ Exercise</button><div class="two" style="margin:0">${inp('mins','Minutes','number',d.mins,'inputmode="numeric" min="0"')}${inp('rpe','Effort (1 to 10)','number',d.rpe,'inputmode="decimal" min="1" max="10" step="0.5"')}</div>${area('notes','Notes',d.notes)}<button class="btn p w">Finish workout</button></form>`,()=>{
    const ex=d.ex.map(e=>({name:e.name,muscle:e.muscle,sets:e.sets.filter(t=>t.reps||t.kg).map(t=>({kg:t.kg,reps:t.reps}))})).filter(e=>e.sets.length);
    if(!ex.length){toast('Fill in at least one set');return}
    const before=bests(),mins=d.mins||Math.max(1,Math.round((Date.now()-(d.start||Date.now()))/6e4));
    db.gym.unshift({id:uid(),date:today(),name:d.name,mins,rpe:d.rpe,notes:d.notes,ex});delete db.draft;save();close();stopRest();render();
    const pr=Object.entries(bests()).filter(([k,v])=>before[k]&&v.v>before[k].v).length;toast(pr?`${count(pr,'new best')}! Workout saved`:'Workout saved')});
}
const keepDraft=()=>{db.draft=draft;save()};
const redraw=()=>{const y=$('.panel').scrollTop;workout();$('.panel').scrollTop=y};
let restTimer;
function stopRest(){clearInterval(restTimer);$('#rest').hidden=true}
function startRest(){const end=Date.now()+90000;clearInterval(restTimer);const tick=()=>{const l=Math.round((end-Date.now())/1000);if(l<=0){stopRest();toast('Rest over. Next set');return}$('#rest').hidden=false;$('#rest').textContent=`Rest ${Math.floor(l/60)}:${String(l%60).padStart(2,'0')} · tap to skip`};tick();restTimer=setInterval(tick,500)}
Object.assign(ACTIONS,{
  gymtab:b=>{gymTab=b.dataset.v;render()},
  split:b=>{db.routine.split=b.dataset.v;save();render()},
  bw:()=>form('Bodyweight',inp('bw','Weight in kg','number',db.bw||'','step="0.5" min="30" max="250" inputmode="decimal" required'),f=>{db.bw=+f.bw}),
  workout:b=>{const t=b.dataset.v;if(db.draft&&confirm('Carry on with your unfinished workout?'))draft=db.draft;else draft={name:t==='Blank'?'':t,start:Date.now(),mins:'',rpe:'',notes:'',ex:(DAYPLAN[t]||['']).map(name=>({name,muscle:muscleOf(name),sets:[{kg:'',reps:''}]}))};workout()},
  addset:b=>{const s=draft.ex[b.dataset.i].sets,p=s.at(-1)||{};s.push({kg:p.kg||'',reps:p.reps||''});keepDraft();redraw()},
  delset:b=>{draft.ex[b.dataset.i].sets.splice(b.dataset.j,1);keepDraft();redraw()},
  delex:b=>{draft.ex.splice(b.dataset.i,1);keepDraft();redraw()},
  addex:()=>{draft.ex.push({name:'',muscle:'Chest',sets:[{kg:'',reps:''}]});keepDraft();redraw()},
  setdone:b=>{const t=draft.ex[b.dataset.i].sets[b.dataset.j];t.done=!t.done;keepDraft();redraw();if(t.done)startRest()},
  stoprest:stopRest
});
document.addEventListener('change',e=>{if(draft&&e.target.dataset.f==='name'){const i=e.target.dataset.i,l=LIB.find(x=>x[0]===e.target.value);if(l){draft.ex[i].muscle=l[1];keepDraft();redraw()}}});
