'use strict';
/* ===== Zutaten realistisch darstellen (Symbole & Vorrat) =====
   Statt Kugeln: Soßen im Schälchen, Reis in der Holzschale, Gewürze als Häufchen,
   Nudeln, Fleisch auf Metzgerpapier, Brot und Teig auf dem Brett. */
const ID_THIN=new Set(['soja','fischsosse','essig','oel','rotwein','milch','kaffee','bruehe','dashi','sirup','honig','ghee','ei_v','tempurateig','bierteig','eimasse','kokos','sahne','marinade','teriyaki','tare','karamell','austern']);
const ID_THICK=new Set(['tomsauce','bechamel','joghurt','sauerrahm','bbq','mayo','ketchup','senf','salsa','sosse','currysosse','schoko','tzatziki','guac','pesto','hummus','hoisin','suesssauer','chilisosse','curryg','curryr','massaman','vindaloo','tandoori','masala','mole','raita','aioli','dip','erdnusssosse','tamarind','ragu','tadka','apfelmus','preisel','kren','apfelkren','pueree','mascarpone','creme','miso','pate','fuellung','roester']);
const ID_POWDER=new Set(['gewuerz','currypulver','paprikapulver','zimt','zucker','staubzucker','kakao','sesam','roestreis','mehl','broesel','panko','staerke','kurkuma','safran','tikka','kmehl','weizen']);
const ID_SPOON={tikka:1,tandoori:1};
function dBowl(u,kind){const g=new THREE.Group(),r=u*0.42,h=u*0.2;
  const mat=kind==='wood'?fmat('dbw',{map:woodTex('#c8925a','#9a6a3a',[1,1]),roughness:0.7,side:THREE.DoubleSide}):kind==='glass'?fmat('dbg',{color:'#e8f2f6',transparent:true,opacity:0.35,roughness:0.05,side:THREE.DoubleSide,depthWrite:false}):fmat('dbc',{color:'#35566a',roughness:0.3,side:THREE.DoubleSide});
  g.add(latheMesh([[0,0],[r*0.55,0],[r*0.6,u*0.02],[r*0.92,h*0.55],[r,h],[r*0.95,h*1.02],[r*0.86,h*0.6],[r*0.55,u*0.04],[0,u*0.04]],mat,40));
  g.userData.top=h*0.82;g.userData.r=r*0.9;return g}
function dBoard(u,kind){const g=new THREE.Group();let m;
  if(kind==='paper'){m=mesh(new THREE.BoxGeometry(u*0.95,u*0.006,u*0.8),fmat('butcher',{color:'#efe4d0',roughness:0.95}));m.position.y=u*0.003;g.add(m);g.userData.top=u*0.006}
  else{m=mesh(new THREE.BoxGeometry(u*0.95,u*0.05,u*0.7),fmat('dbrd',{map:woodTex('#d8a86a','#b07a42',[2,1]),roughness:0.7}));m.position.y=u*0.025;g.add(m);g.userData.top=u*0.05}
  return g}
function texPowder(col){return ftex('pow'+col,128,128,(x,w,h)=>{const r=R1(21);x.fillStyle=col;x.fillRect(0,0,w,h);speck(x,w,h,[mix(col,'#ffffff',0.25),mix(col,'#000000',0.18)],600,0.6,1.8,r)})}
function texMince(col){return ftex('mince'+col,256,256,(x,w,h)=>{const r=R1(23);x.fillStyle=col;x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.strokeStyle=[mix(col,'#ffffff',0.35),mix(col,'#400000',0.3),mix(col,'#ffd0c0',0.5)][i%3];x.lineWidth=1.5+r()*2;const a=r()*TAU,px=r()*w,py=r()*h;x.beginPath();x.arc(px,py,2+r()*3,a,a+2.5);x.stroke()}})}
function inBowl(u,kind,fill){const g=dBowl(u,kind);const f=fill(g.userData.r,g.userData.top);g.add(f);return g}
function liquidFill(col,glossK){return(r,y)=>{const m=mesh(new THREE.CircleGeometry(r*0.98,36),fm({map:texSauce(col,glossK),roughness:0.06,metalness:0.05}),false);m.rotation.x=-PI/2;m.position.y=y*0.95;return m}}
function moundFill(mat,hk,seed){return(r,y)=>{const m=lump(r*0.98,hk,mat,seed||3,1);m.position.y=y*0.7;return m}}
function piecesFill(cols,sz,n,shape,seed){return(r,y)=>{const g=new THREE.Group(),rn=R1(seed||5);const base=lump(r*0.95,0.25,fm({color:mix(cols[0],'#000000',0.25)}),seed||5,1);base.position.y=y*0.6;g.add(base);
  for(let i=0;i<n;i++){const c=cols[i%cols.length];let m;if(shape==='kidney'){m=mesh(new THREE.CapsuleGeometry(sz*0.45,sz*0.7,4,8),fmat('pc'+c,{color:c,roughness:0.35}));m.rotation.set(rn()*3,rn()*3,PI/2)}else if(shape==='lentil'){m=mesh(new THREE.CylinderGeometry(sz*0.6,sz*0.6,sz*0.35,10),fmat('pc'+c,{color:c,roughness:0.5}));m.rotation.set(rn()*0.8,0,rn()*0.8)}else if(shape==='olive'){m=mesh(new THREE.SphereGeometry(sz,12,8),fmat('pc'+c,{color:c,roughness:0.2}));m.scale.set(1,0.8,0.8);m.rotation.y=rn()*3}else if(shape==='nut'){m=mesh(new THREE.SphereGeometry(sz,8,6),fmat('pc'+c,{color:c,roughness:0.6}));m.scale.set(1.2,0.6,0.8);m.rotation.set(rn()*3,rn()*3,0)}else{m=mesh(new THREE.SphereGeometry(sz,10,8),fmat('pc'+c,{color:c,roughness:0.45}))}
    const a=rn()*TAU,d=Math.sqrt(rn())*r*0.82;m.position.set(Math.cos(a)*d,y*0.7+r*0.25*(1-d/r)+rn()*sz,Math.sin(a)*d);g.add(m)}return g}}
