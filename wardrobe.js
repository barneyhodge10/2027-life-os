'use strict';
const CATS=['Top','Bottom','Shoes','Jacket','Accessory'],DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],SEASONS=['All year','Spring','Summer','Autumn','Winter'];
let catFilter='All',find='';
const piece=id=>db.clothes.find(c=>c.id===id);
const visual=c=>c?(photos[c.id]?`<img src="${photos[c.id]}" alt="${esc(c.name)}">`:icon('shirt',36)):'';
const inCat=cat=>db.clothes.filter(c=>(c.category||'').toLowerCase()===cat.toLowerCase());
const wears=c=>(c.worn||[]).length;
const cpw=c=>c.price&&wears(c)?'£'+(c.price/wears(c)).toFixed(2):'–';
const tile=(c,attrs)=>`<button class="cloth" ${attrs||`data-a="edititem" data-id="${c.id}"`}>${visual(c)}<span class="n">${esc(c.name)}</span></button>`;
const lookView=items=>`<div class="lookthumb">${Object.values(items).map(piece).filter(Boolean).slice(0,4).map(c=>`<div>${visual(c)}</div>`).join('')}</div>`;
function closetGrid(){
  const q=find.toLowerCase(),a=db.clothes.filter(c=>(catFilter==='All'||c.category===catFilter)&&(!q||[c.name,c.color,c.brand,c.season,c.category].join(' ').toLowerCase().includes(q)));
  return a.length?`<div class="clothes">${a.map(c=>tile(c)).join('')}</div>`:`<div class="empty">${db.clothes.length?'No matches.':'Photograph your tops, bottoms and shoes to fill your closet.'}</div>`;
}
function wardrobe(){
  const t=tabrow(ui.style,'wtab',[['week','Planner'],['items','Closet'],['looks','Looks'],['stats','Stats'],['more','Extras']]),mon=monday(today());
  let body='';
  if(ui.style==='week'){
    const o=db.outfits[today()]||{};
    body=`<div class="week">${DAYS.map((n,i)=>{const d=addDays(mon,i),o=db.outfits[d]||{};return `<div class="col ${d===today()?'today':''}"><div class="center dayhead"><b>${n}</b> ${parse(d).getDate()}</div>${['Top','Bottom','Shoes','Jacket'].map(cat=>{const c=piece(o[cat]);return `<button class="slot" data-a="pick" data-d="${d}" data-c="${cat}">${c?visual(c)+`<span>${esc(c.name)}</span>`:'+ '+cat}</button>`}).join('')}</div>`}).join('')}</div>
    <div class="row"><button class="btn p" data-a="shuffle">Shuffle my week</button><button class="btn" data-a="saveoutfit">Save today's look</button></div><button class="btn w" data-a="woreit" ${Object.keys(o).length?'':'disabled'}>I wore today's outfit</button>`;
  }else if(ui.style==='items'){
    body=`<button class="btn p w" style="margin:0 0 12px" data-a="cloth">Add clothing</button><input id="find" placeholder="Search name, colour, brand" value="${esc(find)}"><div class="pills" style="margin-top:10px">${['All',...CATS].map(c=>`<button class="chip ${c===catFilter?'sel':''}" data-a="cat" data-v="${c}">${c}</button>`).join('')}</div>${card(count(db.clothes.length,'item'),`<div id="closet">${closetGrid()}</div>`)}`;
  }else if(ui.style==='looks'){
    body=`<div class="row" style="margin-bottom:12px"><button class="btn p" data-a="canvas">Design a look</button><button class="btn" data-a="surprise">Surprise me</button></div>`+(db.saved.length?`<div class="two">${db.saved.map(s=>`<section class="card">${lookView(s.items)}<div class="row" style="margin-top:8px"><button class="chip sel" data-a="wear" data-id="${s.id}">Wear</button><button class="chip" data-a="canvas" data-id="${s.id}">Edit</button><button class="chip" data-a="del" data-list="saved" data-id="${s.id}">×</button></div></section>`).join('')}</div>`:'<div class="empty">No saved looks yet.</div>');
  }else if(ui.style==='stats'){
    const value=sum(db.clothes,c=>c.price),worn=db.clothes.filter(wears),sorted=[...db.clothes].sort((a,b)=>wears(b)-wears(a));
    const row=c=>`<div class="item"><div class="thumb">${visual(c)}</div><div class="g"><b>${esc(c.name)}</b><span class="small mute">Worn ${count(wears(c),'time')} · cost per wear ${cpw(c)}</span></div></div>`;
    body=card('Your closet',tiles([[db.clothes.length,'Items'],['£'+Math.round(value),'Value'],[db.clothes.length?Math.round(worn.length/db.clothes.length*100)+'%':'–','Worn']]))+card('By category',CATS.map(c=>goalBar(c,inCat(c).length,Math.max(1,db.clothes.length),x=>x)).join(''))+card('Most worn',sorted.filter(wears).slice(0,5).map(row).join('')||'<div class="empty">Tap “I wore today’s outfit” to build stats.</div>')+card('Not worn yet',sorted.filter(c=>!wears(c)).slice(0,8).map(row).join('')||'<div class="empty">Everything has had a go.</div>');
  }else{
    body=card('Packing lists',db.packing.map(p=>item(p.name,`${p.items.filter(i=>i.done).length} of ${p.items.length} packed`,`data-a="openpack" data-id="${p.id}"`,del('packing',p.id))).join('')||'<div class="empty">Make a list for a ski trip or tournament.</div>',`<button class="chip" data-a="newpack">+ List</button>`)+
    card('Inspiration',db.inspo.length?`<div class="clothes">${db.inspo.map(i=>`<button class="cloth" data-a="delinspo" data-id="${i.id}">${photos[i.id]?`<img src="${photos[i.id]}" alt="Saved idea">`:''}</button>`).join('')}</div>`:'<div class="empty">Save photos of styles you like.</div>',`<label class="chip">+ Photo<input type="file" id="inspo" accept="image/*" hidden></label>`)+
    card('Wishlist',db.wish.map(w=>item(w.name,w.price?'£'+w.price:'','',del('wish',w.id))).join('')||'<div class="empty">Nothing on the list.</div>',`<button class="chip" data-a="wish">+ Add</button>`);
  }
  return head('Wardrobe','Your style')+t+body;
}
/* clears a plain backdrop by flood filling in from the edges */
function cutout(data){return new Promise(ok=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);const d=g.getImageData(0,0,c.width,c.height),p=d.data,W=c.width,H=c.height,seen=new Uint8Array(W*H),stack=[];
  const corner=[0,W-1,(H-1)*W,H*W-1].map(i=>[p[i*4],p[i*4+1],p[i*4+2]]),bg=[0,1,2].map(k=>corner.map(x=>x[k]).sort((a,b)=>a-b)[1]);
  const like=i=>Math.abs(p[i*4]-bg[0])+Math.abs(p[i*4+1]-bg[1])+Math.abs(p[i*4+2]-bg[2])<70;
  const push=i=>{if(!seen[i]){seen[i]=1;if(like(i))stack.push(i)}};
  for(let x=0;x<W;x++){push(x);push((H-1)*W+x)}for(let y=0;y<H;y++){push(y*W);push(y*W+W-1)}
  while(stack.length){const i=stack.pop(),x=i%W;p[i*4+3]=0;if(x)push(i-1);if(x<W-1)push(i+1);if(i>=W)push(i-W);if(i<W*(H-1))push(i+W)}
  g.putImageData(d,0,0);ok(c.toDataURL('image/png'))};im.src=data})}
