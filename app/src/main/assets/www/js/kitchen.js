'use strict';
/* ===== Küchen-Chaos – Küche: Layout, Bestellungen, Stationen-Rahmen, HUD ===== */
const K={stations:[],segs:[],orders:[],cam:{x:0,tx:0},view:'kitchen',card:{open:false},activeId:null,oid:0};
const SLOTX=[235,655,1070],TOPH=104;
const HR=[0,0.045,0.085,0.14];     // Garen pro Sekunde je Hitzestufe
const IR=[0,0.085,0.19,0.33];      // Symbol (Löffel/Wender) pro Sekunde je Hitzestufe
const ST={};                        // Stationstypen (in st_*.js registriert)
const STCOL={board:'#c0843a',mix:'#8a6a4a',dough:'#d8b070',assemble:'#2f9a7a',pot:'#3a7ad8',pan:'#d8501e',wok:'#c8301e',grill:'#6a3a1e',fryer:'#e8a81e',oven:'#c8401e',spit:'#a8642e',drinks:'#3aa8d8'};
const STNAME={board:'Brett',mix:'Mörser',dough:'Teig',assemble:'Belegen',pot:'Topf',pan:'Pfanne',wok:'Wok',grill:'Grill',fryer:'Fritteuse',oven:'Ofen',spit:'Spieß',drinks:'Getränke'};
const TICKC=['#e74c3c','#3498db','#27ae60','#9b59b6','#f39c12','#1abc9c','#e84393','#d35400'];

/* ---------- Bewertung ---------- */
function gradeD(d){if(d<0.45)return{q:0.15,t:'Roh!',c:'#5aa9ff'};if(d<0.72)return{q:0.6,t:'Etwas roh',c:'#8fd4ff'};if(d<=1.05)return{q:1,t:'Perfekt!',c:'#3ddc6a'};if(d<=1.25)return{q:0.65,t:'Etwas zu lang',c:'#ffab1f'};return{q:0.2,t:'Verbrannt!',c:'#f03a24'}}
function gradeQ(q){if(q>=0.9)return{q,t:'Perfekt!',c:'#3ddc6a'};if(q>=0.7)return{q,t:'Gut',c:'#a8e05a'};if(q>=0.45)return{q,t:'OK',c:'#59c7ff'};return{q,t:'Mies',c:'#ff7a5a'}}

/* ---------- Kamera ---------- */
function kAt(c,x){c.position.set(x,K.D*Math.sin(K.EL),K.D*Math.cos(K.EL));c.lookAt(x,0,0);c.updateMatrixWorld()}
function kTmp(seg){kAt(K.tmp,(seg||0)*(K.SEGW||0));return K.tmp}
function s2w(sx,sy,py,seg){return onY(sx,sy,py,kTmp(seg))}
function s2wz(sx,sy,pz,seg){return onZ(sx,sy,pz,kTmp(seg))}
function wpp(sx,sy,py,seg){return pxW(sx,sy,py,kTmp(seg))}
function kProj(v,seg){return proj(v,kTmp(seg))}

/* ---------- Layout ---------- */
function stationNeeds(menu){
  const need={},spits=new Set();
  for(const id of menu){const d=DISHES[id];for(const s of d.steps){need[s.st]=true;if(s.t==='p')spits.add(s.ing)}}
  need.drinks=true;return{need,spits:[...spits]};
}
function kitchenBuild(stage,menu,o){
  o=o||{};K.stations=[];K.segs=[];K.orders=[];K.cam={x:0,tx:0};K.card={open:false};K.activeId=null;K.spills=[];K.rat=null;K.smoke=0;
  const {need,spits}=stationNeeds(menu);
  const full=[],third=[];
  const add=(type,arr,extra)=>arr.push(Object.assign({type},extra||{}));
  if(need.board){add('board',full);if(hasU('brett2')&&stage>=3)add('board',full,{n2:1})}
  if(need.dough)add('dough',full);
  if(need.assemble)add('assemble',full);
  spits.forEach(k=>add('spit',full,{kind:k}));
  if(need.mix)add('mix',third);
  if(need.pot){add('pot',third);if(hasU('topf2')&&stage>=2)add('pot',third,{n2:1})}
  if(need.pan){add('pan',third);if(hasU('herd2')&&stage>=1)add('pan',third,{n2:1})}
  if(need.wok)add('wok',third);
  if(need.grill)add('grill',third);
  if(need.fryer)add('fryer',third);
  if(need.oven)add('oven',full);
  add('drinks',full,{drinks:o.drinks});
  // Segmente bilden: volle Stationen einzeln, Drittel je drei
  const fullHead=full.filter(s=>s.type!=='oven'&&s.type!=='drinks'),tail=full.filter(s=>s.type==='oven'||s.type==='drinks');
  for(const s of fullHead)K.segs.push([s]);
  for(let i=0;i<third.length;i+=3)K.segs.push(third.slice(i,i+3));
  for(const s of tail)K.segs.push([s]);
  K.segs.forEach((arr,si)=>arr.forEach((s,k)=>{s.seg=si;s.slot=arr.length===1&&ST[s.type].size==='full'?-1:k;s.x=s.slot<0?640:SLOTX[arr.length===1?1:arr.length===2?[0,2][k]:k];s.y=400;s.id=s.type+'_'+si+'_'+k;s.occ=null;s.heat=2;s.st=ST[s.type];K.stations.push(s)}));
  build3DKitchen(stage,o.cuisine);
}
function segName(i){const a=K.segs[i];if(!a)return'';if(a.length===1)return STNAME[a[0].type];if(a.every(s=>s.type==='pot'||s.type==='pan'||s.type==='wok'||s.type==='grill'||s.type==='fryer'))return'Herd';return a.map(s=>STNAME[s.type]).join(' · ')}
function goSeg(i){i=clamp(i,0,K.segs.length-1);K.cam.tx=i*1280}
/* zur Küche wechseln und zur Station schwenken */
function toKitchen(seg){if(typeof SH!=='undefined'&&SH.view!=='kitchen'){SH.view='kitchen';K.cam.x=seg*1280;sfx.whoosh&&sfx.whoosh()}goSeg(seg)}
function curSeg(){return Math.round(K.cam.tx/1280)}
function stationOf(type,pred){return K.stations.filter(s=>s.type===type&&(!pred||pred(s)))}

