'use strict';
/* ===== Getränke-Station: jedes Getränk wie in echt (Zapfhahn, Flasche, Krug, Teekanne, Çaydanlık, Mixer, Shaker, Phin, Matcha, Ramune, Kokosnuss) ===== */
// how: Zubereitung, glass: Glas, parts: [Quelle, Farbe, Ziel-Anteil] bei zweistufigen Getränken, ice/foam
const DRK={
  limonata:{how:'bottle',glass:'tall',ice:1,bc:'#3a8a3a'},aranciata:{how:'bottle',glass:'tall',ice:1,bc:'#3a8a3a'},eistee:{how:'jug',glass:'tall',ice:1},
  kola:{how:'tap',glass:'tall',ice:1},shake:{how:'blender',glass:'tall',foam:1,mixc:['#fbfbf6','#e83a4a']},limo:{how:'jug',glass:'tall',ice:1},
  horchata:{how:'jug',glass:'tall',ice:1},jamaica:{how:'jug',glass:'tall',ice:1},tamarindo:{how:'jug',glass:'tall',ice:1},
  ayran:{how:'jug',glass:'tall',foam:1,jugc:'#c87a3a'},cay:{how:'cay',glass:'tulip',parts:[['Tee (Demlik)','#7a1a08',0.32],['Heißes Wasser','#f4f8fb',1]]},visne:{how:'bottle',glass:'tall',bc:'#5a1a2a'},
  frappe:{how:'shaker',glass:'tall',foam:1,ice:1},portokalada:{how:'bottle',glass:'tall',ice:1,bc:'#e8f2f0'},zitronada:{how:'bottle',glass:'tall',ice:1,bc:'#e8f2f0'},
  gruentee:{how:'teapot',glass:'yunomi',pot:'#5a7a5a'},lychee:{how:'jug',glass:'tall',ice:1},jasmin:{how:'teapot',glass:'yunomi',pot:'#f2f0ea'},
  matcha:{how:'whisk',glass:'chawan',foam:1},ramune:{how:'ramune',glass:'bottle'},mugicha:{how:'jug',glass:'tall',ice:1},
  lassi:{how:'blender',glass:'tall',foam:1,mixc:['#fbfbf6','#ffb12e']},chai:{how:'teapot',glass:'cup',pot:'#c9d0d5'},nimbu:{how:'jug',glass:'tall',ice:1},
  thaitee:{how:'two',glass:'tall',ice:1,parts:[['Thai-Tee','#e8601e',0.7],['Kondensmilch','#fbf6ea',1]],layer:1},kokoswasser:{how:'coconut',glass:'coconut'},lemongrass:{how:'jug',glass:'tall',ice:1},
  caphe:{how:'phin',glass:'short',ice:1,parts:[['Kondensmilch','#f6ecd0',0.25],['Kaffee (Phin)','#2a1408',1]],layer:1},zuckerrohr:{how:'jug',glass:'tall',ice:1},sodachanh:{how:'jug',glass:'tall',ice:1},
  spezi:{how:'tap',glass:'tall',ice:1},apfelschorle:{how:'two',glass:'tall',parts:[['Apfelsaft','#d8a030',0.5],['Mineralwasser','#eef6fb',1]]},kraeuterlimo:{how:'bottle',glass:'tall',bc:'#e8f2f0'},
  wasser:{how:'bottle',glass:'tall',bc:'#a8d8f0'},traube:{how:'bottle',glass:'wine',bc:'#3a1a2a'},holunder:{how:'two',glass:'wine',ice:1,parts:[['Holunder-Sirup','#e8d8a0',0.2],['Sodawasser','#f2f8fb',1]]}
};

