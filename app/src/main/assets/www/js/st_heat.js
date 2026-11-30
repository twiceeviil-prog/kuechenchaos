'use strict';
/* ===== Stationen mit Hitze: Topf, Pfanne, Wok, Grill, Fritteuse, Ofen ===== */
const STRONGC=new Set(['spinat','tomsauce','curryg','curryr','massaman','vindaloo','tikka','tandoori','kurkuma','paprikapulver','chilisosse','mole','bohnen','linsen','teriyaki','soja','bbq','currysosse','rotwein','safran']);const WHITEC=new Set(['sahne','kokos','joghurt','milch','bechamel','wasser','bruehe','dashi','mehl','zucker']);
function colMix(items){let r=0,g=0,b=0,n=0;for(const id of items){const c=hx(ING[id]?ING[id].c:ingC(id)),w=STRONGC.has(id)?5:WHITEC.has(id)?1.2:SAUCE.has(id)?2:1;r+=c[0]*w;g+=c[1]*w;b+=c[2]*w;n+=w}if(!n)return'#cfe0e4';return'#'+[r,g,b].map(v=>Math.round(v/n).toString(16).padStart(2,'0')).join('')}
const VCY=400;// Gefäß-Mitte (Bildschirm)
function vesselPos(st){return{gx:st.x,gy:208,ok:{x:st.x+128,y:300},tr:{x:st.x-132,y:300}}}
function stdHud(st,o){
  const P=vesselPos(st);stepLab(st,136);
  drawGauge(P.gx,P.gy,44,o.v,o.icv,o.icon);
  if(o.canOk)okBubble(st,P.ok.x,P.ok.y);trashBubble(st,P.tr.x,P.tr.y);
  if(o.warn)pill(o.warn,st.x,P.gy+46,17,'#ffd23f','rgba(200,40,20,.88)');
  else if(o.hint)pill(o.hint,st.x,P.gy+46,15,'#fff');
  st.alert=!!o.warn;
}
/* ---------- TOPF ---------- */
ST.pot={size:'third',
  build(st){stRoot(st);const sx=st.x,sy=VCY;st.B=burner3(st,sx,sy+66,150);
    const pw=wpp(sx,sy+60,0,st.seg),pr=150*pw*0.86,ph=pr*0.78,steel=m3('#dfe4e8',{metalness:0.85,roughness:0.22,side:THREE.DoubleSide});
    const pot=new THREE.Group();pot.add(latheMesh([[0,0],[pr*0.94,0],[pr,ph*0.05],[pr,ph],[pr*1.05,ph],[pr*1.05,ph*1.04],[pr*0.97,ph*1.04],[pr*0.97,ph*0.07],[0,ph*0.07]],steel));
    pot.add(latheMesh([[pr*1.003,ph*0.18],[pr*1.003,ph*0.24]],m3('#9aa3a9',{metalness:0.9,roughness:0.3})));
    for(const s of[-1,1]){const hd=mesh(new THREE.TorusGeometry(pr*0.14,pr*0.035,10,20,PI),m3('#2a2c30',{roughness:0.4}));hd.rotation.set(0,s>0?-PI/2:PI/2,PI/2);hd.position.set(s*pr*1.02,ph*0.82,0);pot.add(hd)}
    pot.position.copy(st.B.g.position);pot.position.y=st.B.R*0.08;st.root.add(pot);st.pot=pot;
    const rb=pr*0.95,lh=ph*0.72;st.rb=rb;st.liqM=m3('#cfe0e4',{roughness:0.12,metalness:0.1});
    const liq=mesh(new THREE.CylinderGeometry(rb,rb,0.02,48),st.liqM,false);liq.position.set(pot.position.x,pot.position.y+lh,pot.position.z);st.root.add(liq);st.liq=liq;st.lh=lh;
    st.pc=new THREE.Group();st.pc.position.copy(liq.position);st.pc.position.y+=0.012;st.root.add(st.pc);
    st.foam=mesh(new THREE.TorusGeometry(rb*0.98,rb*0.08,8,40),mc('#fbfbf2',{roughness:0.9}),false);st.foam.rotation.x=PI/2;st.foam.position.copy(liq.position);st.root.add(st.foam);
    st.bub=[];for(let i=0;i<10;i++){const b=mesh(new THREE.SphereGeometry(rb*0.05,8,6),m3('#ffffff',{transparent:true,opacity:0.5}),false);b.visible=false;st.root.add(b);st.bub.push(b)}
    const stm=prep('steamer',0,0,0,pr*2.0,'x');stm.position.set(pot.position.x,pot.position.y+ph*0.95,pot.position.z);st.root.add(stm);st.steamer=stm;stm.visible=false;
    const sp=prep('cooking-spoon',0,0,0,pr*1.4,'max');st.spoon=new THREE.Group();st.spoon.add(sp);sp.rotation.set(0,0,0);st.spoon.position.copy(liq.position);st.root.add(st.spoon);st.spoon.visible=false;
    knob3(st);st.rot=0;st.rotT=0},
  start(st,o,s){Object.assign(st,{items:s.items,mode:s.mode,d:0,ic:0,pen:0,rang:0,lastStir:SH.T,drop:0});st.key='';},
  clear(st){st.items=null;st.d=0;st.ic=0;st.key='';clearG(st.pc)},
  update(st,dt){if(!st.occ)return;st.drop=Math.min(1,st.drop+dt*2);st.rot+=(st.rotT-st.rot)*Math.min(1,dt*6);
    if(st.heat>0){const steam=st.mode==='steam';heatTick(st,dt,{rate:HR[st.heat]*(steam?0.9:1),irate:steam?0:IR[st.heat]*(hasU('deckel')?0.75:1),onOver:()=>{addSpill(st);sfx.boil();toast('Übergekocht! Umrühren nicht vergessen.','#ffb3a8');vib(60)}})}},
  sync(st,t){burnerSync(st.B,st.heat,t);st.knob.rotation.z=-st.heat*0.85;const on=!!st.occ;
    const key=on?st.items.join(','):'';if(key!==st.key){st.key=key;clearG(st.pc);if(on){const u=st.rb*0.55;st.items.forEach((id,k)=>{if(SAUCE.has(id)||id==='bruehe'||id==='dashi'||id==='kokos'||id==='wasser')return;const n=NOODLE.has(id)?14:GRAIN.has(id)?60:8;for(let i=0;i<n;i++){const sd=SEED[(k*13+i*3)%120],m=pieceMesh(id,u,ING[id]&&ING[id].b?'cube':null);m.position.x+=sd[0]*st.rb*0.85;m.position.z+=sd[1]*st.rb*0.85;m.rotation.y=sd[2];st.pc.add(m)}})}}
    const steam=on&&st.mode==='steam';st.steamer.visible=steam;st.pc.visible=on&&!steam;
    const base=on?(st.mode==='pasta'||st.mode==='rice'||st.mode==='boil'||steam?'#cfe0e4':colMix(st.items.filter(i=>!NOODLE.has(i)))):'#cfe0e4';
    st.liqM.color.set(on?mix(base,'#5a2a0a',clamp((st.d-1.05)/0.5,0,0.6)):'#cfe0e4');
    st.liq.position.y=st.pot.position.y+st.lh*(on?1:0.9);st.pc.position.y=st.liq.position.y+0.012;st.pc.rotation.y=-st.rot;st.pc.position.y-= (1-(st.drop||0))*0.0;
    const fo=on&&st.ic>1.0;st.foam.visible=fo;if(fo){const k=(st.ic-1.0)/0.5;st.foam.position.y=st.liq.position.y+k*st.lh*0.35;st.foam.scale.setScalar(1+k*0.05)}
    for(let i=0;i<st.bub.length;i++){const b=st.bub[i],a=on&&st.heat>=2&&st.d>0.25&&!steam;b.visible=a;if(a){const ph=(t*1.6+i*0.37)%1,sd=SEED[i*7];b.position.set(st.liq.position.x+sd[0]*st.rb*0.8,st.liq.position.y+0.01,st.liq.position.z+sd[1]*st.rb*0.8);b.scale.setScalar(0.3+ph*1.2);b.material.opacity=0.6*(1-ph)}}
    st.spoon.visible=on&&PTR.down&&PTR.data===st;if(st.spoon.visible){const a=st.rot*3;st.spoon.position.set(st.liq.position.x+Math.cos(a)*st.rb*0.5,st.liq.position.y+0.02,st.liq.position.z+Math.sin(a)*st.rb*0.45);st.spoon.rotation.set(-0.9,a,0)}
    if(on&&st.heat)kSteam(st.liq.position,st.rb*0.75,0.8+st.heat,st.d>1.25)},
  hud(st){stdHud(st,{v:st.d,icv:st.mode==='steam'?null:st.ic,icon:'spoon',canOk:st.d>=0.45,warn:st.ic>1.1?'Umrühren!':st.heat===0?'Hitze an! (Knopf)':null,hint:st.mode==='steam'?'Dämpft … warten':'Kreisen = umrühren'});heatPill(st)},
  idle(st){heatPill(st)},
  down(st,p){if(!st.occ){if(dist(p.x,p.y,st.x,VCY)<170){autoStart(st);return true}return false}if(dist(p.x,p.y,st.x,VCY)<175){PTR.data=st;PTR.acc=0;return true}return false},
  move(st,p){if(PTR.data!==st||!st.occ||st.mode==='steam')return;PTR.acc+=Math.hypot(p.x-PTR.lx,p.y-PTR.ly);if(PTR.acc>200){PTR.acc=0;st.ic=Math.max(0,st.ic-0.55);st.rotT+=0.9;st.lastStir=SH.T;sfx.stir()}},
  finish(st){const g=heatGrade(st);stepDone(st,g.q,g.t,st.x,250)}
};
/* ---------- Brat-Stücke ---------- */
function searMesh(id,u){
  const R=(c,o)=>m3(c,Object.assign({roughness:0.7},o||{}));let g,mats=[],raw='#ffffff',done='#ffffff',burnt='#3a2416',swap=null,tintM=true;
  const kp=(n,s,ry)=>{const o=prep(n,0,ry||0.4,0,u*s,'x');mats=ownMats(o);return o};
  if(['patty','patty2','bifteki','koefte'].includes(id)){g=grp(kp('meat-patty',0.95));raw='#ffb0a0';done='#ffffff'}
  else if(['steak','rind','rind_g'].includes(id)){const a=prep('meat-raw',0,0.4,0,u,'x'),b=prep('meat-cooked',0,0.4,0,u,'x');g=grp(a,b);swap={raw:a,ckd:b,rm:ownMats(a),cm:ownMats(b)};mats=null}
  else if(['wurst','bratwurst','kaesekrainer','wurst_g'].includes(id)){g=grp(kp('sausage',0.95,0.2));raw=id==='bratwurst'?'#fff0e8':'#ffd8c8';done='#ffffff'}
  else if(id==='speck'){g=grp(kp('bacon-raw',0.9));raw='#ffffff';done='#d89070'}
  else if(id==='ribs'){g=grp(kp('meat-ribs',1.0));raw='#ffc0b0';done='#ffffff'}
  else if(['fisch','dorade','lachs'].includes(id)){if(id==='lachs'){const m=mesh(new THREE.BoxGeometry(u*0.8,u*0.16,u*0.42),R('#ff8a5a'));m.position.y=u*0.08;mats=[m.material];g=grp(m);raw='#ff9a6a';done='#f0b080';tintM=false}else{g=fishBody(u*1.0,0,'#c0ccd4');g.rotation.y=0.3;mats=[g.children[0].material,g.children[1].material];raw='#ffffff';done='#e8b878'}}
  else if(['ei','spiegelei'].includes(id)){const w=mesh(new THREE.CylinderGeometry(u*0.4,u*0.42,u*0.03,24),R('#fbfbf6'));w.scale.set(1,1,0.85);const y=mesh(new THREE.SphereGeometry(u*0.13,14,8,0,TAU,0,PI/2),R('#ffc21a',{roughness:0.3}));y.position.y=u*0.02;g=grp(w,y);mats=[w.material];raw='#f6f8fb';done='#fbfbf2';tintM=false}
  else if(['teig','eimasse','pancake','puffer','dosa','crepe','schmarrn'].includes(id)){const m=mesh(new THREE.CylinderGeometry(u*0.45,u*0.45,u*0.05,28),R('#f8e8b8'));m.position.y=u*0.025;mats=[m.material];g=grp(m);raw='#f8ecc0';done='#e0a848';tintM=false}
  else if(['schnitzel','kotelett','kalb','schwein','huhn','huhnkeule','haxe','roulade','paneer','tofu','aubergine','gyoza','quesadilla','tamago'].includes(id)){
    if(id==='gyoza'){g=new THREE.Group();mats=[];for(let i=0;i<5;i++){const m=mesh(new THREE.SphereGeometry(u*0.14,12,8,0,PI),R('#f6e8c0'));m.rotation.x=-PI/2;m.scale.set(1,0.6,1);m.position.set((i-2)*u*0.2,0,0);mats.push(m.material);g.add(m)}raw='#f6e8c8';done='#d89848';tintM=false}
    else if(id==='quesadilla'){const m=mesh(new THREE.CylinderGeometry(u*0.45,u*0.45,u*0.06,24,1,false,0,PI),R('#f2dca0'));m.position.y=u*0.03;mats=[m.material];g=grp(m);raw='#f2dcb0';done='#d8a050';tintM=false}
    else{const c=ING[id]?ING[id].fl||ING[id].c:'#f2c0b0';const m=mesh(new THREE.BoxGeometry(u*0.8,u*0.09,u*0.55),R(c));m.position.y=u*0.045;if(id==='paneer'||id==='tofu'){m.scale.set(0.5,1.6,0.5)}mats=[m.material];g=grp(m);
      raw=c;done=id==='schnitzel'?'#d8963a':id==='paneer'||id==='tofu'?'#e8c070':'#c87a4a';tintM=false}}
  else if(['souvlaki','yakitori','satay','adana','tikka'].includes(id)){g=grp(kp('skewer',1.0,0.2));raw='#ffd0c0';done='#ffffff'}
  else{const m=mesh(new THREE.BoxGeometry(u*0.6,u*0.12,u*0.4),R(ING[id]?ING[id].c:'#c87a4a'));m.position.y=u*0.06;mats=[m.material];g=grp(m);raw=ING[id]?ING[id].c:'#c87a4a';done=mix(raw,'#7a3a14',0.5);tintM=false}
  return{g,mats,raw,done,burnt,swap,tintM};
}
function searTint(S,d){if(S.swap){S.swap.raw.visible=d<0.5;S.swap.ckd.visible=d>=0.5;const c=d<0.5?mix('#ffffff','#d9a080',d*2):d<=1.05?'#ffffff':mix('#ffffff','#3a2416',(d-1.05)/0.5);tint(d<0.5?S.swap.rm:S.swap.cm,c);return}
  const c=d<0.9?mix(S.raw,S.done,d/0.9):mix(S.done,S.burnt,(d-0.9)/0.6);if(S.mats)tint(S.mats,c)}
