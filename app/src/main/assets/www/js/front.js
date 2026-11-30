'use strict';
/* ===== Küchen-Chaos – Gastraum: Foodtruck-Fenster, Imbiss-Theke, Restaurant-Saal ===== */
const Front={custs:[],pass:[],tables:[],sel:null,seatSel:null,cid:0};
function fv3(x,y,z){return new THREE.Vector3(x,y,z)}
Front.build=function(stage,cu){
  const S0=STAGES[stage],type=S0.front;Front.type=type;Front.stage=stage;Front.custs=[];Front.pass=[];Front.tables=[];Front.sel=null;Front.seatSel=null;
  if(!G3.ready)return;if(Front.scene)disposeTree(Front.scene);
  const S=new THREE.Scene();Front.scene=S;const C=CUI[cu]||{c1:'#2f8f8a',c2:'#d8302a'};
  const cam=new THREE.PerspectiveCamera(type==='truck'?50:45,W/H,0.1,200);Front.cam=cam;
  if(type==='truck'){S.background=new THREE.Color('#8fd0f2');S.fog=new THREE.Fog('#bfe4f6',18,40);const sun=lights(S,{sky:0xdff2ff,gnd:0x8a7a60,hi:1.6,si:2.8});sun.position.set(5,14,12);const il=new THREE.PointLight(0xfff0d8,14,12,1.6);il.position.set(0,3.4,4.6);S.add(il);cam.position.set(0,2.9,6.8);cam.lookAt(0,1.2,-1);
    const gr=mesh(new THREE.PlaneGeometry(80,40),m3('#6a6e72',{roughness:0.95}),false);gr.rotation.x=-PI/2;gr.position.set(0,0,-6);S.add(gr);
    const sw=mesh(new THREE.BoxGeometry(80,0.12,5.2),m3('#ffffff',{map:tileTex('#d8d4cc','#b8b4ac',4,[40,3]),roughness:0.9}),false);sw.position.set(0,0.06,0.2);S.add(sw);
    for(let i=-8;i<=8;i++){const st2=mesh(new THREE.BoxGeometry(1.6,0.01,0.18),mc('#f2f2e8'),false);st2.position.set(i*3.4,0.01,-5.2);S.add(st2)}
    for(let i=0;i<9;i++){const bx=-24+i*6+rnd(-0.5,0.5),bh=rnd(5,10),b=mesh(new THREE.BoxGeometry(5.4,bh,3),m3(pick(['#e8c8a0','#c8a088','#d8d0c0','#b8c8d0','#e0b090','#a8b8a0'])),false);b.position.set(bx,bh/2,-12);S.add(b);
      const wt=cTex(128,256,(x,w,h)=>{x.fillStyle='rgba(0,0,0,0)';x.clearRect(0,0,w,h);x.fillStyle='#5a7a9a';for(let r=0;r<6;r++)for(let c=0;c<3;c++)x.fillRect(14+c*38,16+r*40,26,28)});const wp=mesh(new THREE.PlaneGeometry(5,bh-1),new THREE.MeshStandardMaterial({map:wt,transparent:true}),false);wp.position.set(bx,bh/2,-10.49);S.add(wp)}
    for(const x of[-7,-2.5,5.5,10]){const tr=mesh(new THREE.CylinderGeometry(0.12,0.16,2.4,8),m3('#6a4a2a'));tr.position.set(x,1.2,-2.4);S.add(tr);const cr=mesh(new THREE.SphereGeometry(1.1,12,10),m3('#4a9a3a',{flatShading:true}));cr.position.set(x,2.9,-2.4);S.add(cr)}
    // Innenwand mit Fenster
    const wc=m3(stage===0?'#f2f2ea':stage===1?C.c1:'#f8f4ea',{roughness:0.6});
    const wl=(w,h,x,y)=>{const m=mesh(new THREE.BoxGeometry(w,h,0.25),wc,false);m.position.set(x,y,2.75);S.add(m)};wl(20,1.05,0,0.52);wl(20,3,0,4.7);wl(4,4,-6.8,2);wl(4,4,6.8,2);
    const aw=new THREE.Group();for(let i=0;i<14;i++){const s=mesh(new THREE.BoxGeometry(0.7,0.08,1.2),m3(i%2?C.c1:'#fbfbf2'),false);s.position.set(-4.55+i*0.7,3.25,2.2);s.rotation.x=0.35;aw.add(s)}S.add(aw);
    const sill=mesh(new THREE.BoxGeometry(9.6,0.12,0.8),m3('#c9d0d5',{metalness:0.7,roughness:0.3}));sill.position.set(0,1.08,2.45);S.add(sill);
    const ctr=mesh(new THREE.BoxGeometry(12,0.18,1.5),m3('#ffffff',{map:woodTex('#e8c08a','#c8955a',[6,1]),roughness:0.6}));ctr.position.set(0,1.0,3.5);S.add(ctr);
    const lip=mesh(new THREE.BoxGeometry(12,0.06,0.08),m3(C.c1,{roughness:0.4}));lip.position.set(0,1.1,2.78);S.add(lip);
    const reg=new THREE.Group();const rb=mesh(new THREE.BoxGeometry(0.9,0.35,0.6),m3('#3a3e44',{metalness:0.4,roughness:0.4}));rb.position.y=0.175;reg.add(rb);const scr2=mesh(new THREE.BoxGeometry(0.6,0.35,0.05),m3('#1a2a3a',{emissive:'#3a8ad8',emissiveIntensity:0.5}));scr2.position.set(0,0.5,-0.1);scr2.rotation.x=-0.3;reg.add(scr2);reg.position.set(4.3,1.09,3.6);reg.rotation.y=-0.4;S.add(reg);
    const k1=prep('bottle-ketchup',0,0,0,0.28,'x');k1.position.set(-4.1,1.09,3.3);S.add(k1);const k2=prep('bottle-musterd',0,0,0,0.28,'x');k2.position.set(-3.75,1.09,3.4);S.add(k2);
    const nb=mesh(new THREE.BoxGeometry(0.45,0.3,0.3),m3('#c0c8ce',{metalness:0.7,roughness:0.3}));nb.position.set(-4.7,1.24,3.5);S.add(nb);const np=mesh(new THREE.BoxGeometry(0.36,0.1,0.02),mc('#ffffff'));np.position.set(-4.7,1.43,3.5);S.add(np);
    const bell=latheMesh([[0,0],[0.14,0],[0.14,0.02],[0.11,0.05],[0.04,0.12],[0.015,0.14],[0.015,0.19],[0,0.19]],m3('#e8c050',{metalness:0.9,roughness:0.2}),24);bell.position.set(3.4,1.09,3.2);S.add(bell);
    const pm2=prep('pepper-mill',0,0,0,0.12,'x');pm2.position.set(-3.4,1.09,3.6);S.add(pm2);
    Front.passPos=[-1.9,-0.65,0.6,1.85].map(x=>fv3(x,1.09,3.05));
    Front.orderSpot=fv3(-1.3,0,1.35);Front.queue=i=>fv3(-2.7-i*1.0,0,1.0+i*0.15);Front.wait=i=>fv3(0.7+i*0.95,0,1.25);Front.door=fv3(-9,0,0.6);Front.exit=fv3(9.5,0,0.6);
    const board=mesh(new THREE.BoxGeometry(1.4,1.0,0.05),new THREE.MeshStandardMaterial({map:labelTex(CUI[cu]?CUI[cu].n:'Speisen','#2a2a2a','#ffffff',512,256,48)}),false);board.position.set(-4.6,2.0,2.62);S.add(board);
    if(S0.seats){const tp=[[2.8,-1.2],[5.2,-1.0],[7.4,-1.5]];tp.slice(0,S0.seats).forEach(([x,z])=>Front.addTable(x,z,'tableRound',2))}
  }else{
    const gm=type==='gourmet';S.background=new THREE.Color(gm?'#1a1410':'#2a1a10');const sun=lights(S,gm?{sky:0xffe0b0,gnd:0x3a2010,hi:1.1,si:1.8,sun:0xffd8a0}:{sky:0xfff0d8,hi:1.4,si:2.2});sun.position.set(3,14,10);
    if(type==='imbiss'){cam.position.set(0,3.6,7.4);cam.lookAt(0,1.0,-0.6)}else{cam.position.set(0,6.4,8.6);cam.lookAt(0,0.4,-0.6)}
    const fl=mesh(new THREE.PlaneGeometry(18,14),m3('#ffffff',{map:gm?woodTex('#5a3420','#3a2010',[6,4]):type==='imbiss'?tileTex('#e8e0d0','#b8a890',4,[6,5]):woodTex('#c8955a','#9a6a3a',[6,4]),roughness:0.8}),false);fl.rotation.x=-PI/2;fl.position.set(0,0,-0.5);S.add(fl);
    const wallM=m3('#ffffff',{map:gm?tileTex('#3a2a22','#2a1c16',2,[6,2]):type==='imbiss'?tileTex('#f4f2ea','#d0ccc0',4,[8,3]):brickTex('#d88a5a','#8a4a2a',[6,2]),roughness:0.8});
    const bw=mesh(new THREE.PlaneGeometry(18,8),wallM,false);bw.position.set(0,4,-6.2);S.add(bw);for(const s of[-1,1]){const sw2=mesh(new THREE.PlaneGeometry(14,8),wallM,false);sw2.rotation.y=-s*PI/2;sw2.position.set(s*8.4,4,-0.5);S.add(sw2)}
    // Fenster & Tür
    for(const x of[-1.2,2.6,5.6]){const wnd=mesh(new THREE.PlaneGeometry(2.2,1.6),m3('#9fd4f2',{emissive:'#6aa0c0',emissiveIntensity:0.35}),false);wnd.position.set(x,2.4,-6.18);S.add(wnd);const fr=mesh(new THREE.BoxGeometry(2.4,0.12,0.1),mc(gm?'#c8a050':'#5a3a2a'));fr.position.set(x,1.55,-6.12);S.add(fr)}
    const door=mesh(new THREE.PlaneGeometry(1.8,3),m3(gm?'#3a2010':'#7a4a2a'),false);door.position.set(-5.4,1.5,-6.17);S.add(door);
    const sign=mesh(new THREE.PlaneGeometry(3.2,0.8),new THREE.MeshStandardMaterial({map:labelTex(S0.n.toUpperCase(),gm?'#1a1410':C.c1,gm?'#e8c870':'#ffffff',512,128,48)}),false);sign.position.set(-1.2,4.0,-6.17);S.add(sign);
    for(const [x,z] of[[-7.6,-5.6],[7.6,-5.6],[7.6,1.8]]){const pl=prep('pottedPlant',0,0,0,0.9,'x');pl.position.set(x,0,z);S.add(pl)}
    if(gm){for(const x of[-3,3]){const ch=new THREE.PointLight(0xffc870,3,9,1.5);ch.position.set(x,4.2,-1.5);S.add(ch);const bulb=mesh(new THREE.SphereGeometry(0.25,12,8),m3('#ffe8b0',{emissive:'#ffc870',emissiveIntensity:1}),false);bulb.position.copy(ch.position);S.add(bulb)}}
    // Ausgabe-Theke
    const ctr=mesh(new THREE.BoxGeometry(14,1.1,1.2),m3(gm?'#2a1c16':type==='imbiss'?C.c1:'#8a5a3a',{roughness:0.5}));ctr.position.set(0,0.55,type==='imbiss'?3.5:3.9);S.add(ctr);const ct=mesh(new THREE.BoxGeometry(14.2,0.1,1.35),gm?m3('#c8a050',{metalness:0.6,roughness:0.3}):type==='imbiss'?m3('#dfe4e8',{metalness:0.6,roughness:0.3}):m3('#ffffff',{map:woodTex('#e8c08a','#c8955a',[8,1]),roughness:0.6}));ct.position.set(0,1.12,ctr.position.z);S.add(ct);
    const pz=ctr.position.z;Front.passPos=(type==='imbiss'?[-2.8,-1.2,0.4,2.0,3.6]:[-3.6,-1.8,0,1.8,3.6]).map(x=>fv3(x,1.18,pz));
    Front.door=fv3(-5.4,0,-5.6);Front.exit=fv3(-5.4,0,-6.4);
    if(type==='imbiss'){Front.orderSpot=fv3(-1.2,0,2.3);Front.queue=i=>fv3(-2.6-i*0.95,0,1.6-i*0.6);Front.wait=i=>fv3(1.6+i*0.9,0,2.2);
      const tp=[[-3.6,-0.5,2],[-0.6,-3.0,4],[2.7,-0.7,2],[5.2,-3.0,2]];tp.slice(0,S0.seats).forEach(([x,z,c])=>Front.addTable(x,z,'table',c))}
    else{Front.orderSpot=null;Front.queue=i=>fv3(-6.8+i*0.0,0,-3.8+i*1.0);Front.wait=i=>fv3(-6.8,0,-1+i);
      const tp=gm?[[-3.8,-3.0,4],[1.0,-3.1,2],[-1.4,0.4,2],[3.8,0.2,4]]:[[-4.4,-3.0,4],[0,-3.1,2],[4.4,-3.0,4],[-2.3,0.4,2],[2.3,0.4,2]];tp.slice(0,S0.seats).forEach(([x,z,c])=>Front.addTable(x,z,gm?'tableCloth':'table',c))}
  }
  Front.passG=new THREE.Group();S.add(Front.passG);Front.passKey='';
};
Front.addTable=function(x,z,model,cap){const S=Front.scene,g=new THREE.Group();g.position.set(x,0,z);S.add(g);
  const big=cap>=4,t=prep(model,0,0,0,model==='tableRound'?1.15:big?1.7:1.25,'x');g.add(t);const th=t.userData.h,hw=t.userData.w/2,hd=t.userData.d/2;
  const offs=cap>=4?[[-hw*0.45,-hd-0.45],[hw*0.45,-hd-0.45],[-hw-0.5,0],[hw+0.5,0]]:[[-hw-0.5,0],[hw+0.5,0]];
  const chM=Front.type==='gourmet'?'chairCushion':model==='tableRound'?'chair':'chairModernCushion';
  const seats=offs.map(([ox,oz])=>{const f=Math.atan2(-ox,-oz);const ch=prep(chM,0,0,0,0.6,'x');const w=new THREE.Group();w.add(ch);w.rotation.y=f;w.position.set(ox*1.05,0,oz*1.05);g.add(w);return{ox,oz,face:f,c:null}});
  if(Front.type==='gourmet'){const c=mesh(new THREE.CylinderGeometry(0.04,0.04,0.3,8),mc('#fbf6e8'));c.position.set(0,th+0.15,0);g.add(c);const fl=mesh(new THREE.SphereGeometry(0.05,8,6),m3('#ffd27a',{emissive:'#ffb020',emissiveIntensity:1.5}),false);fl.position.set(0,th+0.34,0);g.add(fl)}
  else if(Front.type==='restaurant'){const v=mesh(new THREE.CylinderGeometry(0.06,0.08,0.22,10),m3('#5aa8d8',{transparent:true,opacity:0.7}));v.position.set(0,th+0.11,0);g.add(v);const fl=mesh(new THREE.SphereGeometry(0.07,8,6),mc('#e84a6a'));fl.position.set(0,th+0.26,0);g.add(fl)}
  const T={x,z,g,th,cap:seats.length,seats,party:null,dirty:0,plates:[]};Front.tables.push(T);return T};