const SOFT_BC={chinotto:'#3a2a1a',gassosa:'#d8f0e8',mineral:'#a8d8f0',rootbeer:'#4a2a1a',orangesoda:'#ffa040',gingerale:'#3a8a4a',mandarinlimo:'#e8f0f0',apfellimo:'#e8f0f0',gazoz:'#c8f0e0',maden:'#a8d8f0',vissinada:'#e8f0f0',gazoza:'#c8f0e0',kola:'#3a2a1a',liangcha:'can',sojamilch:'#f2f2ea',joghurtlimo:'#f2f6fa',melonensoda:'can',gruenflasche:'#c8e8d0',jaljeera:'#e8f0f0',mangolimo:'#e8f0f0',rotesoda:'#e8f0f0',saxi:'#3a2a1a',nuocsam:'can',orangenlimo:'#ffa040'};
const HOWN={fridge:'Flasche',tap:'Zapfhahn',bottle:'Flasche',jug:'Krug',teapot:'Teekanne',cay:'Çaydanlık',blender:'Mixer',shaker:'Shaker',whisk:'Matcha-Besen',phin:'Phin-Filter',ramune:'Ramune',coconut:'Kokosnuss',two:'Zwei Zutaten'};
/* Glas-Profile (innen): [radius, höhe] in Einheiten, top = Füllgrenze */
const GLASS={
  tall:{p:[[0.16,0],[0.2,0.62]],top:0.6,band:[0.78,0.95]},
  short:{p:[[0.16,0],[0.18,0.32]],top:0.3,band:[0.75,0.95]},
  tulip:{p:[[0.08,0.02],[0.1,0.06],[0.06,0.17],[0.058,0.2],[0.085,0.32]],top:0.3,band:[0.8,0.95]},
  cup:{p:[[0.08,0.02],[0.13,0.07],[0.155,0.17]],top:0.15,band:[0.75,0.95],op:1},
  yunomi:{p:[[0.085,0.02],[0.095,0.17]],top:0.155,band:[0.75,0.95],op:1},
  chawan:{p:[[0.08,0.02],[0.17,0.08],[0.2,0.14]],top:0.1,band:[0.6,1.0],op:1},
  wine:{p:[[0.02,0.26],[0.12,0.32],[0.14,0.42],[0.12,0.54]],top:0.5,band:[0.45,0.75],base:0.26},
  bottle:{p:[[0.1,0],[0.1,0.4]],top:0.4,band:[0,1]},coconut:{p:[[0.1,0],[0.1,0.3]],top:0.3,band:[0,1]}
};
function glassR(G,h){const p=G.p;if(h<=p[0][1])return p[0][0];for(let i=1;i<p.length;i++)if(h<=p[i][1]){const t=(h-p[i-1][1])/(p[i][1]-p[i-1][1]);return lerp(p[i-1][0],p[i][0],t)}return p[p.length-1][0]}
function glassMesh(kind,u,drink){const g=new THREE.Group(),G=GLASS[kind],clear=new THREE.MeshStandardMaterial({color:0xe8f2f8,transparent:true,opacity:0.28,roughness:0.05,side:THREE.DoubleSide,depthWrite:false});
  const wall=G.p.map(([r,h])=>new THREE.Vector2(r*u*1.06,h*u));
  if(kind==='tall'||kind==='short'||kind==='tulip'){const b=mesh(new THREE.CylinderGeometry(G.p[0][0]*u*1.06,G.p[0][0]*u*1.06,u*0.02,24),clear,false);b.position.y=u*0.01;g.add(b);const back=clear.clone();back.side=THREE.BackSide;back.opacity=0.12;const front=clear.clone();front.side=THREE.FrontSide;front.opacity=0.22;const mb=new THREE.Mesh(new THREE.LatheGeometry(wall,40),back);mb.renderOrder=1;g.add(mb);const m=new THREE.Mesh(new THREE.LatheGeometry(wall,40),front);m.renderOrder=5;g.add(m);const rim=mesh(new THREE.TorusGeometry(wall[wall.length-1].x,u*0.004,6,40),new THREE.MeshStandardMaterial({color:0xf4fbff,transparent:true,opacity:0.6,roughness:0.05}),false);rim.rotation.x=PI/2;rim.position.y=wall[wall.length-1].y;g.add(rim);if(kind==='tulip'){const s=mesh(new THREE.CylinderGeometry(u*0.2,u*0.2,u*0.012,28),[mc('#c8201a'),mc('#fbfbf6'),mc('#c8201a')]);s.position.y=u*0.005;s.receiveShadow=false;g.add(s);const sp=mesh(new THREE.BoxGeometry(u*0.008,u*0.004,u*0.18),mc('#c9d0d5',{metalness:0.8,roughness:0.3}));sp.position.set(u*0.14,u*0.013,0);g.add(sp)}}
  else if(kind==='cup'||kind==='yunomi'||kind==='chawan'){const col=kind==='cup'?'#fbfbf6':kind==='yunomi'?'#9aa890':'#4a5a3a';const outer=G.p.map(([r,h])=>new THREE.Vector2(r*u*1.12,h*u));outer.unshift(new THREE.Vector2(0,0));const m=mesh(new THREE.LatheGeometry(outer,32),m3(col,{roughness:0.35,side:THREE.DoubleSide}));g.add(m);
    if(kind==='cup'){const h=mesh(new THREE.TorusGeometry(u*0.05,u*0.012,8,16,PI*1.2),m3(col,{roughness:0.35}));h.position.set(u*0.18,u*0.1,0);h.rotation.z=-PI*0.6;g.add(h);const s=mesh(new THREE.CylinderGeometry(u*0.25,u*0.22,u*0.015,28),m3(col,{roughness:0.3}));s.position.y=u*0.0075;g.add(s)}}
  else if(kind==='wine'){const st=mesh(new THREE.CylinderGeometry(u*0.012,u*0.012,u*0.26,10),clear,false);st.position.y=u*0.13;g.add(st);const ft=mesh(new THREE.CylinderGeometry(u*0.1,u*0.1,u*0.01,24),clear,false);g.add(ft);const m=new THREE.Mesh(new THREE.LatheGeometry(wall,32),clear);m.renderOrder=5;g.add(m)}
  const lq=new THREE.Mesh(new THREE.BufferGeometry(),m3('#888',{roughness:0.15,transparent:!GLASS[kind].op,opacity:0.92}));lq.renderOrder=2;g.add(lq);g.userData.lq=lq;g.userData.u=u;g.userData.kind=kind;g.userData.lv=-1;
  const fo=new THREE.Mesh(new THREE.BufferGeometry(),m3('#fbf6ea',{roughness:0.9}));fo.renderOrder=3;g.add(fo);g.userData.fo=fo;
  g.traverse(o=>{if(o.isMesh){const ms=Array.isArray(o.material)?o.material:[o.material];if(ms.some(m=>m.transparent))o.castShadow=false}});
  const ice=new THREE.Group();for(let i=0;i<4;i++){const c=mesh(new THREE.BoxGeometry(u*0.08,u*0.08,u*0.08),new THREE.MeshStandardMaterial({color:0xe8f6ff,transparent:true,opacity:0.55,roughness:0.05}),false);c.rotation.set(i,i*2,0);c.position.set(SEED[i*9][0]*u*0.06,0,SEED[i*9][1]*u*0.06);ice.add(c)}ice.visible=false;g.add(ice);g.userData.ice=ice;
  return g}
function glassFill(g,level,col,foam,layer){const U=g.userData,G=GLASS[U.kind],u=U.u,b=G.base||0.02;const L=clamp(level,0,1.05),top=b+(G.top-b)*L;const key=L.toFixed(3)+col+(layer||'');if(U.key!==key){U.key=key;
    const pts=[new THREE.Vector2(0,b*u)];const n=10;for(let i=0;i<=n;i++){const h=b+(top-b)*i/n;pts.push(new THREE.Vector2(glassR(G,h)*u*0.98,h*u))}pts.push(new THREE.Vector2(0,top*u));U.lq.geometry.dispose();U.lq.geometry=new THREE.LatheGeometry(pts,28);U.lq.visible=L>0.01;U.lq.material.color.set(col);
    const fh=(foam||0)*(G.top-b);if(fh>0.002&&L>0.02){const f=[new THREE.Vector2(0,top*u)];for(let i=0;i<=4;i++){const h=top+fh*i/4;f.push(new THREE.Vector2(glassR(G,h)*u*0.98,h*u))}f.push(new THREE.Vector2(0,(top+fh)*u));U.fo.geometry.dispose();U.fo.geometry=new THREE.LatheGeometry(f,28);if(U.fo.material.userData.keep||U.fo.material.userData.shared){U.fo.material=U.fo.material.clone();U.fo.material.userData={}}U.fo.material.color.set(mix(col,'#fbf6ea',0.6));U.fo.visible=true}else U.fo.visible=false}
  if(U.ice.visible){U.ice.children.forEach((c,i)=>{c.position.y=clamp(top*u-u*0.05-i*u*0.015,u*0.05,top*u)})}}