/* ---------- PFANNE / WOK / GRILL ---------- */
function makePanLike(kind){return{size:'third',
  build(st){stRoot(st);const sx=st.x,sy=VCY+16;const big=kind==='wok'?1.15:1;st.B=burner3(st,sx,sy+30,158);
    const fw=wpp(sx,sy+22,0,st.seg),fr0=158*fw*0.93*(kind==='grill'?1.05:1),fh=fr0*(kind==='wok'?0.42:0.17);st.fr0=fr0;
    const g=new THREE.Group();
    if(kind==='grill'){const box=mesh(new THREE.BoxGeometry(fr0*2.1,fr0*0.18,fr0*1.6),m3('#2a2c30',{metalness:0.5,roughness:0.5}));box.position.y=fr0*0.09;g.add(box);
      const coal=mesh(new THREE.BoxGeometry(fr0*1.9,0.01,fr0*1.4),m3('#3a1a0a',{emissive:'#ff4a0a',emissiveIntensity:0.0}));coal.position.y=fr0*0.17;g.add(coal);st.coal=coal;
      for(let i=0;i<13;i++){const b=mesh(new THREE.CylinderGeometry(fr0*0.018,fr0*0.018,fr0*1.55,6),m3('#8a8e94',{metalness:0.8,roughness:0.35}));b.rotation.x=PI/2;b.position.set(-fr0*0.9+i*fr0*0.15,fr0*0.2,0);g.add(b)}st.top=fr0*0.22;st.B.g.visible=false}
    else{const prof=kind==='wok'?[[0,0],[fr0*0.35,0],[fr0*0.7,fh*0.35],[fr0,fh],[fr0*1.02,fh*1.02],[fr0*0.97,fh*1.0],[fr0*0.68,fh*0.4],[fr0*0.33,fh*0.06],[0,fh*0.06]]:[[0,0],[fr0*0.8,0],[fr0*0.9,fh*0.2],[fr0,fh],[fr0*1.03,fh*1.02],[fr0*0.97,fh*1.02],[fr0*0.9,fh*0.32],[fr0*0.8,fh*0.12],[0,fh*0.12]];
      g.add(latheMesh(prof,m3(kind==='wok'?'#2a2c30':'#33363b',{metalness:0.55,roughness:0.35,side:THREE.DoubleSide})));
      if(kind==='pan'){const ins=mesh(new THREE.CircleGeometry(fr0*0.8,48),m3('#1f2125',{metalness:0.3,roughness:0.55}),false);ins.rotation.x=-PI/2;ins.position.y=fh*0.13;g.add(ins);const rim=mesh(new THREE.TorusGeometry(fr0,fh*0.09,8,48),m3('#e6ebee',{metalness:0.9,roughness:0.2}),false);rim.rotation.x=PI/2;rim.position.y=fh*1.01;g.add(rim)}
      const hg=new THREE.Group(),hl=fr0*0.85;const h1=mesh(new THREE.CylinderGeometry(fr0*0.07,fr0*0.06,hl,14),m3(kind==='wok'?'#5a3a1e':'#18191c',{roughness:0.45}));h1.rotation.z=PI/2;h1.position.x=fr0+hl/2;hg.add(h1);hg.position.y=fh*0.95;hg.rotation.z=0.1;hg.rotation.y=-0.55;g.add(hg);
      st.top=kind==='wok'?fh*0.12:fh*0.14}
    g.position.copy(st.B.g.position);g.position.y=kind==='grill'?0:st.B.R*0.08;st.root.add(g);st.vessel=g;st.base=g.position.y;
    st.pc=new THREE.Group();st.pc.position.set(g.position.x,g.position.y+st.top,g.position.z);st.root.add(st.pc);
    st.flame=null;if(kind==='wok'){const fm=new THREE.MeshBasicMaterial({color:0xffa030,transparent:true,opacity:0.7,depthWrite:false});const f=new THREE.Mesh(new THREE.ConeGeometry(fr0*0.6,fr0*1.0,20,1,true),fm);f.position.set(g.position.x,g.position.y+fh+fr0*0.4,g.position.z);f.visible=false;st.root.add(f);st.flame=f}
    if(kind!=='grill')knob3(st);else{knob3(st)}
    st.rot=0;st.rotT=0;st.flip=0;st.toss=0},
  start(st,o,s){const flip=s.t==='f'||s.t==='r';Object.assign(st,{flipMode:flip,items:s.items||[s.ing],ing:s.ing,d:0,ic:0,pen:0,rang:0,sides:[0,0],cur:0,flip:0,toss:0});
    clearG(st.pc);const u=st.fr0*1.05;
    if(flip){st.S=searMesh(s.ing,u*(kind==='grill'?0.9:0.95));st.mg=new THREE.Group();st.mi=new THREE.Group();st.mg.add(st.mi);st.mi.add(st.S.g);st.pc.add(st.mg)}
    else{st.S=null;st.vg=new THREE.Group();st.pc.add(st.vg);const L=st.items.filter(i=>!SAUCE.has(i)&&!POWDER.has(i));const per=Math.max(4,Math.floor(26/Math.max(1,L.length)));L.forEach((id,k)=>{for(let i=0;i<per;i++){const sd=SEED[(k*17+i*3)%120],m=pieceMesh(id,u*0.42,ING[id]&&ING[id].b?'cube':null);m.position.x+=sd[0]*st.fr0*0.75;m.position.z+=sd[1]*st.fr0*0.75;m.rotation.y=sd[2];m.userData.ph=i*0.37+k;st.vg.add(m)}});
      st.vg.traverse(m=>{if(m.isMesh)m.material=Array.isArray(m.material)?m.material.map(x=>x.clone()):m.material.clone()});st.tintKey=null;const sc=st.items.filter(i=>SAUCE.has(i));if(sc.length){const m=mesh(new THREE.CylinderGeometry(st.fr0*0.7,st.fr0*0.7,0.008,32),m3(colMix(sc),{roughness:0.25}),false);m.position.y=0.004;st.vg.add(m)}}},
  clear(st){clearG(st.pc);st.S=null;st.d=0;st.ic=0},
  update(st,dt){st.flip=Math.max(0,st.flip-dt*3);st.toss=Math.max(0,st.toss-dt*3.2);st.rot+=(st.rotT-st.rot)*Math.min(1,dt*8);if(!st.occ)return;
    const k=kind==='wok'?1.3:1,anti=hasU('antihaft')?0.75:1;
    if(st.heat>0){if(st.flipMode){st.sides[st.cur]+=HR[st.heat]*k*dt;st.sides[1-st.cur]+=HR[st.heat]*0.05*dt;st.d=st.sides[st.cur];st.ic+=IR[st.heat]*k*anti*dt*0.85;if(st.ic>=1.5){st.ic=0.55;st.pen+=0.2;st.sides[st.cur]+=0.15;toast('Angebrannt! Rechtzeitig wenden.','#ffb3a8');vib(50)}
        if(hasU('timer')&&st.sides[0]>0.85&&st.sides[1]>0.85&&!st.rang){st.rang=1;sfx.bell()}}
      else heatTick(st,dt,{rate:HR[st.heat]*k,irate:IR[st.heat]*k*anti,onOver:()=>{toast(kind==='wok'?'Im Wok angebrannt! Schwenken!':'Angebrannt! Öfter schwenken.','#ffb3a8');vib(50);K.smoke=1.5}})}},
  sync(st,t){burnerSync(st.B,st.heat,t,kind==='wok'?1.6:1);st.knob.rotation.z=-st.heat*0.85;if(st.coal)st.coal.material.emissiveIntensity=st.heat*0.35+Math.sin(t*3)*0.05;
    if(st.flame){st.flame.visible=!!(st.occ&&st.heat>=2&&st.toss>0.2);if(st.flame.visible){st.flame.scale.set(1,0.6+st.toss,1);st.flame.material.opacity=0.6*st.toss}}
    const ty=Math.sin((1-st.toss)*PI)*st.fr0*(kind==='wok'?0.25:0.14)*(st.toss>0?1:0);st.vessel.position.y=st.base+ty*0.3;st.vessel.rotation.z=st.toss>0?Math.sin(st.toss*PI)*0.1:0;
    if(!st.occ)return;
    if(st.flipMode&&st.S){const fl=st.flip>0,p=1-st.flip,c=Math.cos(p*PI);const top=fl&&c>0?st.sides[st.cur]:st.sides[1-st.cur];searTint(st.S,top);st.mg.position.y=Math.sin(p*PI)*st.fr0*0.9*(fl?1:0);st.mi.rotation.x=fl?p*PI:0}
    else if(st.vg){st.vg.rotation.y=-st.rot;const dk=clamp((st.d-0.3)/1.1,0,1);st.vg.children.forEach(m=>{m.position.y=(st.toss>0?Math.sin((1-st.toss)*PI)*st.fr0*0.5*(0.5+((m.userData.ph||0)%1)):0);if(m.material&&!Array.isArray(m.material)){}})
      st.vg.traverse(m=>{if(m.isMesh){const L=Array.isArray(m.material)?m.material:[m.material];L.forEach(x=>{if(!x.userData.base){x.userData.base='#'+x.color.getHexString()}})}});
      if(!st.tintKey||Math.abs(st.tintKey-dk)>0.04){st.tintKey=dk;st.vg.traverse(m=>{if(m.isMesh){const L=Array.isArray(m.material)?m.material:[m.material];L.forEach(x=>{if(x.userData.base)x.color.set(mix(x.userData.base,'#4a2408',dk*0.7))})}})}}
    if(st.heat)kSteam(st.pc.position,st.fr0*0.5,0.8+st.heat,st.d>1.25)},
  hud(st){const fm=st.flipMode;stdHud(st,{v:st.d,icv:st.ic,icon:fm?'flip':'spatula',canOk:fm?(st.sides[0]>=0.45&&st.sides[1]>=0.45):st.d>=0.45,warn:st.ic>1.1?(fm?'Wenden!':'Schwenken!'):st.heat===0?'Hitze an! (Knopf)':null,hint:fm?'Nach oben wischen = wenden':'Hin und her wischen = schwenken'});
    if(fm){const P=vesselPos(st);for(let i=0;i<2;i++){const v=st.sides[i],g=gradeD(v);rr(st.x-70+i*72,P.gy+64,64,10,5);fillC('rgba(0,0,0,.35)');rr(st.x-70+i*72,P.gy+64,64*clamp(v/1.5,0,1),10,5);fillC(g.c)}txt('Seite 1      Seite 2',st.x,P.gy+86,12,'#fff','center',800)}
    heatPill(st)},
  idle(st){heatPill(st)},
  down(st,p){if(!st.occ){if(dist(p.x,p.y,st.x,VCY)<170){autoStart(st);return true}return false}if(dist(p.x,p.y,st.x,VCY+10)<180){PTR.data=st;PTR.acc=0;PTR.flag=false;PTR.dir=0;return true}return false},
  move(st,p){if(PTR.data!==st||!st.occ)return;const dx=p.x-PTR.lx,dy=p.y-PTR.ly;
    if(st.flipMode){if(!PTR.flag&&PTR.sy-p.y>55&&st.flip===0){st.cur=1-st.cur;st.flip=1;st.ic=0;PTR.flag=true;sfx.flip();vib(15)}}
    else{PTR.acc+=Math.abs(dx)+Math.abs(dy)*0.6;const d=Math.sign(dx);if(d&&PTR.dir&&d!==PTR.dir&&PTR.acc>60){st.toss=1;st.ic=0;st.rotT+=0.9;PTR.acc=0;sfx.toss()}if(d)PTR.dir=d;if(PTR.acc>260){st.toss=1;st.ic=0;st.rotT+=0.9;PTR.acc=0;sfx.toss()}}},
  finish(st){if(st.flipMode){const a=gradeD(st.sides[0]),b=gradeD(st.sides[1]);const q=clamp((a.q+b.q)/2-st.pen,0.05,1);const t=a.q>=0.9&&b.q>=0.9?(st.pen?'Gut':'Perfekt!'):a.q<0.5||b.q<0.5?(st.sides[0]<0.45||st.sides[1]<0.45?'Eine Seite roh!':'Verbrannt!'):'Gut';stepDone(st,q,t,st.x,250)}else{const g=heatGrade(st);stepDone(st,g.q,g.t,st.x,250)}}
}}
ST.pan=makePanLike('pan');ST.wok=makePanLike('wok');ST.grill=makePanLike('grill');