/* ---------- 3D-Küche ---------- */
function build3DKitchen(stage,cu){
  if(!G3.ready)return;
  if(K.scene)disposeTree(K.scene);
  const S=new THREE.Scene();K.scene=S;K.EL=50*PI/180;K.D=11;
  K.cam3=new THREE.PerspectiveCamera(30,W/H,0.1,200);K.tmp=new THREE.PerspectiveCamera(30,W/H,0.1,200);
  K.SEGW=s2w(1280,360,0,0).x-s2w(0,360,0,0).x;
  const zB=s2w(640,158,0,0).z,zF=s2w(640,622,0,0).z,dep=zF-zB;K.zB=zB;K.zF=zF;
  const C=CUI[cu]||{c1:'#2f8f8a',c2:'#d8302a'};
  const th=stage<=2?'truck':stage===3?'imbiss':stage===4?'rest':'gourmet';K.theme=th;
  S.background=new THREE.Color(th==='gourmet'?'#2a2420':th==='truck'?'#9aa4aa':'#f0a24a');
  K.sun=lights(S,th==='gourmet'?{hi:1.25,si:2.2,sky:0xffe8cc}:{});
  const wallTex=th==='truck'?plateTex('#b8c0c6','#9aa2a8'):th==='imbiss'?tileTex('#f4f2ea','#c8c4b8',4):th==='rest'?tileTex('#f2a54a','#d9822c',4):tileTex('#3a3634','#24201e',4);
  const n=K.segs.length;
  for(let s=0;s<n;s++){const cx=s*K.SEGW,types=K.segs[s].map(x=>x.type);
    const heat=types.some(t=>['pot','pan','wok','grill','fryer'].includes(t)),wood=types.some(t=>['board','dough','assemble','mix'].includes(t));
    const wall=mesh(new THREE.PlaneGeometry(K.SEGW+0.02,14),m3('#ffffff',{map:wallTex}),false);wall.position.set(cx,6,zB-0.01);S.add(wall);
    const topM=heat?m3('#3b3f45',{metalness:0.55,roughness:0.35}):wood?m3('#ffffff',{map:woodTex('#d8a86a','#b07a42',[4,2]),roughness:0.7}):m3('#e1c9a0',{roughness:0.55});
    const edge=heat?m3('#d5dbdf',{metalness:0.7,roughness:0.25}):m3(th==='gourmet'?'#c8a050':'#9a6232',{metalness:th==='gourmet'?0.7:0});
    const top=mesh(new THREE.BoxGeometry(K.SEGW+0.02,0.4,dep),[edge,edge,topM,topM,edge,edge],false);top.position.set(cx,-0.2,zB+dep/2);S.add(top);
    const fr=mesh(new THREE.BoxGeometry(K.SEGW+0.02,10,0.3),heat?m3('#26292e',{metalness:0.45,roughness:0.45}):th==='truck'?m3('#c8d0d6',{metalness:0.6,roughness:0.3}):m3('#ffffff',{map:doorTex(th==='gourmet'?'#2a2420':'#8a3e22',th==='gourmet'?'#c8a050':'#5a2412')}),false);fr.position.set(cx,-5.4,zF-0.25);S.add(fr);
    const band=mesh(new THREE.BoxGeometry(K.SEGW+0.02,0.3,0.06),m3(heat?'#c9d0d5':C.c1,{metalness:heat?0.8:0.1,roughness:0.3}),false);band.position.set(cx,-0.55,zF-0.08);S.add(band);
    // Wimpelkette in den Farben der Küche
    const by=s2wz(640,30,zB+0.05,s).y;for(let i=0;i<9;i++){const f=mesh(new THREE.ConeGeometry(0.16,0.34,3),m3(i%2?C.c1:C.c2,{roughness:0.7}),false);f.rotation.x=PI;f.position.set(cx-K.SEGW*0.45+i*K.SEGW*0.112,by-0.05-Math.sin(i/8*PI)*0.18,zB+0.12);S.add(f)}
    if(heat){const rail=mesh(new THREE.BoxGeometry(K.SEGW*0.9,0.08,0.08),m3('#d5dbdf',{metalness:0.8,roughness:0.25}),false);rail.position.set(cx,s2wz(640,150,zB+0.1,s).y,zB+0.1);S.add(rail);for(let i=0;i<5;i++){const tl=prep(['cooking-spatula','cooking-spoon','whisk','cooking-spatula','cooking-spoon'][i],0,0,PI,0.9,'max');tl.position.set(cx-K.SEGW*0.3+i*K.SEGW*0.15,rail.position.y-0.85,zB+0.15);S.add(tl)}}
  }
  K.steam=steamPool(S,60);
  for(const s of K.stations){try{s.st.build(s)}catch(e){console.error('build',s.type,e)}}
}
function render3DKitchen(){
  if(!K.scene)return;const camX=K.cam.x/1280*K.SEGW,c=K.cam3;kAt(c,camX);
  const pd=Math.min(1,Math.abs(K.cam.x-K.cam.tx)/640);if(pd>0.001){c.position.y+=pd*1.5;c.position.z+=pd*1.3;c.lookAt(camX,0,0)}
  if(K.shake>0){c.position.x+=rnd(-1,1)*0.04*K.shake;c.position.y+=rnd(-1,1)*0.03*K.shake;K.shake=Math.max(0,K.shake-0.15)}c.updateMatrixWorld();
  K.sun.position.set(camX+5,12,9);K.sun.target.position.set(camX,0,0);
  const t=NOW;for(const s of K.stations){const vis=Math.abs(s.seg*1280-K.cam.x)<1500;if(s.root)s.root.visible=vis;if(vis)try{s.st.sync(s,t)}catch(e){console.error('sync',s.type,e)}}
  steamStep(K.steam,DT);if(K.rat3)ratSync();
  G3.render(K.scene,c);
}
function kSteam(p,r,rate,burnt){if(Math.random()<rate*DT*4)steamEmit(K.steam,p,r,burnt?'#2a2420':'#ffffff')}