function nestFill(col,thick,n,flat){return(r,y)=>{const g=noodleNest(r*0.95,col,n||22,thick,7,r*0.35);if(flat)g.scale.y=0.6;g.position.y=y*0.55;return g}}
function riceFill(tint){return(r,y)=>{const m=lump(r*0.98,0.38,fm({map:tint?texCrust(tint):texRice(),roughness:0.9}),5,1);m.position.y=y*0.65;return m}}
function rawMeat(id,u){const I=ING[id]||{},c=I.fl||I.c||'#c8584a';return c}
function pieceGroup(n,mk,spread,seed){const g=new THREE.Group(),rn=R1(seed||9);for(let i=0;i<n;i++){const m=mk(i,rn);const a=i/n*TAU+rn()*0.5,d=spread*(0.35+rn()*0.6);m.position.x+=Math.cos(a)*d;m.position.z+=Math.sin(a)*d;g.add(m)}return g}
function sheetStack(u,mk,n){const g=dBoard(u);let y=g.userData.top;for(let i=0;i<n;i++){const m=mk(i);m.position.y=y+u*0.006;m.rotation.y=i*0.25;g.add(m);y+=u*0.012}return g}
function doughBall(u,col,flat){const g=dBoard(u);const m=mesh(new THREE.SphereGeometry(u*0.28,40,24,0,TAU,0,PI/2),fm({map:texPowder(col),roughness:0.8}));m.scale.y=flat?0.45:0.62;m.position.y=g.userData.top;g.add(m);g.add(Object.assign(bitsMesh(60,u*0.4,['#fbf8f0','#f2ece0'],u*0.01,4,g.userData.top),{}));return g}

