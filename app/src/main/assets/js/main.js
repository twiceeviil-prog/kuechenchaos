'use strict';
/* ===== Start & Test-Schnittstelle ===== */
loadOpt();resize();_go('boot');
G3.init(ok=>{resize();setTimeout(()=>go('title'),200)});
setInterval(()=>{if(G3.ready)G3.iconTick()},30);
requestAnimationFrame(frame);
window.KC={
  P:()=>P,K:()=>K,SH:()=>SH,Front:()=>Front,G3:()=>G3,
  scr:()=>CURN,
  newGame(cu,stage){P=newProfile();P.stage=stage||0;P.cuisine=cu;const L=DISH_LIST.filter(d=>d.cu===cu&&knows(d.id)&&dishAllowed(d,P.stage));P.menu=L.map(d=>d.id).slice(0,MENUMAX[P.stage]);P.tutorial.first=1;saveP();return P.menu},
  go(n,a){_go(n,a)},
  shift(menu){if(menu)P.menu=menu;_go('shift',{mode:'shift'});SH.intro=false},
  state(){return{scr:CURN,view:SH.view,T:SH.T,orders:K.orders.map(o=>({id:o.id,dish:o.dish,ready:o.ready,steps:o.steps.map(s=>s.t+':'+s.st+':'+s.state+(s.g?':'+s.g.t:''))})),stations:K.stations.map(s=>s.id+(s.occ?'*':'')),segs:K.segs.map(a=>a.map(s=>s.type).join('+')),custs:Front.custs.map(c=>c.state),pass:Front.pass.length,earn:SH.earn,tips:SH.tips,served:SH.served}},
  order(dish,drink){const c=Front.spawn();if(!c.party){c.party=null}c.state='atspot';c.path=[];c.P.position.copy(Front.orderSpot||Front.queue(0));Front.takeOrder(c,dish,drink);return c.order&&c.order.id},
  kOrder(dish,drink){return newOrder(dish,drink||null,null).id},
  view(v){SH.view=v},
  start(oid,i){const o=byId(oid);return startStep(o,i)},
  seg(i){goSeg(i);K.cam.x=K.cam.tx},
  // Station sofort mit Qualität q abschließen (für Ablauf-Tests)
  finishAll(q){let n=0;for(const st of K.stations)if(st.occ){stepDone(st,q==null?1:q,'Test');n++}return n},
  autoCook(oid,q){const o=byId(oid);if(!o)return 0;let n=0,guard=0;while(!o.ready&&guard++<40){const i=o.steps.findIndex((s,k)=>avail(o,k));if(i<0)break;if(!startStep(o,i)){const st=K.stations.find(z=>z.occ&&z.occ.oid===o.id);if(st){stepDone(st,q==null?1:q,'Test')}else break}else{const st=K.stations.find(z=>z.occ&&z.occ.oid===o.id&&z.occ.si===i);stepDone(st,q==null?1:q,'Test');n++}}return n},
  deliverAll(){let n=0;for(const o of Front.pass.slice()){const c=Front.custs.find(q=>q.order===o);if(c){c.path=[];Front.deliver(o,c);n++}}return n},
  stationOcc(){return K.stations.filter(s=>s.occ).map(s=>({id:s.id,type:s.type,seg:s.seg,x:s.x}))},
  meter(v){SH.meterOverride=v},
  cook(v){for(const st of K.stations){if(st.occ){st.d=v;if(st.sides)st.sides=[v,v];if(st.type==='spit')st.crust=v}}},
  setHeat(h){for(const st of K.stations)st.heat=h},
  boardInfo(){const st=K.stations.find(s=>s.type==='board'&&s.occ);if(!st)return null;const ph=ST.board.phase(st);return{seg:st.seg,ph:ph?ph.d:null,r:st.rect,n:ST.board.N(st),k:st.cuts.length,style:st.style,kind:st.kind}},
  stInfo(oid){const st=K.stations.find(z=>z.occ&&z.occ.oid===oid);if(!st)return null;const o=byId(oid),s=o.steps[st.occ.si];const r={type:st.type,t:s.t,seg:st.seg,x:st.x,cam:K.cam.x,tx:K.cam.tx};
    if(st.type==='board'){const ph=ST.board.phase(st);Object.assign(r,{ph:ph?ph.d:null,rect:st.rect,n:ST.board.N(st),k:st.cuts.length,kind:st.kind,done:st.done})}
    if(st.type==='assemble'){r.bins=st.bins.map(b=>b.id);r.want=st.L[st.idx];r.phase=st.phase;r.idx=st.idx}
    if(st.type==='spit'){r.slices=st.slices;r.crust=st.crust}
    if(st.type==='dough'){r.r=st.r}
    if(st.type==='mix'){r.p=st.p}
    if(st.type==='drinks'){r.want=st.want;r.dk=st.dk;r.level=st.cup.level}
    if(['pot','pan','wok','grill','fryer','oven'].includes(st.type)){r.d=st.d;r.ic=st.ic;r.flip=st.flipMode;r.cur=st.cur;r.down=st.down;r.sides=st.sides}
    return r},
  autoFront(){let n=0;for(const c of Front.custs.slice()){if(c.state==='atspot'&&!c.insp&&Front.canOrder()){Front.takeOrder(c);n++}else if(c.state==='ready'&&Front.canOrder()){Front.takeOrder(c);n++}else if(c.state==='entrance'&&c.party&&c.party.members[0]===c){const T=Front.tables.find(T=>!T.party&&T.dirty<=0&&T.cap>=c.party.members.length&&Front.freeSeats(T)===T.cap);if(T){Front.seat(c.party,T);n++}}}for(const T of Front.tables)if(T.dirty>0)Front.cleanT(T);for(const o of Front.pass.slice()){const c=Front.custs.find(q=>q.order===o);if(c&&(c.state==='waitfood'))Front.deliver(o,c)}return n},
  autoAll(q){for(const o of K.orders)if(!o.ready)KC.autoCook(o.id,q)},
  custPos(){return Front.custs.map(c=>{const s=Front.custScr(c);return{id:c.id,state:c.state,x:s.x,y:s.y+60,moving:c.path.length>0,order:c.order?c.order.id:null}})},
  tablePos(){return Front.tables.map(T=>{const s=proj(new THREE.Vector3(T.x,T.th,T.z),Front.cam);return{x:s.x,y:s.y,cust:!!T.party||Front.freeSeats(T)<T.cap,dirty:T.dirty,cap:T.cap}})},
  iconSheet(cu,sz){sz=sz||200;const L=Array.isArray(cu)?cu.map(i=>DISHES[i]):DISH_LIST.filter(d=>!cu||d.cu===cu);const cols=6,c=document.createElement('canvas');c.width=cols*sz;c.height=Math.ceil(L.length/cols)*(sz+20);const x=c.getContext('2d');x.fillStyle='#f0e0c8';x.fillRect(0,0,c.width,c.height);
    L.forEach((d,i)=>{const S=new THREE.Scene();S.add(new THREE.HemisphereLight(0xffffff,0x806040,2.0));const dl=new THREE.DirectionalLight(0xffffff,2.0);dl.position.set(2,4,3);S.add(dl);const o=foodModel(d.id,1);S.add(o);const b=bbox(o),ce=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3()),r=Math.max(s.x,s.y,s.z)*0.72+0.01;const cam=new THREE.PerspectiveCamera(30,1,0.01,50);cam.position.set(ce.x,ce.y+r*1.6,ce.z+r*2.1);cam.lookAt(ce.x,ce.y-r*0.08,ce.z);
      G3.IR.setSize(sz,sz,false);G3.IR.setClearColor(0x000000,0);G3.IR.render(S,cam);x.drawImage(G3.icv,(i%cols)*sz,Math.floor(i/cols)*(sz+20),sz,sz);x.fillStyle='#000';x.font='13px sans-serif';x.fillText(d.id,(i%cols)*sz+4,Math.floor(i/cols)*(sz+20)+sz+14)});G3.IR.setSize(160,160,false);return c.toDataURL('image/jpeg',0.85)},
  prevSheet(items,sz){sz=sz||220;const cols=6,c=document.createElement('canvas');c.width=cols*sz;c.height=Math.ceil(items.length/cols)*(sz+20);const x=c.getContext('2d');x.fillStyle='#f0e0c8';x.fillRect(0,0,c.width,c.height);const errs=[];
    items.forEach(([id,k,done],i)=>{const d=DISHES[id],s=d.steps.find(q=>q.t==='t');const kk=k<0?s.layers.length:k;let o;try{o=assemblePreview(d,s,kk,1,done)}catch(e){errs.push(id+': '+e.message);o=new THREE.Group()}const S=new THREE.Scene();S.add(new THREE.HemisphereLight(0xffffff,0x806040,2.0));const dl=new THREE.DirectionalLight(0xffffff,2.0);dl.position.set(2,4,3);S.add(dl);S.add(o);const b=bbox(o),ce=b.getCenter(new THREE.Vector3()),sz3=b.getSize(new THREE.Vector3()),r=Math.max(sz3.x,sz3.y,sz3.z)*0.72+0.01;const cam=new THREE.PerspectiveCamera(30,1,0.01,50);cam.position.set(ce.x,ce.y+r*1.6,ce.z+r*2.1);cam.lookAt(ce.x,ce.y-r*0.08,ce.z);
      G3.IR.setSize(sz,sz,false);G3.IR.setClearColor(0x000000,0);G3.IR.render(S,cam);x.drawImage(G3.icv,(i%cols)*sz,Math.floor(i/cols)*(sz+20),sz,sz);x.fillStyle='#000';x.font='13px sans-serif';x.fillText(id+' '+kk+'/'+s.layers.length+(done?' fertig':''),(i%cols)*sz+4,Math.floor(i/cols)*(sz+20)+sz+14)});G3.IR.setSize(160,160,false);return{img:c.toDataURL('image/jpeg',0.85),errs}},
  keySheet(keys,sz){sz=sz||120;const cols=10,c=document.createElement('canvas');c.width=cols*sz;c.height=Math.ceil(keys.length/cols)*(sz+16);const x=c.getContext('2d');x.fillStyle='#f0e0c8';x.fillRect(0,0,c.width,c.height);const errs=[];
    keys.forEach((k,i)=>{let cv;try{cv=renderIcon(k)}catch(e){errs.push(k+': '+e.message);return}x.drawImage(cv,(i%cols)*sz,Math.floor(i/cols)*(sz+16),sz,sz);x.fillStyle='#000';x.font='11px sans-serif';x.fillText(k.slice(2),(i%cols)*sz+3,Math.floor(i/cols)*(sz+16)+sz+11)});return{img:c.toDataURL('image/jpeg',0.85),errs}},
  ingIds(){return Object.keys(ING)},
  prevDiffs(ids,sz){sz=sz||96;const out={};const R=G3.IR;R.setSize(sz,sz,false);
    const shot=(o,cam)=>{const S=new THREE.Scene();S.add(new THREE.HemisphereLight(0xffffff,0x806040,2.0));const dl=new THREE.DirectionalLight(0xffffff,2.0);dl.position.set(2,4,3);S.add(dl);S.add(o);R.setClearColor(0x000000,0);R.render(S,cam);const gl=R.getContext();const px=new Uint8Array(sz*sz*4);gl.readPixels(0,0,sz,sz,gl.RGBA,gl.UNSIGNED_BYTE,px);disposeTree(o);return px};
    const diff=(a,b)=>{let s2=0;for(let i=0;i<a.length;i+=4)s2+=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])+Math.abs(a[i+3]-b[i+3]);return s2/(a.length)};
    for(const id of ids){const d=DISHES[id];for(const s of d.steps.filter(q=>q.t==='t')){const key=id+(s===lastT(d)?'':'#'+s.i);const n=s.layers.length;try{
      const fin=assemblePreview(d,s,n,1,false);const b=bbox(fin),ce=b.getCenter(new THREE.Vector3()),z=b.getSize(new THREE.Vector3()),r=Math.max(z.x,z.y,z.z)*0.72+0.01;const cam=new THREE.PerspectiveCamera(30,1,0.01,50);cam.position.set(ce.x,ce.y+r*1.6,ce.z+r*2.1);cam.lookAt(ce.x,ce.y-r*0.08,ce.z);
      const imgs=[];for(let k=0;k<=n;k++)imgs.push(shot(assemblePreview(d,s,k,1,false),cam));const F=imgs[n];
      const steps=[];for(let k=1;k<=n;k++)steps.push(+diff(imgs[k-1],imgs[k]).toFixed(2));const early=[];for(let k=0;k<n;k++)early.push(+diff(imgs[k],F).toFixed(2));
      out[key]={layers:s.layers,steps,early,last:d.steps[d.steps.length-1]===s,roll:!!(s.roll||s.fold),fin:+diff(shot(foodModel(id,1),cam),F).toFixed(2)}}catch(e){out[key]={err:e.message}}}}
    R.setSize(160,160,false);return out},
  dishTimes(){const o={};for(const d of DISH_LIST)o[d.id]=Math.round(dishTime(d.id,null));return o},
  drinkDevs(){const st=K.stations.find(s=>s.type==='drinks'&&s.occ);if(!st)return[];return st.slots[st.si].dev.map(d=>({kind:d.kind,sx:d.sx,sy:d.sy,src:d.src,sid:d.sid,x:st.slots[st.si].x,want:st.want}))},
  errors:[]
};
window.__kcErr=e=>{KC.errors.push(String(e&&e.stack||e))};
window.addEventListener('error',e=>KC.errors.push(String(e.message)));