/* ---------- Brenner, Knöpfe ---------- */
function burner3(s,sx,sy,r){
  const p=s2w(sx,sy,0,s.seg),R=r*wpp(sx,sy,0,s.seg),g=new THREE.Group();g.position.copy(p);
  const dk=mc('#141518',{metalness:0.6,roughness:0.4});
  const ring=mesh(new THREE.TorusGeometry(R*1.08,R*0.05,8,40),dk);ring.rotation.x=PI/2;ring.position.y=R*0.03;g.add(ring);
  const ring2=mesh(new THREE.TorusGeometry(R*0.5,R*0.05,8,30),dk);ring2.rotation.x=PI/2;ring2.position.y=R*0.03;g.add(ring2);
  for(let i=0;i<6;i++){const a=i*PI/3+PI/6,b=mesh(new THREE.BoxGeometry(R*0.62,R*0.05,R*0.07),dk);b.position.set(Math.cos(a)*R*0.8,R*0.05,Math.sin(a)*R*0.8);b.rotation.y=-a;g.add(b)}
  const fl=new THREE.Group(),fm=new THREE.MeshBasicMaterial({color:0x5aa5ff,transparent:true,opacity:0.9});
  for(let i=0;i<26;i++){const a=i*TAU/26,c=new THREE.Mesh(new THREE.ConeGeometry(R*0.045,R*0.2,6),fm);c.position.set(Math.cos(a)*R*0.98,R*0.1,Math.sin(a)*R*0.98);fl.add(c)}
  g.add(fl);s.root.add(g);return{g,fl,fm,R};
}
function burnerSync(B,h,t,big){B.fl.visible=h>0;if(h>0){B.fm.color.set(h>=3?0xffa83c:0x5aa5ff);B.fl.children.forEach((c,i)=>{const f=(0.6+0.4*Math.sin(t*22+i*1.7))*(0.5+h*0.35)*(big||1);c.scale.set(1,f,1);c.position.y=B.R*0.1*f})}}
const KNOBY=652;
function knob3(s){const x=s.x,p=s2wz(x,KNOBY,K.zF-0.05,s.seg),kr=34*wpp(x,640,0,s.seg);const g=new THREE.Group();const base=mesh(new THREE.CylinderGeometry(kr*1.25,kr*1.25,0.05,40),mc('#c9d0d5',{metalness:0.9,roughness:0.25}));base.rotation.x=PI/2;g.add(base);const kn=mesh(new THREE.CylinderGeometry(kr*0.85,kr,kr*0.7,10),mc('#1c1d20',{roughness:0.35}));kn.rotation.x=PI/2;kn.position.z=kr*0.35;const mark=mesh(new THREE.BoxGeometry(kr*0.16,kr*0.9,kr*0.1),m3('#ff7a1a',{emissive:'#ff7a1a',emissiveIntensity:0.4}),false);mark.position.set(0,kr*0.4,kr*0.72);const rot=new THREE.Group();rot.add(kn);rot.add(mark);g.add(rot);g.position.copy(p);g.position.z=K.zF+0.03;s.root.add(g);s.knob=rot}
function stRoot(s){s.root=new THREE.Group();K.scene.add(s.root);return s.root}