/* ---------- FRITTEUSE ---------- */
function fryPieces(id,g,bw,bh,bd,mats){const R=(c)=>{const m=m3(c,{roughness:0.6});mats.push(m);return m};const n=id==='kartoffel'?34:id==='schnitzel'?1:10;
  for(let i=0;i<n;i++){const sd=SEED[i+30];let m;
    if(id==='kartoffel')m=mesh(new THREE.BoxGeometry(bw*0.28,bw*0.05,bw*0.05),R('#f3d47c'));
    else if(id==='zwiebel'||id==='tintenfisch'){m=mesh(new THREE.TorusGeometry(bw*0.08,bw*0.025,6,14),R('#f2e0b0'));m.rotation.x=PI/2}
    else if(id==='schnitzel')m=mesh(new THREE.BoxGeometry(bw*0.7,bw*0.05,bd*0.7),R('#f2c0b0'));
    else if(['rolle','boerek'].includes(id)){m=mesh(new THREE.CapsuleGeometry(bw*0.05,bw*0.22,4,8),R('#f2e0b0'));m.rotation.z=PI/2}
    else if(id==='samosa'){m=mesh(new THREE.ConeGeometry(bw*0.09,bw*0.06,3),R('#f2e0b0'));m.rotation.x=PI/2}
    else if(id==='teig'){m=mesh(new THREE.CylinderGeometry(bw*0.03,bw*0.03,bw*0.35,6),R('#f2d8a0'));m.rotation.z=PI/2}
    else if(id==='wings'){m=mesh(new THREE.CapsuleGeometry(bw*0.05,bw*0.1,4,8),R('#e8c0a0'));m.rotation.z=PI/2.5}
    else if(id==='garnelen'){m=mesh(new THREE.TorusGeometry(bw*0.07,bw*0.03,6,12,PI*1.3),R('#fbf0d8'));m.rotation.x=PI/2}
    else m=mesh(new THREE.SphereGeometry(bw*0.07,10,8),R('#f2d8a0'));
    m.position.set(sd[0]*bw*0.38,bh*0.55+((i*0.37)%1)*bh*(n>20?0.3:0.1),sd[1]*bd*0.38);m.rotation.y+=sd[2];g.add(m)}}