const itemFields=c=>inp('name','Name','text',c.name||'','required')+sel('category','Category',CATS,c.category||'Top')+`<div class="two" style="margin:0">${inp('color','Colour','text',c.color||'')}${inp('brand','Brand','text',c.brand||'')}${inp('size','Size','text',c.size||'')}${inp('price','Price (£)','number',c.price||'','min="0" step="0.01" inputmode="decimal"')}</div>`+sel('season','Season',SEASONS,c.season||'All year')+'<label class="check"><input type="checkbox" name="cut"> Remove plain background from new photo</label>';
async function takePhoto(id,f){if(!f.photo?.size)return true;try{let d=await shrink(f.photo);if(f.cut)d=await cutout(d);await putPhoto(id,d);return true}catch(e){toast('That photo would not open');return false}}
const fields=f=>({name:f.name,category:f.category,color:f.color,brand:f.brand,size:f.size,price:+f.price||0,season:f.season});
function pickItem(d,cat){
  const a=inCat(cat);
  sheet(`<h2>${cat} for ${nice(d)}</h2>${a.length?`<div class="clothes" style="margin-top:12px">${a.map(c=>tile(c,`data-a="assign" data-d="${d}" data-c="${cat}" data-id="${c.id}"`)).join('')}</div><button class="btn w" data-a="assign" data-d="${d}" data-c="${cat}" data-id="">Clear</button>`:`<div class="empty">No ${cat.toLowerCase()} added yet.</div><button class="btn p w" data-a="cloth" data-c="${cat}">Add one</button>`}`);
}
/* free-form look canvas: drag to move, buttons to resize */
let look,picked=-1;
const HOME={Top:[25,4],Bottom:[30,36],Shoes:[34,70],Jacket:[4,10],Accessory:[64,6]};
function canvasSheet(){
  sheet(`<h2>Design a look</h2><div id="stage">${look.parts.map((p,i)=>{const c=piece(p.id);return c?`<div class="layer ${i===picked?'sel':''}" data-i="${i}" style="left:${p.x}%;top:${p.y}%;width:${p.w}%">${visual(c)}</div>`:''}).join('')||'<div class="empty">Tap clothes below to place them.</div>'}</div><div class="row"><button class="btn" data-a="size" data-v="-6">Smaller</button><button class="btn" data-a="size" data-v="6">Bigger</button><button class="btn" data-a="lift">To front</button><button class="btn" data-a="unplace">Remove</button></div><div class="strip">${db.clothes.map(c=>tile(c,`data-a="place" data-id="${c.id}"`)).join('')||'<div class="empty">Add clothes to your closet first.</div>'}</div><button class="btn p w" data-a="savelook">Save look</button>`);
}
document.addEventListener('pointerdown',e=>{
  const l=e.target.closest('.layer');if(!l)return;e.preventDefault();
  const stage=$('#stage').getBoundingClientRect(),p=look.parts[l.dataset.i],sx=e.clientX,sy=e.clientY,ox=p.x,oy=p.y;picked=+l.dataset.i;
  document.querySelectorAll('.layer').forEach(x=>x.classList.toggle('sel',x===l));
  const move=m=>{p.x=Math.max(-10,Math.min(90,ox+(m.clientX-sx)/stage.width*100));p.y=Math.max(-10,Math.min(90,oy+(m.clientY-sy)/stage.height*100));l.style.left=p.x+'%';l.style.top=p.y+'%'};
  const up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};
  addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up);
});
Object.assign(ACTIONS,{
  wtab:b=>{ui.style=b.dataset.v;render()},cat:b=>{catFilter=b.dataset.v;render()},
  cloth:b=>form('Add clothing','<label>Photo (optional)<input name="photo" type="file" accept="image/*"></label>'+itemFields({category:b.dataset.c}),async f=>{const id=uid();if(!await takePhoto(id,f))return false;db.clothes.push({id,...fields(f),worn:[]});ui.style='items'}),
  edititem:b=>{const c=piece(+b.dataset.id);form(esc(c.name),`<div class="cloth big1">${visual(c)}</div><div class="center small mute">Worn ${count(wears(c),'time')} · cost per wear ${cpw(c)}</div><label>Change photo<input name="photo" type="file" accept="image/*"></label>`+itemFields(c)+`<button type="button" class="btn w" data-a="woreone" data-id="${c.id}">I wore this today</button><button type="button" class="btn w danger" data-a="delcloth" data-id="${c.id}">Remove item</button>`,async f=>{if(!await takePhoto(c.id,f))return false;Object.assign(c,fields(f))})},
  woreone:b=>{const c=piece(+b.dataset.id);c.worn=[...new Set([...(c.worn||[]),today()])];save();close();render();toast('Wear logged')},
  woreit:()=>{Object.values(db.outfits[today()]||{}).map(piece).filter(Boolean).forEach(c=>c.worn=[...new Set([...(c.worn||[]),today()])]);save();toast('Wear logged')},
  delcloth:b=>{if(!confirm('Remove this item?'))return;const id=+b.dataset.id;db.clothes=db.clothes.filter(c=>c.id!==id);delPhoto(id);save();close();render()},
  pick:b=>pickItem(b.dataset.d,b.dataset.c),
  assign:b=>{const {d,c,id}=b.dataset,o=db.outfits[d]||={};id?o[c]=+id:delete o[c];save();close();const x=$('.week')?.scrollLeft||0;render();if($('.week'))$('.week').scrollLeft=x},
  shuffle:()=>{if(!db.clothes.length){ui.style='items';render();return toast('Add some clothes first')}
    ['Top','Bottom','Shoes'].forEach(cat=>{const a=inCat(cat).sort(()=>Math.random()-.5);if(a.length)for(let i=0;i<7;i++)(db.outfits[addDays(monday(today()),i)]||={})[cat]=a[i%a.length].id});save();render();toast('Week planned')},
  surprise:()=>{const items={};['Top','Bottom','Shoes'].forEach(c=>{const a=inCat(c);if(a.length)items[c]=a[Math.floor(Math.random()*a.length)].id});if(!Object.keys(items).length)return toast('Add some clothes first');
    sheet(`<h2>How about this?</h2>${lookView(items)}<div class="row" style="margin-top:12px"><button class="btn" data-a="surprise">Again</button><button class="btn p" data-a="keep" data-v='${JSON.stringify(items)}'>Keep it</button></div>`)},
  keep:b=>{db.saved.unshift({id:uid(),items:JSON.parse(b.dataset.v)});save();close();render();toast('Look saved')},
  saveoutfit:()=>{const o=db.outfits[today()];if(!o||!Object.keys(o).length)return toast('Pick today’s outfit first');db.saved.unshift({id:uid(),items:{...o}});save();render();toast('Look saved')},
  wear:b=>{const s=db.saved.find(x=>String(x.id)===b.dataset.id);db.outfits[today()]={...s.items};ui.style='week';save();render();toast('Set for today')},
  canvas:b=>{const s=b.dataset.id&&db.saved.find(x=>String(x.id)===b.dataset.id);picked=-1;
    look={id:s?.id,parts:s?.layout?s.layout.map(p=>({...p})):Object.entries(s?.items||{}).map(([c,id])=>({id,x:HOME[c]?.[0]??30,y:HOME[c]?.[1]??30,w:c==='Shoes'?30:44}))};canvasSheet()},
  place:b=>{const c=piece(+b.dataset.id),h=HOME[c.category]||[30,30];look.parts.push({id:c.id,x:h[0],y:h[1],w:c.category==='Shoes'?30:44});picked=look.parts.length-1;canvasSheet()},
  size:b=>{const p=look.parts[picked];if(!p)return toast('Tap an item first');p.w=Math.max(14,Math.min(100,p.w+ +b.dataset.v));canvasSheet()},
  lift:()=>{if(picked<0)return toast('Tap an item first');look.parts.push(...look.parts.splice(picked,1));picked=look.parts.length-1;canvasSheet()},
  unplace:()=>{if(picked<0)return toast('Tap an item first');look.parts.splice(picked,1);picked=-1;canvasSheet()},
  savelook:()=>{if(!look.parts.length)return toast('Place something first');const items={};look.parts.forEach(p=>{const c=piece(p.id);if(c)items[items[c.category]?c.category+p.id:c.category]=p.id});const v={items,layout:look.parts};const s=db.saved.find(x=>x.id===look.id);s?Object.assign(s,v):db.saved.unshift({id:uid(),...v});save();close();render();toast('Look saved')},
  newpack:()=>form('Packing list',inp('name','Trip name','text','','required')+area('items','One item per line','Ski jacket\nSalopettes\nGoggles\nGloves\nHelmet\nBase layers'),f=>{db.packing.push({id:uid(),name:f.name,items:f.items.split('\n').map(s=>s.trim()).filter(Boolean).map(t=>({t,done:false}))})}),
  openpack:b=>{const p=db.packing.find(x=>String(x.id)===b.dataset.id);sheet(`<h2>${esc(p.name)}</h2>${p.items.map((i,n)=>`<button class="item" data-a="packed" data-id="${p.id}" data-i="${n}"><span class="tick ${i.done?'on':''}">${i.done?'✓':''}</span><span class="g"><b>${esc(i.t)}</b></span></button>`).join('')}`)},
  packed:b=>{const i=db.packing.find(x=>String(x.id)===b.dataset.id).items[b.dataset.i];i.done=!i.done;save();render();ACTIONS.openpack(b)},
  delinspo:b=>{if(!confirm('Remove this picture?'))return;const id=+b.dataset.id;db.inspo=db.inspo.filter(i=>i.id!==id);delPhoto(id);save();render()},
  wish:()=>form('Wishlist item',inp('name','Item','text','','required')+inp('price','Price (£)','number','','step="0.01" min="0"'),f=>{db.wish.push({id:uid(),...f})})
});
document.addEventListener('input',e=>{if(e.target.id==='find'){find=e.target.value;$('#closet').innerHTML=closetGrid()}});
document.addEventListener('change',async e=>{if(e.target.id!=='inspo'||!e.target.files[0])return;const id=uid();try{await putPhoto(id,await shrink(e.target.files[0]))}catch(_){return toast('That photo would not open')}db.inspo.unshift({id});save();render()});