/* ---------- Geräte ---------- */
function bottleMesh(u,glassC,liq,label){const g=new THREE.Group();const prof=[[0,0],[0.09,0],[0.1,0.02],[0.1,0.3],[0.08,0.38],[0.035,0.46],[0.035,0.56],[0,0.56]].map(([r,h])=>new THREE.Vector2(r*u,h*u));const b=mesh(new THREE.LatheGeometry(prof,24),m3(glassC,{transparent:true,opacity:0.65,roughness:0.1}));g.add(b);
  const l=mesh(new THREE.CylinderGeometry(u*0.088,u*0.088,u*0.26,24),m3(liq,{roughness:0.2}));l.position.y=u*0.15;g.add(l);const cap=mesh(new THREE.CylinderGeometry(u*0.04,u*0.04,u*0.03,12),mc('#c8a050',{metalness:0.7}));cap.position.y=u*0.57;g.add(cap);
  if(label){const lb=mesh(new THREE.CylinderGeometry(u*0.102,u*0.102,u*0.12,24,1,true),new THREE.MeshStandardMaterial({map:label,side:THREE.DoubleSide}));lb.position.y=u*0.16;g.add(lb)}return g}
function fridgeMesh(u){const g=new THREE.Group();const W=u*0.46,H=u*0.5,D=u*0.26;
  const red=m3('#c8202a',{roughness:0.45}),t=u*0.03;
  [[W,t,D,0,t/2,0],[W,H*0.16,D,0,H-H*0.08,0],[t,H,D,-W/2+t/2,H/2,0],[t,H,D,W/2-t/2,H/2,0],[W,H,t,0,H/2,-D/2+t/2]].forEach(([a,b,c,x,y,z])=>{const m=mesh(new THREE.BoxGeometry(a,b,c),red);m.position.set(x,y,z);g.add(m)});
  const back=mesh(new THREE.BoxGeometry(W-2*t,H-t,u*0.005),m3('#e8eef2',{roughness:0.5,emissive:'#7a8a96'}));back.position.set(0,H/2,-D/2+t+u*0.003);g.add(back);
  for(const y of[0.26,0.55]){const sh=mesh(new THREE.BoxGeometry(W-2*t,u*0.008,D*0.9),m3('#c9d0d5',{metalness:0.7,roughness:0.3}));sh.position.set(0,H*y,D*0.06);g.add(sh)}
  const door=new THREE.Mesh(new THREE.BoxGeometry(W*0.9,H*0.84,u*0.01),new THREE.MeshStandardMaterial({color:0xd8eef8,transparent:true,opacity:0.18,roughness:0.05,depthWrite:false}));door.position.set(-W*0.42,H*0.52,D/2+u*0.12);door.rotation.y=-1.25;door.renderOrder=6;door.castShadow=false;g.add(door);
  const lamp=mesh(new THREE.BoxGeometry(W*0.7,u*0.012,u*0.02),new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xe8f4ff,emissiveIntensity:1.2}));lamp.position.set(0,H*0.8,D*0.3);g.add(lamp);return g}
function softBottle(sid,u){const D=DRINK[sid]||{c:'#888',n:'?',p:'#888',p2:'#444'},bc=SOFT_BC[sid]||'#d8f0e8';let g;
  if(bc==='can'){g=new THREE.Group();const c=mesh(new THREE.CylinderGeometry(u*0.08,u*0.08,u*0.3,24),[new THREE.MeshStandardMaterial({map:signTex(D.n,D.p,D.p2),metalness:0.3,roughness:0.35}),m3('#c9d0d5',{metalness:0.85,roughness:0.25}),m3('#c9d0d5',{metalness:0.85})]);c.position.y=u*0.15;g.add(c);const tab=mesh(new THREE.BoxGeometry(u*0.04,u*0.006,u*0.02),m3('#b8c0c8',{metalness:0.8}));tab.position.y=u*0.305;g.add(tab);g.userData.cap=tab}
  else{g=bottleMesh(u,bc,D.c,signTex(D.n,D.p,D.p2));g.userData.cap=g.children[2]}
  return g}
function jugMesh(u,liq,c2){const g=new THREE.Group();const prof=[[0,0],[0.13,0],[0.15,0.08],[0.14,0.32],[0.12,0.4],[0.14,0.44]].map(([r,h])=>new THREE.Vector2(r*u,h*u));const b=new THREE.Mesh(new THREE.LatheGeometry(prof,28),new THREE.MeshStandardMaterial({color:c2||0xe8f2f8,transparent:!c2,opacity:c2?1:0.35,roughness:0.1,side:THREE.DoubleSide,depthWrite:!!c2}));b.renderOrder=4;g.add(b);
  const l=mesh(new THREE.CylinderGeometry(u*0.13,u*0.13,u*0.28,24),m3(liq,{roughness:0.2}));l.position.y=u*0.15;g.add(l);const h=mesh(new THREE.TorusGeometry(u*0.09,u*0.015,8,16,PI),m3(c2||'#e8f2f8',{transparent:!c2,opacity:0.6}));h.position.set(-u*0.15,u*0.24,0);h.rotation.z=PI/2;g.add(h);const sp=mesh(new THREE.ConeGeometry(u*0.04,u*0.08,8,1,true),m3(c2||'#e8f2f8',{transparent:!c2,opacity:0.6,side:THREE.DoubleSide}));sp.rotation.z=-PI/2;sp.position.set(u*0.16,u*0.42,0);g.add(sp);return g}
function potMesh(u,col,big){const g=new THREE.Group(),s=big?1.3:1;const prof=[[0,0],[0.12,0],[0.17,0.06],[0.17,0.16],[0.12,0.24],[0.06,0.26]].map(([r,h])=>new THREE.Vector2(r*u*s,h*u*s));g.add(mesh(new THREE.LatheGeometry(prof,28),m3(col,{metalness:col==='#c9d0d5'||col==='#d5dbdf'?0.85:0,roughness:0.3,side:THREE.DoubleSide})));
  const lid=mesh(new THREE.SphereGeometry(u*0.065*s,16,8,0,TAU,0,PI/2),m3(col,{metalness:0.5,roughness:0.3}));lid.position.y=u*0.255*s;g.add(lid);const kn=mesh(new THREE.SphereGeometry(u*0.02*s,8,6),mc('#2a2a2a'));kn.position.y=u*0.32*s;g.add(kn);
  const sp=mesh(new THREE.CylinderGeometry(u*0.012*s,u*0.025*s,u*0.16*s,10),m3(col,{metalness:0.5,roughness:0.3}));sp.position.set(u*0.2*s,u*0.17*s,0);sp.rotation.z=-0.9;g.add(sp);const hd=mesh(new THREE.TorusGeometry(u*0.07*s,u*0.014*s,8,16,PI),mc('#2a2a2a'));hd.position.set(-u*0.17*s,u*0.15*s,0);hd.rotation.z=PI/2;g.add(hd);return g}