/* ---------- Bestellungen ---------- */
/* geschätzte Spielerzeit (Sekunden) je Arbeitsschritt – Grundlage für die Geduld der Gäste */
function stepTime(s){const t=s.t;
  if(t==='c')return 5+CUT[s.style].ph.reduce((a,p)=>a+p[1],0)*1.4;
  if(t==='g')return 11;if(t==='m')return 10;if(t==='d')return 12;if(t==='k')return 11;
  if(t==='t')return 9+((s.layers||[]).length)*2+(s.roll||s.fold?5:0);
  if(t==='b')return s.mode==='risotto'?20:16;
  if(t==='s'||t==='w')return 16;if(t==='f')return 20;if(t==='r')return 22;if(t==='x')return 14;if(t==='o')return 17;
  if(t==='p')return 11;if(t==='z')return 12;return 12}
function dishTime(dishId,drink){const sm=SLOW_DISH[dishId]||1;let T=0;for(const s of DISHES[dishId].steps){let e=stepTime(s);if('kswfrxob'.indexOf(s.t)>=0)e/=sm;T+=e+3}if(drink)T+=stepTime({t:'z'})+3;return T}
function orderLeft(o){let T=0;for(const s of o.steps)if(s.state!=='done')T+=stepTime(s)+3;return T}
function kitchenBacklog(){let T=0;for(const o of K.orders)if(!o.served&&!o.ready)T+=orderLeft(o);return T}
function newOrder(dishId,drink,cust){
  const d=DISHES[dishId],id=++K.oid;
  const steps=d.steps.map(s=>Object.assign({},s,{state:'todo',q:0,g:null}));
  if(drink)steps.push({t:'z',i:steps.length,st:'drinks',drink,need:[],state:'todo',q:0,out:drink,inp:[]});
  const o={id,dish:dishId,d,steps,drink,cust,ready:false,col:TICKC[id%TICKC.length],t0:SH.T,ax:null,pop:1};
  K.orders.push(o);if(!K.activeId)K.activeId=id;sfx.bell();return o;
}
const byId=id=>id==null?null:K.orders.find(o=>o.id===id)||null;
const activeO=()=>byId(K.activeId);
function avail(o,i){const s=o.steps[i];return s.state==='todo'&&s.need.every(j=>o.steps[j].state==='done')}
function startStep(o,i,station){
  const s=o.steps[i];if(s.state==='doing'){const st=K.stations.find(q=>q.occ&&q.occ.oid===o.id&&q.occ.si===i);if(st){toKitchen(st.seg)}return true}
  if(s.state==='done')return false;
  if(!avail(o,i)){const miss=s.need.filter(j=>o.steps[j].state!=='done').map(j=>stepVerb(o.steps[j]).toLowerCase());toast('Zuerst: '+miss.join(', ')+'!','#ffd23f');sfx.bad();return false}
  let st=station;if(!st){const L=K.stations.filter(q=>q.type===s.st&&(s.t!=='p'||q.kind===s.ing));st=L.find(q=>!q.occ)||null;if(!st){const b=L[0];toast((b?STNAME[b.type]:'Station')+' ist belegt!','#ffb3a8');sfx.bad();if(b)goSeg(b.seg);return false}}
  st.occ={oid:o.id,si:i};s.state='doing';st.st.start(st,o,s);toKitchen(st.seg);K.card.open=false;K.activeId=o.id;sfx.plop();return true;
}
function autoStart(st){
  const tryO=o=>{if(!o)return false;for(let i=0;i<o.steps.length;i++){const s=o.steps[i];if(s.st===st.type&&(s.t!=='p'||st.kind===s.ing)&&avail(o,i)){return startStep(o,i,st)}}return false};
  if(tryO(activeO()))return true;for(const o of K.orders)if(o.id!==K.activeId&&tryO(o))return true;
  const any=K.orders.some(o=>o.steps.some(s=>s.st===st.type&&s.state==='todo'));
  toast(any?'Erst die vorherigen Schritte erledigen!':'Gerade nichts für '+STNAME[st.type]+' zu tun.','#ffd23f');return false;
}
function stationClear(st){st.occ=null;if(st.st.clear)st.st.clear(st)}
function stepDone(st,q,label,x,y){
  const occ=st.occ;stationClear(st);if(!occ)return;const o=byId(occ.oid);if(!o)return;const s=o.steps[occ.si];
  s.state='done';s.q=clamp(q,0,1);s.g=gradeQ(s.q);
  const g=label?{t:label,c:s.q>=0.9?'#3ddc6a':s.q>=0.6?'#a8e05a':s.q>=0.4?'#ffab1f':'#f03a24'}:s.g;
  ribbon(g.t,x!=null?x:st.x,y!=null?y:260,g.c);if(s.q>=0.9)sparkle(x!=null?x:st.x,y!=null?y:260,10);
  SH.chef(s.q>=0.9?1:s.q>=0.6?0.6:0.2,s.q>=0.9?pick(['Super!','Klasse!','Wie ein Profi!','Lecker!']):s.q>=0.6?pick(['Gut so.','Passt.','Weiter!']):pick(['Hmm…','Das geht besser.','Oje!']));
  if(o.steps.every(z=>z.state==='done')){o.ready=true;o.q=o.steps.reduce((a,z)=>a+z.q,0)/o.steps.length;sfx.ding();
    if(SH.mode==='course'){SH.courseDone(o);return}
    Front.dishReady(o);ribbon('Fertig! Ab in den Gastraum',640,330,'#3ddc6a',22);SH.flashFront=2}
  else{const nx=o.steps.findIndex((z,i)=>avail(o,i));if(nx>=0){const ns=o.steps[nx];const tgt=K.stations.find(q=>q.type===ns.st&&!q.occ&&(ns.t!=='p'||q.kind===ns.ing));if(tgt&&SH.autoNav)setTimeout(()=>{},0)}}
}
function trashStation(st){const occ=st.occ;if(!occ)return;const o=byId(occ.oid);if(o&&o.steps[occ.si].state==='doing')o.steps[occ.si].state='todo';stationClear(st);sfx.trash();toast('Weggeworfen – nochmal von vorne.','#ffb3a8');SH.trashed=(SH.trashed||0)+1}
function removeOrder(o){K.orders=K.orders.filter(q=>q!==o);for(const st of K.stations)if(st.occ&&st.occ.oid===o.id)stationClear(st);if(K.activeId===o.id){K.activeId=K.orders.length?K.orders[0].id:null;K.card.open=false}}
/* gemeinsame Gar-Logik mit Symbol (Löffel / Pfannenwender / Schieber / Korb) */
/* manche Gerichte kochen langsamer (echte lange Garzeit) – zwingt zum Multitasking */
const SLOW_DISH={ossobuco:0.45,tafelspitz:0.42,braten:0.48,roulade:0.52,kleftiko:0.45,huenkar:0.5,butterchicken:0.55,massaman:0.5,vindaloo:0.5,chili:0.5,linsensuppe:0.55,biryani:0.5,risotto:0.5,phobo:0.45,bunbohue:0.5,pekingente:0.46,ramen:0.55,tonkatsu:0.6,haxe:0.45,comtam:0.6,gulasch:0.48,dal:0.6,moussaka:0.6,pastitsio:0.6};
function cookMul(o){return(o&&SLOW_DISH[o.dish])||1}
function heatTick(st,dt,o){// o: {rate, irate, onOver}
  const sm=st.occ?cookMul(byId(st.occ.oid)):1;
  st.d=(st.d||0)+o.rate*sm*dt;st.ic=(st.ic||0)+o.irate*sm*dt;
  if(st.ic>=1.5){st.ic=0.55;st.pen=(st.pen||0)+0.22;o.onOver&&o.onOver()}
  if(hasU('timer')&&st.d>=0.85&&!st.rang){st.rang=1;sfx.bell()}
}
function heatGrade(st){const g=gradeD(st.d);const q=clamp(g.q-(st.pen||0),0.05,1);return{q,t:(st.pen>0&&g.q>=0.9)?'Gut (übergelaufen)':g.t}}