function ingDisplay(id,u){u=u||1;const I=ING[id]||{},c=I.fl||I.c||ingC(id);let g;
  /* --- Flüssiges & Soßen --- */
  if(id==='milch'){g=new THREE.Group();const gl=new THREE.Mesh(new THREE.CylinderGeometry(u*0.2,u*0.17,u*0.55,28,1,true),new THREE.MeshStandardMaterial({color:0xe8f2f8,transparent:true,opacity:0.3,side:THREE.DoubleSide,depthWrite:false}));gl.position.y=u*0.275;g.add(gl);const mk=mesh(new THREE.CylinderGeometry(u*0.19,u*0.165,u*0.45,28),fm({color:'#fbfbf8',roughness:0.3}));mk.position.y=u*0.235;g.add(mk);return g}
  if(id==='kaffee'){g=new THREE.Group();const cup=latheMesh([[0,0],[u*0.18,0],[u*0.26,u*0.3],[u*0.24,u*0.3],[u*0.16,u*0.03],[0,u*0.03]],fm({color:'#f6f4ee',roughness:0.25,side:THREE.DoubleSide}),32);g.add(cup);const s=mesh(new THREE.CircleGeometry(u*0.235,28),fm({color:'#3a2010',roughness:0.1}),false);s.rotation.x=-PI/2;s.position.y=u*0.27;g.add(s);const h=mesh(new THREE.TorusGeometry(u*0.08,u*0.022,8,16,PI*1.3),fm({color:'#f6f4ee'}));h.position.set(u*0.28,u*0.17,0);h.rotation.z=-PI*0.65;g.add(h);return g}
  if(id==='oel'||id==='essig'||id==='rotwein'||id==='soja'||id==='fischsosse'||id==='sirup'||id==='honig'){g=new THREE.Group();const col=id==='oel'?'#d8b030':id==='essig'?'#c89a7a':id==='honig'?'#e8a018':id==='sirup'?'#a85a18':c;
    const b=latheMesh([[0,0],[u*0.16,0],[u*0.17,u*0.04],[u*0.17,u*0.36],[u*0.07,u*0.48],[u*0.06,u*0.6],[0,u*0.6]],new THREE.MeshStandardMaterial({color:new THREE.Color(col),transparent:true,opacity:0.75,roughness:0.05}),28);g.add(b);
    const cap=mesh(new THREE.CylinderGeometry(u*0.065,u*0.065,u*0.07,16),fm({color:id==='soja'||id==='fischsosse'?'#c8201a':id==='honig'?'#e8c040':'#2a2a2a'}));cap.position.y=u*0.63;g.add(cap);
    const lab=mesh(new THREE.CylinderGeometry(u*0.172,u*0.172,u*0.14,28,1,true),fm({color:'#f6efe0',roughness:0.8}));lab.position.y=u*0.2;g.add(lab);return g}
  if(id==='butter'||id==='ghee'&&false){g=dBoard(u,'paper');const b=mesh(new THREE.BoxGeometry(u*0.5,u*0.18,u*0.28),fm({color:'#f8e08a',roughness:0.35}));b.position.y=g.userData.top+u*0.09;g.add(b);return g}
  if(ID_THIN.has(id)){const col=id==='ei_v'||id==='eimasse'?'#f8c840':id==='tempurateig'||id==='bierteig'?'#f2e2b0':id==='kokos'||id==='sahne'?'#fbf8ee':id==='bruehe'?'#d8a050':id==='dashi'?'#e0b468':id==='ghee'?'#f0c040':c;
    return inBowl(u,'cer',liquidFill(col,id==='bruehe'||id==='ghee'?'oil':''))}
  if(id==='wasabi'){g=new THREE.Group();const d=mesh(new THREE.CylinderGeometry(u*0.3,u*0.26,u*0.04,24),fm({color:'#35566a',roughness:0.3}));d.position.y=u*0.02;g.add(d);const m=lump(u*0.11,0.9,fm({map:texSauce('#8ac04a'),roughness:0.6}),2,1);m.position.y=u*0.04;g.add(m);return g}
  if(ID_THICK.has(id)||(SAUCE.has(id)&&!ID_POWDER.has(id))){const col=id==='mascarpone'||id==='creme'?'#fbf4e0':id==='pueree'?'#f6e6b0':id==='kren'||id==='apfelkren'?'#f4f0e0':id==='bechamel'?'#f6eed6':c;
    const k=id==='pesto'||id==='guac'||id==='tzatziki'||id==='raita'?'herb':(id==='curryr'||id==='curryg'||id==='massaman'||id==='vindaloo'||id==='masala'||id==='tadka'||id==='chilisosse')?'oil':'';
    g=inBowl(u,'cer',moundFill(fm({map:texSauce(col,k),roughness:0.22}),0.22,hashS(id)%40));
    if(id==='tzatziki'||id==='hummus'){const o=drizzle(u*0.14,id==='hummus'?'#c8a020':'#a8b850',4,g.userData.top*0.95+u*0.03);g.add(o)}
    if(id==='hummus'||id==='raita'){g.add(bitsMesh(10,u*0.1,['#c84020','#3a8a2a'],u*0.014,3,g.userData.top+u*0.02))}
    return g}
  /* --- Pulver, Körner --- */
  if(id==='safran'){g=new THREE.Group();const d=mesh(new THREE.CylinderGeometry(u*0.3,u*0.26,u*0.04,24),fm({color:'#f6f4ee',roughness:0.3}));d.position.y=u*0.02;g.add(d);for(let i=0;i<14;i++){const t=mesh(new THREE.CylinderGeometry(u*0.008,u*0.012,u*0.16,5),fmat('saf',{color:'#d8381a'}));t.position.set(SEED[i*3][0]*u*0.12,u*0.05,SEED[i*3][1]*u*0.12);t.rotation.set(PI/2,0,SEED[i*5][0]*3);g.add(t)}return g}
  if(id==='sesam'){return inBowl(u,'wood',piecesFill(['#f2e4c0','#e8d4a8','#f8eed4'],u*0.018,180,'nut',4))}
  if(ID_POWDER.has(id)){const col=id==='mehl'||id==='staerke'||id==='kmehl'||id==='weizen'?'#f8f4ea':id==='staubzucker'?'#ffffff':id==='zucker'?'#fbf8f2':id==='broesel'?'#d8a050':id==='panko'?'#f2dca0':id==='roestreis'?'#c8964a':c;
    g=inBowl(u,'wood',(r,y)=>{const m=lump(r*0.95,0.42,fm({map:texPowder(col),roughness:0.95}),hashS(id)%30,1);m.position.y=y*0.7;return m});
    if(id==='zucker'||id==='panko'||id==='broesel')g.add(bitsMesh(40,u*0.22,[mix(col,'#ffffff',0.3),mix(col,'#000000',0.1)],u*0.016,6,g.userData.top+u*0.05));return g}
  if(['reis','sushireis','klebreis','bruchreis'].includes(id))return inBowl(u,'wood',riceFill(id==='klebreis'?null:null));
  if(id==='bulgur')return inBowl(u,'wood',(r,y)=>{const m=lump(r*0.97,0.36,fm({map:texPowder('#d8b068'),roughness:0.9}),5,1);m.position.y=y*0.65;return m});
  if(id==='linsen')return inBowl(u,'wood',piecesFill(['#d8783a','#e08848','#c86a30'],u*0.03,110,'lentil',3));
  if(id==='kichererbsen')return inBowl(u,'wood',piecesFill(['#e8c890','#dcb878','#f0d4a0'],u*0.045,55,'',3));
  if(id==='erbsen')return inBowl(u,'cer',piecesFill(['#6ab83a','#5aa82e','#78c446'],u*0.038,70,'',4));
  if(id==='fava')return inBowl(u,'cer',piecesFill(['#8ab858','#7aa848'],u*0.05,40,'kidney',4));
  if(id==='bohnen')return inBowl(u,'cer',piecesFill(['#6a2418','#7a2c1c','#5a1e14'],u*0.04,60,'kidney',6));
  if(id==='erdnuss'||id==='nuesse')return inBowl(u,'wood',piecesFill(id==='erdnuss'?['#d8a868','#c89858']:['#b87a3a','#d8b07a','#8a5a2a'],u*0.045,45,'nut',7));
  if(id==='rosinen')return inBowl(u,'wood',piecesFill(['#5a2a3a','#6a3040','#4a2030'],u*0.028,80,'nut',8));
  if(id==='oliven')return inBowl(u,'cer',piecesFill(['#2a2a1a','#3a3420','#4a4428'],u*0.055,26,'olive',9));
  if(id==='kapern')return inBowl(u,'cer',piecesFill(['#6a7a38','#5a6a30'],u*0.028,60,'',9));
  if(id==='umeboshi')return inBowl(u,'cer',piecesFill(['#c8384a','#b02c40'],u*0.07,10,'olive',9));
  /* --- Kräuter, Blätter --- */
  if(['basilikum','salbei','spinat','salatblatt','kraeuter','minze'].includes(id)){g=dBoard(u);const col=id==='salbei'?'#8aa878':id==='spinat'?'#2e6a24':id==='salatblatt'?'#7ac04a':'#3a9a2a';const n=id==='salatblatt'?6:10;
    for(let i=0;i<n;i++){const a=i/n*TAU;const l=leafMesh(u*(id==='salatblatt'?0.42:0.26),col,0.3);l.position.set(Math.cos(a)*u*0.1,g.userData.top+u*0.01+i*0.004,Math.sin(a)*u*0.1);l.rotation.z=-a+PI/2;g.add(l)}return g}
  if(id==='schnittlauch'){g=dBoard(u);for(let i=0;i<24;i++){const t=mesh(new THREE.CylinderGeometry(u*0.008,u*0.008,u*0.7,5),fmat('chive',{color:'#3a8a2a'}));t.rotation.z=PI/2;t.rotation.y=(i-12)*0.012;t.position.set(0,g.userData.top+u*0.01+(i%3)*u*0.012,(i-12)*u*0.012);g.add(t)}return g}
  if(id==='gremolata')return inBowl(u,'cer',piecesFill(['#3a8a2a','#f2d040','#f8f0d8'],u*0.018,140,'',3));
  if(id==='wakame')return inBowl(u,'cer',(r,y)=>{const g2=noodleNest(r*0.9,'#2a5a2a',18,r*0.06,4,r*0.3);g2.position.y=y*0.6;return g2});
  if(id==='kraut'||id==='coleslaw')return inBowl(u,'cer',(r,y)=>{const g2=noodleNest(r*0.92,id==='kraut'?'#e8e8b8':'#f2eed0',36,r*0.03,5,r*0.35);g2.position.y=y*0.6;if(id==='coleslaw')g2.add(bitsMesh(30,r*0.7,['#f08a2a'],r*0.04,3,r*0.3));return g2});
  if(id==='sprossen')return inBowl(u,'cer',(r,y)=>{const g2=noodleNest(r*0.9,'#f6f2e0',30,r*0.025,6,r*0.35);g2.position.y=y*0.6;g2.add(bitsMesh(16,r*0.7,['#c8d870'],r*0.05,3,r*0.32));return g2});
  if(id==='roestzwiebel')return inBowl(u,'cer',(r,y)=>{const g2=noodleNest(r*0.9,'#b8702a',30,r*0.04,8,r*0.35);g2.position.y=y*0.6;return g2});
  if(id==='jalapeno')return inBowl(u,'cer',(r,y)=>{const g2=new THREE.Group();for(let i=0;i<10;i++){const m=ringMesh(r*0.17,'#4a9a2a');const s=mesh(new THREE.CircleGeometry(r*0.15,14),fmat('jalin',{color:'#c8e090'}),false);s.rotation.x=-PI/2;const q=grp(m,s);q.position.set(SEED[i*9][0]*r*0.55,y*0.7+i*0.006,SEED[i*9][1]*r*0.55);q.rotation.set(SEED[i*4][0]*0.4,0,SEED[i*4][1]*0.4);g2.add(q)}return g2});
  if(id==='gurken')return inBowl(u,'cer',piecesFill(['#6a7a2a','#5a6a24'],u*0.05,14,'kidney',3));
  if(id==='gari'){g=new THREE.Group();const d=mesh(new THREE.CylinderGeometry(u*0.3,u*0.26,u*0.04,24),fm({color:'#35566a',roughness:0.3}));d.position.y=u*0.02;g.add(d);for(let i=0;i<9;i++){const l=leafMesh(u*0.2,'#f4b8a8',0.2);l.position.set(SEED[i*5][0]*u*0.08,u*0.05+i*0.005,SEED[i*5][1]*u*0.08);l.rotation.z=i;g.add(l)}return g}
  if(id==='nori')return sheetStack(u,()=>mesh(new THREE.BoxGeometry(u*0.6,u*0.008,u*0.5),fmat('nori',{color:'#1c2a1c',roughness:0.7})),4);
  /* --- Nudeln --- */
  if(id==='spaghetti'){g=dBoard(u);for(let i=0;i<40;i++){const t=mesh(new THREE.CylinderGeometry(u*0.008,u*0.008,u*0.8,5),fmat('spag',{color:'#f2d488',roughness:0.4}));t.rotation.z=PI/2;t.rotation.y=(i-20)*0.008;t.position.set(0,g.userData.top+u*0.012+(i%4)*u*0.012,(i%10-5)*u*0.014);g.add(t)}const band=mesh(new THREE.CylinderGeometry(u*0.07,u*0.07,u*0.06,16,1,true),fm({color:'#3060b0',side:THREE.DoubleSide}));band.rotation.z=PI/2;band.position.y=g.userData.top+u*0.03;band.scale.set(1,1,1.1);g.add(band);return g}
  if(id==='penne'||id==='makkaroni')return inBowl(u,'cer',(r,y)=>pieceGroup(26,(i,rn)=>{const m=mesh(new THREE.CylinderGeometry(r*0.07,r*0.07,r*(id==='penne'?0.32:0.2),12,1,true),fmat('penne',{color:'#f2d070',roughness:0.4,side:THREE.DoubleSide}));m.position.y=y*0.7+rn()*r*0.2;m.rotation.set(rn()*3,rn()*3,PI/2);return m},r*0.7,11));
  if(id==='nudelplatte')return sheetStack(u,()=>slab(u*0.62,u*0.01,u*0.36,fm({color:'#f4dc90',roughness:0.45}),0.03),5);
  if(id==='gnocchi'||id==='knoedel')return inBowl(u,id==='knoedel'?'cer':'wood',(r,y)=>pieceGroup(id==='knoedel'?4:16,(i,rn)=>{const m=id==='knoedel'?mesh(new THREE.SphereGeometry(r*0.3,20,14),fm({map:texCrust('#f2e2b8'),roughness:0.7})):mesh(new THREE.CapsuleGeometry(r*0.08,r*0.1,6,10),fmat('gno',{map:texCrust('#f4e0a8'),roughness:0.7}));m.position.y=y*0.7+(id==='knoedel'?r*0.2:rn()*r*0.1);m.rotation.set(0,rn()*3,PI/2);return m},id==='knoedel'?r*0.35:r*0.6,12));
  if(id==='spaetzle')return inBowl(u,'cer',nestFill('#f6d670',u*0.03,34));
  const NOD={ramen:['#f2d88a',0.022],udon:['#f8f4e6',0.05],reisnudel:['#f8f6f0',0.02],glasnudel:['#eef2f2',0.012],mienudel:['#f2cc6a',0.02],breitnudel:['#f2d27a',0.04],nudeln:['#f2d27a',0.025]};
  if(NOD[id])return inBowl(u,'cer',(r,y)=>{const g2=noodleNest(r*0.92,NOD[id][0],26,u*NOD[id][1],3,r*0.35);g2.position.y=y*0.55;return g2});
  /* --- Fleisch & Fisch (roh, auf Metzgerpapier) --- */
  if(['hack','rindhack','lammhack','huhnhack'].includes(id)){g=dBoard(u,'paper');const col=id==='huhnhack'?'#f0b8a8':id==='lammhack'?'#c86858':'#c8584a';const m=lump(u*0.33,0.45,fm({map:texMince(col),roughness:0.6}),hashS(id)%20,1);m.position.y=g.userData.top;g.add(m);return g}
  if(id==='patty'){g=dBoard(u,'paper');for(let i=0;i<2;i++){const p=pattyMesh(u*0.2,u*0.05);p.material=[fm({map:texMince('#c8584a')}),fm({map:texMince('#c8584a')}),fm({map:texMince('#c8584a')})];p.position.set((i-0.5)*u*0.42,g.userData.top+u*0.025,0);g.add(p)}return g}
  if(id==='koefte'||id==='bifteki'){g=dBoard(u,'paper');for(let i=0;i<4;i++){const m=lump(u*0.11,0.5,fm({map:texMince('#c05a48'),roughness:0.6}),i+2,1);m.scale.set(1.4,1,1);m.position.set(((i%2)-0.5)*u*0.32,g.userData.top,(Math.floor(i/2)-0.5)*u*0.26);g.add(m)}return g}
  if(id==='adana'){g=dBoard(u);const k=mesh(new THREE.CapsuleGeometry(u*0.06,u*0.55,8,16),fm({map:texMince('#c05a48'),roughness:0.6}));k.rotation.z=PI/2;k.position.y=g.userData.top+u*0.06;g.add(k);const st=mesh(new THREE.BoxGeometry(u*0.85,u*0.008,u*0.025),fm({color:'#c8ccd0',metalness:0.8,roughness:0.3}));st.position.y=g.userData.top+u*0.06;g.add(st);return g}
  if(id==='garnelen'){g=dBoard(u,'paper');for(let i=0;i<5;i++){const s=mesh(new THREE.TorusGeometry(u*0.08,u*0.035,8,16,PI*1.3),fm({map:texSauce('#f2a090'),roughness:0.3}));s.rotation.x=-PI/2;s.position.set(SEED[i*7][0]*u*0.28,g.userData.top+u*0.03,SEED[i*7][1]*u*0.22);s.rotation.z=i*1.3;g.add(s)}return g}
  if(id==='steak'||id==='schnitzel'||id==='kotelett'){g=dBoard(u,'paper');const col=id==='steak'?'#b8303a':id==='schnitzel'?'#f0b0a0':'#e89a90';
    const m=slab(u*(id==='schnitzel'?0.62:0.5),u*(id==='schnitzel'?0.025:0.07),u*0.38,[fm({color:'#f4e6d8'}),fm({color:'#f4e6d8'}),fm({map:texMeat(col),roughness:0.45}),fm({map:texMeat(col)}),fm({color:'#f4e6d8'}),fm({color:'#f4e6d8'})],0.12);m.position.y=g.userData.top+u*0.03;g.add(m);
    if(id==='kotelett'){const b=mesh(new THREE.CylinderGeometry(u*0.025,u*0.025,u*0.22,8),fm({color:'#f4ecdc'}));b.rotation.z=PI/2;b.position.set(u*0.32,g.userData.top+u*0.03,0);g.add(b)}return g}
  if(id==='ribs'){g=dBoard(u,'paper');const m=slab(u*0.7,u*0.06,u*0.32,fm({map:texMeat('#c06050'),roughness:0.5}),0.06);m.position.y=g.userData.top+u*0.03;g.add(m);for(let i=0;i<6;i++){const b=mesh(new THREE.CylinderGeometry(u*0.016,u*0.016,u*0.08,6),fmat('bone',{color:'#f2e8d8'}));b.rotation.x=PI/2;b.position.set((i-2.5)*u*0.11,g.userData.top+u*0.04,u*0.19);g.add(b)}return g}
  if(id==='wings'||id==='huhnkeule'||id==='haxe'){g=dBoard(u,'paper');const n=id==='haxe'?1:id==='huhnkeule'?2:4;for(let i=0;i<n;i++){const big=id==='haxe';const m=mesh(new THREE.SphereGeometry(u*(big?0.2:0.1),24,16),fm({map:texPowder(big?'#e8a898':'#f4cfc0'),roughness:0.4}));m.position.y=u*(big?0.12:0.06);m.scale.set(1.5,big?1.1:0.8,1);const b=mesh(new THREE.CylinderGeometry(u*0.02,u*0.025,u*(big?0.2:0.12),8),fmat('bone',{color:'#f2e8d8'}));b.rotation.z=PI/2;b.position.x=u*(big?0.3:0.16);const q=grp(m,b);q.position.set(id==='wings'?((i%2)-0.5)*u*0.38:0,g.userData.top,id==='wings'?(Math.floor(i/2)-0.5)*u*0.28:(i-(n-1)/2)*u*0.25);q.rotation.y=i*0.6;g.add(q)}return g}
  if(id==='roulade'){g=dBoard(u,'paper');for(let i=0;i<2;i++){const m=mesh(new THREE.CylinderGeometry(u*0.1,u*0.1,u*0.3,20),[fm({map:texMeat('#c05a50')}),fm({map:texWrapCut(['#c05a50','#6a4a2a','#8a3a30'])}),fm({map:texWrapCut(['#c05a50','#6a4a2a','#8a3a30'])})]);m.rotation.z=PI/2;m.position.set(0,g.userData.top+u*0.1,(i-0.5)*u*0.26);g.add(m);for(let k=0;k<2;k++){const s=mesh(new THREE.TorusGeometry(u*0.102,u*0.006,6,20),fmat('twine',{color:'#f2ead0'}));s.rotation.y=PI/2;s.position.set((k-0.5)*u*0.14,g.userData.top+u*0.1,(i-0.5)*u*0.26);g.add(s)}}return g}
  if(id==='bratwurst'||id==='kaesekrainer'){g=dBoard(u,'paper');for(let i=0;i<3;i++){const s=sausageMesh(u*0.5,u*0.05);s.children[0].material=fm({map:texSauce(id==='kaesekrainer'?'#e8b090':'#f0c8b0'),roughness:0.3});s.position.set(0,g.userData.top,(i-1)*u*0.14);g.add(s)}return g}
  if(id==='doener'||id==='gyros'||id==='pastor'){g=dBoard(u);const s=stripsMesh(14,u*0.4,MEATC[id]||'#9a5a2a',hashS(id),u*0.22);s.position.y=g.userData.top;g.add(s);return g}
  if(id==='dorade'){g=dBoard(u,'paper');g.add(fishBody(u,g.userData.top,'#b8c4cc'));return g}
  if(id==='fisch'){g=dBoard(u,'paper');const m=slab(u*0.62,u*0.06,u*0.3,[fm({color:'#f6f0ea'}),fm({color:'#f6f0ea'}),fm({map:texSauce('#f8f2ec'),roughness:0.35}),fm({color:'#8a9098'}),fm({color:'#f6f0ea'}),fm({color:'#f6f0ea'})],0.14);m.position.y=g.userData.top+u*0.03;g.add(m);return g}
  if(id==='tintenfisch'){g=dBoard(u);for(let i=0;i<9;i++){const r=ringMesh(u*0.07,'#f8f2ea');r.position.set(SEED[i*6][0]*u*0.28,g.userData.top+u*0.012+i*0.003,SEED[i*6][1]*u*0.2);g.add(r)}return g}
  if(id==='schinken'){g=dBoard(u);for(let i=0;i<3;i++){const m=slab(u*0.5,u*0.012,u*0.36,fm({map:texMeat('#f0a0a0'),roughness:0.4}),0.25);m.position.set(i*u*0.05-u*0.05,g.userData.top+u*0.01+i*u*0.014,0);m.rotation.y=i*0.2;g.add(m)}return g}
  if(id==='braten'||id==='tafelspitz'){g=dBoard(u);const m=mesh(new THREE.CapsuleGeometry(u*0.16,u*0.3,10,24),fm({map:id==='braten'?texPowder('#8a4420'):texPowder('#b07868'),roughness:0.55}));m.rotation.z=PI/2;m.scale.set(0.85,1,1);m.position.y=g.userData.top+u*0.135;g.add(m);return g}
  if(id==='tonkatsu'){g=dBoard(u);const m=slab(u*0.6,u*0.05,u*0.34,fm({map:texBreading(),roughness:0.85}),0.12);m.position.y=g.userData.top+u*0.025;g.add(m);return g}
  /* --- Milch & Käse --- */
  if(id==='camembert'){g=dBoard(u);const m=mesh(new THREE.CylinderGeometry(u*0.28,u*0.28,u*0.1,32),[fm({map:texPowder('#f6f2e6'),roughness:0.95}),fm({map:texPowder('#f6f2e6')}),fm({color:'#f6f2e6'})]);m.position.y=g.userData.top+u*0.05;g.add(m);return g}
  if(id==='kscheibe')return sheetStack(u,()=>mesh(new THREE.BoxGeometry(u*0.42,u*0.01,u*0.42),fmat('ksl',{color:'#f6c23a',roughness:0.35})),5);
  if(id==='mozza'){return inBowl(u,'cer',(r,y)=>{const g2=new THREE.Group();const l=mesh(new THREE.CircleGeometry(r*0.95,30),fm({color:'#f2f6f2',transparent:true,opacity:0.6,roughness:0.05}),false);l.rotation.x=-PI/2;l.position.y=y*0.8;g2.add(l);for(let i=0;i<2;i++){const b=mesh(new THREE.SphereGeometry(r*0.32,24,16),fm({color:'#fbfbf4',roughness:0.25}));b.position.set((i-0.5)*r*0.68,y*0.8,0);g2.add(b)}return g2})}
  if(id==='feta'||id==='paneer'||id==='tofu'){g=dBoard(u);const col=id==='tofu'?'#f8f6ea':id==='paneer'?'#fbf6e6':'#fbfbf4';const m=mesh(new THREE.BoxGeometry(u*0.42,u*0.2,u*0.3),fm({map:texPowder(col),roughness:0.75}));m.position.y=g.userData.top+u*0.1;g.add(m);return g}
  /* --- Brot, Teig, Blätter --- */
  if(id==='bun'||id==='semmel'){g=dBoard(u);for(let i=0;i<2;i++){const m=stackItem({steps:[]},id,u*0.6,0,true);m.position.set((i-0.5)*u*0.38,g.userData.top,0);g.add(m)}return g}
  if(id==='hotdogbun'||id==='baguette'){g=dBoard(u);for(let i=0;i<2;i++){const m=mesh(new THREE.CapsuleGeometry(u*0.07,u*0.4,8,16),fm({map:texCrust('#d8984e'),roughness:0.55}));m.rotation.z=PI/2;m.scale.set(0.75,1,0.9);m.position.set(0,g.userData.top+u*0.055,(i-0.5)*u*0.2);g.add(m)}return g}
  if(id==='toast'){g=dBoard(u);for(let i=0;i<3;i++){const m=stackItem({steps:[]},'toast',u*0.75,0,false);m.position.set(i*u*0.04-u*0.04,g.userData.top+i*u*0.03,i*u*0.02);m.rotation.y=i*0.15;g.add(m)}return g}
  if(id==='pita'){g=dBoard(u);for(let i=0;i<2;i++){const m=lump(u*0.26,0.18,fm({map:texCrust('#e8b870'),roughness:0.7}),i+3,1);m.scale.set(1.25,1,0.85);m.position.set(0,g.userData.top+i*u*0.04,0);g.add(m)}return g}
  const SHEETS={tortilla:'#f2dca0',lavash:'#f0dcae',yufka:'#f8ecd0',teigblatt:'#f8ecd0',wanblatt:'#f8f0de',reispapier:null,pfannkuchen:'#f2d490',maisblatt:'#d8c890'};
  if(id in SHEETS){if(id==='maisblatt')return sheetStack(u,i=>{const l=leafMesh(u*0.75,'#d8c890',0.1);l.rotation.z=PI/2+i*0.1;return l},4);
    const sq=id==='yufka'||id==='teigblatt'||id==='wanblatt';const mat=id==='reispapier'?fm({color:'#f6f6f0',transparent:true,opacity:0.7,roughness:0.15}):fm({map:texCrust(SHEETS[id]),roughness:0.8});
    return sheetStack(u,()=>sq?mesh(new THREE.BoxGeometry(u*(id==='wanblatt'?0.32:0.6),u*0.006,u*(id==='wanblatt'?0.32:0.5)),mat):mesh(new THREE.CylinderGeometry(u*0.34,u*0.34,u*0.008,36),mat),id==='pfannkuchen'?4:6)}
  if(id.startsWith('t_')||id==='masa'||id==='teig'){const dg=DOUGH[id.slice(2)];return doughBall(u,id==='masa'?'#f0d890':dg&&dg.c||'#f4e2b8')}
  if(id==='spiess'){g=dBoard(u);for(let i=0;i<7;i++){const s=mesh(new THREE.CylinderGeometry(u*0.008,u*0.008,u*0.8,6),fmat('stick',{color:'#d8b080'}));s.rotation.z=PI/2;s.position.set(0,g.userData.top+u*0.01+(i%2)*u*0.012,(i-3)*u*0.035);g.add(s)}return g}
  if(id==='biskuit'){g=dBoard(u);for(let i=0;i<5;i++){const m=mesh(new THREE.CapsuleGeometry(u*0.045,u*0.28,6,12),fm({map:texCrust('#f0c878'),roughness:0.8}));m.rotation.z=PI/2;m.scale.set(0.6,1,1);m.position.set(0,g.userData.top+u*0.03,(i-2)*u*0.1);g.add(m)}g.add(bitsMesh(60,u*0.3,['#ffffff'],u*0.01,3,g.userData.top+u*0.055));return g}
  if(id==='chips'||id==='krabbenchips')return inBowl(u,'wood',(r,y)=>pieceGroup(14,(i,rn)=>{let m;if(id==='chips'){const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(r*0.36,0);sh.lineTo(r*0.18,r*0.32);sh.lineTo(0,0);m=mesh(new THREE.ExtrudeGeometry(sh,{depth:r*0.02,bevelEnabled:false}),fmat('chip',{map:texCrust('#f2c860'),roughness:0.6}))}else{m=lump(r*0.16,0.4,fmat('kchip',{color:'#f6ece8',roughness:0.7}),i+1);m.scale.set(1.3,1,1)}m.position.y=y*0.7+rn()*r*0.25;m.rotation.set(rn()*1.2-0.6,rn()*3,rn()*1.2-0.6);return m},r*0.55,13));
  if(id==='pommes')return inBowl(u,'cer',(r,y)=>{const f=friesMesh(26,r*1.3,4);f.children.forEach(m=>{m.material=fmat('rawfry',{color:'#f8e8b8',roughness:0.5})});f.position.y=y*0.6;return f});
  if(id==='schmarrn')return inBowl(u,'cer',(r,y)=>pieceGroup(12,(i,rn)=>{const m=lump(r*0.2,0.6,fm({map:texCrust('#e8b058')}),i+2);m.position.y=y*0.7+rn()*r*0.15;m.rotation.set(rn(),rn()*3,rn());return m},r*0.5,4));
  if(id==='mango'||id==='papaya'){g=dBoard(u);const m=lump(u*0.25,1.25,fm({color:id==='mango'?'#e8a020':'#5f9a34',roughness:0.4}),3);m.scale.set(1.3,1,0.95);m.position.y=g.userData.top;g.add(m);const h=lump(u*0.18,0.5,fm({map:texPowder(id==='mango'?'#f8b828':'#eaf6c0'),roughness:0.3}),4,1);h.position.set(u*0.32,g.userData.top,u*0.14);g.add(h);return g}
  if(id==='brot'){g=dBoard(u);const loaf=mesh(new THREE.CapsuleGeometry(u*0.16,u*0.22,10,20),fm({map:texCrust('#b8742a'),roughness:0.6}));loaf.rotation.z=PI/2;loaf.scale.set(0.8,1,1);loaf.position.set(-u*0.12,g.userData.top+u*0.13,0);g.add(loaf);for(let i=0;i<2;i++){const sl=breadSlice(u*1.4);sl.rotation.set(0,0.3,0.12*i);sl.position.set(u*0.27,g.userData.top+i*u*0.05,(i-0.5)*u*0.1);g.add(sl)}return g}
  if(id==='chili'){g=dBoard(u);for(let i=0;i<3;i++){const L=u*0.5,r=u*0.04;const m=latheMesh([[0,0],[r*0.5,L*0.04],[r,L*0.15],[r*0.85,L*0.55],[r*0.45,L*0.85],[r*0.12,L*0.98],[0,L]],fm({color:'#d8201a',roughness:0.22}),16);m.rotation.z=-PI/2+0.08*(i-1);m.position.set(-L*0.45,g.userData.top+r,(i-1)*u*0.12);g.add(m);const st=mesh(new THREE.CylinderGeometry(u*0.012,u*0.022,u*0.07,8),fm({color:'#3a8a2a'}));st.rotation.z=PI/2;st.position.set(-L*0.5,g.userData.top+r,(i-1)*u*0.12);g.add(st)}return g}
  if(id==='galgant'){const w=ingWhole('ingwer',u);tint(ownMats(w),'#e8d4b0');return w}
  if(id==='ei_v')return inBowl(u,'cer',liquidFill('#f8c840'));
  return null}

