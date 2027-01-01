D.sleep=D.sleep||[];F.sleep=[['name','Hours slept','number']];
const css=document.createElement('style');css.textContent=`
main{max-width:1240px}.b{display:grid;gap:10px;grid-template-columns:repeat(2,minmax(0,1fr))}.b>*{grid-column:span 2;min-width:0;margin:0}.b>.s{grid-column:span 1;padding:12px}
.card{border-color:#a855f788;box-shadow:0 0 22px #7c3aed33,inset 0 1px #fff2}.s strong{display:block;font-size:27px}.s em{display:block;height:6px;border-radius:9px;background:linear-gradient(90deg,var(--c,#a855f7) var(--w),#2a1b4a 0)}
.logo{display:flex;align-items:center;gap:10px;font:italic 900 24px/1 "Avenir Next Condensed","Arial Narrow",sans-serif;margin-bottom:12px}.logo i{color:var(--l);display:block;font-size:13px;letter-spacing:.12em}.logo svg{width:54px}
.pic{position:relative;height:210px;border-radius:18px;overflow:hidden;border:1px solid #a855f788}.pic>svg{width:100%;height:100%}.pic>div{position:absolute;left:16px;bottom:14px;right:16px;text-shadow:0 2px 10px #000}
.quote{font:700 30px/1.15 "Bradley Hand","Segoe Script",cursive;transform:rotate(-4deg)}
nav svg{display:block;margin:0 auto 3px;width:22px;height:22px}#three{height:440px;touch-action:none}
@media(min-width:800px){nav{top:0;right:auto;width:180px;flex-direction:column;justify-content:start;gap:6px;padding:20px 10px}nav button{flex:none;display:flex;gap:10px;font-size:15px;padding:11px;max-width:none}nav svg{margin:0}nav .on{background:#7e22ce66}main{margin-left:180px;padding-bottom:30px}.b{grid-template-columns:repeat(12,minmax(0,1fr))}.b>*,.b>.s{grid-column:span 4}.b>.s{grid-column:span 3}.b>.w{grid-column:span 8}}`;
document.head.append(css);
const logo=`<div class="logo"><svg viewBox="0 0 60 36" fill="#a855f7"><path d="M0 36 22 6l10 14 8-20 20 36-20-18-8 14-10-12z"/></svg><div>2027<i>ATHLETE OS</i></div></div>`;
const svg=b=>`<svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#130a25" d="M0 0h300v200H0z"/>${b}</svg>`;
const GYM=svg(`<path stroke="#c026d3" stroke-width="5" d="M0 25 150 55 300 25" fill="none"/><path fill="#2a1350" d="M0 150h300v50H0z"/><path stroke="#b9a6d9" stroke-width="7" d="M30 125h240"/>`+[60,80,220,240].map((x,i)=>`<ellipse cx="${x}" cy="125" rx="13" ry="${i==1||i==2?48:38}" fill="#05030a" stroke="#a855f7" stroke-width="3"/>`).join(''));
const RUGBY=svg(`<path fill="#3b1a6b" d="M0 90h300v40H0z"/><path fill="#14372b" d="M0 120h300v80H0z"/><path stroke="#d8ccf5" stroke-width="3" fill="none" d="M210 120V30m50 90V30m-50 55h50"/><g fill="#fff"><circle cx="40" cy="30" r="5"/><circle cx="55" cy="30" r="5"/></g><g transform="rotate(-18 95 140)"><ellipse cx="95" cy="140" rx="55" ry="34" fill="#ede9fe"/><path stroke="#7e22ce" stroke-width="6" fill="none" d="M42 140q53 30 106 0M75 128h40"/></g>`);
const xp=()=>D.habits.reduce((a,h)=>a+h.done.length*10,0)+(D.gym.length+D.rugby.length+D.ski.length)*50+D.review.length*20+D.goals.filter(g=>g.p==100).length*100;
function athlete(){const x=xp(),l=Math.floor(x/200)+1,rank=['Bronze','Silver','Gold','Diamond','Elite'][Math.min(4,Math.floor((l-1)/4))];
const P=['...hhhh...','..hhhhhh..','..hsssss..','..ssksks..','...sssss..','..pppppp..','.ppwppwpp.','sppppppppp','s.pppppp.s','..dddddd..','..dd..dd..','..dd..dd..','.bbb..bbb.'],col={h:l>=5?'#fbbf24':'#3b2416',s:'#f1b98f',k:l>=3?'#22d3ee':'#222',p:'#9333ea',w:'#fff',d:'#312e81',b:'#eee'};
const r=P.map((row,y)=>[...row].map((c,i)=>col[c]?`<rect x="${120+i*6}" y="${72+y*6}" width="6.2" height="6.2" fill="${col[c]}"/>`:'').join('')).join('');
return card('Pixel athlete',`<div class="pic" style="height:180px">${svg(`<path fill="#6d28d9" d="M0 160 70 60l45 55 55-85 130 140z"/><path fill="#ddd6fe" d="M0 150h300v50H0z"/><g shape-rendering="crispEdges">${r}</g>`)}</div><h2>Level ${l}, ${rank}</h2><div class="s"><em style="--w:${x%200/2}%"></em></div><small>${x%200} / 200 XP. Goggles unlock at level 3, gold hair at 5.</small>`)}
const stat=(t,v,w,c)=>`<section class="card s">${t}<strong>${v}</strong><em style="--w:${w}%;--c:${c}"></em></section>`;
const pic=(a,t,btn,to)=>`<div class="pic">${a}<div><h2>${t}</h2><button onclick="${to}">${btn}</button></div></div>`;
const go=t=>`tab='${t}';render();scrollTo(0,0)`;
V.Home=()=>{const n=D.habits.length,c=D.habits.filter(h=>h.done.includes(iso())).length,pc=n?Math.round(c/n*100):0,all=D.gym.concat(D.rugby,D.ski),wk=all.filter(o=>o.d>=ago(6)).length,sl=D.sleep.filter(s=>s.d==iso()).pop(),st=Math.max(0,...D.habits.map(streak));
const v=[13,12,11,10,9,8,7,6,5,4,3,2,1,0].map(i=>all.filter(o=>o.d==ago(i)).length+D.habits.filter(h=>h.done.includes(ago(i))).length),m=Math.max(1,...v),pts=v.map((y,i)=>`${i*23},${110-y/m*95}`).join(' ');
return logo+`<div class="b"><div class="hero w">${art}<div><h1>Good ${new Date().getHours()<12?'morning':new Date().getHours()<18?'afternoon':'evening'},<br>Barney 👋</h1>Train. Plan. Improve.</div></div>`+
card('Your day',`<div class="ring" style="--v:${pc}"><b>${pc}%</b></div><p style="text-align:center">${c} of ${n} habits complete</p>`)+
stat('Training, 7 days',wk,Math.min(100,wk*20),'#a855f7')+stat('Sleep today',sl?sl.name+'h':'Not logged',sl?Math.min(100,sl.name/9*100):0,'#3b82f6')+stat('Streak','🔥 '+st,Math.min(100,st*4),'#f59e0b')+stat('Total XP',xp(),xp()%200/2,'#34d399')+
card("Today's plan",habits()+events(iso())+`<p><button onclick="${go('Habits')}">Add habit</button></p>`)+athlete()+pic(GYM,'Build strength. Get faster.','Start workout',"sub='Gym';"+go('Train'))+
`<section class="card w"><h2>Performance, 14 days</h2><svg viewBox="0 0 299 115" width="100%"><polygon points="0,115 ${pts} 299,115" fill="#a855f744"/><polyline points="${pts}" fill="none" stroke="#c084fc" stroke-width="3"/></svg><small>Habits ticked and sessions logged each day</small></section>`+
card('Goals',(D.goals.slice(-4).map(g=>`<p>${E(g.name)} <b style="float:right">${+g.p}%</b></p><div class="s"><em style="--w:${+g.p}%"></em></div>`).join('')||'<small>No goals yet.</small>')+`<p><button onclick="${go('Goals')}">Add goal</button></p>`)+
pic(RUGBY,'Rugby centre','Log kicks',"sub='Rugby';"+go('Train'))+pic(art,'Freestyle progression','Open tricks',"sub='Ski';"+go('Train'))+
card('Sleep',form('sleep','Log sleep')+list('sleep',s=>`<span>${E(s.name)} hours<small>${s.d}</small></span>`))+
`<div class="pic w">${art}<div class="quote">Be the best version<br>of yourself.</div></div></div>`};
const M={Chest:/bench|chest|press.?up|fly/i,Back:/row|pull|lat|deadlift/i,Shoulders:/shoulder|overhead|raise/i,Arms:/curl|tricep|bicep|dip/i,Core:/plank|core|crunch|sit.?up/i,Glutes:/hip|glute|deadlift|squat/i,Quads:/squat|lunge|leg press|quad/i,Hamstrings:/hamstring|leg curl|rdl|deadlift/i,Calves:/calf/i};
let muscle='Chest',box;
const rec=k=>{const d=D.gym.filter(o=>M[k].test(o.name)).map(o=>o.d).sort().pop(),n=d?Math.round((new Date(iso())-new Date(d))/864e5):9;return[0xef4444,0xf97316,0xeab308][n]||(d?0x22c55e:0x8b5cf6)};
V.Body=()=>{setTimeout(body3d);return logo+`<div class="b"><section class="card w"><h2>3D body</h2><div id="three">Loading the 3D model…</div><small>Drag to rotate, tap a muscle. Colours are estimates from days since you logged it: red today, orange 1, yellow 2, green 3 or more. Purple has no log.</small></section>`+
card(muscle,D.gym.filter(o=>M[muscle].test(o.name)).slice(-6).reverse().map(o=>`<div class="row"><span>${E(o.name)}<small>${o.d}: ${E(o.sets)} × ${E(o.reps)}, ${E(o.kg)} kg</small></span></div>`).join('')||'<small>No matching exercises logged.</small>')+'</div>'};
let three;
function body3d(){const el=$('#three');if(!el)return;if(!window.THREE){el.textContent='The 3D model could not load. Connect to the internet and reopen this tab.';return}
if(!three){const T=THREE,w=el.clientWidth,s=new T.Scene,cam=new T.PerspectiveCamera(35,w/440,.1,50),r=new T.WebGLRenderer({antialias:true,alpha:true}),g=new T.Group,parts=[];cam.position.z=7.2;r.setPixelRatio(Math.min(2,devicePixelRatio));r.setSize(w,440);r.domElement.style.maxWidth='100%';
s.add(new T.HemisphereLight(0xffffff,0x3b0764,1));const L=new T.DirectionalLight(0xc084fc,.8);L.position.set(3,3,4);s.add(L,g);
const add=(x,y,z,a,b,c,k,tilt=0)=>{const m=new T.Mesh(new T.SphereGeometry(1,24,18),new T.MeshStandardMaterial({color:0x6d5a99,roughness:.45}));m.position.set(x,y,z);m.scale.set(a,b,c);m.rotation.z=tilt;m.userData.k=k;g.add(m);parts.push(m)};
add(0,1.95,0,.24,.3,.25);add(0,1.62,0,.13,.18,.13);add(0,.75,0,.4,.65,.22);add(0,.05,0,.38,.3,.23);add(0,.6,.18,.23,.46,.1,'Core');add(0,.9,-.16,.42,.52,.13,'Back');
for(const x of[-1,1]){add(x*.22,1.18,.18,.25,.2,.12,'Chest');add(x*.57,1.28,0,.22,.22,.2,'Shoulders');add(x*.7,.82,0,.13,.42,.14,'Arms',x*.16);add(x*.82,.18,0,.1,.42,.1,'Arms',x*.14);add(x*.89,-.3,0,.08,.14,.07);add(x*.2,.02,-.17,.22,.25,.15,'Glutes');add(x*.24,-.55,.08,.18,.6,.15,'Quads',x*.05);add(x*.24,-.55,-.1,.16,.55,.13,'Hamstrings',x*.05);add(x*.28,-1.45,-.04,.13,.5,.14,'Calves');add(x*.29,-2,.08,.13,.08,.25)}
let px=0,moved=0;const c=r.domElement;c.onpointerdown=e=>{px=e.clientX;moved=0;c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(e.buttons){const d=e.clientX-px;px=e.clientX;moved+=Math.abs(d);g.rotation.y+=d*.012;three.draw()}};
c.onpointerup=e=>{if(moved>6)return;const b=c.getBoundingClientRect(),q=new T.Raycaster;q.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},cam);const h=q.intersectObjects(parts)[0];if(h&&h.object.userData.k){muscle=h.object.userData.k;render()}};
three={c,draw(){for(const m of parts){const k=m.userData.k;if(k){m.material.color.setHex(rec(k));m.material.emissive.setHex(k==muscle?0x555555:0)}}r.render(s,cam)}}}
el.textContent='';el.append(three.c);three.draw()}
const I={Home:'M3 11 12 3l9 8v10h-6v-6H9v6H3z',Calendar:'M4 5h16v16H4zM4 10h16M8 2v5M16 2v5',Train:'M2 12h20M5 7v10M8 5v14M16 5v14M19 7v10',Body:'M12 2a2 2 0 100 4 2 2 0 000-4M5 9h14M12 7v8l-4 7M12 15l4 7',Habits:'M4 12l5 5L20 6',Goals:'M12 3a9 9 0 100 18 9 9 0 000-18M12 8a4 4 0 100 8 4 4 0 000-8',More:'M4 6h16M4 12h16M4 18h16'};
const more=V.More;V.More=()=>more().replace('<h1>Life</h1>',`<h1>Life</h1><button onclick="${go('Habits')}">Habits</button> <button onclick="${go('Goals')}">Goals</button>`);
render=()=>{$('#v').innerHTML=(ok?'':'<p>Saved data could not be read. Changes will not be saved.</p>')+V[tab]();const wide=innerWidth>=800;
$('#n').innerHTML=Object.keys(I).filter(t=>wide||!['Habits','Goals'].includes(t)).map(t=>`<button class="${t==tab?'on':''}" onclick="${go(t)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="${I[t]}"/></svg>${t}</button>`).join('')};
render();