function blenderMesh(u,c1,c2){const g=new THREE.Group();const base=mesh(new THREE.BoxGeometry(u*0.26,u*0.14,u*0.26),m3('#3a3e44',{metalness:0.3,roughness:0.4}));base.position.y=u*0.07;g.add(base);const bt=mesh(new THREE.CylinderGeometry(u*0.025,u*0.025,u*0.01,12),mc('#e8401e'));bt.rotation.x=PI/2;bt.position.set(0,u*0.07,u*0.131);g.add(bt);
  const jar=new THREE.Group();jar.position.y=u*0.14;g.add(jar);const prof=[[0.08,0],[0.12,0.05],[0.14,0.36]].map(([r,h])=>new THREE.Vector2(r*u,h*u));const jm=new THREE.Mesh(new THREE.LatheGeometry(prof,24),new THREE.MeshStandardMaterial({color:0xe8f2f8,transparent:true,opacity:0.3,side:THREE.DoubleSide,depthWrite:false}));jm.renderOrder=4;jar.add(jm);
  const ct=mesh(new THREE.CylinderGeometry(u*0.125,u*0.09,u*0.2,24),m3(c1,{roughness:0.4}));ct.position.y=u*0.1;jar.add(ct);const lid=mesh(new THREE.CylinderGeometry(u*0.145,u*0.145,u*0.03,24),mc('#2a2a2a'));lid.position.y=u*0.37;jar.add(lid);g.userData.ct=ct;g.userData.jar=jar;
  const fr=new THREE.Group();for(let i=0;i<5;i++){const f=mesh(new THREE.SphereGeometry(u*0.03,8,6),m3(c2));f.position.set(SEED[i*7][0]*u*0.07,u*0.14+i*u*0.02,SEED[i*7][1]*u*0.07);fr.add(f)}jar.add(fr);g.userData.fr=fr;return g}