Front.seatPos=function(T,i){const s=T.seats[i];return fv3(T.x+s.ox,0,T.z+s.oz)};
Front.freeSeats=T=>T.seats.filter(s=>!s.c).length;
/* ---------- Kunden & Gruppen ---------- */
Front.spawn=function(o){o=o||{};const look=o.look||randomLook();const P=makePerson(look);P.position.copy(Front.door);P.position.x+=rnd(-0.3,0.3);Front.scene.add(P);
  const c={id:++Front.cid,look,P,pos:P.position,state:'walkin',path:[],reg:o.reg||null,critic:o.critic,insp:o.insp,pat:78,patMax:78,mood:'neutral',order:null,t:0,bub:0,ate:0,qi:0,ruf:0,party:o.party||null};
  if(Front.type==='truck'||Front.type==='imbiss'){c.state='queue'}else c.state='entrance';
  Front.custs.push(c);if(!o.party){Front.relayout();sfx.door()}return c};
Front.spawnParty=function(n,o){o=o||{};const party={id:++Front.cid,members:[],table:null};const looks=o.looks||[];for(let i=0;i<n;i++){const c=Front.spawn(Object.assign({},i===0?o:{},{party,look:looks[i]||(i===0?o.look:null)}));c.P.position.z+=i*0.5;party.members.push(c)}Front.relayout();sfx.door();return party};
Front.walkTo=function(c,tgt){const p=c.P.position,path=[];if(Front.type==='truck'){path.push(tgt.clone())}else{const az=Front.type==='imbiss'?1.4:-1.05;if(Math.abs(p.z-az)>0.3)path.push(fv3(p.x,0,az));path.push(fv3(tgt.x,0,az));path.push(tgt.clone())}c.path=path};
Front.relayout=function(){let qi=0,wi=0;for(const c of Front.custs){if(c.state==='queue'||c.state==='entrance'){c.qi=qi;const t=Front.queue(qi++);if(!c.tgt||c.tgt.distanceTo(t)>0.05){c.tgt=t;Front.walkTo(c,t)}}else if(c.state==='waitfood'&&!c.table){const t=Front.wait(wi++);if(!c.tgt||c.tgt.distanceTo(t)>0.05){c.tgt=t;Front.walkTo(c,t)}}}};
Front.canOrder=function(n){return K.orders.filter(o=>!o.served).length+(n||1)<=STAGES[SH.stage].maxO};
Front.update=function(dt){if(!Front.scene)return;
  const deko=(hasU('lichter')?1.1:1)*(hasU('deko')?1.1:1);
  if(Front.orderSpot){const atSpot=Front.custs.find(c=>c.state==='atspot'||c.state==='walkspot'||c.state==='ordering');if(!atSpot){const f=Front.custs.filter(c=>c.state==='queue').sort((a,b)=>a.qi-b.qi)[0];if(f&&!f.path.length&&f.qi===0&&(Front.canOrder()||f.insp)){f.state='walkspot';f.tgt=Front.orderSpot;Front.walkTo(f,Front.orderSpot);Front.relayout()}}}
  for(const c of Front.custs.slice()){c.t+=dt;const u=c.P.userData;
    if(c.path.length){const tg=c.path[0],p=c.P.position,d=tg.clone().sub(p);d.y=0;const L=d.length(),sp=2.4*dt;if(L<=sp){p.copy(tg);c.path.shift()}else{p.add(d.multiplyScalar(sp/L));c.P.rotation.y=Math.atan2(d.x,d.z)}u.walk=Math.min(1,u.walk+dt*5)}
    else{u.walk=Math.max(0,u.walk-dt*5);const face=c.sitT?c.faceY:Front.type==='truck'?0:(c.state==='atspot'||c.state==='ordering'||c.state==='waitfood'&&!c.table)?0:c.P.rotation.y;let df=face-c.P.rotation.y;while(df>PI)df-=TAU;while(df<-PI)df+=TAU;c.P.rotation.y+=df*Math.min(1,dt*6)}
    animPerson(c.P,dt);
    if(c.state==='walkspot'&&!c.path.length){c.state='atspot';c.bub=0;sfx.pop()}
    if(c.state==='walkseat'&&!c.path.length){c.state=c.party?'reading':'waitfood';c.sitT=1;c.faceY=c.table.seats[c.seatI].face;c.t=0}
    if(c.sitT){u.sit=Math.min(1,u.sit+dt*3)}
    if(c.state==='eating'){setMood(c.P,Math.floor(c.t*3)%2?'eat':'happy');if(c.t>6){if(c.party){c.state='done';setMood(c.P,'happy')}else Front.leave(c,true)}}
    if(c.state==='leaving'&&!c.path.length){Front.scene.remove(c.P);disposeTree(c.P);Front.custs=Front.custs.filter(q=>q!==c);continue}
    if(c.insp&&c.state==='atspot'){c.inspT=(c.inspT||0)+dt;u.wave=0;if(c.inspT>14){SH.inspect(c);Front.leave(c,true)}}
    const waiting=['queue','atspot','entrance','ready','waitfood'].includes(c.state)&&!c.insp&&SH.mode!=='course';
    if(waiting){const full=(c.state==='atspot'||c.state==='ready')&&!Front.canOrder(c.party?c.party.members.filter(m=>m.state==='ready').length:1);const k=c.state==='queue'||c.state==='entrance'?0.5:full?0.4:1;c.pat-=dt*k;const f=c.pat/c.patMax;setMood(c.P,f>0.55?'neutral':f>0.25?'sad':'angry');u.wave=(c.state==='atspot'||(c.state==='ready'&&(!c.party||c.party.members[0]===c)))?1:0;if(c.pat<=0){Front.angry(c)}}
  }
  // Gruppen: alle lesen → bereit; alle fertig → gehen
  const parties=new Set(Front.custs.filter(c=>c.party).map(c=>c.party));
  for(const pa of parties){const M=pa.members.filter(m=>Front.custs.includes(m));if(!M.length)continue;
    if(M.every(m=>m.state==='reading'&&m.t>2.5)){M.forEach(m=>{m.state='ready';m.pat=62*deko;m.patMax=m.pat});sfx.pop()}
    if(M.every(m=>m.state==='done')){M.forEach(m=>Front.leave(m,true))}}
  for(const T of Front.tables)if(T.dirty>0&&hasU('aushilfe')){T.dirty-=dt*0.5;if(T.dirty<=0)Front.cleanT(T)}
  const key=Front.pass.map(o=>o.id+(Front.sel===o?'s':'')).join(',');if(key!==Front.passKey&&G3.ready){Front.passKey=key;clearG(Front.passG);Front.pass.forEach((o,i)=>{const m=foodModel(o.dish,Front.type==='truck'?0.62:0.75);m.position.copy(Front.passPos[i%Front.passPos.length]);if(Front.sel===o)m.position.y+=0.15;Front.passG.add(m);if(o.drink){const d=drinkModel(o.drink,0.5);d.position.copy(m.position);d.position.x+=0.45;d.position.z+=0.1;Front.passG.add(d)}})}
};
Front.angry=function(c){const M=c.party?c.party.members.filter(m=>Front.custs.includes(m)&&m.state!=='leaving'):[c];sfx.bad();toast((c.reg?REGULARS.find(r=>r.id===c.reg).n:M.length>1?'Eine Gruppe':'Ein Kunde')+' ist wütend gegangen!','#ffb3a8');SH.ruf-=1;SH.angry++;
  M.forEach(m=>{m.P.userData.shake=1;setMood(m.P,'angry');if(m.order&&!m.order.served){removeOrder(m.order);Front.pass=Front.pass.filter(o=>o!==m.order)}Front.leave(m,false)})};