function fishBody(u,y,col,cooked){const g=new THREE.Group();const pts=[];for(let i=0;i<=16;i++){const t=i/16;pts.push(new THREE.Vector2(Math.sin(t*PI)**0.8*u*0.12*(1-0.35*t),(t-0.5)*u*0.62))}
  const b=mesh(new THREE.LatheGeometry(pts,24),fm({map:ftex('fishskin'+col+(cooked?1:0),128,128,(x,w,h)=>{const r=R1(4);const gr=x.createLinearGradient(0,0,w,0);gr.addColorStop(0,cooked?mix(col,'#5a3010',0.45):'#6a7a88');gr.addColorStop(0.5,col);gr.addColorStop(1,cooked?mix(col,'#ffffff',0.4):'#eef2f4');x.fillStyle=gr;x.fillRect(0,0,w,h);speck(x,w,h,['rgba(255,255,255,.35)','rgba(60,70,80,.25)'],300,1,2.5,r);if(cooked){x.strokeStyle='rgba(50,20,5,.6)';x.lineWidth=5;for(let i=1;i<6;i++){x.beginPath();x.moveTo(i*w/6,0);x.lineTo(i*w/6-15,h);x.stroke()}}}),roughness:cooked?0.45:0.25,metalness:cooked?0:0.2}));
  b.rotation.z=PI/2;b.scale.set(1,1,0.55);b.position.y=y+u*0.07;g.add(b);
  const tail=mesh(new THREE.ConeGeometry(u*0.1,u*0.14,3),fm({color:cooked?mix(col,'#5a3010',0.4):'#7a8a98',roughness:0.4}));tail.rotation.z=-PI/2;tail.scale.set(1,1,0.15);tail.position.set(-u*0.36,y+u*0.07,0);g.add(tail);
  const eye=mesh(new THREE.SphereGeometry(u*0.016,10,8),fm({color:'#111',roughness:0.1}));eye.position.set(u*0.22,y+u*0.1,u*0.05);g.add(eye);return g}

