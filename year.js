'use strict';
let pxYear=2027,pxHabit='all';
const SCENES={home:'Home',rugby:'Rugby',ski:'Skiing',gym:'Gym and body',wardrobe:'Wardrobe',calendar:'Calendar and more'};
function paintBackground(){
  const k=ui.tab==='train'?(ui.train==='body'?'gym':ui.train):ui.tab==='year'||ui.tab==='home'?'home':ui.tab==='wardrobe'?'wardrobe':'calendar';
  const url=photos['bg-'+k]||`bg-${k}.jpg`,el=$('#bg');if(el.dataset.u!==url){el.dataset.u=url;el.style.backgroundImage=`url("${url}")`}
}
const AUTO={gym:['Gym',d=>db.gym.some(x=>x.date===d)],rugby:['Rugby',d=>db.rugby.some(x=>x.date===d)||db.matches.some(x=>x.date===d)||db.kicks.some(x=>x.date===d)],ski:['Skiing',d=>db.ski.some(x=>x.date===d)]};
const MOOD=['#ff5d6c','#ff9a4d','#ffd24d','#9be564','#3ee6a0'];
const ratingOn=d=>db.reviews.find(r=>r.date===d)?.rating;
function cell(d){
  const ticked=db.checks[d]?.[pxHabit];
  if(pxHabit==='mood'){const r=ratingOn(d);return r?`background:${MOOD[r-1]}`:''}
  if(pxHabit==='all'){const g=goals(),n=g.filter(x=>db.checks[d]?.[x.id]).length;return n?`background:color-mix(in srgb,var(--a) ${25+75*n/g.length}%,transparent)`:''}
  const on=AUTO[pxHabit]?(AUTO[pxHabit][1](d)||ticked):ticked;return on?'background:var(--a)':'';
}
const miniYear=()=>`<svg width="58" height="40" shape-rendering="crispEdges" aria-hidden="true">${[...Array(48)].map((_,i)=>`<rect x="${i%8*7}" y="${Math.floor(i/8)*7}" width="6" height="6" fill="var(--a)" opacity="${[.18,.9,.45,.18,.7,1,.3][i*5%7]}"/>`).join('')}</svg>`;
function year(){
  const start=`${pxYear}-01-01`,opts=[['all','All goals'],...goals().map(g=>[String(g.id),g.name]),...Object.entries(AUTO).map(([k,v])=>[k,v[0]]),['mood','Day rating']];
  if(!opts.some(o=>o[0]===pxHabit))pxHabit='all';
  let total=0;
  const months=[...Array(12)].map((_,m)=>{const first=new Date(pxYear,m,1),len=new Date(pxYear,m+1,0).getDate();
    return `<div class="pxm"><b>${first.toLocaleDateString('en-GB',{month:'long'})}</b><div class="pxg">${'<i></i>'.repeat((first.getDay()+6)%7)}${[...Array(len)].map((_,i)=>{const d=iso(new Date(pxYear,m,i+1)),s=cell(d);if(s)total++;return `<button class="px ${d===today()?'today':''} ${d>today()?'future':''}" style="${s}" data-a="pixel" data-v="${d}" aria-label="${nice(d)}" aria-pressed="${!!s}">${i+1}</button>`}).join('')}</div></div>`}).join('');
  return head('Year in pixels',String(pxYear),`<button class="ib" data-a="go" data-tab="home" aria-label="Back">‹</button>`)+
  `<div class="seg">${[2026,2027].map(y=>`<button class="${y===pxYear?'on':''}" data-a="pxyear" data-v="${y}">${y}</button>`).join('')}</div><div class="pills">${opts.map(([v,l])=>`<button class="chip ${v===pxHabit?'sel':''}" data-a="pxhabit" data-v="${v}">${esc(l)}</button>`).join('')}</div>`+
  card(count(total,'day')+' filled',`<div class="small mute">${pxHabit==='all'?'Brighter squares mean more goals done. Pick one goal to tick it off.':pxHabit==='mood'?'Tap a day to rate it. Red is rough, green is great.':'Tap a square to tick that day.'}${pxYear>new Date().getFullYear()?' Days unlock as they arrive.':''}</div><div class="pxyear">${months}</div>`)+
  `<button class="btn w" data-a="goals">Edit goals</button>`;
}
Object.assign(ACTIONS,{
  pxyear:b=>{pxYear=+b.dataset.v;render()},pxhabit:b=>{pxHabit=b.dataset.v;render()},
  pixel:b=>{const d=b.dataset.v;if(d>today())return toast('That day hasn’t happened yet');
    if(pxHabit==='all')return toast('Pick one goal above, then tap');
    if(pxHabit==='mood'){const r=db.reviews.find(x=>x.date===d),v=((r?.rating||0)+1)%6;if(!v)db.reviews=db.reviews.filter(x=>x!==r);else r?r.rating=v:db.reviews.push({date:d,rating:v});db.reviews.sort((a,b)=>b.date.localeCompare(a.date))}
    else{if(AUTO[pxHabit]&&AUTO[pxHabit][1](d))return toast('Filled from your logs');const m=db.checks[d]||={};m[pxHabit]=!m[pxHabit]}
    save();render()},
  nobg:b=>{delPhoto('bg-'+b.dataset.v);$('#bg').dataset.u='';render();settings()}
});
document.addEventListener('change',async e=>{const k=e.target.dataset?.bg;if(!k||!e.target.files[0])return;try{await putPhoto('bg-'+k,await shrink(e.target.files[0],1600))}catch(_){return toast('That photo would not open')}$('#bg').dataset.u='';render();settings();toast('Background changed')});