/* ---------- HUD: Zeichenhelfer ---------- */
const A0=PI*1.12,A1=PI*1.88,GMAX=1.5;
const gA=v=>A0+(A1-A0)*clamp(v/GMAX,0,1);
const ZONES=[[0,0.45,'#2f7cf6'],[0.45,0.72,'#59c7ff'],[0.72,1.05,'#26c65a'],[1.05,1.25,'#ffab1f'],[1.25,1.5,'#f03a24']];
function drawGauge(cx,cy,r,v,icv,icon,lab){
  shadow(10,'rgba(0,0,0,.45)',4);ctx.beginPath();ctx.arc(cx,cy,r+10,PI,TAU);ctx.lineTo(cx+r+10,cy+12);ctx.lineTo(cx-r-10,cy+12);ctx.closePath();fillC('#2b1a10');noShadow();
  for(const[a,b,c]of ZONES){ctx.beginPath();ctx.arc(cx,cy,r,gA(a),gA(b));ctx.lineWidth=r*0.34;ctx.strokeStyle=c;ctx.stroke()}
  const a=gA(v);ctx.save();ctx.translate(cx,cy);ctx.rotate(a);ctx.beginPath();ctx.moveTo(-6,-5);ctx.lineTo(r*0.98,0);ctx.lineTo(-6,5);ctx.closePath();fillC('#fff');ctx.restore();circ(cx,cy,7);fillC('#fff');
  if(icv!=null){const b=gA(icv),ix=cx+Math.cos(b)*(r+22),iy=cy+Math.sin(b)*(r+22),warn=icv>1.15;ctx.save();ctx.translate(ix,iy);const sc=warn?1+Math.sin(NOW*14)*0.12:1;ctx.scale(sc,sc);circ(0,0,17);fillC(warn?'#ff4a2a':'#fff7e8');circ(0,0,17);strokeC('#2b1a10',3);drawToolIcon(icon,0,0,11,warn?'#fff':'#2b1a10');ctx.restore()}
  if(lab)txtO(lab,cx,cy+28,15,'#fff','#2b1a10',4);
}
function drawToolIcon(k,x,y,s,c){ctx.save();ctx.translate(x,y);ctx.strokeStyle=c;ctx.fillStyle=c;ctx.lineWidth=s*0.28;ctx.lineCap='round';
  if(k==='spoon'){ctx.rotate(-0.7);ell(0,-s*0.45,s*0.38,s*0.5);ctx.fill();ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,s*1.1);ctx.stroke()}
  else if(k==='spatula'){ctx.rotate(-0.7);rr(-s*0.45,-s*1.0,s*0.9,s*0.8,s*0.15);ctx.fill();ctx.beginPath();ctx.moveTo(0,-s*0.2);ctx.lineTo(0,s*1.1);ctx.stroke()}
  else if(k==='flip'){ctx.beginPath();ctx.arc(0,0,s*0.75,PI*1.1,PI*2.2);ctx.stroke();ctx.beginPath();ctx.moveTo(s*0.75,s*0.3);ctx.lineTo(s*0.95,-s*0.2);ctx.lineTo(s*0.35,0);ctx.fill()}
  else if(k==='peel'){ctx.rotate(-0.6);ctx.beginPath();ctx.arc(0,-s*0.5,s*0.55,0,TAU);ctx.fill();ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,s*1.1);ctx.stroke()}
  else if(k==='basket'){rr(-s*0.8,-s*0.4,s*1.6,s*0.9,s*0.15);ctx.stroke();ctx.beginPath();ctx.moveTo(s*0.8,-s*0.2);ctx.lineTo(s*1.2,-s*0.7);ctx.stroke()}
  else if(k==='knife'){ctx.rotate(-0.7);ctx.beginPath();ctx.moveTo(-s*0.2,-s*1.1);ctx.lineTo(s*0.25,-s*1.0);ctx.lineTo(s*0.25,s*0.2);ctx.lineTo(-s*0.2,s*0.2);ctx.fill();rr(-s*0.22,s*0.25,s*0.44,s*0.9,s*0.1);ctx.fill()}
  ctx.restore()}