/* Zwischenprodukte (geschnitten, gebraten, gekocht …) für die Belegen-Fächer */
function smallPan(u){const g=new THREE.Group();const p=latheMesh([[0,0],[u*0.36,0],[u*0.42,u*0.08],[u*0.41,u*0.085],[u*0.35,u*0.012],[0,u*0.012]],fm({color:'#2c2e32',metalness:0.5,roughness:0.45,side:THREE.DoubleSide}),36);g.add(p);const h=mesh(new THREE.CylinderGeometry(u*0.025,u*0.03,u*0.4,10),fm({color:'#1a1a1a'}));h.rotation.z=PI/2;h.position.set(u*0.6,u*0.07,0);g.add(h);g.userData.top=u*0.015;return g}
function productIcon(d,id,u){u=u||1;const s=stepOf(d,id);if(!s)return null;let g,y=0;
  if(s.t==='d'||id.startsWith('t_'))return ingDisplay(id,u)||null;
  if(s.t==='c'||s.t==='g'||s.t==='m'||s.t==='b'){g=dBowl(u,'cer');y=g.userData.top*0.75}
  else if(s.t==='s'||s.t==='w'){g=smallPan(u);y=g.userData.top}
  else{g=dBoard(u);y=g.userData.top}
  let c;if(s.t==='c')c=cutServed(s.ing,s.style,u*2.0);else if(s.t==='m'){const st2=stepOf(d,id);c=lump(u*0.36,0.3,fm({map:texSauce(st2.items?colMix(st2.items):'#c8a060','herb'),roughness:0.25}),3,1)}else if(/patty/.test(id)){c=pattyMesh(u*0.3,u*0.08);c.position.y=u*0.04}else c=comp(d,id,u*(s.t==='s'||s.t==='w'?2.2:s.t==='b'?1.7:1.6)).g;
  c.position.y+=y;g.add(c);return g}
