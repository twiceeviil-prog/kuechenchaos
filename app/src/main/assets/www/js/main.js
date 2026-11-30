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
  gfxStyle(id){const IR=G3.IR,W=820,H=560;
    function scene(){const S=new THREE.Scene();
      const grd=new THREE.Mesh(new THREE.CylinderGeometry(6,6,0.3,48),new THREE.MeshStandardMaterial({map:woodTex('#caa070','#9a6a3c',[4,4]),roughness:0.8}));grd.position.y=-0.15;grd.receiveShadow=true;S.add(grd);
      const pr=makePerson({skin:2,shirt:'#e8433a',pants:'#3a4a6a',hc:0});pr.position.set(-1.15,0,0);pr.rotation.y=0.5;pr.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});S.add(pr);
      const food=foodModel(id,1);const b=new THREE.Box3().setFromObject(food),sz=b.getSize(new THREE.Vector3()),sc=1.5/Math.max(sz.x,sz.y,sz.z);food.scale.setScalar(sc);const b2=new THREE.Box3().setFromObject(food);food.position.set(1.2,-b2.min.y,0.2);food.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});S.add(food);S.userData.food=food;
      return S}
    const cam=new THREE.PerspectiveCamera(34,W/H,0.1,100);cam.position.set(0,2.4,4.3);cam.lookAt(0,0.7,0);IR.setSize(W,H,false);const out={};
    // Jetzt
    IR.toneMapping=THREE.ACESFilmicToneMapping;IR.toneMappingExposure=1.18;IR.setClearColor(0x1a140d,1);
    let S=scene();S.add(new THREE.HemisphereLight(0xfff2de,0x4a3020,1.6));const d1=new THREE.DirectionalLight(0xffe9cc,2.4);d1.position.set(3,6,4);d1.castShadow=true;d1.shadow.mapSize.set(2048,2048);Object.assign(d1.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:0.1,far:30});d1.shadow.radius=6;d1.shadow.bias=-0.0004;S.add(d1);
    S.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true)});IR.render(S,cam);out.base=G3.icv.toDataURL('image/jpeg',0.9);
    // Order-Up-Stil: Cel-Shading + Outlines + kräftiger + Rim
    const grad=new THREE.DataTexture(new Uint8Array([90,90,90,255, 175,175,175,255, 255,255,255,255]),3,1,THREE.RGBAFormat);grad.needsUpdate=true;grad.minFilter=grad.magFilter=THREE.NearestFilter;
    S=scene();const foodG=S.userData.food;const outlineMat=new THREE.MeshBasicMaterial({color:0x241610,side:THREE.BackSide});const adds=[];const inFood=new Set();foodG.traverse(o=>inFood.add(o));
    S.traverse(o=>{if(!o.isMesh)return;
      const ms=Array.isArray(o.material)?o.material:[o.material];const nm=ms.map(m=>{const t=new THREE.MeshToonMaterial({color:(m.color||new THREE.Color(0xffffff)).clone(),map:m.map||null,gradientMap:grad});t.transparent=m.transparent;t.opacity=m.opacity;t.alphaTest=m.alphaTest||(m.transparent?0.5:0);t.depthWrite=m.depthWrite;t.side=m.side;if(m.map&&!m.transparent){const c=t.color.clone();c.multiplyScalar(1.1);c.offsetHSL(0,0.14,0.02);t.color.copy(c)}else if(!m.map)t.color.offsetHSL(0,0.16,0.03);return t});o.material=Array.isArray(o.material)?nm:nm[0];
      if(inFood.has(o)){const ol=new THREE.Mesh(o.geometry,outlineMat);ol.position.copy(o.position);ol.quaternion.copy(o.quaternion);ol.scale.copy(o.scale).multiplyScalar(1.06);adds.push([o.parent,ol])}});
    adds.forEach(([par,ol])=>par&&par.add(ol));
    S.add(new THREE.HemisphereLight(0xfff6e8,0x5a4030,1.9));const k=new THREE.DirectionalLight(0xfff0d8,2.7);k.position.set(3,6,4);k.castShadow=true;k.shadow.mapSize.set(2048,2048);Object.assign(k.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:0.1,far:30});k.shadow.radius=7;k.shadow.bias=-0.0004;S.add(k);const rim=new THREE.DirectionalLight(0x9fd0ff,1.2);rim.position.set(-4,3,-4);S.add(rim);
    IR.toneMappingExposure=1.26;IR.setClearColor(0x15304a,1);
    S.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true)});IR.render(S,cam);out.orderup=G3.icv.toDataURL('image/jpeg',0.9);
    IR.setSize(160,160,false);IR.toneMappingExposure=1.18;return out},
  gfxDemo(id){const IR=G3.IR,W=780,H=520;
    function build(warm){const S=new THREE.Scene();
      S.add(new THREE.HemisphereLight(warm?0xfff2dc:0xffffff,warm?0x4a2e1a:0x404040,warm?1.0:1.4));
      const sun=new THREE.DirectionalLight(warm?0xffe6c4:0xffffff,warm?2.3:2.0);sun.position.set(3,6,4);sun.castShadow=true;sun.shadow.mapSize.set(warm?2048:1024,warm?2048:1024);const d=5;Object.assign(sun.shadow.camera,{left:-d,right:d,top:d,bottom:-d,near:0.1,far:30});sun.shadow.radius=warm?7:1.5;sun.shadow.bias=-0.0004;sun.shadow.camera.updateProjectionMatrix();S.add(sun);
      if(warm){const f=new THREE.DirectionalLight(0xbcd2ff,0.55);f.position.set(-4,3,-2);S.add(f)}
      const tbl=new THREE.Mesh(new THREE.CylinderGeometry(3,3,0.3,48),new THREE.MeshStandardMaterial({map:woodTex('#c8a06a','#9a6a38',[3,3]),roughness:0.75}));tbl.position.y=-0.15;tbl.receiveShadow=true;S.add(tbl);
      const food=foodModel(id,1);food.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});const b=new THREE.Box3().setFromObject(food),sz=b.getSize(new THREE.Vector3()),sc=1.7/Math.max(sz.x,sz.y,sz.z);food.scale.setScalar(sc);const b2=new THREE.Box3().setFromObject(food);food.position.y-=b2.min.y;S.add(food);return S}
    const cam=new THREE.PerspectiveCamera(32,W/H,0.1,100);cam.position.set(0,2.05,3.5);cam.lookAt(0,0.4,0);IR.setSize(W,H,false);const out={};
    IR.toneMapping=THREE.NoToneMapping;IR.toneMappingExposure=1;IR.setClearColor(0x15110c,1);let S=build(false);S.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true)});IR.render(S,cam);out.base=G3.icv.toDataURL('image/jpeg',0.9);
    IR.toneMapping=THREE.ACESFilmicToneMapping;IR.toneMappingExposure=1.18;IR.setClearColor(0x1a140d,1);S=build(true);S.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true)});IR.render(S,cam);out.lit=G3.icv.toDataURL('image/jpeg',0.9);
    IR.setSize(160,160,false);IR.toneMapping=THREE.ACESFilmicToneMapping;IR.toneMappingExposure=1.18;return out},
  dishTimes(){const o={};for(const d of DISH_LIST)o[d.id]=Math.round(dishTime(d.id,null));return o},
  drinkDevs(){const st=K.stations.find(s=>s.type==='drinks'&&s.occ);if(!st)return[];return st.slots[st.si].dev.map(d=>({kind:d.kind,sx:d.sx,sy:d.sy,src:d.src,sid:d.sid,x:st.slots[st.si].x,want:st.want}))},
  errors:[]
};
window.__kcErr=e=>{KC.errors.push(String(e&&e.stack||e))};
window.addEventListener('error',e=>KC.errors.push(String(e.message)));
