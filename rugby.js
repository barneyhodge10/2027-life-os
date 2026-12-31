'use strict';
const rate=a=>a.length?Math.round(a.filter(k=>k.made).length/a.length*100)+'%':'–';
const metres=k=>Math.round(Math.hypot((k.x-.5)*70,k.y*50));
const points=m=>(+m.tries||0)*5+(+m.cons||0)*2+(+m.pens||0)*3+(+m.drops||0)*3;
let rugbyTab='kick',kickKind='Penalty',kickWhere='Practice';
const tabrow=(cur,act,opts)=>`<div class="seg sub">${opts.map(([v,l])=>`<button class="${cur===v?'on':''}" data-a="${act}" data-v="${v}">${l}</button>`).join('')}</div>`;
const chips=(cur,act,opts)=>`<div class="pills">${opts.map(o=>`<button class="chip ${o===cur?'sel':''}" data-a="${act}" data-v="${o}">${o}</button>`).join('')}</div>`;
const tiles=a=>`<div class="three tiles">${a.map(([v,l])=>`<div><div class="big">${v}</div><div class="small mute">${l}</div></div>`).join('')}</div>`;
function streaks(){let cur=0,best=0;db.kicks.forEach(k=>{cur=k.made?cur+1:0;best=Math.max(best,cur)});return {cur,best}}
function pitchSvg(list){return `<svg class="pitch" id="pitch" data-a="kick" viewBox="0 0 350 270" role="img" aria-label="Pitch: tap where you kicked from"><rect width="350" height="270" fill="#14532d" opacity=".85"/>${[0,1,2,3].map(i=>`<rect y="${20+i*62}" width="350" height="31" fill="#fff" opacity=".05"/>`).join('')}<g stroke="#fff" opacity=".55" fill="none"><path d="M0 20H350M0 130H350M0 270H350M0 250H350"/><path d="M25 20V270M325 20V270" stroke-dasharray="6 8"/></g><path d="M161 0V20M189 0V20M161 12H189" stroke="#fff" stroke-width="3" fill="none"/><g font-size="10" fill="#fff" opacity=".7"><text x="4" y="126">22 m</text><text x="4" y="246">near halfway</text></g>${list.map(k=>`<circle cx="${k.x*350}" cy="${20+k.y*250}" r="7" fill="${k.made?'#4ee6a0':'#ff6b7d'}" stroke="#04210f" stroke-width="2"/>`).join('')}</svg>`}
function rugby(){
  const tabs=tabrow(rugbyTab,'rtab',[['kick','Kick'],['match','Matches'],['stats','Stats'],['journal','Journal']]),td=db.kicks.filter(k=>k.date===today()),st=streaks();
  if(rugbyTab==='kick')return tabs+card('Goal kicking',tiles([[rate(td),`Today (${td.length})`],[st.cur,'In a row'],[st.best,'Best run']])+chips(kickKind,'kkind',['Penalty','Conversion','Drop goal'])+chips(kickWhere,'kwhere',['Practice','Match'])+seg('kickType',[['Made','✓ Made'],['Missed','✗ Missed']])+'<div class="small mute center" style="margin-bottom:8px">Choose made or missed, then tap where you kicked from.</div>'+pitchSvg(td)+`<button class="btn w" data-a="undo">Undo last kick</button>`);
  if(rugbyTab==='match'){const m=db.matches;return tabs+card('Season',tiles([[sum(m,points),'Points'],[sum(m,x=>x.tries),'Tries'],[m.length,'Matches']])+tiles([[sum(m,x=>x.cons),'Conversions'],[sum(m,x=>x.pens),'Penalties'],[sum(m,x=>x.drops),'Drop goals']])+`<button class="btn p w" data-a="match">Log a match</button>`)+card('Matches',history('matches',x=>`v ${x.opponent} · ${points(x)} pts`,x=>`${nice(x.date)} · ${x.tries||0} tries, ${x.cons||0} con, ${x.pens||0} pen, ${x.drops||0} drop`))}
  if(rugbyTab==='stats'){
    const by={};db.kicks.forEach(k=>(by[k.date]||=[]).push(k));
    const line=Object.keys(by).sort().map(d=>({d,v:by[d].filter(k=>k.made).length/by[d].length*100}));
    const z=(l,f)=>{const a=db.kicks.filter(f);return `<div class="item"><div class="g"><b>${l}</b><span class="small mute">${a.filter(k=>k.made).length} of ${a.length}</span><div class="bar"><i style="width:${a.length?a.filter(k=>k.made).length/a.length*100:0}%"></i></div></div><span class="chip">${rate(a)}</span></div>`};
    const tip=[['left side',k=>k.x<.36],['middle',k=>k.x>=.36&&k.x<=.64],['right side',k=>k.x>.64]].map(([l,f])=>{const a=db.kicks.filter(f);return a.length>=5?[l,a.filter(k=>k.made).length/a.length]:null}).filter(Boolean).sort((a,b)=>a[1]-b[1])[0];
    return tabs+card('Accuracy over time',lineChart(line,100,'% made'))+(tip?card('Work on',`<p>Your ${tip[0]} is your lowest at ${Math.round(tip[1]*100)}%. Try a block of 10 from there.</p>`):'')+card('Every kick',pitchSvg(db.kicks.slice(-150)).replace('id="pitch" data-a="kick"',''))+
    card('By position',z('Left side',k=>k.x<.36)+z('In front',k=>k.x>=.36&&k.x<=.64)+z('Right side',k=>k.x>.64))+card('By distance',z('Under 22 m',k=>metres(k)<22)+z('22 to 40 m',k=>metres(k)>=22&&metres(k)<40)+z('40 m and over',k=>metres(k)>=40))+card('By type',['Penalty','Conversion','Drop goal'].map(t=>z(t,k=>k.kind===t)).join('')+z('In practice',k=>k.where==='Practice')+z('In matches',k=>k.where==='Match'));
  }
  return tabs+`<button class="btn p w" style="margin:0 0 12px" data-a="reflect">New reflection</button>`+card('Kicking journal',history('journal',x=>`${nice(x.date)} · felt ${x.feel}`,x=>[x.well&&'Went well: '+x.well,x.work&&'Work on: '+x.work].filter(Boolean).join(' · ')))+card('Training sessions',`<div class="small mute">${rugbyCount()} of ${db.targets.rugby} days this week</div>`+history('rugby',x=>x.type,x=>`${nice(x.date)}${x.notes?' · '+x.notes:''}`),`<button class="chip" data-a="rugby">+ Log</button>`);
}
const num=(n,l)=>inp(n,l,'number','0','min="0" max="99" inputmode="numeric"');
Object.assign(ACTIONS,{
  rtab:b=>{rugbyTab=b.dataset.v;render()},kkind:b=>{kickKind=b.dataset.v;render()},kwhere:b=>{kickWhere=b.dataset.v;render()},
  kick:(el,e)=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=((e.clientY-r.top)/r.height*270-20)/250;if(y<0)return;db.kicks.push({id:uid(),date:today(),x:+x.toFixed(3),y:+Math.min(1,y).toFixed(3),made:ui.kickType==='Made',kind:kickKind,where:kickWhere});save();render()},
  undo:()=>{if(!db.kicks.length)return toast('No kicks to undo');db.kicks.pop();save();render()},
  match:()=>form('Match',inp('opponent','Opponent','text','','required')+inp('date','Date','date',today(),'required')+`<div class="two" style="margin:0">${num('tries','Tries')}${num('cons','Conversions')}${num('pens','Penalties')}${num('drops','Drop goals')}</div>`,f=>{db.matches.unshift({id:uid(),...f})}),
  reflect:()=>form('Reflection',sel('feel','How did it feel?',['great','good','okay','off'],'good')+area('well','What went well?')+area('work','What to work on?'),f=>{db.journal.unshift({id:uid(),date:today(),...f})}),
  rugby:()=>form('Rugby session',sel('type','Type',['Training','Match','Skills practice','Recovery / review'])+inp('date','Date','date',today(),'required')+area('notes','Focus and notes'),f=>{db.rugby.unshift({id:uid(),...f})})
});