ST.fryer={size:'third',
  build(st){stRoot(st);const fp=s2w(st.x,480,0,st.seg),fww=wpp(st.x,480,0,st.seg),FW=250*fww,FH=FW*0.4,FD=FW*0.8;st.FW=FW;
    const steel=m3('#b9c1c7',{metalness:0.75,roughness:0.28});const body=mesh(new THREE.BoxGeometry(FW,FH,FD),steel);body.position.set(fp.x,FH/2,fp.z-FD*0.2);st.root.add(body);
    const oil=mesh(new THREE.BoxGeometry(FW*0.82,0.004,FD*0.78),m3('#e9ac3c',{roughness:0.12,emissive:'#6a4200',emissiveIntensity:0.35}),false);oil.position.set(body.position.x,FH+0.002,body.position.z);st.root.add(oil);st.oil=oil;
    const rimM=m3('#eef2f4',{metalness:0.7,roughness:0.2});[[FW,FD*0.1,0,-FD*0.45],[FW,FD*0.1,0,FD*0.45],[FW*0.09,FD,-FW*0.455,0],[FW*0.09,FD,FW*0.455,0]].forEach(r=>{const m=mesh(new THREE.BoxGeometry(r[0],FH*0.05,r[1]),rimM);m.position.set(body.position.x+r[2],FH+FH*0.025,body.position.z+r[3]);st.root.add(m)});
    const bw=FW*0.66,bh=FH*0.62,bd=FD*0.6,bk=new THREE.Group();bk.position.set(body.position.x,0,body.position.z);st.root.add(bk);st.bask=bk;st.FH=FH;st.bh=bh;st.bw=bw;st.bd=bd;
    const lp=[],gx=10,gz=7,gy=4,X=v=>-bw/2+bw*v,Z=v=>-bd/2+bd*v,Y=v=>bh*v;for(let i=0;i<=gx;i++){const x=X(i/gx);lp.push(x,0,Z(0),x,0,Z(1),x,0,Z(1),x,bh,Z(1),x,0,Z(0),x,bh,Z(0))}for(let i=0;i<=gz;i++){const z=Z(i/gz);lp.push(X(0),0,z,X(1),0,z,X(0),0,z,X(0),bh,z,X(1),0,z,X(1),bh,z)}for(let j=1;j<=gy;j++){const y=Y(j/gy);lp.push(X(0),y,Z(0),X(1),y,Z(0),X(1),y,Z(0),X(1),y,Z(1),X(1),y,Z(1),X(0),y,Z(1),X(0),y,Z(1),X(0),y,Z(0))}
    const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));bk.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0xf2f6f8})));
    const hd=mesh(new THREE.CylinderGeometry(FW*0.035,FW*0.035,FW*0.42,10),m3('#1d1e21'));hd.rotation.z=PI/2-0.35;hd.position.set(bw/2+FW*0.18,bh*0.95,0);bk.add(hd);
    st.fr=new THREE.Group();bk.add(st.fr);st.anim=0;st.down=false;st.shake=0;st.fm=[]},
  start(st,o,s){Object.assign(st,{ing:s.ing,d:0,ic:0,pen:0,rang:0,down:false,shake:0});clearG(st.fr);st.fm=[];fryPieces(s.ing==='huhn'&&o.dish==='nuggets'?'nug':s.ing,st.fr,st.bw,st.bh,st.bd,st.fm)},
  clear(st){clearG(st.fr);st.down=false;st.d=0;st.ic=0},
  update(st,dt){st.anim+=((st.down?1:0)-st.anim)*Math.min(1,dt*10);st.shake=Math.max(0,st.shake-dt*4);if(!st.occ||!st.down)return;heatTick(st,dt,{rate:0.085*(hasU('korb')?1.2:1),irate:0.17,onOver:()=>{toast('Zusammengeklebt! Korb schütteln.','#ffb3a8');vib(40)}})},
  sync(st,t){st.bask.position.y=st.FH-st.bh*0.85+(1-st.anim)*st.bh*0.62+Math.sin(st.shake*30)*st.bh*0.08*st.shake;st.bask.position.x=st.oil.position.x+Math.sin(st.shake*22)*st.bw*0.03*st.shake;st.fr.visible=!!st.occ;
    if(st.occ){const d=st.d,c=d<0.9?mix('#fbf2d8','#e8a83a',d/0.9):mix('#e8a83a','#3d220c',(d-0.9)/0.6);tint(st.fm,c)}
    if(st.occ&&st.down&&Math.random()<DT*14)steamEmit(K.steam,st.oil.position,st.FW*0.3,st.d>1.25?'#2a2420':'#ffffff',st.FW*0.06)},
  hud(st){const P=vesselPos(st);stepLab(st,136);drawGauge(P.gx,P.gy,44,st.d,st.down?st.ic:null,'basket');if(st.d>=0.45)okBubble(st,P.ok.x,P.ok.y);trashBubble(st,P.tr.x,P.tr.y);
    if(!st.down&&st.d<0.45)pill('Tippen = Korb ins Öl',st.x,P.gy+46,16,'#ffd23f');else if(st.ic>1.1){pill('Korb schütteln! (kurz wischen)',st.x,P.gy+46,16,'#ffd23f','rgba(200,40,20,.88)');st.alert=1}else{pill(st.down?'Wischen (egal wohin) = schütteln · Tippen = hochziehen':'Tippen = Korb ins Öl',st.x,P.gy+46,13,'#fff');st.alert=0}},
  down(st,p){if(!inR(p,st.x-170,240,340,340))return false;if(!st.occ){autoStart(st);return true}PTR.data=st;PTR.acc=0;PTR.dir=0;PTR.tapped=true;return true},
  move(st,p){if(PTR.data!==st||!st.occ)return;if(PTR.moved>14)PTR.tapped=false;if(!st.down)return;PTR.acc+=Math.hypot(p.x-PTR.lx,p.y-PTR.ly);if(PTR.acc>45){if(st.shake<0.5){sfx.shake?sfx.shake():sfx.toss();vib(15)}st.shake=1;st.ic=Math.max(0,st.ic-0.6);PTR.acc=0}},
  up(st,p){if(PTR.data===st&&PTR.tapped&&st.occ){st.down=!st.down;sfx.plop();if(st.down)nz(0.4,0.25,4000,0.6)}},
  finish(st){st.down=false;const g=heatGrade(st);stepDone(st,g.q,g.t,st.x,250)}
};
sfx.shake=()=>nz(0.08,0.25,5000,3);