Front.leave=function(c,happy){const T=c.table;if(T){T.seats[c.seatI].c=null;if(T.party===c.party&&c.party&&!c.party.members.some(m=>m!==c&&m.table===T&&m.state!=='leaving'))T.party=null;if(happy&&(Front.type==='restaurant'||Front.type==='gourmet')&&Front.freeSeats(T)===T.cap&&T.plates.length)T.dirty=hasU('spuele')?1:2;else if(Front.freeSeats(T)===T.cap&&!(Front.type==='restaurant'||Front.type==='gourmet'))Front.cleanT(T);c.table=null}
  c.sitT=0;c.P.userData.sit=0;c.P.userData.wave=0;c.state='leaving';Front.walkTo(c,Front.type==='truck'?(c.P.position.x>0?Front.exit:Front.door):Front.exit);if(Front.type!=='truck'){c.path.push(Front.exit.clone())}Front.relayout()};
Front.cleanT=function(T){T.dirty=0;T.plates.forEach(p=>{T.g.remove(p);disposeTree(p)});T.plates=[]};
Front.pickDish=function(c){const menu=SH.menu;return c.reg&&P.regs[c.reg]&&menu.includes(P.regs[c.reg].fav)?P.regs[c.reg].fav:pick(menu)};
Front.takeOrder=function(c,fd,fdr){
  const M=c.party?c.party.members.filter(m=>m.state==='ready'):[c];
  if(!Front.canOrder(M.length)){toast(M.length>1?'Für '+M.length+' Bestellungen ist die Küche gerade zu voll!':'Die Küche ist voll – erst Bestellungen fertig machen!','#ffd23f');return}
  const deko=(hasU('lichter')?1.1:1)*(hasU('deko')?1.1:1)*(SH.stage>=5?1.15:1);const items=[];
  M.forEach((m,i)=>{const dish=fd&&i===0?fd:Front.pickDish(m);if(m.reg&&!P.regs[m.reg]){P.regs[m.reg]={fav:dish,h:0,met:1}}const drink=fd&&i===0?(fdr||null):Math.random()<(SH.stage===0?0.25:0.4)?pick(SH.drinks):null;
    const back=kitchenBacklog();m.patMax=m.pat=Math.max(120,(55+dishTime(dish,drink)*2.3+back*1.15)*deko);m.order=newOrder(dish,drink,m);m.state='ordering';m.t=0;m.P.userData.wave=0;setMood(m.P,'happy');m.P.userData.jump=1;items.push({dish,drink})});
  if(M.length>1){const mx=Math.max(...M.map(m=>m.patMax));M.forEach(m=>{m.pat=m.patMax=mx})}
  Front.bubble={c,t:1.6+M.length*0.7,items};
  setTimeout(()=>{M.forEach(m=>{if(m.state!=='ordering')return;m.state='waitfood';if(!m.party&&(Front.type==='truck'||Front.type==='imbiss')&&STAGES[SH.stage].seats>0){const T=Front.tables.filter(T=>Front.freeSeats(T)>0).sort((a,b)=>Front.freeSeats(b)/b.cap-Front.freeSeats(a)/a.cap)[0];if(T){const si=T.seats.findIndex(s=>!s.c);T.seats[si].c=m;m.table=T;m.seatI=si;m.state='walkseat';const sp=Front.seatPos(T,si);Front.walkTo(m,sp);m.tgt=sp}}});Front.relayout()},1300+M.length*300);
};
Front.dishReady=function(o){Front.pass.push(o);o.onPass=true};
Front.deliver=function(o,c){
  if(c.order!==o){toast((c.reg?REGULARS.find(r=>r.id===c.reg).n:'Dieser Gast')+' hat etwas anderes bestellt.','#ffb3a8');sfx.bad();return false}
  Front.pass=Front.pass.filter(q=>q!==o);Front.sel=null;removeOrder(o);o.served=true;
  const pf=clamp(c.pat/c.patMax,0,1);SH.serve(o,c,pf);
  if(c.table){c.state='eating';c.t=0;if(G3.ready){const s=c.table.seats[c.seatI];const m=foodModel(o.dish,0.5);m.position.set(s.ox*0.42,c.table.th+0.01,s.oz*0.42);m.rotation.y=s.face;c.table.g.add(m);c.table.plates.push(m);if(o.drink){const dm=drinkModel(o.drink,0.32);dm.position.set(s.ox*0.42+0.22,c.table.th+0.01,s.oz*0.42+0.1);c.table.g.add(dm);c.table.plates.push(dm)}}}else{Front.leave(c,true)}
  return true};