function signTex(t,c1,c2){return cTex(512,160,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#fff';let fs=64;x.font='900 '+fs+'px sans-serif';while(x.measureText(t).width>w-40&&fs>24){fs-=4;x.font='900 '+fs+'px sans-serif'}x.textAlign='center';x.textBaseline='middle';x.fillText(t,w/2,h/2+3)})}
/* ---------- Station ---------- */
const DSX=[330,640,950];
ST.drinks={size:'full',
  build(st){stRoot(st);const seg=st.seg,cp=s2w(640,560,0,seg),w=wpp(640,560,0,seg);st.dk=SH.drinks;st.u=400*w;st.y0=0;
    const counter=mesh(new THREE.BoxGeometry(900*w,0.05,300*w),m3('#ffffff',{map:woodTex('#c8955a','#a06a3a',[3,1]),roughness:0.6}));counter.position.set(cp.x,0.025,cp.z-60*w);st.root.add(counter);st.top=0.05;
    const shelf=mesh(new THREE.BoxGeometry(900*w,0.05,120*w),m3('#8a5a3a',{roughness:0.6}));shelf.position.copy(s2wz(640,210,K.zB+0.3,seg));shelf.position.z=K.zB+0.3;st.root.add(shelf);
    const soft=(SH.soft||[]).filter(d=>st.dk.includes(d));const main=st.dk.filter(d=>!soft.includes(d));const nS=main.length+(soft.length?1:0);st.SX=nS>3?[250,510,770,1030]:DSX;
    st.slots=main.concat(soft.length?['__fridge']:[]).map((id,i)=>{const FR=id==='__fridge';const D=FR?{n:'Kühlschrank',p:'#2a6ad8',p2:'#1a3a8a',c:'#888'}:DRINK[id],R=FR?{how:'fridge',glass:'tall',ice:1}:(DRK[id]||{how:'jug',glass:'tall'}),x=st.SX[i],p=s2w(x,470,st.top,seg);const g=new THREE.Group();g.position.copy(p);st.root.add(g);const u=st.u;const slot={id,R,g,x,p,dev:[],list:FR?soft:null};
      const sign=mesh(new THREE.BoxGeometry(u*(nS>3?0.6:0.75),u*0.22,0.02),new THREE.MeshStandardMaterial({map:signTex(D.n.toUpperCase(),D.p,D.p2)}));sign.position.set(p.x,s2wz(x,214,K.zB+0.35,seg).y+u*0.25,K.zB+0.36);st.root.add(sign);
      const R2=R.how;
      if(R2==='tap'){const tw=mesh(new THREE.BoxGeometry(u*0.34,u*0.62,u*0.3),m3('#d5dbdf',{metalness:0.75,roughness:0.25}));tw.position.set(0,u*0.31,-u*0.3);g.add(tw);const lg=mesh(new THREE.BoxGeometry(u*0.26,u*0.18,0.01),new THREE.MeshStandardMaterial({map:signTex(D.n,D.p,D.p2)}));lg.position.set(0,u*0.45,-u*0.145);g.add(lg);const nz=mesh(new THREE.CylinderGeometry(u*0.03,u*0.02,u*0.1,10),mc('#2b2f35'));nz.position.set(0,u*0.68,-u*0.08);g.add(nz);const lever=mesh(new THREE.BoxGeometry(u*0.04,u*0.12,u*0.04),m3(D.p));lever.position.set(0,u*0.66,-u*0.0);g.add(lever);slot.dev.push({kind:'tap',m:lever,src:0,spout:new THREE.Vector3(0,u*0.62,-u*0.08)})}
      else if(R2==='bottle'){const b=bottleMesh(u,R.bc||'#3a8a3a',D.c,signTex(D.n,D.p,D.p2));b.position.set(-u*0.26,0,-u*0.05);g.add(b);slot.dev.push({kind:'pour',m:b,src:0,pivot:'b',spoutUp:u*0.56})}
      else if(R2==='jug'){const j=jugMesh(u,D.c,R.jugc);j.position.set(-u*0.27,0,-u*0.05);g.add(j);slot.dev.push({kind:'pour',m:j,src:0,spoutUp:u*0.44})}
      else if(R2==='teapot'){const t=potMesh(u,R.pot||'#c9d0d5');t.position.set(-u*0.3,0,-u*0.05);g.add(t);slot.dev.push({kind:'pour',m:t,src:0,spoutUp:u*0.26})}
      else if(R2==='cay'){const kettle=potMesh(u,'#d5dbdf',true);kettle.position.set(-u*0.32,0,-u*0.1);g.add(kettle);const dem=potMesh(u*0.7,'#d5dbdf');dem.position.set(-u*0.32,u*0.36,-u*0.1);g.add(dem);slot.dev.push({kind:'pour',m:dem,src:0,spoutUp:u*0.2,lab:'Tee (oben)',loy:-75,hy:u*0.12});slot.dev.push({kind:'pour',m:kettle,src:1,spoutUp:u*0.3,lab:'Wasser (unten)',lox:-125,loy:15,hy:u*0.05})}
      else if(R2==='two'||R2==='phin'){const P=R.parts;if(R2==='phin'){const can=mesh(new THREE.CylinderGeometry(u*0.08,u*0.08,u*0.14,20),[m3('#fbf6ea'),m3('#c9d0d5',{metalness:0.8}),m3('#c9d0d5')]);can.position.set(-u*0.32,u*0.07,-u*0.02);g.add(can);slot.dev.push({kind:'pour',m:can,src:0,spoutUp:u*0.14,lab:'Milch'});const ph=new THREE.Group();const f=mesh(new THREE.CylinderGeometry(u*0.09,u*0.07,u*0.12,20),m3('#c9d0d5',{metalness:0.85,roughness:0.25}));ph.add(f);const pl=mesh(new THREE.CylinderGeometry(u*0.13,u*0.13,u*0.01,20),m3('#c9d0d5',{metalness:0.85}));pl.position.y=-u*0.06;ph.add(pl);ph.visible=false;g.add(ph);slot.phin=ph;slot.dev.push({kind:'drip',m:ph,src:1,lab:'Kaffee'})}
        else{P.forEach((pp,k)=>{const d2=k===0?(id==='holunder'?bottleMesh(u,'#e8f2f0',pp[1]):jugMesh(u,pp[1])):bottleMesh(u,'#a8d8f0',pp[1]);d2.position.set(k?u*0.3:-u*0.3,0,-u*0.05);g.add(d2);slot.dev.push({kind:'pour',m:d2,src:k,spoutUp:k?u*0.56:u*0.44,lab:pp[0].split(' ')[0],side:k?1:-1})})}}
      else if(R2==='blender'){const b=blenderMesh(u,R.mixc[0],R.mixc[1]);b.position.set(-u*0.3,0,-u*0.08);g.add(b);slot.dev.push({kind:'blend',m:b,src:0})}
      else if(R2==='shaker'){const sh=new THREE.Group();const c=mesh(new THREE.CylinderGeometry(u*0.08,u*0.09,u*0.32,20),m3('#d5dbdf',{metalness:0.85,roughness:0.2}));c.position.y=u*0.16;sh.add(c);const cp2=mesh(new THREE.CylinderGeometry(u*0.05,u*0.08,u*0.08,20),m3('#d5dbdf',{metalness:0.85,roughness:0.2}));cp2.position.y=u*0.36;sh.add(cp2);sh.position.set(-u*0.3,0,-u*0.05);g.add(sh);slot.dev.push({kind:'shake',m:sh,src:0})}
      else if(R2==='whisk'){const w2=new THREE.Group();const hd=mesh(new THREE.CylinderGeometry(u*0.015,u*0.015,u*0.16,8),mc('#d8c090'));hd.position.y=u*0.08;w2.add(hd);for(let k=0;k<16;k++){const t=mesh(new THREE.BoxGeometry(u*0.004,u*0.12,u*0.004),mc('#e8d8a8'),false);const a=k/16*TAU;t.position.set(Math.cos(a)*u*0.03,-u*0.04,Math.sin(a)*u*0.03);t.rotation.set(Math.sin(a)*0.25,0,-Math.cos(a)*0.25);w2.add(t)}w2.position.set(-u*0.3,u*0.12,-u*0.05);g.add(w2);slot.whisk=w2;slot.dev.push({kind:'whisk',m:w2,src:0})}
      else if(R2==='fridge'){const fr=fridgeMesh(u);fr.position.set(-u*0.02,0,-u*0.48);g.add(fr);slot.fridge=fr;soft.forEach((sid,k)=>{const b=softBottle(sid,u*0.42);const bx=(k-(soft.length-1)/2)*u*0.125;b.position.set(bx-u*0.02,u*0.145,-u*0.45);g.add(b);slot.dev.push({kind:'pick',m:b,sid,src:0,hy:u*0.15,home:b.position.clone()})})}
      else if(R2==='ramune'){slot.dev.push({kind:'marble',src:0})}
      else if(R2==='coconut'){slot.dev.push({kind:'coconut',src:0})}
      slot.dev.forEach(d=>{d.hsx=undefined;const v=d.m?d.m.position.clone().add(g.position):new THREE.Vector3(p.x+u*0.1,st.top+u*0.35,p.z);if(d.kind==='drip')v.set(p.x+u*0.1,st.top+u*0.35,p.z);v.y+=d.kind==='tap'?0:d.hy!=null?d.hy:u*0.18;const sp=kProj(v,seg);d.sx=sp.x;d.sy=sp.y;d.hsx=d.sx;d.hsy=d.sy});
      return slot});
    st.stream=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,8),m3('#888',{roughness:0.2}));st.stream.visible=false;st.root.add(st.stream);st.cur=null},
  start(st,o,s){let i=st.slots.findIndex(q=>q.id===s.drink||(q.list&&q.list.includes(s.drink)));st.want=s.drink;st.si=i<0?0:i;const sl=st.slots[st.si],R=sl.R,u=st.u;
    if(sl.list){sl.dev=sl.dev.filter(d=>d.kind==='pick');sl.dev.forEach(d=>{d.m.position.copy(d.home);d.m.rotation.set(0,0,0);d.ang=0;d.baseY=undefined;d.m.visible=true;d.sx=d.hsx;d.sy=d.hsy;if(d.m.userData.cap)d.m.userData.cap.visible=true})}
    st.cup={level:0,foam:0,col:'#888888',vol:[0,0],spill:0,blend:0,shake:0,whisk:0,stage:0,cut:0,straw:0,pop:0,wrong:false,pour:null,dev:null};
    if(st.glass){st.root.remove(st.glass);disposeTree(st.glass);st.glass=null}
    if(R.glass==='bottle'||R.glass==='coconut'){const gg=new THREE.Group();if(R.glass==='bottle'){const prof=[[0,0],[0.08,0],[0.085,0.25],[0.05,0.32],[0.035,0.36],[0.045,0.4],[0.03,0.48],[0,0.48]].map(([r,h])=>new THREE.Vector2(r*u,h*u));const b=new THREE.Mesh(new THREE.LatheGeometry(prof,24),new THREE.MeshStandardMaterial({color:0x8ad0f8,transparent:true,opacity:0.6,roughness:0.05}));gg.add(b);const l=mesh(new THREE.CylinderGeometry(u*0.075,u*0.075,u*0.22,20),m3('#e0f4ff',{transparent:true,opacity:0.7}));l.position.y=u*0.12;gg.add(l);const mb=mesh(new THREE.SphereGeometry(u*0.03,12,8),new THREE.MeshStandardMaterial({color:0xd8f0ff,roughness:0.05,metalness:0.2}));mb.position.y=u*0.44;gg.add(mb);gg.userData.mb=mb}
      else{const c=mesh(new THREE.SphereGeometry(u*0.17,20,14),m3('#6aa83a',{roughness:0.6}));c.scale.set(1,1.15,1);c.position.y=u*0.18;gg.add(c);const top=mesh(new THREE.CylinderGeometry(u*0.06,u*0.12,u*0.06,16),m3('#e8f0d8'));top.position.y=u*0.37;gg.add(top);gg.userData.top=top;const straw=mesh(new THREE.CylinderGeometry(u*0.012,u*0.012,u*0.3,8),mc('#e8401e'));straw.position.set(u*0.02,u*0.48,0);straw.rotation.z=-0.2;straw.visible=false;gg.add(straw);gg.userData.straw=straw}
      gg.position.set(sl.p.x+u*0.12,st.top,sl.p.z+u*0.05);st.root.add(gg);st.glass=gg;return}
    const gm=glassMesh(R.glass,u*(R.glass==='tall'||R.glass==='short'||R.glass==='wine'?0.9:R.glass==='tulip'?1.15:1.3));gm.userData.ice.visible=!!R.ice;gm.position.set(sl.p.x+u*0.1,st.top,sl.p.z+u*0.06);st.root.add(gm);st.glass=gm;
    if(R.how==='whisk'){st.cup.level=0.8;st.cup.col='#7ab83a';st.cup.vol=[1,0]}
    if(R.how==='phin'&&sl.phin){sl.phin.visible=false}},
  clear(st){if(st.glass){st.root.remove(st.glass);disposeTree(st.glass);st.glass=null}st.want=null;st.cup=null;st.stream.visible=false;st.slots.forEach(s=>{if(s.phin)s.phin.visible=false})},
  devAt(st,p){const sl=st.slots[st.si];if(!sl)return null;let best=null,bd=95;for(const d of sl.dev){if(d.sx==null)continue;const dd=Math.hypot(p.x-d.sx,(p.y-d.sy)*0.8);if(dd<bd){bd=dd;best=d}}return best},
  update(st,dt){const c=st.cup;if(!st.occ||!c)return;const sl=st.slots[st.si],R=sl.R,u=st.u;const rate=0.32*(hasU('zapf')?1.3:1);
    if(c.pour&&!c.spill){const d=c.pour;if(d.kind==='blend'){if(c.blend<1){c.blend=Math.min(1,c.blend+dt*0.45);if(Math.random()<dt*8)nz(0.1,0.15,600,1)}else{c.level+=rate*dt;c.col=mix(R.mixc[0],R.mixc[1],0.45);c.vol[0]+=rate*dt}}
      else if(d.kind==='shake'){if(c.shake>=1){c.level+=rate*dt;c.col='#a87a4a';c.vol[0]+=rate*dt}}
      else if(d.kind==='whisk'){}
      else{const P=R.parts,col=P?P[d.src][1]:DRINK[sl.list?st.want:sl.id].c;c.vol[d.src]+=rate*dt*(d.kind==='drip'?0.45:1);c.level=c.vol[0]+c.vol[1];
        if(P){const tot=c.vol[0]+c.vol[1];c.col=R.layer?(d.src===0||c.vol[1]<0.02?P[0][1]:mix(P[0][1],P[1][1],clamp(c.vol[1]/tot*0.5,0,0.5))):mix(P[0][1],P[1][1],clamp(c.vol[1]/Math.max(0.001,tot),0,1))}else c.col=col;if(sl.id==='cay'&&P){const f=c.vol[0]/Math.max(0.001,c.vol[0]+c.vol[1]);c.col=mix('#f4f8fb','#7a1a08',clamp(f*2.4,0,1))}}
      if(sl.list&&c.level>0.05&&!['sojamilch','joghurtlimo','gruenflasche','nuocsam','liangcha','mineral','maden'].includes(st.want))c.foam=Math.min(0.06,c.foam+dt*0.1);
      if(R.foam&&c.level>0.05)c.foam=Math.min(R.how==='jug'?0.05:0.1,c.foam+dt*0.08);
      st.pourT=(st.pourT||0)-dt;if(st.pourT<=0){sfx.pour();st.pourT=0.15}
      if(c.level+c.foam>1.04){c.spill=0.01;c.pour=null;sfx.bad();vib(60);toast('Übergelaufen!','#ffb3a8')}}
    if(c.spill){c.spill+=dt;if(c.spill>1.2){const w=st.want;st.st.start(st,byId(st.occ.oid),{drink:w})}}
    if(R.how==='ramune'&&c.pop>=1&&!c.done){c.done=1;setTimeout(()=>{if(st.cup&&st.cup.done)ST.drinks.finish(st)},500)}
    if(R.how==='coconut'&&c.straw&&!c.done){c.done=1;setTimeout(()=>{if(st.cup&&st.cup.done)ST.drinks.finish(st)},500)}},
  sync(st,t){const c=st.cup;st.stream.visible=false;st.slots.forEach(sl=>{sl.dev.forEach(d=>{if(!d.m)return;const act=c&&c.pour===d&&!c.spill;if(d.kind==='pour'){const tgt=act?-1.05:0;d.ang=lerp(d.ang||0,tgt,0.25);d.m.rotation.z=d.ang*(d.side===1?-1:1);d.m.position.y=(d.baseY!=null?d.baseY:(d.baseY=d.m.position.y))+Math.abs(d.ang)*st.u*0.18}if(d.kind==='tap')d.m.rotation.x=act?0.6:0;if(d.kind==='blend'){const fr=d.m.userData.fr;fr.visible=!(c&&c.blend>0.3);d.m.userData.ct.material.color.set(c&&c.blend>0?mix(sl.R.mixc[0],sl.R.mixc[1],0.45):sl.R.mixc[0]);d.m.userData.jar.rotation.z=act&&c.blend>=1?-1.1:0;d.m.userData.jar.position.x=act&&c.blend>=1?st.u*0.2:0;d.m.userData.jar.position.y=act&&c.blend>=1?st.u*0.45:st.u*0.14}if(d.kind==='shake'){d.m.position.y=Math.sin(t*30)*st.u*0.04*((c&&c.shakeT>0)?1:0);d.m.rotation.z=act&&c.shake>=1?-1.2:0;d.m.position.x=act&&c.shake>=1?-st.u*0.05:-st.u*0.3}})});
    if(!st.occ||!c||!st.glass)return;const sl=st.slots[st.si],R=sl.R;
    if(R.how==='ramune'){const mb=st.glass.userData.mb;if(mb)mb.position.y=st.u*(0.44-0.1*clamp(c.pop,0,1));return}
    if(R.how==='coconut'){st.glass.userData.top.visible=c.cut<1;st.glass.userData.straw.visible=!!c.straw;return}
    if(R.how==='phin'&&sl.phin){sl.phin.visible=c.vol[0]>0.15;sl.phin.position.set(st.glass.position.x-sl.g.position.x,st.glass.position.y+st.u*0.32,st.glass.position.z-sl.g.position.z)}
    if(R.how==='whisk'&&sl.whisk){const w2=sl.whisk;if(PTR.down&&PTR.data===st){w2.position.set(st.glass.position.x-sl.g.position.x+Math.sin(t*25)*st.u*0.06,st.u*0.16,st.glass.position.z-sl.g.position.z)}else w2.position.set(-st.u*0.3,st.u*0.12,-st.u*0.05);c.foam=0.25*clamp(c.whisk,0,1)}
    glassFill(st.glass,c.level,c.col,c.foam,R.layer&&c.vol[1]>0.02?'l':'');
    if(c.pour&&!c.spill&&c.pour.kind!=='blend'&&c.pour.kind!=='shake'&&c.pour.kind!=='whisk'||(c.pour&&c.pour.kind==='blend'&&c.blend>=1)||(c.pour&&c.pour.kind==='shake'&&c.shake>=1)){const gp=st.glass.position,top=st.top+st.u*0.75;const y1=st.glass.position.y+st.u*0.3*clamp(c.level,0,1)+st.u*0.05;st.stream.visible=true;st.stream.material.color.set(c.col);st.stream.position.set(gp.x,(top+y1)/2,gp.z);st.stream.scale.set(st.u*0.015,Math.max(0.01,top-y1),st.u*0.015)}},
  hud(st){stepLab(st,136);const c=st.cup;if(!c)return;const sl=st.slots[st.si],R=sl.R,x=sl.x;
    let hint='';const P=R.parts;
    if(R.how==='fridge')hint=!c.picked?'Richtiges Getränk aus dem Kühlschrank tippen: '+DRINK[st.want].n:'Flasche gedrückt halten = ins Glas einschenken';else if(R.how==='tap')hint='Zapfhahn gedrückt halten – bis zur Linie';else if(R.how==='bottle'||R.how==='jug'||R.how==='teapot')hint=HOWN[R.how]+' gedrückt halten = einschenken';
    else if(R.how==='cay')hint=c.vol[0]<0.05?'1. Obere Kanne halten: starker Tee (ca. ein Drittel)':'2. Untere Kanne halten: mit heißem Wasser auffüllen';
    else if(R.how==='two'||R.how==='phin')hint=c.vol[0]<0.05?'1. '+P[0][0]+' einschenken':'2. '+P[1][0]+(R.how==='phin'?' – Phin halten, Kaffee tropft':' dazugießen');
    else if(R.how==='blender')hint=c.blend<1?'Mixer gedrückt halten = mixen':'Halten = ins Glas gießen';
    else if(R.how==='shaker')hint=c.shake<1?'Shaker auf und ab wischen = schütteln':'Shaker halten = ins Glas gießen';
    else if(R.how==='whisk')hint='Schnell hin und her wischen = schaumig schlagen';
    else if(R.how==='ramune')hint='Nach unten wischen = Murmel reindrücken';else if(R.how==='coconut')hint=c.cut<1?'Nach unten wischen = Kokosnuss aufschlagen':'Tippen = Strohhalm rein';
    pill(hint,640,652,16,'#fff');
    // Fortschritte
    if(R.how==='blender'&&c.blend<1)bar(x,250,c.blend,'Mixen');if(R.how==='shaker'&&c.shake<1)bar(x,250,c.shake,'Schütteln');if(R.how==='whisk')bar(x,250,c.whisk,'Schaum');if(R.how==='ramune')bar(x,250,c.pop,'Murmel');
    if(['tap','bottle','jug','teapot','cay','two','phin','blender','shaker','fridge'].includes(R.how)&&(R.how!=='fridge'||c.picked)){const G=GLASS[R.glass];const gx=x+175,gy=300,gh=220;rr(gx-14,gy-6,28,gh+12,10);fillC('rgba(25,14,6,.7)');const b0=G.band[0],b1=G.band[1];rr(gx-9,gy+gh*(1-b1),18,gh*(b1-b0),6);fillC('rgba(61,220,106,.6)');
      if(P&&R.how!=='blender'){const f=P[0][2];ctx.fillStyle='#ffd23f';ctx.fillRect(gx-12,gy+gh*(1-f)-2,24,4);txt(R.how==='cay'?'Tee':'1',gx+26,gy+gh*(1-f),11,'#ffd23f','left',800)}
      rr(gx-8,gy+gh*(1-clamp(c.level,0,1)),16,gh*clamp(c.level,0,1),5);fillC(c.col);if(c.foam>0.01){ctx.fillStyle='#fbf6ea';ctx.fillRect(gx-8,gy+gh*(1-clamp(c.level+c.foam,0,1)),16,gh*c.foam)}}
    if(c.level>0.05&&!c.spill&&R.how!=='ramune'&&R.how!=='coconut')okBubble(st,x+175,580);trashBubble(st,x-175,580);
    // Geräte-Hinweise
    sl.dev.forEach(d=>{if(d.lab&&d.sx!=null)pill(d.lab,d.sx+(d.lox||0),d.sy+(d.loy!=null?d.loy:-95),14,'#fff')})},
  idle(st){},
  down(st,p){if(!st.occ){for(let i=0;i<st.slots.length;i++)if(inR(p,st.slots[i].x-110,180,220,440)){autoStart(st);return true}return false}
    const c=st.cup;if(!c||c.spill)return true;const sl=st.slots[st.si],R=sl.R;PTR.data=st;st.g={sy:p.y,sx:p.x,dir:0,acc:0};
    if(R.how==='ramune'||R.how==='coconut'){if(R.how==='coconut'&&c.cut>=1&&!c.straw){c.straw=1;sfx.pop()}return true}
    if(R.how==='shaker'&&c.shake<1)return true;if(R.how==='whisk')return true;
    const d=ST.drinks.devAt(st,p);if(!d){if(Math.abs(p.x-sl.x)>150){const j=st.slots.findIndex(q=>Math.abs(p.x-q.x)<110);if(j>=0&&j!==st.si)toast('Bestellt ist '+DRINK[st.want].n+'!','#ffd23f')}return true}
    if(d.kind==='pick'){if(c.picked)return true;if(d.sid!==st.want){toast('Falsch – bestellt ist '+DRINK[st.want].n,'#ffb3a8');sfx.bad();vib(30);return true}
      c.picked=1;const u=st.u;d.m.position.set(-u*0.3,0,-u*0.02);if(d.m.userData.cap)d.m.userData.cap.visible=false;sfx.pop();nz(0.25,0.25,5000,0.6);const v=d.m.position.clone().add(sl.g.position);v.y+=u*0.2;const sp=kProj(v,st.seg);sl.dev.push({kind:'pour',m:d.m,src:0,spoutUp:u*0.4,sx:sp.x,sy:sp.y,tmp:1});d.sx=null;return true}
    if(R.parts&&R.how!=='blender'){if(d.src===1&&c.vol[0]<0.03){toast('Zuerst: '+R.parts[0][0],'#ffd23f');return true}}
    c.pour=d;return true},
  move(st,p){const c=st.cup;if(PTR.data!==st||!c)return;const sl=st.slots[st.si],R=sl.R,G=st.g;const dy=p.y-PTR.ly,dx=p.x-PTR.lx;
    if(R.how==='shaker'&&c.shake<1){const d=Math.sign(dy);G.acc+=Math.abs(dy);if(d&&G.dir&&d!==G.dir&&G.acc>40){c.shake=Math.min(1,c.shake+0.12);c.shakeT=0.3;G.acc=0;sfx.shake()}if(d)G.dir=d}
    if(R.how==='whisk'){const d=Math.sign(dx);G.acc+=Math.abs(dx);if(d&&G.dir&&d!==G.dir&&G.acc>30){c.whisk=Math.min(1,c.whisk+0.07);G.acc=0;nz(0.06,0.12,3000,2)}if(d)G.dir=d;if(c.whisk>=1&&!c.done){c.done=1;setTimeout(()=>{if(st.cup&&st.cup.done)ST.drinks.finish(st)},400)}}
    if(R.how==='ramune'&&p.y-G.sy>60&&c.pop<1){c.pop=1;sfx.pop();nz(0.3,0.2,4000,0.5)}
    if(R.how==='coconut'&&p.y-G.sy>80&&c.cut<1){c.cut=1;sfx.cut();K.shake=0.5}},
  up(st){if(st.cup)st.cup.pour=null;if(st.cup)st.cup.shakeT=0},
  finish(st){const c=st.cup,sl=st.slots[st.si],R=sl.R,G=GLASS[R.glass];let q=1,t='Perfekt!';
    if(R.how==='ramune'){q=c.pop>=1?1:0.3}else if(R.how==='coconut'){q=c.straw?1:0.3}else if(R.how==='whisk'){q=0.4+0.6*c.whisk;t=c.whisk>=1?'Perfekt!':'Zu wenig Schaum'}
    else{const L=c.level+c.foam*0.5;if(L<G.band[0]-0.2){q=0.35;t='Viel zu wenig'}else if(L<G.band[0]){q=0.7;t='Etwas wenig'}else if(L>G.band[1]+0.05){q=0.6;t='Zu voll'}
      if(R.parts&&R.how!=='blender'){const f=c.vol[0]/Math.max(0.001,c.vol[0]+c.vol[1]),tf=R.parts[0][2]/R.parts[1][2];if(Math.abs(f-tf)>0.15){q*=0.65;t=sl.id==='cay'?(f>tf?'Tee zu stark':'Tee zu schwach'):'Mischung stimmt nicht'}}
      if(R.how==='blender'&&c.blend<1){q*=0.5;t='Nicht fertig gemixt'}if(R.how==='shaker'&&c.shake<1){q*=0.5;t='Zu wenig geschüttelt'}}
    SH.drinksN++;stepDone(st,q,t,640,300)}
};
function bar(x,y,v,lab){rr(x-90,y-12,180,24,12);fillC('rgba(25,14,6,.75)');rr(x-85,y-7,170*clamp(v,0,1),14,7);fillC(v>=1?'#3ddc6a':'#59c7ff');txt(lab,x,y+1,12,'#fff','center',800)}
/* Serviertes Getränk (Ausgabe, Tisch, Icons) */
function drinkModel(id,u){u=u||1;const D=DRINK[id]||{c:'#888'},R=DRK[id]||{glass:'tall'};
  if(R.glass==='bottle'){const g=new THREE.Group();const b=bottleMesh(u*0.9,'#8ad0f8','#e0f4ff');g.add(b);return g}
  if(R.glass==='coconut'){const g=new THREE.Group();const c=mesh(new THREE.SphereGeometry(u*0.18,18,12),m3('#6aa83a'));c.scale.set(1,1.1,1);c.position.y=u*0.19;g.add(c);const s=mesh(new THREE.CylinderGeometry(u*0.012,u*0.012,u*0.3,8),mc('#e8401e'));s.position.set(u*0.02,u*0.45,0);s.rotation.z=-0.2;g.add(s);return g}
  const g=glassMesh(R.glass,u*(R.glass==='tall'||R.glass==='short'||R.glass==='wine'?1:1.4));g.userData.ice.visible=!!R.ice;const col=R.parts?(R.layer?R.parts[0][1]:(id==='cay'?'#a8300e':mix(R.parts[0][1],R.parts[1][1],0.5))):D.c;glassFill(g,0.88,id==='cay'?'#a8300e':id==='caphe'?'#4a2a14':col,R.foam?(R.how==='whisk'?0.25:0.08):0,'');
  if(R.layer){const top=new THREE.Mesh(new THREE.CylinderGeometry(u*0.18,u*0.18,u*0.1,24),m3(R.parts[1][1],{transparent:true,opacity:0.85}));top.position.y=u*0.5;if(R.glass==='short'){top.scale.set(0.9,1,0.9);top.position.y=u*0.06}g.add(top)}
  if(R.glass==='tall'){const st=mesh(new THREE.CylinderGeometry(u*0.012,u*0.012,u*0.6,6),mc('#e8401e'));st.position.set(u*0.07,u*0.55,0);st.rotation.z=-0.2;g.add(st)}
  return g}
Object.keys(SOFT_BC).forEach(k=>{if(!DRK[k])DRK[k]={how:'fridge',glass:'tall',ice:k==='sojamilch'||k==='joghurtlimo'?0:1}});