function bubble(x,y,r,col,ic){const s=1+Math.sin(NOW*5)*0.04;ctx.save();ctx.translate(x,y);ctx.scale(s,s);shadow(8,'rgba(0,0,0,.4)',3);circ(0,0,r);fillC(col);noShadow();circ(0,0,r);strokeC('#fff',3.5);ctx.strokeStyle='#fff';ctx.lineWidth=r*0.2;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();if(ic==='ok'){ctx.moveTo(-r*0.42,0);ctx.lineTo(-r*0.1,r*0.32);ctx.lineTo(r*0.45,-r*0.32)}else{ctx.moveTo(-r*0.32,-r*0.32);ctx.lineTo(r*0.32,r*0.32);ctx.moveTo(r*0.32,-r*0.32);ctx.lineTo(-r*0.32,r*0.32)}ctx.stroke();ctx.restore()}
function okBubble(st,x,y){bubble(x,y,30,'#26b04a','ok');sHit(st,x-34,y-34,68,68,()=>st.st.finish(st))}
function trashBubble(st,x,y){bubble(x,y,22,'#d8402a','x');sHit(st,x-26,y-26,52,52,()=>trashStation(st))}
function sHit(st,x,y,w,h,fn){const ox=st.seg*1280-K.cam.x;hit(x+ox,y,w,h,fn)}
function heatPill(st){const x=st.x;pill('Hitze '+['aus','1','2','3'][st.heat],x,KNOBY-46,15,st.heat>=3?'#ffb36a':'#fff');sHit(st,x-46,KNOBY-46,92,92,()=>{st.heat=(st.heat+1)%4;sfx.click()})}
function stepLab(st,y){const o=byId(st.occ&&st.occ.oid);if(!o)return;const s=o.steps[st.occ.si];ctx.font=F(16,800);const t=stepVerb(s)+': '+stepLabel(s),w=Math.min(ctx.measureText(t).width+44,st.slot<0?760:390);rr(st.x-w/2,y-17,w,34,17);fillC('rgba(25,14,6,.75)');circ(st.x-w/2+17,y,8);fillC(o.col);txtFit(t,st.x+8,y+1,16,'#fff',w-46,'center',800)}
function hintArrow(x,y,dir,lab){const b=Math.sin(NOW*6)*8;ctx.save();ctx.translate(x,y+(dir==='down'?b:dir==='up'?-b:0));ctx.translate(dir==='left'?-b:dir==='right'?b:0,0);const r={down:PI/2,up:-PI/2,left:PI,right:0}[dir]||0;ctx.rotate(r);ctx.beginPath();ctx.moveTo(26,0);ctx.lineTo(0,-20);ctx.lineTo(0,-8);ctx.lineTo(-26,-8);ctx.lineTo(-26,8);ctx.lineTo(0,8);ctx.lineTo(0,20);ctx.closePath();shadow(6,'rgba(0,0,0,.4)',2);fillC('rgba(255,210,63,.95)');noShadow();strokeC('#5a3410',3);ctx.restore();if(lab)pill(lab,x,y+44,16,'#ffd23f')}

