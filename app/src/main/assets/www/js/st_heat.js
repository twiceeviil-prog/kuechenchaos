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

/* ---------- OFEN (Steinofen) – nach Referenzbild 58100.png ----------
   Frontal-Ansicht: Ziegelkuppel, Sandstein-Bogen mit Fugen, echte Höhle
   (Tonnengewölbe + Rückwand + Steinboden), Essen liegt flach drin.
   Maße in "Bildschirm-Pixeln" (1280×720-Logik), Gruppe wird mit w skaliert. */
const OV={A:223,JH:118,RY:130,T:58,DEP:446,TILT:12*PI/180,DR:470,DRY:450,DRZ:280,DYC:30,DZC:-300,SILL:47};
function ovRand(s){return()=>{s=(s*16807)%2147483647;return s/2147483647}}
// Innenkontur der Öffnung (ohne Boden), von links unten über den Bogen nach rechts unten
function ovProfile(a,jh,ry,n){const P=[];P.push([-a,0]);for(let i=0;i<=n;i++){const t=PI-PI*i/n;P.push([a*Math.cos(t),jh+ry*Math.sin(t)])}P.push([a,0]);return P}
function ovInside(x,y,a,jh,ry){if(Math.abs(x)>a||y<-8)return false;if(y<=jh)return true;const q=(x/a)**2+((y-jh)/ry)**2;return q<=1}
// Ziegel in ein Canvas zeichnen (bw/bh = Ziegelmaß in Canvas-Pixeln)
function ovBricks(x,W,H,bw,bh,o){const r=ovRand(o.seed||7);x.fillStyle=o.mortar;x.fillRect(0,0,W,H);const g=o.gap||Math.max(2,bh*0.14);
  for(let row=0;row*bh<H+bh;row++){const off=(row%2)*bw/2;for(let c=-1;c*bw<W+bw;c++){const X=c*bw+off+g/2,Y=row*bh+g/2,w=bw-g,h=bh-g;
    const v=(r()-0.5)*(o.vary||0.16);const base=mix(o.c,v>0?'#ffd0a0':'#5a1a00',Math.abs(v));
    const gr=x.createLinearGradient(0,Y,0,Y+h);gr.addColorStop(0,mix(base,'#fff4e0',0.22));gr.addColorStop(0.18,base);gr.addColorStop(0.8,base);gr.addColorStop(1,mix(base,'#2a0c00',0.28));
    x.fillStyle=gr;const rad=Math.min(w,h)*0.18;x.beginPath();x.roundRect(X,Y,w,h,rad);x.fill();
    for(let k=0;k<6;k++){x.fillStyle=`rgba(${r()<0.5?'255,230,200':'90,30,0'},${0.06+r()*0.06})`;x.beginPath();x.arc(X+r()*w,Y+r()*h,1+r()*bh*0.08,0,TAU);x.fill()}}}}
