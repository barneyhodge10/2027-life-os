'use strict';
const TYPES={Gym:'#8b6bff',Rugby:'#2fbf7f',Ski:'#2f9fe0',Job:'#e59a2b',Social:'#e0578f',Other:'#6b7a99'};
const HOUR=52;
let calView='3day';
const occurs=(e,d)=>!(e.skip||[]).includes(d)&&(e.date===d||(e.weekly&&d>e.date&&parse(d).getDay()===parse(e.date).getDay()));
const mins=t=>{const [h,m]=t.split(':').map(Number);return h*60+m};
const hhmm=m=>`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
const endOf=e=>e.end&&mins(e.end)>mins(e.time)?mins(e.end):Math.min(1440,mins(e.time)+60);
const on=d=>db.events.filter(e=>occurs(e,d)).sort((a,b)=>(a.time||'').localeCompare(b.time||''));
function upcoming(n){const out=[];for(let i=0;i<120&&out.length<n;i++){const d=addDays(today(),i);on(d).forEach(e=>out.push({...e,date:d}))}return out.slice(0,n)}
const col=e=>TYPES[e.type]||TYPES.Other;
/* side-by-side columns for events that clash */
function layout(list){
  const out=[];let group=[],end=-1;
  const flush=()=>{const lanes=[];group.forEach(e=>{let i=lanes.findIndex(x=>x<=mins(e.time));if(i<0)i=lanes.length;lanes[i]=endOf(e);e.lane=i});group.forEach(e=>out.push({...e,of:lanes.length}));group=[]};
  list.filter(e=>e.time).forEach(e=>{if(mins(e.time)>=end)flush();group.push({...e});end=Math.max(end,endOf(e))});flush();return out;
}
function grid(days){
  const now=new Date(),nm=now.getHours()*60+now.getMinutes(),allday=days.some(d=>on(d).some(e=>!e.time));
  return `<section class="card cal ${days.length===7?'week7':''}"><div class="calhead"><span></span>${days.map(d=>`<button class="${d===today()?'today':''}" data-a="openday" data-v="${d}"><small>${nice(d,{weekday:'short'})}</small><b>${parse(d).getDate()}</b></button>`).join('')}</div>${allday?`<div class="calhead all"><span class="small mute">All day</span>${days.map(d=>`<div>${on(d).filter(e=>!e.time).map(e=>`<button class="ev0" style="--c:${col(e)}" data-a="editev" data-id="${e.id}" data-d="${d}">${esc(e.title)}</button>`).join('')}</div>`).join('')}</div>`:''}
  <div class="calscroll"><div class="calgrid" style="height:${24*HOUR}px"><div class="hours">${[...Array(24)].map((_,h)=>`<span style="top:${h*HOUR}px">${h?hhmm(h*60):''}</span>`).join('')}</div>${days.map(d=>`<div class="calcol ${d===today()?'today':''}" data-a="slot" data-v="${d}">${layout(on(d)).map(e=>`<button class="ev" data-a="editev" data-id="${e.id}" data-d="${d}" style="--c:${col(e)};top:${mins(e.time)/60*HOUR}px;height:${Math.max(24,(endOf(e)-mins(e.time))/60*HOUR-2)}px;left:${e.lane/e.of*100}%;width:${100/e.of}%"><b>${esc(e.title)}</b><span>${e.time}${e.place?' · '+esc(e.place):''}</span></button>`).join('')}${d===today()?`<i class="now" style="top:${nm/60*HOUR}px"></i>`:''}</div>`).join('')}</div></div></section>`;
}
function monthGrid(){
  const [y,m]=ui.cal.split('-').map(Number),first=(new Date(y,m-1,1).getDay()+6)%7,start=addDays(ui.cal+'-01',-first),len=new Date(y,m,0).getDate(),weeks=Math.ceil((first+len)/7);
  return `<section class="card cal"><div class="mhead">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<span>${d}</span>`).join('')}</div><div class="mgrid">${[...Array(weeks*7)].map((_,i)=>{const d=addDays(start,i),ev=on(d);return `<button class="${d.startsWith(ui.cal)?'':'dim'} ${d===today()?'today':''} ${d===ui.day?'sel':''}" data-a="day" data-v="${d}"><b>${parse(d).getDate()}</b>${ev.slice(0,3).map(e=>`<span style="--c:${col(e)}">${esc(e.title)}</span>`).join('')}${ev.length>3?`<small>+${ev.length-3}</small>`:''}</button>`}).join('')}</div></section>`+
  card(nice(ui.day,{weekday:'long',day:'numeric',month:'long'}),on(ui.day).map(e=>evRow(e,ui.day)).join('')||'<div class="empty">Free day.</div>',`<button class="chip" data-a="event">+ Add</button>`);
}
const evRow=(e,d)=>`<button class="item" data-a="editev" data-id="${e.id}" data-d="${d}"><i class="stripe" style="background:${col(e)}"></i><span class="g"><b>${esc(e.title)}</b><span class="small mute">${esc([e.time?e.time+'–'+hhmm(endOf(e)):'All day',e.type,e.place,e.weekly?'every week':''].filter(Boolean).join(' · '))}</span></span></button>`;
function calendar(){
  let days=[],title;
  if(calView==='day')days=[ui.day];
  if(calView==='3day')days=[0,1,2].map(i=>addDays(ui.day,i));
  if(calView==='week')days=[...Array(7)].map((_,i)=>addDays(monday(ui.day),i));
  title=calView==='month'?nice(ui.cal+'-01',{month:'long',year:'numeric'}):nice(days[0]||ui.day,{month:'long',year:'numeric'});
  let body;
  if(calView==='month')body=monthGrid();
  else if(calView==='list'){const u=upcoming(30);body=card('Agenda',u.map((e,i)=>(i&&u[i-1].date===e.date?'':`<div class="agday">${nice(e.date,{weekday:'long',day:'numeric',month:'long'})}</div>`)+evRow(e,e.date)).join('')||'<div class="empty">Nothing planned yet.</div>')}
  else body=grid(days);
  return head('Calendar',title,`<button class="ib fab" data-a="event" aria-label="New event">+</button>`)+
  `<div class="seg">${[['day','Day'],['3day','3 days'],['week','Week'],['month','Month'],['list','Agenda']].map(([v,l])=>`<button class="${calView===v?'on':''}" data-a="cview" data-v="${v}">${l}</button>`).join('')}</div>`+
  (calView==='list'?'':`<div class="row calnav"><button class="btn" data-a="cmove" data-v="-1" aria-label="Previous">‹</button><button class="btn" data-a="ctoday">Today</button><button class="btn" data-a="cmove" data-v="1" aria-label="Next">›</button></div>`)+body+
  `<button class="btn w" data-a="ics">Send events to iPhone Calendar</button>`;
}
function afterCalendar(){const s=$('.calscroll');if(s)s.scrollTop=HOUR*7-6}
function eventForm(e,d,time){
  const old=!!e;e=e||{title:'',type:'Gym',date:d||(ui.tab==='calendar'?ui.day:today()),time:time||'',end:time?hhmm(Math.min(1439,mins(time)+60)):'',place:'',note:'',weekly:false};
  form(old?'Edit event':'New event',inp('title','Title','text',e.title,'required')+sel('type','Category',Object.keys(TYPES),e.type||'Other')+inp('date','Date','date',e.date,'required')+`<div class="two" style="margin:0">${inp('time','Starts','time',e.time)}${inp('end','Ends','time',e.end||'')}</div><div class="small mute">Leave the times empty for an all-day event.</div>`+sel('repeat','Repeat',['Once','Every week'],e.weekly?'Every week':'Once')+inp('place','Location','text',e.place||'')+area('note','Notes',e.note)+(old?`${e.weekly?`<button type="button" class="btn w danger" data-a="skipev" data-id="${e.id}" data-d="${d}">Delete just ${nice(d)}</button>`:''}<button type="button" class="btn w danger" data-a="delev" data-id="${e.id}">Delete ${e.weekly?'every week':'event'}</button>`:''),f=>{
    const v={title:f.title,type:f.type,date:f.date,time:f.time,end:f.end,place:f.place,note:f.note,weekly:f.repeat==='Every week'};
    old?Object.assign(e,v):db.events.push({id:uid(),...v});ui.day=f.date;ui.cal=f.date.slice(0,7)});
}
const evById=id=>db.events.find(x=>String(x.id)===id);
Object.assign(ACTIONS,{
  event:()=>eventForm(),
  editev:b=>eventForm(evById(b.dataset.id),b.dataset.d),
  delev:b=>{if(!confirm('Delete this event?'))return;db.events=db.events.filter(x=>String(x.id)!==b.dataset.id);save();close();render()},
  skipev:b=>{const e=evById(b.dataset.id);(e.skip||=[]).push(b.dataset.d);save();close();render()},
  slot:(el,ev)=>{const m=Math.floor((ev.clientY-el.getBoundingClientRect().top)/HOUR*2)*30;eventForm(null,el.dataset.v,hhmm(Math.max(0,Math.min(1410,m))))},
  cview:b=>{calView=b.dataset.v;ui.cal=ui.day.slice(0,7);render()},
  openday:b=>{ui.day=b.dataset.v;calView='day';render()},
  day:b=>{ui.day=b.dataset.v;ui.cal=ui.day.slice(0,7);render()},
  ctoday:()=>{ui.day=today();ui.cal=ui.day.slice(0,7);render()},
  cmove:b=>{const n=+b.dataset.v;if(calView==='month'){const [y,m]=ui.cal.split('-').map(Number);ui.cal=iso(new Date(y,m-1+n,1)).slice(0,7);ui.day=ui.cal+'-01'}else{ui.day=addDays(ui.day,n*({day:1,'3day':3,week:7}[calView]));ui.cal=ui.day.slice(0,7)}render()}
});
function ics(){
  if(!db.events.length)return toast('Add an event first');
  const t=s=>String(s||'').replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/[,;]/g,'\\$&'),n=s=>s.replace(/-/g,''),stamp=(d,m)=>`${n(d)}T${hhmm(Math.min(1439,m)).replace(':','')}00`;
  const ev=db.events.map(e=>['BEGIN:VEVENT',`UID:${e.id}@lifeos`,`DTSTAMP:${n(today())}T000000Z`,e.time?`DTSTART:${stamp(e.date,mins(e.time))}`:`DTSTART;VALUE=DATE:${n(e.date)}`,e.time?`DTEND:${stamp(e.date,endOf(e))}`:null,e.weekly?'RRULE:FREQ=WEEKLY':null,...(e.skip||[]).map(d=>e.time?`EXDATE:${stamp(d,mins(e.time))}`:`EXDATE;VALUE=DATE:${n(d)}`),`SUMMARY:${t(e.title)}`,e.place?`LOCATION:${t(e.place)}`:null,e.note?`DESCRIPTION:${t(e.note)}`:null,'END:VEVENT'].filter(Boolean).join('\r\n'));
  share('lifeos.ics','text/calendar',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//LifeOS//EN',...ev,'END:VCALENDAR'].join('\r\n'));
}
ACTIONS.ics=ics;