Front.tableDeliver=function(T){const M=T.seats.map(s=>s.c).filter(c=>c&&(c.state==='waitfood'||c.state==='walkseat'));if(Front.sel){const c=M.find(m=>m.order===Front.sel);if(c){Front.deliver(Front.sel,c);return true}toast('Das gehört an einen anderen Tisch.','#ffb3a8');return true}
  const c=M.find(m=>Front.pass.includes(m.order));if(c){Front.deliver(c.order,c);return true}if(M.length){toast('Das Essen ist noch nicht fertig.','#ffd23f');return true}return false};
/* ---------- Eingabe ---------- */
Front.custScr=function(c){const p=c.P.position.clone();p.y+=(c.sitT?1.25:1.75)*c.P.scale.y;return proj(p,Front.cam)};
Front.down=function(p){
  for(let i=Front.pass.length-1;i>=0;i--){const o=Front.pass[i],s=proj(Front.passPos[i%Front.passPos.length].clone().setY(1.3),Front.cam);if(dist(p.x,p.y,s.x,s.y)<70){Front.sel=Front.sel===o?null:o;sfx.click();
    if(Front.sel){const c=Front.custs.find(q=>q.order===o);if(c&&!c.path.length&&c.state==='waitfood'){Front.deliver(o,c)}}return true}}
  let best=null,bd=90;for(const c of Front.custs){if(c.state==='leaving')continue;const s=Front.custScr(c),cy=s.y+60;const d=Math.hypot(p.x-s.x,(p.y-cy)*0.6);if(d<bd){bd=d;best=c}}
  if(best){const c=best;
    if(c.state==='atspot'&&!c.insp){Front.takeOrder(c);return true}
    if(c.state==='ready'){Front.takeOrder(c);return true}
    if(c.state==='entrance'){const pa=c.party;Front.seatSel=Front.seatSel&&Front.seatSel===pa?null:pa;sfx.click();if(Front.seatSel){const free=Front.tables.filter(T=>!T.party&&T.dirty<=0&&T.cap>=pa.members.length);if(free.length===1)Front.seat(pa,free[0]);else if(!free.length)toast('Kein passender freier Tisch für '+pa.members.length+' – erst abräumen!','#ffd23f')}return true}
    if(c.state==='waitfood'||c.state==='walkseat'){if(c.table&&Front.tableDeliver(c.table))return true;const o=Front.sel||(c.order&&Front.pass.includes(c.order)?c.order:null);if(o){Front.deliver(o,c);return true}toast('Das Essen ist noch nicht fertig.','#ffd23f');return true}
  }
  for(const T of Front.tables){const s=proj(fv3(T.x,T.th,T.z),Front.cam);if(dist(p.x,p.y,s.x,s.y)<95){
    if(T.dirty>0){T.dirty-=1;sfx.stir();if(T.dirty<=0){Front.cleanT(T);ribbon('Abgeräumt!',s.x,s.y-40,'#3ddc6a');SH.hyg=Math.min(100,SH.hyg+2)}return true}
    if(Front.seatSel&&!T.party&&Front.freeSeats(T)===T.cap){Front.seat(Front.seatSel,T);return true}
    const sitters=T.seats.map(z=>z.c).filter(Boolean);if(sitters.length){const r=sitters.find(m=>m.state==='ready');if(r){Front.takeOrder(r);return true}if(Front.tableDeliver(T))return true;return true}
    if(!Front.seatSel){const w=Front.custs.find(c=>c.state==='entrance');if(w){Front.seat(w.party,T);return true}}
  }}
  return false};