function ovBump(W,H,bw,bh,rep){return cTex(W,H,(x)=>{x.fillStyle='#000';x.fillRect(0,0,W,H);const g=Math.max(2,bh*0.14);for(let row=0;row*bh<H+bh;row++){const off=(row%2)*bw/2;for(let c=-1;c*bw<W+bw;c++){x.fillStyle='#fff';x.beginPath();x.roundRect(c*bw+off+g/2+1,row*bh+g/2+1,bw-g-2,bh-g-2,bh*0.2);x.fill()}}x.filter='blur(2px)';x.drawImage(x.canvas,0,0);x.filter='none'},rep)}
// Licht "einbacken": multiply mit Verlauf
function ovShade(x,W,H,fn){x.save();x.globalCompositeOperation='multiply';fn(x,W,H);x.restore()}
function ovGlow(x,cx,cy,r0,r1,stops){const g=x.createRadialGradient(cx,cy,r0,cx,cy,r1);stops.forEach(s=>g.addColorStop(s[0],s[1]));x.fillStyle=g;x.fillRect(0,0,x.canvas.width,x.canvas.height)}
function ovStoneTex(seed){return cTex(256,256,(x,W,H)=>{x.fillStyle='#e6c79c';x.fillRect(0,0,W,H);const r=ovRand(seed||3);for(let i=0;i<500;i++){x.fillStyle=`rgba(${r()<0.5?'255,250,235':'150,110,70'},${0.05+r()*0.07})`;x.beginPath();x.arc(r()*W,r()*H,0.6+r()*2.4,0,TAU);x.fill()}},[1,1])}
function ovTexBack(){const A=OV.A,Hh=OV.JH+OV.RY,S=2;return cTex(A*2*S,Hh*S,(x,W,H)=>{
  ovBricks(x,W,H,58*S,23*S,{c:'#dc6420',mortar:'#6a2208',seed:11});
  ovShade(x,W,H,(x)=>{ovGlow(x,W*0.5,H*0.92,10,W*0.62,[[0,'#fff0d0'],[0.3,'#f0a868'],[0.65,'#8a3c1a'],[1,'#2a0e06']])});
  x.save();x.globalCompositeOperation='screen';ovGlow(x,W*0.5,H*0.95,0,W*0.4,[[0,'rgba(255,150,40,.55)'],[1,'rgba(255,120,20,0)']]);x.restore()})}