/* ---------- OFEN (Steinofen / Tandoor / Backofen) ---------- */
ST.oven={size:'full',
  build(st){stRoot(st);const seg=st.seg,cx=s2w(640,420,0,seg),w=wpp(640,420,0,seg);const R=330*w;st.R=R;
    const brick=m3('#ffffff',{map:brickTex('#c8603a','#5a3020',[5,2]),roughness:0.9});
    const dome=mesh(new THREE.SphereGeometry(R,40,20,0,TAU,0,PI/2),brick);dome.scale.set(1,0.72,0.7);dome.position.set(cx.x,0.0,cx.z-R*0.35);st.root.add(dome);
    const mouth=mesh(new THREE.CircleGeometry(R*0.46,32,0,PI),m3('#140804',{roughness:1}),false);mouth.position.set(cx.x,0.005,cx.z-R*0.35+R*0.7*0.98);st.root.add(mouth);
    const fire=new THREE.PointLight(0xff7a2a,6,R*3,1.5);fire.position.set(cx.x,R*0.25,cx.z-R*0.4);st.root.add(fire);st.fire=fire;
    const glow=mesh(new THREE.CircleGeometry(R*0.44,32,0,PI),new THREE.MeshBasicMaterial({color:0xff6a1a,transparent:true,opacity:0.35,depthWrite:false}),false);glow.position.copy(mouth.position);glow.position.z+=0.004;st.root.add(glow);st.glow=glow;
    const arch=mesh(new THREE.TorusGeometry(R*0.5,R*0.06,8,24,PI),m3('#e8d8c0',{roughness:0.8}));arch.position.copy(mouth.position);arch.position.z+=0.01;st.root.add(arch);
    const fl=[];for(let i=0;i<9;i++){const f=mesh(new THREE.ConeGeometry(R*0.05,R*0.2,6),new THREE.MeshBasicMaterial({color:i%2?0xffb02a:0xff5a1a}),false);f.position.set(cx.x-R*0.3+i*R*0.07,R*0.08,cx.z-R*0.7);st.root.add(f);fl.push(f)}st.fl=fl;
    const ledge=mesh(new THREE.BoxGeometry(R*1.5,R*0.05,R*0.42),m3('#b8a088',{roughness:0.8}));ledge.position.set(cx.x,-0.01,mouth.position.z+R*0.3);st.root.add(ledge);
    const hearth=mesh(new THREE.CylinderGeometry(R*0.5,R*0.5,R*0.04,32),m3('#3a2a22',{map:brickTex('#4a382c','#2a1c14',[3,2]),roughness:1}));hearth.scale.z=0.7;hearth.position.set(cx.x,R*0.02,cx.z-R*0.12);hearth.receiveShadow=true;st.root.add(hearth);
    st.item=new THREE.Group();st.root.add(st.item);st.inP=new THREE.Vector3(cx.x,R*0.2,mouth.position.z-R*0.04);st.outP=new THREE.Vector3(cx.x,R*0.09,mouth.position.z+R*0.36);
    const peel=new THREE.Group();const pp=mesh(new THREE.CylinderGeometry(R*0.32,R*0.32,R*0.015,28),m3('#c8955a',{map:woodTex('#d8a86a','#b07a42',[2,1])}));peel.add(pp);const hdl=mesh(new THREE.CylinderGeometry(R*0.03,R*0.03,R*1.2,8),m3('#a87a4a'));hdl.rotation.x=PI/2;hdl.position.z=R*0.85;peel.add(hdl);st.root.add(peel);st.peel=peel;peel.visible=false;
    st.slide=0;st.turn=0;st.rotY=0;st.rotT=0},
  start(st,o,s){Object.assign(st,{ing:s.ing,mode:s.mode,d:0,ic:0,pen:0,rang:0,slide:0,turn:0,rotT:0,rotY:0});clearG(st.item);
    st.tilt=['pizza','calzone','lahmacun','pide','flammkuchen','t_naan','naan','baguette','toast','pita'].includes(s.ing)?0.8:0.32;
    const u=st.R*0.62;let m;const id=s.ing;
    if(['pizza','calzone','lahmacun','pide','flammkuchen','t_naan','naan'].includes(id)){const shape=id==='calzone'?'calzone':(id==='pide'||id==='flammkuchen'||id==='t_naan'||id==='naan')?'oval':'disc';
      const g=new THREE.Group();const base=mesh(shape==='calzone'?new THREE.CylinderGeometry(u*0.45,u*0.45,u*0.12,28,1,false,0,PI):new THREE.CylinderGeometry(u*0.48,u*0.48,u*0.04,32),m3('#f6e2b8',{roughness:0.85}));if(shape==='oval')base.scale.set(1.25,1,0.7);base.position.y=u*0.03;g.add(base);st.baseM=[base.material];
      const o2=byId(st.occ.oid);const prev=o2?o2.steps.filter(z=>z.t==='t'&&z.out===id)[0]:null;if(prev&&shape!=='calzone'){prev.layers.forEach((l,k)=>{const lm=layerMesh(l,u*0.95,{});lm.position.y=u*0.05+k*0.002;if(shape==='oval')lm.scale.set(1.15,1,0.62);g.add(lm)})}
      m=g}
    else if(['lasagne','mac','moussaka','pastitsio','enchilada','nachos','spanakopita','strudel','baklava','imam','gemista','kleftiko','pie','boerek'].includes(id)){m=new THREE.Group();const b=mesh(new THREE.BoxGeometry(u*0.95,u*0.18,u*0.6),m3(id==='pie'||id==='strudel'||id==='baklava'||id==='spanakopita'?'#f2d8a0':id==='kleftiko'?'#f2ecd8':'#f0d090',{roughness:0.8}));b.position.y=u*0.09;m.add(b);st.baseM=[b.material];const tray=mesh(new THREE.BoxGeometry(u*1.05,u*0.04,u*0.7),m3('#8a8e94',{metalness:0.7,roughness:0.35}));m.add(tray)}
    else if(id==='tikka'||id==='huhnkeule'){m=prep(id==='tikka'?'skewer':'meat-cooked',0,0.3,0,u*0.9,'x');st.baseM=ownMats(m)}
    else if(['ente','schwein','chashu','braten','leberkaese','kartoffel','aubergine'].includes(id)){m=ingWhole(id,u*0.9);st.baseM=ownMats(m)}
    else if(id==='baguette'||id==='toast'||id==='pita'){m=ingWhole(id==='toast'?'brot':id==='pita'?'brot':'baguette',u*0.9);st.baseM=ownMats(m)}
    else{m=ingWhole(id,u*0.8);st.baseM=ownMats(m)}
    st.baseC=st.baseM.map(x=>'#'+x.color.getHexString());st.item.add(m)},
  clear(st){clearG(st.item);st.d=0;st.ic=0},
  update(st,dt){st.slide=Math.min(1,st.slide+dt*1.6);st.rotY+=(st.rotT-st.rotY)*Math.min(1,dt*6);if(!st.occ||st.slide<1)return;
    heatTick(st,dt,{rate:0.075*(hasU('ofen')?1.2:1),irate:0.14,onOver:()=>{toast('Eine Seite verbrennt! Drehen!','#ffb3a8');vib(40);K.smoke=1}})},
  sync(st,t){st.fl.forEach((f,i)=>{const k=0.7+0.3*Math.sin(t*14+i*1.3);f.scale.set(1,k,1)});st.fire.intensity=6.5+Math.sin(t*9)*1.6+Math.sin(t*23)*0.5;st.glow.material.opacity=0.28+Math.sin(t*7)*0.06;
    st.item.visible=!!st.occ;st.peel.visible=!!st.occ&&st.slide<1;if(!st.occ)return;const k=1-Math.pow(1-st.slide,2);st.item.position.lerpVectors(st.outP,st.inP,k);st.item.rotation.set(-(st.tilt||0.5)*k,st.rotY,0);
    if(st.peel.visible){st.peel.position.copy(st.item.position);st.peel.position.y-=0.01}
    const d=st.d;st.baseM.forEach((m,i)=>{const b=st.baseC[i];m.color.set(d<0.9?mix(b,mix(b,'#c8782a',0.45),d/0.9):mix(mix(b,'#c8782a',0.45),'#2a1408',(d-0.9)/0.6))});
    if(st.d>1.1&&Math.random()<DT*6)steamEmit(K.steam,st.item.position,st.R*0.3,'#2a2420',st.R*0.1)},
  hud(st){stepLab(st,136);drawGauge(640,214,46,st.d,st.ic,'peel');if(st.d>=0.45)okBubble(st,860,330);trashBubble(st,420,330);
    if(st.ic>1.1){pill('Drehen! (Ofen antippen)',640,282,18,'#ffd23f','rgba(200,40,20,.88)');st.alert=1}else{pill(st.slide<1?'Wird eingeschoben …':'Ofen antippen = drehen · ✓ = herausholen',640,282,15,'#fff');st.alert=0}},
  down(st,p){if(!inR(p,300,300,680,330))return false;if(!st.occ){autoStart(st);return true}if(st.slide>=1){st.rotT+=PI;st.ic=0;sfx.whoosh();ribbon('Gedreht!',640,380,'#ffd23f',16)}return true},
  finish(st){const g=heatGrade(st);stepDone(st,g.q,g.t,640,300)}
};