Front.seat=function(pa,T){if(!pa)return;if(T.dirty>0){toast('Der Tisch ist noch schmutzig!','#ffd23f');return}const n=pa.members.length;if(T.cap<n){toast('Der Tisch ist zu klein für '+n+' Personen.','#ffd23f');return}if(T.party||Front.freeSeats(T)<T.cap){toast('Der Tisch ist besetzt.','#ffd23f');return}
  T.party=pa;pa.table=T;pa.members.forEach((m,i)=>{T.seats[i].c=m;m.table=T;m.seatI=i;m.state='walkseat';const sp=Front.seatPos(T,i);Front.walkTo(m,sp);m.tgt=sp});Front.seatSel=null;sfx.pop();Front.relayout()};
Front.render3D=function(){if(!Front.scene)return;G3.render(Front.scene,Front.cam)};
Front.draw=function(){
  // Ausgabe-Schilder
  Front.pass.forEach((o,i)=>{const s=proj(Front.passPos[i%Front.passPos.length].clone().setY(1.05),Front.cam),sel=Front.sel===o;ctx.save();ctx.translate(s.x,s.y+34);rr(-62,-14,124,28,14);fillC(sel?'#ffd23f':'rgba(25,14,6,.78)');circ(-48,0,7);fillC(o.col);txtFit(o.d.n,6,1,13,sel?'#3a1a08':'#fff',100,'center',800);ctx.restore()});
  if(Front.pass.length&&!Front.sel&&Front.custs.some(c=>c.state==='waitfood'))pill('Gericht oder Gast antippen = servieren',640,700,16,'#ffd23f');
  // Tische
  for(const T of Front.tables){const s=proj(fv3(T.x,T.th+0.4,T.z),Front.cam);if(T.dirty>0){pill('Abräumen ('+Math.ceil(T.dirty)+')',s.x,s.y-10,15,'#ffd23f','rgba(120,60,10,.85)')}else if(Front.seatSel&&!T.party&&Front.freeSeats(T)===T.cap){const ok=T.cap>=Front.seatSel.members.length;const k=ok?1+Math.sin(NOW*6)*0.06:1;ctx.save();ctx.translate(s.x,s.y);ctx.scale(k,k);pill(ok?'Hier hinsetzen ('+T.cap+' Plätze)':T.cap+' Plätze – zu klein',0,0,15,ok?'#3ddc6a':'#ffb3a8');ctx.restore()}}
  // Kunden
  for(const c of Front.custs){if(c.state==='leaving'||c.state==='walkin')continue;const s=Front.custScr(c);const x=s.x,y=s.y-20;
    if(c.order&&(c.state==='waitfood'||c.state==='walkseat'||c.state==='eating'))ring(x,y-8,22,c.pat/c.patMax,c.order.col,c.state==='eating'?null:c.order);
    else if(c.state==='atspot'&&c.insp){pill('Hygienekontrolle …',x,y-10,15,'#fff','rgba(40,60,120,.9)')}
    else if(c.state==='ready'&&c.party&&c.party.members.find(m=>m.state==='ready')!==c){}
    else if(c.state==='atspot'||c.state==='ready'){const b=Math.sin(NOW*6)*4;ctx.save();ctx.translate(x,y-14+b);speech(0,0,40,c.critic?'#ffe8a8':'#fff');txtO('!',0,-2,34,'#e8401e','#fff',5);ctx.restore();patBar(x,y+22,c.pat/c.patMax);if(!Front.canOrder()&&c.state==='atspot')pill('Küche voll',x,y+44,13,'#ffd23f')}
    else if(c.state==='queue'||c.state==='entrance'){if(c.state==='entrance'&&c.party&&c.party.members[0]===c){const sel=Front.seatSel===c.party,n=c.party.members.length;pill(sel?'Tisch wählen':(n>1?n+' Personen – ':'')+'Platz zuweisen',x,y-6,13,sel?'#3a1a08':'#fff',sel?'#ffd23f':'rgba(25,14,6,.7)')}if(!c.party||c.party.members[0]===c)patBar(x,y+12,c.pat/c.patMax)}
    if(c.reg){drawStar(x+30,y-34,11,1)}if(c.critic){pill('Kritiker',x,y-56,13,'#ffd23f','rgba(60,20,60,.85)')}
    if(c.state==='reading'&&(!c.party||c.party.members[0]===c)){pill('lesen die Karte …',x,y-6,13,'#fff')}}
  // Bestell-Sprechblase
  const B=Front.bubble;if(B){B.t-=DT;if(B.t<=0)Front.bubble=null;else{const s=Front.custScr(B.c),a=clamp(B.t*3,0,1);ctx.globalAlpha=a;const n=B.items.length,one=n===1&&!B.items[0].drink;const w=n===1?(B.items[0].drink?300:240):Math.min(1100,n*150+30),h=n===1?110:150,x=clamp(s.x,w/2+10,W-w/2-10),y=Math.max(160,s.y-110);
    shadow(12,'rgba(0,0,0,.4)',5);rr(x-w/2,y-60,w,h,22);fillC('#fff');ctx.beginPath();ctx.moveTo(s.x-12,y-60+h-2);ctx.lineTo(s.x+12,y-60+h-2);ctx.lineTo(s.x,y-60+h+20);fillC('#fff');noShadow();
    if(n===1){const it=B.items[0];drawIcon(it.dish,x-w/2+56,y-6,80);txtFit(DISHES[it.dish].n,x-w/2+100+(it.drink?0:10),y-20,19,'#3a1a08',w-(it.drink?170:120),'left',900);txt(it.drink?'+ '+DRINK[it.drink].n:'bitte!',x-w/2+100,y+12,15,'#8a5a30','left',700);if(it.drink)drawIcon('d:'+it.drink,x+w/2-40,y-4,56)}
    else B.items.forEach((it,i)=>{const cx=x-w/2+90+i*150;drawIcon(it.dish,cx,y-4,90);if(it.drink)drawIcon('d:'+it.drink,cx+48,y+16,40);txtFit(DISHES[it.dish].n,cx,y+62,14,'#3a1a08',140,'center',800)});ctx.globalAlpha=1}}
};
function speech(x,y,r,col){shadow(8,'rgba(0,0,0,.35)',3);circ(x,y,r);fillC(col);ctx.beginPath();ctx.moveTo(x-10,y+r-4);ctx.lineTo(x+4,y+r-4);ctx.lineTo(x-6,y+r+14);fillC(col);noShadow()}
function patBar(x,y,f){rr(x-30,y-4,60,8,4);fillC('rgba(0,0,0,.45)');rr(x-30,y-4,60*clamp(f,0,1),8,4);fillC(f>0.55?'#3ddc6a':f>0.25?'#ffab1f':'#f03a24')}
function ring(x,y,r,f,col,o){shadow(6,'rgba(0,0,0,.35)',2);circ(x,y,r+6);fillC('#fff');noShadow();ctx.beginPath();ctx.arc(x,y,r+3,-PI/2,-PI/2+TAU*clamp(f,0,1));strokeC(f>0.55?'#3ddc6a':f>0.25?'#ffab1f':'#f03a24',5);if(o){drawIcon(o.dish,x,y,r*1.9);if(Front.pass.includes(o)){circ(x+r,y-r,9);fillC('#3ddc6a');txt('✓',x+r,y-r+1,11,'#fff','center',900)}}else{txt('♥',x,y+1,r,'#e84393','center',900)}}