/* ---------- HUD: Küche ---------- */
function drawKitchenHUD(){
  const n=K.segs.length;
  for(let i=0;i<n;i++){const off=i*1280-K.cam.x;if(off<=-1280||off>=1280)continue;ctx.save();ctx.translate(off,0);ctx.beginPath();ctx.rect(0,TOPH,W,H-TOPH);ctx.clip();
    for(const st of K.segs[i]){try{if(st.occ)st.st.hud(st);else idleHud(st)}catch(e){console.error('hud',st.type,e)}}drawFx('k'+i);ctx.restore()}
  // Navigation
  const cs=curSeg();
  if(cs>0)navArrow(34,400,-1,()=>goSeg(cs-1));if(cs<n-1)navArrow(1246,400,1,()=>goSeg(cs+1));
  const dw=Math.min(118,1000/n),x0=640-(n-1)*dw/2;
  for(let i=0;i<n;i++){const x=x0+i*dw,on=i===cs,busy=K.segs[i].some(s=>s.occ),alert=K.segs[i].some(s=>s.occ&&s.alert);ctx.font=F(14,800);rr(x-dw/2+4,684,dw-8,30,15);fillC(on?'rgba(255,210,63,.95)':'rgba(25,14,6,.62)');txtFit(segName(i),x,700,14,on?'#3a1a08':'#fff',dw-18,'center',800);if(busy){circ(x+dw/2-10,686,6);fillC(alert?'#ff4a2a':'#3ddc6a')}hit(x-dw/2,676,dw,44,()=>goSeg(i))}
  if(K.rat)drawRatHUD();
}
function navArrow(x,y,d,fn){circ(x,y,24);fillC('rgba(30,18,10,.72)');circ(x,y,24);strokeC('rgba(255,255,255,.5)',2);ctx.beginPath();ctx.moveTo(x-d*5,y-11);ctx.lineTo(x+d*7,y);ctx.lineTo(x-d*5,y+11);strokeC('#fff',4);hit(x-34,y-40,68,80,fn)}
function idleHud(st){
  // Station frei: zeigen, ob etwas wartet
  const todo=K.orders.some(o=>o.steps.some((s,i)=>s.st===st.type&&(s.t!=='p'||st.kind===s.ing)&&avail(o,i)));
  const y=st.type==='drinks'?560:st.slot<0?560:470;
  if(todo){const s=1+Math.sin(NOW*4)*0.05;ctx.save();ctx.translate(st.x,y);ctx.scale(s,s);pill('Tippen: '+STNAME[st.type]+' starten',0,0,17,'#ffd23f');ctx.restore()}
  if(st.st.idle)st.st.idle(st);
}
/* Kochkarte (Rezept) */
function drawCard(){
  if(!K.card.open)return;const o=activeO();if(!o){K.card.open=false;return}
  const n=o.steps.length,rh=Math.min(56,460/n),h=100+n*rh,x=170,y=112,w=600;K.card.rect={x,y,w,h};
  panel(x,y,w,h,'#fffaf0','#f6e6c8',20);rr(x,y,w,8,4);fillC(o.col);
  drawIcon(o.dish,x+52,y+50,78);txtFit(o.d.n,x+100,y+38,28,'#3a1a08',w-230,'left',900);
  const ml=mlvl(o.dish);txt(CUI[o.d.cu].n+' · Meisterschaft '+ml+'/5',x+100,y+70,15,'#8a5a30','left',700);stars(x+w-90,y+40,ml,9,5);
  hit(x+w-56,y+62,46,40,()=>{K.card.open=false});txt('✕',x+w-34,y+82,26,'#8a5a30','center',900);
  o.steps.forEach((s,i)=>{const ry=y+96+i*rh,can=avail(o,i),c=STCOL[s.st]||'#888';
    rr(x+16,ry,w-32,rh-6,12);fillC(s.state==='done'?'rgba(61,220,106,.16)':s.state==='doing'?'rgba(255,210,63,.3)':can?'rgba(255,255,255,.9)':'rgba(0,0,0,.05)');
    rr(x+24,ry+(rh-6)/2-14,150,28,14);fillC(c);txtFit(stepVerb(s),x+99,ry+(rh-6)/2+1,14,'#fff',140,'center',900);
    txtFit(stepLabel(s),x+186,ry+(rh-6)/2+1,17,s.state==='done'?'#4a8a4a':'#3a1a08',w-300,'left',700);
    const sx=x+w-46,sy=ry+(rh-6)/2;if(s.state==='done'){circ(sx,sy,13);fillC(s.g?s.g.c:'#3ddc6a');txt('✓',sx,sy+1,16,'#fff','center',900)}else if(s.state==='doing'){txt('…',sx,sy-2,22,'#c08a1a','center',900)}else if(can){hintArrowSmall(sx,sy)}else{circ(sx,sy,7);fillC('rgba(0,0,0,.18)')}
    hit(x+16,ry,w-32,rh-6,()=>startStep(o,i))});
}
function hintArrowSmall(x,y){ctx.beginPath();ctx.moveTo(x-8,y-9);ctx.lineTo(x+8,y);ctx.lineTo(x-8,y+9);ctx.closePath();fillC('#e8801e')}
function drawTickets(y0){
  const L=K.orders;let x=188;
  const sp=Math.min(134,680/Math.max(1,L.length));L.forEach((o,i)=>{const tx=190+i*sp;o.ax=o.ax==null?W+40:lerp(o.ax,tx,Math.min(1,DT*10));o.pop=Math.max(0,o.pop-DT*3);const X=o.ax,act=o.id===K.activeId;
    ctx.save();ctx.translate(X+62,y0+46);const sc=1+o.pop*0.25+(act?0.04:0);ctx.scale(sc,sc);ctx.rotate(act?0:(i%2?0.025:-0.02));
    shadow(8,'rgba(0,0,0,.35)',4);rr(-62,-46,124,92,10);fillC(o.ready?'#e2ffd8':'#fffbea');noShadow();rr(-62,-46,124,8,4);fillC(o.col);if(act){rr(-62,-46,124,92,10);strokeC('#ffd23f',4)}
    drawIcon(o.dish,-24,-6,58);if(o.drink)drawIcon('d:'+o.drink,34,-14,34);
    const n=o.steps.length,pw=Math.min(12,96/n);o.steps.forEach((s,k)=>{const px=-52+k*(pw+2);rr(px,26,pw,7,3);fillC(s.state==='done'?'#3ddc6a':s.state==='doing'?'#ffd23f':'#d8cbb0')});
    const c=o.cust,pt=c?c.pat/c.patMax:1;if(c){rr(-52,36,104,6,3);fillC('rgba(0,0,0,.15)');rr(-52,36,104*clamp(pt,0,1),6,3);fillC(pt>0.5?'#3ddc6a':pt>0.25?'#ffab1f':'#f03a24')}
    if(c&&c.reg){drawStar(48,22,9,1)}if(o.ready){txtO('FERTIG',0,-40,14,'#3ddc6a','#1a4a1a',4)}
    ctx.restore();hit(X,y0,124,96,()=>{if(K.activeId===o.id)K.card.open=!K.card.open;else{K.activeId=o.id;K.card.open=true}})});
}
/* Ratte (Zwischenfall) */
function ratSpawn(){const segs=K.segs.map((_,i)=>i);const seg=pick(segs);K.rat={seg,x:rnd(250,1030),y:rnd(450,560),t:9,vx:rnd(-1,1)<0?-120:120};toast('🐀 Eine Ratte in der Küche! Schnell verscheuchen!','#ffb3a8',3);sfx.squeak();
  if(G3.ready){if(!K.rat3){const g=new THREE.Group();const b=mesh(new THREE.SphereGeometry(0.22,12,10),m3('#6a6a72'));b.scale.set(1.5,0.8,0.9);g.add(b);const h=mesh(new THREE.ConeGeometry(0.13,0.3,10),m3('#6a6a72'));h.rotation.z=-PI/2;h.position.set(0.4,0,0);g.add(h);const n=mesh(new THREE.SphereGeometry(0.04,6,4),mc('#ff9aa8'));n.position.set(0.56,0,0);g.add(n);for(const s of[-1,1]){const e=mesh(new THREE.SphereGeometry(0.07,8,6),mc('#ff9aa8'));e.position.set(0.28,0.14,s*0.1);g.add(e)}const t=mesh(new THREE.CylinderGeometry(0.02,0.01,0.6,6),mc('#d8a0a8'));t.rotation.z=PI/2.4;t.position.set(-0.55,0.08,0);g.add(t);K.scene.add(g);K.rat3=g}K.rat3.visible=true}}