function ovTexVault(L){const D=OV.DEP,S=1.5;return cTex(Math.round(D*S),Math.round(L*S),(x,W,H)=>{
  // u = Tiefe (0 vorne → W hinten), v = Bogenlänge (0 links unten → H rechts unten)
  ovBricks(x,W,H,58*S,23*S,{c:'#dc7230',mortar:'#7a2e10',seed:5});
  ovShade(x,W,H,(x)=>{const g=x.createLinearGradient(0,0,W,0);g.addColorStop(0,'#3a1a0c');g.addColorStop(0.25,'#7a3a1c');g.addColorStop(0.75,'#e0a070');g.addColorStop(1,'#ffd8a8');x.fillStyle=g;x.fillRect(0,0,W,H)});
  ovShade(x,W,H,(x)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ffffff');g.addColorStop(0.15,'#f0d8c0');g.addColorStop(0.5,'#6a3a24');g.addColorStop(0.85,'#f0d8c0');g.addColorStop(1,'#ffffff');x.fillStyle=g;x.fillRect(0,0,W,H)})})}
function ovTexFloor(){const A=OV.A,D=OV.DEP,S=2;return cTex(A*2*S,D*S,(x,W,H)=>{
  // Steinplatten, v=0 hinten (Rückwand), v=H vorne
  const r=ovRand(9),tw=W/4,th=H/4;x.fillStyle='#3a302a';x.fillRect(0,0,W,H);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=(r()-0.5)*0.12;const c=mix('#9a8f86',v>0?'#c8bcb0':'#3a302a',Math.abs(v));const X=i*tw+(j%2)*tw*0.5-tw*0.25;x.fillStyle=c;x.beginPath();x.roundRect(X+2,j*th+2,tw-4,th-4,6);x.fill();
    if(X<0){x.beginPath();x.roundRect(X+W+2,j*th+2,tw-4,th-4,6);x.fill()}
    for(let k=0;k<40;k++){x.fillStyle=`rgba(${r()<0.5?'255,255,255':'0,0,0'},${0.03+r()*0.04})`;x.beginPath();x.arc(i*tw+r()*tw,j*th+r()*th,1+r()*4,0,TAU);x.fill()}}
  ovShade(x,W,H,(x)=>{ovGlow(x,W*0.5,H*0.3,10,W*0.75,[[0,'#fff0d8'],[0.4,'#f0c8a0'],[0.8,'#a88070'],[1,'#6a5048']])});
  x.save();x.globalCompositeOperation='screen';ovGlow(x,W*0.5,H*0.25,0,W*0.45,[[0,'rgba(255,140,40,.45)'],[1,'rgba(255,120,30,0)']]);x.restore()})}
// Sandstein-Block als Extrusion mit weicher Fase
function ovBlock(shape,z0,z1,mat){const bv=5;const g=new THREE.ExtrudeGeometry(shape,{depth:Math.max(1,z1-z0-2*bv),bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelSegments:3,curveSegments:6});
  g.translate(0,0,z0+bv);const m=mesh(g,mat,false);m.receiveShadow=false;return m}
function ovPolyShape(P){const s=new THREE.Shape();P.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));s.closePath();return s}

ST.oven={size:'full',
  build(st){stRoot(st);const seg=st.seg,{A,JH,RY,T,DEP,DR,DRY,DRZ,DYC,DZC,SILL}=OV,bv=5;
    // Drehpunkt = Mitte Bodenvorderkante, sitzt auf Bildschirm (640,568), schwebt vor der Theke
    const H0=1.6,P=s2w(640,568,H0,seg),w=wpp(640,568,H0,seg);st.w=w;st.R=330*w;
    const T3=new THREE.Group();T3.position.copy(P);T3.rotation.x=-(K.EL-OV.TILT);st.root.add(T3);st.T3=T3;
    const S3=new THREE.Group();S3.scale.setScalar(w);T3.add(S3);
    /* --- Kuppel + Sockel aus Ziegeln, mit Loch für die Öffnung --- */
    const dTex=cTex(480,384,(x,W,H)=>ovBricks(x,W,H,120,48,{c:'#f27a26',mortar:'#86320f',seed:3,gap:9}),[10,3]);
    const dBump=ovBump(480,384,120,48,[10,3]);
    const dMat=m3('#ffffff',{map:dTex,bumpMap:dBump,bumpScale:1.2,roughness:0.62});
    const cutA=A+T*0.5,cutRY=RY+T*0.62;
    const cut=(geo)=>{const p=geo.attributes.position,ix=geo.index.array,keep=[];for(let i=0;i<ix.length;i+=3){let cx=0,cy=0,cz=0;for(let k=0;k<3;k++){cx+=p.getX(ix[i+k]);cy+=p.getY(ix[i+k]);cz+=p.getZ(ix[i+k])}cx/=3;cy/=3;cz/=3;
      if(cz>DZC&&ovInside(cx,cy,cutA,JH,cutRY))continue;keep.push(ix[i],ix[i+1],ix[i+2])}geo.setIndex(keep);return geo};
    const dome=new THREE.SphereGeometry(1,200,90,0,TAU,0,PI/2);dome.scale(DR,DRY,DRZ);dome.translate(0,DYC,DZC);cut(dome);const dm=mesh(dome,dMat,false);dm.receiveShadow=false;S3.add(dm);
    const drH=DYC+SILL+30,drum=new THREE.CylinderGeometry(1,1,drH,200,6,true);drum.scale(DR,1,DRZ);drum.translate(0,DYC-drH/2,DZC);cut(drum);
    const dTex2=dTex.clone();dTex2.repeat.set(10,drH/(24*8));dTex2.needsUpdate=true;const dm2=mesh(drum,m3('#ffffff',{map:dTex2,bumpMap:dBump,bumpScale:2.2,roughness:0.62}),false);dm2.receiveShadow=false;S3.add(dm2);
    const chTex=dTex.clone();chTex.repeat.set(3,2);chTex.needsUpdate=true;
    const ch=mesh(new THREE.CylinderGeometry(78,84,200,48,1,true),m3('#ffffff',{map:chTex,bumpMap:dBump,bumpScale:2,roughness:0.62}),false);ch.position.set(0,DYC+DRY+50,DZC);S3.add(ch);
    /* --- Höhle: Rückwand, Gewölbe, Boden (Licht eingebacken) --- */
    const prof=ovProfile(A,JH,RY,48);
    const back=new THREE.ShapeGeometry(ovPolyShape(prof),1);{const p=back.attributes.position,uv=back.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+A)/(2*A),p.getY(i)/(JH+RY))}
    st.cave=[];const cm=(t)=>{const m=new THREE.MeshBasicMaterial({map:t});st.cave.push(m);return m};
    const bw=mesh(back,cm(ovTexBack()),false);bw.position.z=-DEP;S3.add(bw);
    let L=0;const sl=[0];for(let i=1;i<prof.length;i++){L+=Math.hypot(prof[i][0]-prof[i-1][0],prof[i][1]-prof[i-1][1]);sl.push(L)}
    const z0=-30,pos=[],uvs=[],idx=[];prof.forEach((p,i)=>{pos.push(p[0],p[1],z0, p[0],p[1],-DEP-1);uvs.push((-z0)/DEP,1-sl[i]/L, 1,1-sl[i]/L)});
    for(let i=0;i<prof.length-1;i++){const a=i*2,b=a+1,c=a+2,d=a+3;idx.push(a,c,b, b,c,d)}
    const vg=new THREE.BufferGeometry();vg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));vg.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));vg.setIndex(idx);
    const vm=cm(ovTexVault(L));vm.side=THREE.DoubleSide;S3.add(mesh(vg,vm,false));
    const fl=mesh(new THREE.PlaneGeometry(2*A+2,DEP),cm(ovTexFloor()),false);fl.rotation.x=-PI/2;fl.position.set(0,0.5,-DEP/2);S3.add(fl);
    /* --- Sandstein: Bogen aus Keilsteinen, Pfeiler, Schwelle --- */
    const sMat=m3('#ffffff',{map:ovStoneTex(4),roughness:0.86,color:'#ecd6b0'}),gap=4.5;
    const AO=A+T,RO=RY+T*1.3,NB=9,zf=12,zb=-56;
    for(let k=0;k<NB;k++){const t0=PI-PI*k/NB-(k?gap/200:0),t1=PI-PI*(k+1)/NB+(k<NB-1?gap/200:0),P2=[];const n=8;
      for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n;P2.push([(A+bv)*Math.cos(t),JH+(RY+bv)*Math.sin(t)])}
      for(let i=n;i>=0;i--){const t=t0+(t1-t0)*i/n;P2.push([(AO-bv)*Math.cos(t),JH+(RO-bv)*Math.sin(t)])}
      S3.add(ovBlock(ovPolyShape(P2),zb,zf,sMat))}
    [-1,1].forEach(s=>{const x0=s<0?-AO+bv:A+bv,x1=s<0?-A-bv:AO-bv;[[bv,JH*0.5-gap],[JH*0.5+gap,JH-gap]].forEach(([y0,y1])=>{
      S3.add(ovBlock(ovPolyShape([[x0,y0],[x1,y0],[x1,y1],[x0,y1]]),zb,zf,sMat))})});
    S3.add(ovBlock(ovPolyShape([...ovProfile(A+2,JH,RY+2,40).reverse(),[-AO+3,0],...ovProfile(AO-3,JH,RO-3,40).slice(1,-1),[AO-3,0]]),zb+6,zf-8,m3('#6a4a30',{roughness:1})));
    const SW=A+T-4;[[-SW,-100],[-100,100],[100,SW]].forEach(([x0,x1],i)=>{const g2=1.2,sh=ovPolyShape([[x0+bv+g2,-SILL+bv],[x1-bv-g2,-SILL+bv],[x1-bv-g2,-bv],[x0+bv+g2,-bv]]);S3.add(ovBlock(sh,-40,zf+70,sMat))});
    // Feuerschein (beleuchtet Essen und Bogen-Innenseite)
    const fire=new THREE.PointLight(0xff8a3a,3.2,0,1.6);fire.position.set(0,140*w,-380*w);T3.add(fire);st.fire=fire;
    const fill=new THREE.PointLight(0xffb070,1.4,0,1.6);fill.position.set(0,260*w,60*w);T3.add(fill);
    /* --- Essen + Schieber --- */
    st.item=new THREE.Group();T3.add(st.item);st.inP=new THREE.Vector3(0,3*w,-250*w);st.outP=new THREE.Vector3(0,8*w,70*w);
    const R=st.R,peel=new THREE.Group();const pp=mesh(new THREE.CylinderGeometry(R*0.42,R*0.42,R*0.015,28),m3('#c8955a',{map:woodTex('#d8a86a','#b07a42',[2,1])}),false);peel.add(pp);const hdl=mesh(new THREE.CylinderGeometry(R*0.03,R*0.03,R*1.6,8),m3('#a87a4a'),false);hdl.rotation.x=PI/2;hdl.position.z=R*1.1;peel.add(hdl);T3.add(peel);st.peel=peel;peel.visible=false;
    st.slide=0;st.turn=0;st.rotY=0;st.rotT=0},
  start(st,o,s){Object.assign(st,{ing:s.ing,mode:s.mode,d:0,ic:0,pen:0,rang:0,slide:0,turn:0,rotT:0,rotY:0});clearG(st.item);
    st.tilt=0;
    const flat=['pizza','calzone','lahmacun','pide','flammkuchen','t_naan','naan'].includes(s.ing),tray=['lasagne','mac','moussaka','pastitsio','enchilada','nachos','spanakopita','strudel','baklava','imam','gemista','kleftiko','pie','boerek'].includes(s.ing);
    const u=(flat?345:tray?300:250)*st.w;let m;const id=s.ing;
    if(['pizza','calzone','lahmacun','pide','flammkuchen','t_naan','naan'].includes(id)){const shape=id==='calzone'?'calzone':(id==='pide'||id==='flammkuchen'||id==='t_naan'||id==='naan')?'oval':'disc';
      const g=new THREE.Group();const base=mesh(shape==='calzone'?new THREE.CylinderGeometry(u*0.45,u*0.45,u*0.12,28,1,false,0,PI):new THREE.CylinderGeometry(u*0.48,u*0.48,u*0.04,32),m3('#f6e2b8',{roughness:0.85}));if(shape==='oval')base.scale.set(1.25,1,0.7);base.position.y=u*0.03;g.add(base);st.baseM=[base.material];
      const o2=byId(st.occ.oid);const prev=o2?o2.steps.filter(z=>z.t==='t'&&z.out===id)[0]:null;
      if(prev&&shape!=='calzone'&&o2.d){// gleicher Belag wie auf dem Bestellzettel (flatbread aus food.js)
        const fb=flatbread(o2.d,prev,u*1.12,false);const bd=fb.children[0];fb.remove(bd);if(prev.base==='t_lahm')fb.children.slice(-2).forEach(c=>fb.remove(c));fb.position.y=-(bd.userData.top||0);const bm=fb.children[0];st.baseM=Array.isArray(bm.material)?bm.material.map(x=>{const c=x.clone();return c}):[bm.material.clone()];bm.material=Array.isArray(bm.material)?st.baseM:st.baseM[0];g.remove(base);g.add(fb)}
      else if(prev&&shape!=='calzone'){prev.layers.forEach((l,k)=>{const lm=layerMesh(l,u*0.95,{});lm.position.y=u*0.05+k*0.002;if(shape==='oval')lm.scale.set(1.15,1,0.62);g.add(lm)})}
      m=g}
    else if(['lasagne','mac','moussaka','pastitsio','enchilada','nachos','spanakopita','strudel','baklava','imam','gemista','kleftiko','pie','boerek'].includes(id)){m=new THREE.Group();const b=mesh(new THREE.BoxGeometry(u*0.95,u*0.18,u*0.6),m3(id==='pie'||id==='strudel'||id==='baklava'||id==='spanakopita'?'#f2d8a0':id==='kleftiko'?'#f2ecd8':'#f0d090',{roughness:0.8}));b.position.y=u*0.09;m.add(b);st.baseM=[b.material];const tray=mesh(new THREE.BoxGeometry(u*1.05,u*0.04,u*0.7),m3('#8a8e94',{metalness:0.7,roughness:0.35}));m.add(tray)}
    else if(id==='tikka'||id==='huhnkeule'){m=prep(id==='tikka'?'skewer':'meat-cooked',0,0.3,0,u*0.9,'x');st.baseM=ownMats(m)}
    else if(['ente','schwein','chashu','braten','leberkaese','kartoffel','aubergine'].includes(id)){m=ingWhole(id,u*0.75);st.baseM=ownMats(m)}
    else if(id==='baguette'||id==='toast'||id==='pita'){m=ingWhole(id==='toast'?'brot':id==='pita'?'brot':'baguette',u*0.8);st.baseM=ownMats(m)}
    else{m=ingWhole(id,u*0.7);st.baseM=ownMats(m)}
    m.traverse(q=>{if(q.isMesh)q.castShadow=false});
    st.baseC=st.baseM.map(x=>'#'+x.color.getHexString());st.item.add(m)},
  clear(st){clearG(st.item);st.d=0;st.ic=0},
  update(st,dt){st.slide=Math.min(1,st.slide+dt*1.6);st.rotY+=(st.rotT-st.rotY)*Math.min(1,dt*6);if(!st.occ||st.slide<1)return;
    heatTick(st,dt,{rate:0.075*(hasU('ofen')?1.2:1),irate:0.14,onOver:()=>{toast('Eine Seite verbrennt! Drehen!','#ffb3a8');vib(40);K.smoke=1}})},
  sync(st,t){const f=Math.sin(t*9)*0.5+Math.sin(t*23)*0.25+Math.sin(t*3.1)*0.25;st.fire.intensity=3.2+f*0.7;st.cave.forEach(m=>m.color.setScalar(0.94+f*0.05));
    st.item.visible=!!st.occ;st.peel.visible=!!st.occ&&st.slide<1;if(!st.occ)return;const k=1-Math.pow(1-st.slide,2);st.item.position.lerpVectors(st.outP,st.inP,k);st.item.rotation.set(-(st.tilt||0)*k,st.rotY,0);
    if(st.peel.visible){st.peel.position.copy(st.item.position);st.peel.position.y-=0.01}
    const d=st.d;st.baseM.forEach((m,i)=>{const b=st.baseC[i];m.color.set(d<0.9?mix(b,mix(b,'#c8782a',0.45),d/0.9):mix(mix(b,'#c8782a',0.45),'#2a1408',(d-0.9)/0.6))});
    if(st.d>1.1&&Math.random()<DT*6){const wp=st.item.getWorldPosition(new THREE.Vector3());steamEmit(K.steam,wp,st.R*0.3,'#2a2420',st.R*0.1)}},
  hud(st){stepLab(st,136);drawGauge(640,214,46,st.d,st.ic,'peel');if(st.d>=0.45)okBubble(st,860,330);trashBubble(st,420,330);
    if(st.ic>1.1){pill('Drehen! (Ofen antippen)',640,282,18,'#ffd23f','rgba(200,40,20,.88)');st.alert=1}else{pill(st.slide<1?'Wird eingeschoben …':'Ofen antippen = drehen · ✓ = herausholen',640,282,15,'#fff');st.alert=0}},
  down(st,p){if(!inR(p,300,300,680,330))return false;if(!st.occ){autoStart(st);return true}if(st.slide>=1){st.rotT+=PI;st.ic=0;sfx.whoosh();ribbon('Gedreht!',640,380,'#ffd23f',16)}return true},
  finish(st){const g=heatGrade(st);stepDone(st,g.q,g.t,640,300)}
};