function ratSync(){const r=K.rat;if(!r){K.rat3.visible=false;return}const p=s2w(r.x,r.y,0.18,r.seg);K.rat3.position.copy(p);K.rat3.rotation.y=r.vx>0?0:PI;K.rat3.children[0].position.y=Math.abs(Math.sin(NOW*20))*0.04}
function ratUpdate(dt){const r=K.rat;if(!r)return;r.t-=dt;r.x+=r.vx*dt;if(r.x<200||r.x>1080)r.vx*=-1;if(Math.random()<dt)r.vx=-r.vx;if(r.t<=0){K.rat=null;SH.hyg-=20;SH.ruf-=1;toast('Die Ratte hat sich am Essen bedient … Ruf −1','#ffb3a8');sfx.bad()}}
function drawRatHUD(){const r=K.rat,cs=curSeg();if(r.seg!==cs){const d=r.seg>cs?1:-1;pill('🐀 Ratte → '+segName(r.seg),d>0?1120:160,600,16,'#ffb3a8');return}const off=r.seg*1280-K.cam.x;pill('Tippen!',r.x+off,r.y-60,15,'#ffb3a8');hit(r.x+off-80,r.y-70,160,130,()=>{K.rat=null;sfx.squeak();sparkle(r.x+off,r.y,10,'#fff');ribbon('Verscheucht!',r.x+off,r.y-60,'#3ddc6a');SH.hyg=Math.min(100,SH.hyg+2)})}
/* Verschüttetes (Hygiene) */
function addSpill(st){K.spills.push({seg:st.seg,x:st.x+rnd(-110,110),y:rnd(585,615),w:0});SH.hyg=Math.max(0,SH.hyg-6)}
function drawSpills(){for(const s of K.spills){const off=s.seg*1280-K.cam.x;if(Math.abs(off)>1280)continue;ctx.save();ctx.translate(s.x+off,s.y);ctx.globalAlpha=0.75*(1-s.w/3);ell(0,0,46,18);fillC('#c8a050');ell(-14,-4,18,7);fillC('#e0c070');ctx.restore();hit(s.x+off-50,s.y-30,100,60,()=>{s.w++;sfx.stir();if(s.w>=3){K.spills=K.spills.filter(q=>q!==s);SH.hyg=Math.min(100,SH.hyg+5);ribbon('Sauber!',s.x+off,s.y-30,'#3ddc6a')}},{silent:1})}}
