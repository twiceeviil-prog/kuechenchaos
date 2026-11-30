'use strict';
/* ===== Küchen-Chaos – 3D: Renderer, Modelle, Zutaten, Gerichte, Icons, Figuren ===== */
const G3={ready:false,failed:false,M:{}};
function m3(c,o){return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.6,metalness:0},o||{}))}
const _mc={};function mc(c,o){const k=c+(o?JSON.stringify(o):'');return _mc[k]||(_mc[k]=m3(c,o))}
function cTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}
function mesh(g,m,sh){const o=new THREE.Mesh(g,m);o.castShadow=sh!==false;o.receiveShadow=true;return o}
function grp(...a){const g=new THREE.Group();a.forEach(o=>o&&g.add(o));return g}
function inst(n){if(!G3.M[n]){console.warn('Modell fehlt: '+n);const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.BoxGeometry(1,0.3,1),mc('#c8a070')));G3.M[n]=g}return G3.M[n].clone(true)}
function ownMats(o){const L=[];o.traverse(m=>{if(m.isMesh){m.material=Array.isArray(m.material)?m.material.map(x=>x.clone()):m.material.clone();(Array.isArray(m.material)?m.material:[m.material]).forEach(x=>L.push(x))}});return L}
function tint(L,c){for(const m of L)m.color.set(c)}
/* Modell auf Größe bringen: Boden auf y=0, mittig */
function prep(n,rx,ry,rz,size,axis){const o=inst(n);o.rotation.set(rx||0,ry||0,rz||0);o.updateMatrixWorld(true);let b=new THREE.Box3().setFromObject(o),s=b.getSize(new THREE.Vector3());const k=size/(axis==='y'?s.y:axis==='z'?s.z:axis==='max'?Math.max(s.x,s.y,s.z):s.x);o.scale.multiplyScalar(k);o.updateMatrixWorld(true);b=new THREE.Box3().setFromObject(o);const c=b.getCenter(new THREE.Vector3());o.position.set(-c.x,-b.min.y,-c.z);const g=new THREE.Group();g.add(o);g.userData.h=b.max.y-b.min.y;g.userData.w=b.max.x-b.min.x;g.userData.d=b.max.z-b.min.z;return g}
function latheMesh(pts,mat,seg){return mesh(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg||48),mat)}
function disposeTree(o){o.traverse(m=>{if(m.isMesh||m.isSprite){if(m.geometry&&!m.geometry.userData.keep)m.geometry.dispose();const L=Array.isArray(m.material)?m.material:[m.material];L.forEach(x=>{if(x&&!x.userData.keep&&!Object.values(_mc).includes(x))x.dispose()})}})}
function clearG(g){while(g.children.length){const c=g.children.pop();disposeTree(c)}}
function bbox(o){o.updateMatrixWorld(true);return new THREE.Box3().setFromObject(o)}

/* ---------- Kamera-Helfer ---------- */
function proj(v,cam){const p=v.clone().project(cam);return{x:(p.x+1)/2*W,y:(1-p.y)/2*H,z:p.z}}
function ray(sx,sy,cam){const p=new THREE.Vector3(sx/W*2-1,-(sy/H*2-1),0.5).unproject(cam);const o=cam.position.clone();return{o,d:p.sub(o).normalize()}}
function onY(sx,sy,y,cam){const r=ray(sx,sy,cam);return r.o.add(r.d.multiplyScalar((y-r.o.y)/r.d.y))}
function onZ(sx,sy,z,cam){const r=ray(sx,sy,cam);return r.o.add(r.d.multiplyScalar((z-r.o.z)/r.d.z))}
function pxW(sx,sy,y,cam){return onY(sx,sy,y,cam).distanceTo(onY(sx+50,sy,y,cam))/50}

/* ---------- Init ---------- */
G3.init=function(cb){
  if(!window.THREE||!window.GLTFLoader||!window.KC_MODELS){G3.failed=true;cb&&cb(false);return}
  try{
    const c3=document.getElementById('g3');
    const R=new THREE.WebGLRenderer({canvas:c3,antialias:true,powerPreference:'high-performance'});
    R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.localClippingEnabled=true;R.setPixelRatio(Math.min(window.devicePixelRatio||1,2));R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.04;
    G3.R=R;G3.resize();
    const ic=document.createElement('canvas');ic.width=ic.height=160;
    G3.IR=new THREE.WebGLRenderer({canvas:ic,antialias:true,alpha:true,preserveDrawingBuffer:true});G3.IR.setPixelRatio(1);G3.IR.toneMapping=THREE.NeutralToneMapping;G3.IR.toneMappingExposure=1.04;G3.IR.setSize(160,160,false);G3.icv=ic;
    const mgr=new THREE.LoadingManager();mgr.setURLModifier(u=>u.endsWith('colormap.png')?KC_TEX:u);
    /* Farbtextur selbst laden: manche Hosts blockieren fetch() auf data:-URLs, dann wären alle Modelle weiß */
    const cimg=new Image();let imgOk=false,allIn=false;const CT=new THREE.Texture(cimg);CT.flipY=false;CT.colorSpace=THREE.SRGBColorSpace;CT.magFilter=THREE.NearestFilter;CT.userData={keep:1};
    const finish=()=>{if(!imgOk||!allIn||G3.ready)return;CT.needsUpdate=true;
      for(const n in G3.M)G3.M[n].traverse(o=>{if(!o.isMesh||!o.geometry.attributes.uv)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(x=>{const ok=x.map&&x.map.image&&(x.map.image.width||x.map.image.naturalWidth);if(!ok){const t=x.map?x.map:null;x.map=CT;if(t&&t.offset){x.map=CT.clone();x.map.offset.copy(t.offset);x.map.repeat.copy(t.repeat);x.map.rotation=t.rotation;x.map.needsUpdate=true}x.needsUpdate=true}})});
      G3.ready=true;G3.common();cb&&cb(true)};
    cimg.onload=()=>{imgOk=true;finish()};cimg.onerror=()=>{console.error('colormap');imgOk=true;finish()};cimg.src=KC_TEX;
    const L=new GLTFLoader(mgr);const names=Object.keys(KC_MODELS);let left=names.length;
    names.forEach(n=>{const b=window.KC_MBIN?KC_MBIN.slice(KC_MIDX[n][0],KC_MIDX[n][0]+KC_MIDX[n][1]).buffer:Uint8Array.from(atob(KC_MODELS[n]),c=>c.charCodeAt(0)).buffer;
      L.parse(b,'',g=>{g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;const L2=Array.isArray(o.material)?o.material:[o.material];L2.forEach(x=>x.userData.keep=true);o.geometry.userData.keep=true}});G3.M[n]=g.scene;if(--left===0){allIn=true;finish()}},
        e=>{console.error('Modell '+n,e);if(--left===0){allIn=true;finish()}})});
  }catch(e){console.error(e);G3.failed=true;cb&&cb(false)}
};
G3.resize=function(){if(!G3.R)return;G3.R.setSize(W*scr.s,H*scr.s);const c=G3.R.domElement;c.style.left=scr.ox+'px';c.style.top=scr.oy+'px'};
G3.hide=function(){if(G3.R&&G3.R.domElement.style.visibility!=='hidden')G3.R.domElement.style.visibility='hidden'};
G3.render=function(scene,cam){const c=G3.R.domElement;if(c.style.visibility!=='visible')c.style.visibility='visible';G3.R.render(scene,cam)};
G3.common=function(){
  G3.steamTex=cTex(64,64,(x,w,h)=>{const g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
  G3.faces={};for(const m of['happy','neutral','sad','angry','wow','eat'])G3.faces[m]=faceTex(m);
};
/* Standard-Licht für eine Szene */
function lights(S,o){o=o||{};S.add(new THREE.HemisphereLight(o.sky||0xfff2de,o.gnd||0x6a3a20,(o.hi||1.5)*1.15));const sun=new THREE.DirectionalLight(o.sun||0xffe9cc,(o.si||2.5)*1.12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const sc=sun.shadow.camera;sc.left=-12;sc.right=12;sc.top=9;sc.bottom=-9;sc.near=0.5;sc.far=50;sun.shadow.bias=-0.0006;sun.shadow.normalBias=0.02;S.add(sun);S.add(sun.target);const fill=new THREE.DirectionalLight(0xffc890,0.55);fill.position.set(-6,4,8);S.add(fill);return sun}
function steamPool(S,n){const L=[];for(let i=0;i<(n||40);i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:G3.steamTex,transparent:true,opacity:0,depthWrite:false}));sp.visible=false;sp.userData={life:0,max:1};S.add(sp);L.push(sp)}return L}
function steamEmit(pool,p,r,col,sc){const sp=pool.find(q=>!q.visible);if(!sp)return;sp.visible=true;sp.userData={life:1.5,max:1.5,a:col==='#2a2420'?0.4:0.2};sp.material.color.set(col||'#ffffff');sp.position.set(p.x+rnd(-r,r),p.y+0.05,p.z+rnd(-r*0.6,r*0.6));sp.scale.setScalar(sc||r*0.3)}
function steamStep(pool,dt){for(const q of pool)if(q.visible){const u=q.userData;u.life-=dt;q.position.y+=dt*0.7;q.scale.multiplyScalar(1+dt*0.7);q.material.opacity=u.a*Math.sin(PI*clamp(u.life/u.max,0,1));if(u.life<=0)q.visible=false}}

/* ---------- Texturen ---------- */
function tileTex(c1,c2,n,rep){return cTex(256,256,(x,w,h)=>{x.fillStyle=c1;x.fillRect(0,0,w,h);x.strokeStyle=c2;x.lineWidth=6;for(let i=0;i<=n;i++){x.beginPath();x.moveTo(i*w/n,0);x.lineTo(i*w/n,h);x.moveTo(0,i*h/n);x.lineTo(w,i*h/n);x.stroke()}},rep||[8,4])}
function brickTex(c1,c2,rep){return cTex(256,256,(x,w,h)=>{x.fillStyle=c2;x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let c=-1;c<5;c++){x.fillStyle=mix(c1,'#000000',((r*7+c*3)%5)*0.03);x.fillRect(c*64+(r%2)*32+3,r*32+3,58,26)}},rep||[6,3])}
function plateTex(c1,c2){return cTex(256,256,(x,w,h)=>{x.fillStyle=c1;x.fillRect(0,0,w,h);x.fillStyle=c2;for(let i=0;i<16;i++)for(let j=0;j<16;j++){x.save();x.translate(i*16+8+(j%2)*8,j*16+8);x.rotate(((i+j)%2)?0.8:-0.8);x.fillRect(-5,-1.5,10,3);x.restore()}},[6,3])}
function woodTex(c1,c2,rep){return cTex(256,256,(x,w,h)=>{x.fillStyle=c1;x.fillRect(0,0,w,h);x.strokeStyle=c2;x.lineWidth=2;for(let i=0;i<28;i++){x.beginPath();const y=i*9.5+Math.sin(i)*3;x.moveTo(0,y);for(let k=0;k<=8;k++)x.lineTo(k*32,y+Math.sin(k*0.9+i)*3);x.stroke()}x.fillStyle='rgba(0,0,0,.12)';for(let i=0;i<5;i++)x.fillRect(0,i*51,w,2)},rep||[4,2])}
function doorTex(c1,c2){return cTex(512,256,(x,w,h)=>{x.fillStyle=c1;x.fillRect(0,0,w,h);for(let i=0;i<2;i++){x.strokeStyle=c2;x.lineWidth=8;x.strokeRect(i*w/2+14,14,w/2-28,h-28);x.fillStyle='#d8c9a8';x.fillRect(i*w/2+w/4-40,34,80,12)}},[2,1])}
function labelTex(t,bg,fg,w,h,fs){return cTex(w||512,h||128,(x,W2,H2)=>{x.fillStyle=bg;x.fillRect(0,0,W2,H2);x.fillStyle=fg;x.font='900 '+(fs||64)+'px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,W2/2,H2/2+4)})}

/* ---------- Zutaten fürs Brett (ganz) ---------- */
function potatoMesh(size,col,ratio){const g=new THREE.IcosahedronGeometry(0.5,2);const p=g.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);v.multiplyScalar(1+0.06*Math.sin(v.x*9+v.z*7)+0.04*Math.cos(v.y*11));p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();const m=mesh(g,m3(col||'#c08a4e',{roughness:0.95,flatShading:true}));const r=ratio||1;m.scale.set(size*r,size*0.62*r,size*0.72*r);m.position.y=size*0.31*r;const gr=new THREE.Group();gr.add(m);for(let i=0;i<6;i++){const d=mesh(new THREE.SphereGeometry(size*0.03*r,6,4),m3('#6e4a24'));const a=i*1.1;d.position.set(Math.cos(a)*size*0.4*r,size*0.31*r+Math.sin(i*2)*size*0.12*r,Math.sin(a)*size*0.3*r);gr.add(d)}return gr}
function ingWhole(id,size){
  const I=ING[id]||{},b=I.b||['ball',I.c||'#cccccc',0.6,0.8];let g;
  if(b[0]==='k'){const r=b[3]||0;g=prep(b[1],0,0,r,size*b[2]*1.05,'max');if(b[4]){tint(ownMats(g),b[4])}}
  else if(b[0]==='pot')g=potatoMesh(size*(b[2]||0.78),b[1]);
  else if(b[0]==='cyl'){const L=size*b[1],R=size*b[2];const m=mesh(new THREE.CapsuleGeometry(R,Math.max(0.001,L-2*R),6,16),m3(b[3]||I.sk||I.c,{roughness:0.55}));m.rotation.z=PI/2;m.position.y=R;g=grp(m);if(id==='fzwiebel'||id==='lauch'){const w=mesh(new THREE.CylinderGeometry(R*0.9,R*0.9,L*0.3,12),m3('#f2f6e4'));w.rotation.z=PI/2;w.position.set(-L*0.36,R,0);g.add(w)}}
  else if(b[0]==='blk'){const m=mesh(new THREE.BoxGeometry(size*b[1],size*b[2],size*b[3]),m3(b[4]||I.sk||I.c,{roughness:0.6}));m.position.y=size*b[2]/2;g=grp(m);if(id==='lachs'){for(let i=0;i<6;i++){const s=mesh(new THREE.BoxGeometry(size*0.012,size*b[2]*1.01,size*b[3]*1.01),m3('#fff0e0'),false);s.position.set(-size*b[1]*0.4+i*size*b[1]*0.16,size*b[2]/2,0);s.rotation.y=0.3;g.add(s)}}}
  else if(b[0]==='bulb'){const m=mesh(new THREE.SphereGeometry(size*0.28,16,12),m3('#f2ead2',{roughness:0.7}));m.scale.y=0.85;m.position.y=size*0.24;const t=mesh(new THREE.ConeGeometry(size*0.08,size*0.22,10),m3('#e8dcbc'));t.position.y=size*0.52;g=grp(m,t)}
  else if(b[0]==='ball'){const m=mesh(new THREE.SphereGeometry(size*0.5,20,14),m3(b[1]||I.sk||I.c,{roughness:0.5}));const sx=b[2]||0.6,sy=b[3]||0.8;m.scale.set(sx,sx*sy,sx*0.82);m.position.y=size*0.5*sx*sy;g=grp(m)}
  else if(b[0]==='maki'){const L=size*1.05,R=size*0.2;const m=mesh(new THREE.CylinderGeometry(R,R,L,28),[m3('#1c2a24',{roughness:0.8}),m3('#f8f6ee',{roughness:0.9}),m3('#f8f6ee',{roughness:0.9})]);m.rotation.z=PI/2;m.position.y=R;g=grp(m)}
  else g=grp(mesh(new THREE.SphereGeometry(size*0.3,12,8),m3(I.c||'#ccc')));
  return g;
}
/* Fruchtfleisch an Schnittflächen (Rückseite wird zur Fleischfarbe) */
function fleshMat(m,col,planes){const c=m.clone();c.side=THREE.DoubleSide;c.clippingPlanes=planes;c.clipShadows=true;const v=new THREE.Color(col),sv='vec3('+v.r.toFixed(4)+','+v.g.toFixed(4)+','+v.b.toFixed(4)+')';c.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n if(!gl_FrontFacing) diffuseColor.rgb='+sv+';')};c.customProgramCacheKey=()=>'flesh'+col;return c}

/* ---------- Stücke (geschnitten, in Töpfen, Pfannen, auf Belag) ---------- */
const SAUCE=new Set(['tomsauce','bechamel','sahne','kokos','joghurt','sauerrahm','soja','bbq','mayo','ketchup','senf','salsa','sosse','currysosse','oel','butter','honig','sirup','schoko','tzatziki','guac','pesto','hummus','hoisin','suesssauer','austern','chilisosse','fischsosse','tamarind','tare','teriyaki','eimasse','marinade','creme','aioli','raita','mole','apfelmus','preisel','roester','kren','erdnusssosse','dip','mascarpone','ragu','rotwein','pate','curryg','curryr','massaman','vindaloo','tandoori','kaffee','apfelkren','pueree','tadka','ghee','miso','dashi','bruehe','milch','essig','masala','coleslaw','fuellung','kraut','masa','sauerkraut']);
const POWDER=new Set(['gewuerz','currypulver','paprikapulver','zimt','zucker','staubzucker','kakao','sesam','roestreis','mehl','broesel','panko','staerke','kurkuma','safran','tikka']);
const LEAF=new Set(['salatblatt','salat','basilikum','koriander','petersilie','minze','kraeuter','salbei','spinat','wakame','schnittlauch','gremolata']);
const GRAIN=new Set(['reis','sushireis','klebreis','bruchreis','bulgur','linsen','kichererbsen','erbsen','bohnen','fava','erdnuss','nuesse','rosinen','oliven','kapern','sprossen','mais']);
const NOODLE=new Set(['spaghetti','penne','makkaroni','ramen','udon','reisnudel','glasnudel','mienudel','breitnudel','spaetzle','nudeln']);
const MEATY=new Set(['doener','gyros','pastor','hack','rindhack','lammhack','huhnhack']);
function pieceMesh(id,u,fam){
  const I=ING[id]||{},fl=I.fl||I.c||ingC(id),sk=I.sk||fl,R=(a,b)=>a+(b-a)*Math.random();let m;
  if(fam==='cube'){m=mesh(new THREE.BoxGeometry(u*0.3,u*0.3,u*0.3),[mc(fl),mc(fl),mc(sk),mc(fl),mc(fl),mc(fl)]);m.position.y=u*0.15}
  else if(fam==='stick'){m=mesh(new THREE.BoxGeometry(u*0.7,u*0.12,u*0.12),mc(fl));m.position.y=u*0.06}
  else if(fam==='strip'){m=mesh(new THREE.BoxGeometry(u*0.75,u*0.05,u*0.18),[mc(fl),mc(fl),mc(sk),mc(fl),mc(fl),mc(fl)]);m.position.y=u*0.025}
  else if(fam==='disc'){m=mesh(new THREE.CylinderGeometry(u*0.32,u*0.32,u*0.06,16),[mc(sk),mc(fl),mc(fl)]);m.position.y=u*0.03}
  else if(fam==='ring'){m=mesh(new THREE.TorusGeometry(u*0.26,u*0.05,6,18),mc(fl));m.rotation.x=PI/2;m.position.y=u*0.05}
  else if(fam==='half'){m=mesh(new THREE.SphereGeometry(u*0.3,14,8,0,TAU,0,PI/2),mc(fl));m.scale.y=0.6}
  else if(LEAF.has(id)){m=mesh(new THREE.CircleGeometry(u*0.26,7),m3(I.c||'#4fae34',{side:THREE.DoubleSide,roughness:0.7}));m.rotation.x=-PI/2+R(-0.3,0.3);m.position.y=u*0.03}
  else if(GRAIN.has(id)){m=mesh(new THREE.SphereGeometry(u*0.07,6,4),mc(I.c||'#fff'));m.scale.set(1,0.7,1.4);m.position.y=u*0.04}
  else if(NOODLE.has(id)){m=mesh(new THREE.TorusGeometry(u*0.22,u*0.03,5,14,PI*1.4),mc(I.c));m.rotation.x=PI/2;m.position.y=u*0.04}
  else if(MEATY.has(id)){m=mesh(new THREE.BoxGeometry(u*0.42,u*0.04,u*0.2),mc(I.c));m.position.y=u*0.03}
  else if(id==='garnelen'){m=mesh(new THREE.TorusGeometry(u*0.16,u*0.07,6,12,PI*1.3),mc('#ff8a6a'));m.rotation.x=PI/2;m.position.y=u*0.07}
  else if(id==='ei'||id==='ei_v'){m=mesh(new THREE.SphereGeometry(u*0.2,10,6),mc('#ffe48a'));m.scale.y=0.35;m.position.y=u*0.04}
  else{m=mesh(new THREE.SphereGeometry(u*0.17,8,6),mc(I.c||ingC(id)));m.scale.y=0.6;m.position.y=u*0.08}
  return m;
}
/* Fertig geschnittene Stücke auf dem Brett, aus Bounding-Box & Schnittpositionen */
function cutPieces(g,id,style,bb,vx,hz,iw){
  const fam=CUT[style].fam,I=ING[id]||{},col=I.fl||I.c,sk=I.sk||col,fm=m3(col,{roughness:0.55}),sm=m3(sk,{roughness:0.5}),R=(a,b)=>a+(b-a)*Math.random();
  const xs=[bb.min.x,...vx.map(f=>lerp(bb.min.x,bb.max.x,f)),bb.max.x],zs=[bb.min.z,...hz.map(f=>lerp(bb.min.z,bb.max.z,f)),bb.max.z],nx=xs.length-1,nz=zs.length-1,gx=iw*0.05,gz=iw*0.09;
  const cx0=(bb.min.x+bb.max.x)/2,cz0=(bb.min.z+bb.max.z)/2,ht=bb.max.y-bb.min.y;
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const w=xs[i+1]-xs[i],d=zs[j+1]-zs[j],px=(xs[i]+xs[i+1])/2-cx0+(i-(nx-1)/2)*gx,pz=(zs[j]+zs[j+1])/2-cz0+(j-(nz-1)/2)*gz;let m;
    if(fam==='cube'){const e=Math.min(w,d,ht*0.9)*0.8;m=mesh(new THREE.BoxGeometry(e,e,e),[fm,fm,(i+j)%3?fm:sm,fm,fm,fm]);m.position.y=e/2;m.rotation.y=R(-0.3,0.3)}
    else if(fam==='stick'&&style==='julienne'){for(let k=0;k<2;k++){const L=w*0.85,t=Math.min(d*0.42,iw*0.06);const q=mesh(new THREE.BoxGeometry(L,t,t),[fm,fm,k?fm:sm,fm,fm,fm]);q.position.set(px+R(-w*0.04,w*0.04),t/2+k*t,pz+(k-0.5)*t*1.1);q.rotation.y=R(-0.12,0.12);g.add(q)}continue}
    else if(fam==='stick'){const L=w*0.88,t=Math.min(d*0.62,w*0.3,iw*0.12);m=mesh(new THREE.BoxGeometry(L,t,t),fm);m.position.y=t/2;m.rotation.y=R(-0.1,0.1)}
    else if(fam==='strip'){const L=w*0.92,b2=d*0.62,h=Math.min(iw*0.06,ht*0.5);m=mesh(new THREE.BoxGeometry(L,h,b2),[fm,fm,sm,fm,fm,fm]);m.position.y=h/2;m.rotation.y=R(-0.1,0.1)}
    else if(fam==='disc'||fam==='ring'){const r=Math.min(bb.max.z-bb.min.z,ht*1.3,iw*0.7)*0.42,h=iw*0.035,sp=r*1.2,qx=(i-(nx-1)/2)*sp;m=new THREE.Group();
      if(id==='pilz'){const S1=new THREE.Shape();S1.moveTo(-r,0);S1.absarc(0,0,r,PI,0,true);S1.lineTo(r*0.3,0);S1.lineTo(r*0.3,-r*0.95);S1.lineTo(-r*0.3,-r*0.95);S1.lineTo(-r*0.3,0);S1.closePath();const g1=new THREE.ExtrudeGeometry(S1,{depth:h,bevelEnabled:false});g1.rotateX(-PI/2);m.add(mesh(g1,fm))}
      else if(fam==='ring'){const t1=mesh(new THREE.TorusGeometry(r*0.8,r*0.13,8,28),fm);t1.rotation.x=PI/2;m.add(t1);const t2=mesh(new THREE.TorusGeometry(r*0.5,r*0.1,8,24),fm);t2.rotation.x=PI/2;m.add(t2)}
      else{m.add(mesh(new THREE.CylinderGeometry(r,r,h,28),fm));const rim=mesh(new THREE.TorusGeometry(r*0.97,h*0.5,6,28),sm,false);rim.rotation.x=PI/2;rim.position.y=h*0.1;m.add(rim);if(id==='tomate'||id==='gurke'){for(let q=0;q<5;q++){const a2=q*TAU/5,sd=mesh(new THREE.SphereGeometry(r*0.07,6,4),m3(id==='gurke'?'#f2f6d8':'#f6e08a'),false);sd.position.set(Math.cos(a2)*r*0.45,h*0.55,Math.sin(a2)*r*0.45);m.add(sd)}}if(id==='maki'){const c=mesh(new THREE.CylinderGeometry(r*0.35,r*0.35,h*1.1,16),m3('#ff8a5a'),false);m.add(c)}}
      m.position.set(qx,i*h*0.35,0);m.rotation.set(0,R(-0.25,0.25),R(-0.04,0.04));g.add(m);continue}
    else{continue}
    m.position.x=px;m.position.z=pz;g.add(m);
  }
}

/* ---------- Belag-Lagen (Belegen, Anrichten) ---------- */
function layerMesh(id,u,ctx2){
  // ctx2: {stack:true} für Burger/Toast etc.
  const I=ING[id]||{},c=I.c||ingC(id),g=new THREE.Group(),R=(a,b)=>a+(b-a)*Math.random();
  if(ctx2&&ctx2.stack){
    let h=u*0.05,m;
    if(id==='bun'||id==='semmel'){if(ctx2.top){m=mesh(new THREE.SphereGeometry(u*0.5,24,12,0,TAU,0,PI/2),m3('#d8903a',{roughness:0.5}));m.scale.y=0.55;h=u*0.28;g.add(m);for(let i=0;i<14;i++){const s=mesh(new THREE.SphereGeometry(u*0.025,5,4),mc('#fbf2d8'),false);const a=i*2.4,r2=Math.sqrt((i+0.5)/14)*u*0.4;s.position.set(Math.cos(a)*r2,Math.sqrt(Math.max(0,1-(r2/(u*0.5))**2))*u*0.27,Math.sin(a)*r2);s.scale.y=0.5;g.add(s)}}else{m=mesh(new THREE.CylinderGeometry(u*0.5,u*0.48,u*0.14,24),m3('#e8b060'));m.position.y=u*0.07;h=u*0.14;g.add(m)}}
    else if(id==='toast'){m=mesh(new THREE.BoxGeometry(u*0.9,u*0.1,u*0.9),[mc('#c8863a'),mc('#c8863a'),mc('#f2d090'),mc('#f2d090'),mc('#c8863a'),mc('#c8863a')]);m.position.y=u*0.05;h=u*0.1;g.add(m)}
    else if(id==='patty'||id==='patty2'||id==='bifteki'||id==='koefte'){m=mesh(new THREE.CylinderGeometry(u*0.48,u*0.48,u*0.13,20),m3('#6a3018',{roughness:0.9}));m.position.y=u*0.065;h=u*0.13;g.add(m)}
    else if(id==='kscheibe'){m=mesh(new THREE.BoxGeometry(u*0.82,u*0.025,u*0.82),mc('#ffc83a'));m.rotation.y=0.6;m.position.y=u*0.012;h=u*0.025;g.add(m)}
    else if(LEAF.has(id)){m=mesh(new THREE.CylinderGeometry(u*0.55,u*0.52,u*0.04,9),m3(c,{roughness:0.7}));m.position.y=u*0.02;h=u*0.04;g.add(m)}
    else if(SAUCE.has(id)){m=mesh(new THREE.CylinderGeometry(u*0.42,u*0.42,u*0.02,18),m3(c,{roughness:0.25}));m.position.y=u*0.01;h=u*0.02;g.add(m)}
    else{const I2=ING[id];const fl=(I2&&(I2.fl||I2.c))||c;for(let i=0;i<4;i++){const d=mesh(new THREE.CylinderGeometry(u*0.2,u*0.2,u*0.05,14),[mc(I2&&I2.sk||fl),mc(fl),mc(fl)]);d.position.set(Math.cos(i*1.6)*u*0.22,u*0.025,Math.sin(i*1.6)*u*0.22);g.add(d)}h=u*0.05}
    g.userData.h=h;return g}
  // gestreut / verteilt
  const n=SAUCE.has(id)?1:LEAF.has(id)?7:GRAIN.has(id)?40:POWDER.has(id)?30:NOODLE.has(id)?9:MEATY.has(id)?12:8;
  if(SAUCE.has(id)){const m=mesh(new THREE.CylinderGeometry(u*0.4,u*0.4,u*0.015,24),m3(c,{roughness:0.25}));m.position.y=u*0.008;g.add(m);g.userData.h=u*0.015;return g}
  if(POWDER.has(id)){for(let i=0;i<n;i++){const sd=SEED[(i*7)%120],m=mesh(new THREE.SphereGeometry(u*0.018,4,3),mc(c),false);m.position.set(sd[0]*u*0.42,u*0.01,sd[1]*u*0.42);g.add(m)}g.userData.h=0.001;return g}
  if(id==='kaese'||id==='parmesan'){for(let i=0;i<26;i++){const sd=SEED[i],m=mesh(new THREE.BoxGeometry(u*0.14,u*0.02,u*0.02),mc(c));m.position.set(sd[0]*u*0.4,u*0.01+i*0.0005,sd[1]*u*0.4);m.rotation.y=sd[2];g.add(m)}g.userData.h=u*0.02;return g}
  if(id==='mozza'){for(let i=0;i<6;i++){const sd=SEED[i*3],m=mesh(new THREE.CylinderGeometry(u*0.11,u*0.12,u*0.03,14),mc('#fbf8f0'));m.position.set(sd[0]*u*0.38,u*0.015,sd[1]*u*0.38);g.add(m)}g.userData.h=u*0.03;return g}
  const fam=ING[id]&&ING[id].b?null:null;
  for(let i=0;i<n;i++){const sd=SEED[(i*5+hashS(id)%17)%120],m=pieceMesh(id,u*0.5,ctx2&&ctx2.fam);m.position.x+=sd[0]*u*0.4;m.position.z+=sd[1]*u*0.4;m.rotation.y=sd[2];g.add(m)}
  g.userData.h=u*0.03;return g;
}

/* ---------- Basen ---------- */
function baseMesh(id,u){
  const kind=BASES[id]||'plate',g=new THREE.Group();let top=u*0.03;
  const I=ING[id]||{},c=I.c||'#f2dca0';
  if(kind==='disc'||kind==='oval'){const m=mesh(new THREE.CylinderGeometry(u*0.5,u*0.5,u*0.04,40),m3(c,{roughness:0.8}));m.position.y=u*0.02;if(kind==='oval')m.scale.set(1.25,1,0.75);g.add(m);if(id.startsWith('t_')||id==='naan'){const rim=mesh(new THREE.TorusGeometry(u*0.48,u*0.04,8,40),m3(mix(c,'#d8a058',0.3),{roughness:0.85}));rim.rotation.x=PI/2;rim.position.y=u*0.035;if(kind==='oval')rim.scale.set(1.25,0.75,1);g.add(rim)}top=u*0.045}
  else if(kind==='sheet'||kind==='nori'){const m=mesh(new THREE.BoxGeometry(u*0.95,u*0.015,u*0.8),m3(kind==='nori'?'#1c2a1c':c,{roughness:0.8}));m.position.y=u*0.008;g.add(m);if(kind==='nori'){const mat=mesh(new THREE.BoxGeometry(u*1.1,u*0.01,u*0.95),m3('#c8b078',{map:woodTex('#d8c088','#b89858',[3,1])}));mat.position.y=-u*0.005;g.add(mat)}top=u*0.016}
  else if(kind==='pie'){const m=latheMesh([[0,0],[u*0.42,0],[u*0.5,u*0.12],[u*0.47,u*0.12],[u*0.4,u*0.03],[0,u*0.03]],m3('#f2d8a0',{side:THREE.DoubleSide}));g.add(m);top=u*0.04}
  else if(kind==='pocket'){const m=mesh(new THREE.CylinderGeometry(u*0.45,u*0.45,u*0.06,32,1,false,0,PI),m3('#e8c07a',{roughness:0.8}));m.rotation.x=PI/2;m.position.y=u*0.35;g.add(m);const b=mesh(new THREE.CylinderGeometry(u*0.45,u*0.45,u*0.06,32,1,false,0,PI),m3('#e0b068'));b.rotation.x=PI/2;b.position.set(0,u*0.35,u*0.12);g.add(b);top=u*0.15}
  else if(kind==='bun'||kind==='toast'){const pl=mesh(new THREE.CylinderGeometry(u*0.62,u*0.58,u*0.03,32),mc('#fbfbf6',{roughness:0.3}));pl.position.y=u*0.015;g.add(pl);top=u*0.03}
  else if(kind==='long'){const m=mesh(new THREE.CapsuleGeometry(u*0.16,u*0.7,6,14),m3(id==='baguette'?'#e0a050':'#e0a04a'));m.rotation.z=PI/2;m.scale.set(1,1,0.9);m.position.y=u*0.12;g.add(m);const cut=mesh(new THREE.BoxGeometry(u*0.8,u*0.02,u*0.2),m3('#f8e4b8'));cut.position.y=u*0.2;g.add(cut);top=u*0.21}
  else if(kind==='nigiri'){const m=mesh(new THREE.BoxGeometry(u*0.55,u*0.04,u*0.3),m3('#2a2a2a'));m.position.y=u*0.02;g.add(m);top=u*0.04}
  else if(kind==='bowl'){g.add(prep('bowl',0,0,0,u*0.95,'x'));top=u*0.12}
  else if(kind==='dish'){const m=latheMesh([[0,0],[u*0.42,0],[u*0.45,u*0.18],[u*0.42,u*0.18],[u*0.39,u*0.03],[0,u*0.03]],m3('#f2f2ee',{side:THREE.DoubleSide}),4);m.rotation.y=PI/4;m.scale.set(1.25,1,0.85);g.add(m);top=u*0.05}
  else if(kind==='stick'){const pl=prep('plate-rectangle',0,0,0,u*1.1,'x');g.add(pl);const s=mesh(new THREE.CylinderGeometry(u*0.012,u*0.012,u*1.0,6),mc('#c8a070'));s.rotation.z=PI/2;s.position.y=u*0.09;g.add(s);top=u*0.05}
  else if(kind==='board'){const b=mesh(new THREE.BoxGeometry(u*1.1,u*0.06,u*0.6),m3('#c8955a',{map:woodTex('#d8a86a','#b07a42',[2,1])}));b.position.y=u*0.03;g.add(b);top=u*0.06}
  else if(kind==='glass'){const gl=new THREE.Mesh(new THREE.CylinderGeometry(u*0.22,u*0.17,u*0.55,24,1,true),new THREE.MeshStandardMaterial({color:0xe8f2f8,transparent:true,opacity:0.3,side:THREE.DoubleSide,depthWrite:false}));gl.position.y=u*0.275;g.add(gl);top=u*0.05}
  else if(kind==='paper'){const m=mesh(new THREE.BoxGeometry(u*0.9,u*0.01,u*0.75),m3('#f2ecd8'));m.position.y=u*0.005;g.add(m);top=u*0.01}
  else if(kind==='slab'){const m=mesh(new THREE.BoxGeometry(u*0.85,u*0.05,u*0.55),m3(ING[id]?ING[id].fl||'#c9564a':'#c9564a'));m.position.y=u*0.025;g.add(m);top=u*0.05}
  else if(kind==='fish'){const f=prep('fish',0,PI/2,0,u*0.9,'x');g.add(f);top=u*0.12}
  else if(kind==='leg'){const m=mesh(new THREE.CapsuleGeometry(u*0.16,u*0.35,6,12),m3('#f2c4b0'));m.rotation.z=PI/2;m.position.y=u*0.14;g.add(m);top=u*0.2}
  else if(kind==='halfveg'){const col=ING[id]?ING[id].sk:'#4a2350';const m=mesh(new THREE.SphereGeometry(u*0.35,20,10,0,TAU,0,PI/2),m3(col,{side:THREE.DoubleSide}));m.rotation.x=PI;m.scale.set(1.3,0.6,0.8);m.position.y=u*0.2;g.add(m);const inn=mesh(new THREE.CircleGeometry(u*0.33,20),m3(ING[id]?ING[id].fl:'#efe3c0'));inn.rotation.x=-PI/2;inn.scale.set(1.3,0.8,1);inn.position.y=u*0.2;g.add(inn);top=u*0.21}
  else if(kind==='leaf'){const m=mesh(new THREE.CircleGeometry(u*0.45,12),m3(ING[id]?ING[id].c:'#7ac83a',{side:THREE.DoubleSide,roughness:0.7}));m.rotation.x=-PI/2;m.scale.set(1.2,0.7,1);m.position.y=u*0.01;g.add(m);top=u*0.015}
  else{const pl=prep('plate',0,0,0,u*1.15,'x');g.add(pl);top=pl.userData.h*0.6}
  g.userData.top=top;g.userData.kind=kind;return g;
}

/* ---------- Fertige Gerichte (Ausgabe, Lieferung, Icons) ---------- */
function moundMesh(u,col,sc){const m=mesh(new THREE.SphereGeometry(u*0.22,16,10,0,TAU,0,PI/2),m3(col,{roughness:0.55}));m.scale.set(sc||1,0.6,sc||1);return m}
function dishModel(id,u){
  u=u||1;const d=DISHES[id];const look=d?d.look:'plate:#ccc';const [kind,a,b2]=look.split(':');const g=new THREE.Group();
  const cols=s=>(s||'').split(',').filter(Boolean);
  if(kind==='K'){const m=prep(a,0,0.3,0,u*0.8,'max');g.add(m);if(a==='fries'||a==='taco'||a==='hot-dog'||a==='burger'||a.startsWith('burger')||a==='sandwich'||a==='sub'||a==='pancakes'||a==='meat-ribs'||a==='skewer'||a==='pizza'||a==='pie'||a==='dim-sum'||a.startsWith('maki')||a.startsWith('sushi')||a==='rice-ball'||a==='pizza-box'){const pl=prep(a==='pizza'||a==='pie'?'cutting-board-round':'plate',0,0,0,u*1.05,'x');if(G3.M['cutting-board-round']||a!=='pizza'){g.add(pl);m.position.y=pl.userData.h*0.55}}}
  else if(kind==='bowl'){const bw=prep('bowl',0,0,0,u*0.85,'x');g.add(bw);const h=bw.userData.h;const lq=mesh(new THREE.CylinderGeometry(u*0.36,u*0.3,0.005,28),m3(a,{roughness:0.3}));lq.position.y=h*0.82;g.add(lq);const cs=cols(b2);cs.forEach((c,k)=>{for(let i=0;i<5;i++){const sd=SEED[k*9+i*2+3],p=mesh(new THREE.BoxGeometry(u*0.08,u*0.03,u*0.08),mc(c));p.position.set(sd[0]*u*0.3,h*0.84,sd[1]*u*0.3);p.rotation.y=sd[2];g.add(p)}})}
  else if(kind==='plate'){const pl=prep('plate',0,0,0,u*1.05,'x');g.add(pl);const y=pl.userData.h*0.6,cs=cols(a);const pos=[[0,0],[0.24,0.12],[-0.24,0.14],[0.05,-0.24]];cs.forEach((c,i)=>{const m=moundMesh(u,c,i===0?1.25:0.9);const p=pos[i%4];m.position.set(p[0]*u*(cs.length>1?1:0),y,p[1]*u*(cs.length>1?1:0));g.add(m)});if(cs.length===1){const m=moundMesh(u,cs[0],1.4);m.position.y=y;g.add(m)}}
  else if(kind==='wrap'){const pl=prep('plate',0,0,0,u*1.05,'x');g.add(pl);const y=pl.userData.h*0.6;for(const s of[-1,1]){const w=mesh(new THREE.CylinderGeometry(u*0.15,u*0.15,u*0.38,20),[m3(a),m3('#c8783a'),m3(a)]);w.rotation.z=PI/2;w.rotation.y=s*0.3;w.position.set(s*u*0.2,y+u*0.15,0);g.add(w);const f=mesh(new THREE.CircleGeometry(u*0.13,16),m3('#b06a3a'));f.position.set(s*u*0.01,y+u*0.15,0);f.rotation.y=s>0?-PI/2+0.3:PI/2+0.3;g.add(f)}}
  else if(kind==='pita'){const pl=prep('plate',0,0,0,u*1.05,'x');g.add(pl);const y=pl.userData.h*0.6;const m=mesh(new THREE.SphereGeometry(u*0.35,20,12,0,PI),m3('#e8c07a'));m.scale.set(1,1,0.4);m.position.y=y+u*0.02;m.rotation.x=-PI/2;const gg=grp(m);gg.rotation.y=0.4;g.add(gg);for(let i=0;i<10;i++){const sd=SEED[i*4],p=mesh(new THREE.BoxGeometry(u*0.12,u*0.03,u*0.06),mc(i%3?a:i%2?'#8fd04e':'#e5392f'));p.position.set(sd[0]*u*0.25,y+u*0.3+sd[1]*u*0.02,0);p.rotation.set(sd[2],sd[2],0);gg.add(p)}}
  else if(kind==='flat'){const bd=mesh(new THREE.CylinderGeometry(u*0.5,u*0.5,u*0.04,24),m3('#c8955a',{map:woodTex('#d8a86a','#b07a42',[2,1])}));bd.position.y=u*0.02;g.add(bd);const base=mesh(new THREE.CylinderGeometry(u*0.44,u*0.44,u*0.03,36),m3(a,{roughness:0.8}));base.position.y=u*0.055;g.add(base);cols(b2).forEach((c,k)=>{for(let i=0;i<9;i++){const sd=SEED[k*11+i*3],p=mesh(new THREE.CylinderGeometry(u*0.06,u*0.06,u*0.015,10),mc(c));p.position.set(sd[0]*u*0.4,u*0.075+k*0.001,sd[1]*u*0.4);g.add(p)}})}
  else if(kind==='box'){g.add(prep('chinese',0,0.4,0,u*0.6,'max'))}
  else if(kind==='glass'){const gl=new THREE.Mesh(new THREE.CylinderGeometry(u*0.2,u*0.16,u*0.55,24,1,true),new THREE.MeshStandardMaterial({color:0xe8f2f8,transparent:true,opacity:0.3,side:THREE.DoubleSide,depthWrite:false}));gl.position.y=u*0.275;g.add(gl);const lq=mesh(new THREE.CylinderGeometry(u*0.19,u*0.16,u*0.45,24),m3(a));lq.position.y=u*0.23;g.add(lq)}
  else if(kind==='skewer'){const pl=prep('plate-rectangle',0,0,0,u*1.1,'x');g.add(pl);const y=pl.userData.h*0.8;for(const z of[-0.1,0.1]){const s=mesh(new THREE.CylinderGeometry(u*0.012,u*0.012,u*0.9,6),mc('#c8a070'));s.rotation.z=PI/2;s.position.set(0,y+u*0.05,z*u);g.add(s);for(let i=0;i<5;i++){const p=mesh(new THREE.BoxGeometry(u*0.11,u*0.1,u*0.1),m3(i%2?a:mix(a,'#000000',0.2)));p.position.set((i-2)*u*0.14,y+u*0.05,z*u);p.rotation.x=i*0.4;g.add(p)}}}
  else if(kind==='dish'){const m=latheMesh([[0,0],[u*0.42,0],[u*0.45,u*0.16],[u*0.42,u*0.16],[u*0.39,u*0.03],[0,u*0.03]],m3('#f2f2ee',{side:THREE.DoubleSide}),4);m.rotation.y=PI/4;m.scale.set(1.25,1,0.85);g.add(m);const t=mesh(new THREE.BoxGeometry(u*0.7,u*0.1,u*0.46),m3(a,{roughness:0.7}));t.position.y=u*0.09;g.add(t);for(let i=0;i<8;i++){const sd=SEED[i*5],p=mesh(new THREE.CylinderGeometry(u*0.05,u*0.06,u*0.012,10),mc(mix(a,'#5a2a0a',0.45)));p.position.set(sd[0]*u*0.3,u*0.145,sd[1]*u*0.18);g.add(p)}}
  else{const pl=prep('plate',0,0,0,u*1.05,'x');g.add(pl)}
  return g;
}
function drinkModel(id,u){u=u||1;const D=DRINK[id]||{c:'#888'};const g=new THREE.Group();const gl=new THREE.Mesh(new THREE.CylinderGeometry(u*0.2,u*0.16,u*0.6,24,1,true),new THREE.MeshStandardMaterial({color:0xe8f2f8,transparent:true,opacity:0.3,side:THREE.DoubleSide,depthWrite:false}));gl.position.y=u*0.3;g.add(gl);const lq=mesh(new THREE.CylinderGeometry(u*0.19,u*0.16,u*0.5,24),m3(D.c,{roughness:0.2}));lq.position.y=u*0.25;g.add(lq);if(D.foam){const f=mesh(new THREE.CylinderGeometry(u*0.195,u*0.19,u*0.06,24),mc('#fbf6ea'));f.position.y=u*0.53;g.add(f)}const st=mesh(new THREE.CylinderGeometry(u*0.015,u*0.015,u*0.5,6),mc('#e8401e'));st.position.set(u*0.07,u*0.55,0);st.rotation.z=-0.2;g.add(st);return g}

/* ---------- Icons (gerendert, gecacht) ---------- */
const ICONS={},ICONQ=[];
function icon(key){if(ICONS[key])return ICONS[key];if(!ICONQ.includes(key))ICONQ.push(key);return null}
G3.iconTick=function(){if(!G3.ready||!G3.IR||!ICONQ.length)return;let n=0;while(ICONQ.length&&n<3){const key=ICONQ.shift();n++;try{ICONS[key]=renderIcon(key)}catch(e){console.error('icon',key,e);ICONS[key]=document.createElement('canvas')}}};
function renderIcon(key){
  const S=new THREE.Scene();S.add(new THREE.HemisphereLight(0xffffff,0x806040,2.0));const dl=new THREE.DirectionalLight(0xffffff,2.0);dl.position.set(2,4,3);S.add(dl);
  let o;if(key.startsWith('d:'))o=drinkModel(key.slice(2),1);else if(key.startsWith('p:')){const [,di,ii]=key.split(':');o=(window.productIcon&&DISHES[di]&&productIcon(DISHES[di],ii,1))||(window.ingDisplay&&ingDisplay(ii,1))||ingWhole(ii,1)}else if(key.startsWith('i:')){const k2=key.slice(2);o=(window.ingDisplay&&ingDisplay(k2,1))||ingWhole(k2,1)}else o=(window.foodModel?foodModel(key,1):dishModel(key,1));
  S.add(o);const b=bbox(o),c=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3()),r=Math.max(s.x,s.y,s.z)*0.72+0.01;
  const cam=new THREE.PerspectiveCamera(30,1,0.01,50);cam.position.set(c.x,c.y+r*1.5,c.z+r*2.2);cam.lookAt(c.x,c.y-r*0.08,c.z);
  G3.IR.setClearColor(0x000000,0);G3.IR.render(S,cam);const out=document.createElement('canvas');out.width=out.height=160;out.getContext('2d').drawImage(G3.icv,0,0);disposeTree(o);return out;
}
function drawIcon(key,x,y,s){const c=icon(key);if(c)ctx.drawImage(c,x-s/2,y-s/2,s,s);else{circ(x,y,s*0.3);fillC('rgba(255,255,255,.25)')}}

/* ---------- Figuren (Kunden) ---------- */
const SKINS=['#f6d2b5','#e8b48e','#c98e62','#8d5a3b','#5e3a24','#f1c7a0'];
const HAIRS=['#2b1a10','#6b3e1f','#d9a441','#a33a1c','#1a1a1a','#8a8a8a','#e8e0d0'];
const SHIRTS=['#e74c3c','#3498db','#27ae60','#9b59b6','#f39c12','#1abc9c','#e84393','#34495e','#d35400','#16a085','#f1c40f','#7f8c8d'];
const PANTS=['#2c3e50','#34495e','#3a4a6a','#5a3a2a','#2a2a2a','#6a6a7a','#1f3a5a'];
function faceTex(mood){return cTex(256,128,(x,w,h)=>{x.clearRect(0,0,w,h);const ey=54;x.fillStyle='#fff';for(const s of[-1,1]){x.beginPath();x.ellipse(128+s*34,ey,15,mood==='wow'?20:17,0,0,TAU);x.fill()}
  x.fillStyle='#22140a';for(const s of[-1,1]){x.beginPath();x.arc(128+s*34,ey+(mood==='sad'?4:2),8,0,TAU);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(128+s*34+3,ey-2,2.5,0,TAU);x.fill();x.fillStyle='#22140a'}
  x.strokeStyle='#3a2010';x.lineWidth=6;x.lineCap='round';
  if(mood==='angry'){x.beginPath();x.moveTo(84,26);x.lineTo(116,38);x.moveTo(172,26);x.lineTo(140,38);x.stroke()}
  else if(mood==='sad'){x.beginPath();x.moveTo(86,38);x.lineTo(114,30);x.moveTo(170,38);x.lineTo(142,30);x.stroke()}
  else{x.beginPath();x.moveTo(88,30);x.quadraticCurveTo(100,24,114,30);x.moveTo(142,30);x.quadraticCurveTo(156,24,168,30);x.stroke()}
  x.strokeStyle='#7a2a1a';x.lineWidth=7;x.beginPath();
  if(mood==='happy'){x.moveTo(104,90);x.quadraticCurveTo(128,114,152,90);x.stroke();x.fillStyle='rgba(255,120,120,.35)';for(const s of[-1,1]){x.beginPath();x.arc(128+s*58,84,12,0,TAU);x.fill()}}
  else if(mood==='sad'){x.moveTo(108,104);x.quadraticCurveTo(128,88,148,104);x.stroke()}
  else if(mood==='angry'){x.moveTo(106,100);x.quadraticCurveTo(128,90,150,100);x.stroke()}
  else if(mood==='wow'){x.fillStyle='#7a2a1a';x.beginPath();x.ellipse(128,98,11,14,0,0,TAU);x.fill()}
  else if(mood==='eat'){x.fillStyle='#7a2a1a';x.beginPath();x.ellipse(128,96,16,9,0,0,TAU);x.fill()}
  else{x.moveTo(110,96);x.lineTo(146,96);x.stroke()}})}
function randomLook(r){r=r||Math.random;const p=a=>a[Math.floor(r()*a.length)];const fem=r()<0.5;return{skin:Math.floor(r()*SKINS.length),hair:Math.floor(r()*7),hc:Math.floor(r()*HAIRS.length),hat:p([null,null,null,'cap','beanie','hut','headband',null,fem?'bow':null]),shirt:p(SHIRTS),pants:p(PANTS),glasses:r()<0.25?1:0,beard:!fem&&r()<0.25?1:0,body:0.9+r()*0.25,fem:fem?1:0,age:r()<0.15?2:r()<0.2?0:1,bag:r()<0.2}}
function makePerson(L){
  const sk=m3(typeof L.skin==='number'?SKINS[L.skin]:L.skin,{roughness:0.65}),sh=m3(L.shirt||'#3498db',{roughness:0.75}),pa=m3(L.pants||'#2c3e50',{roughness:0.8});
  const hairC=m3(L.hcol||HAIRS[L.hc!=null?L.hc:(L.age===2?5:0)],{roughness:0.85});
  const P=new THREE.Group(),body=new THREE.Group();P.add(body);const s=L.body||1;
  const legs=[];for(const x of[-0.11,0.11]){const lg=new THREE.Group();const l=mesh(new THREE.CapsuleGeometry(0.085,0.42,4,10),pa);l.position.y=-0.25;lg.add(l);const sh2=mesh(new THREE.BoxGeometry(0.15,0.08,0.24),mc('#2a1a10'));sh2.position.set(0,-0.5,0.04);lg.add(sh2);lg.position.set(x,0.55,0);body.add(lg);legs.push(lg)}
  const torso=mesh(new THREE.CapsuleGeometry(0.21*s,0.36,6,14),sh);torso.position.y=0.86;torso.scale.set(1,1,0.72);body.add(torso);
  if(L.fem&&L.dress){const sk2=mesh(new THREE.ConeGeometry(0.3,0.4,16,1,true),sh);sk2.position.y=0.6;body.add(sk2)}
  const arms=[];for(const sgn of[-1,1]){const ag=new THREE.Group();const a=mesh(new THREE.CapsuleGeometry(0.065,0.36,4,8),sh);a.position.y=-0.2;ag.add(a);const hnd=mesh(new THREE.SphereGeometry(0.07,10,8),sk);hnd.position.y=-0.43;ag.add(hnd);ag.position.set(sgn*(0.27*s),1.08,0);ag.rotation.z=sgn*0.08;body.add(ag);arms.push(ag)}
  const head=new THREE.Group();head.position.y=1.38;body.add(head);
  const hd=mesh(new THREE.SphereGeometry(0.2,24,18),sk);head.add(hd);
  const nose=mesh(new THREE.SphereGeometry(0.035,8,6),sk);nose.position.set(0,-0.02,0.2);head.add(nose);
  for(const sgn of[-1,1]){const e=mesh(new THREE.SphereGeometry(0.045,8,6),sk);e.position.set(sgn*0.195,0,0);e.scale.z=0.6;head.add(e)}
  const fm=new THREE.MeshBasicMaterial({map:G3.faces.neutral,transparent:true,depthWrite:false});const face=new THREE.Mesh(new THREE.SphereGeometry(0.203,24,12,PI/2-0.75,1.5,PI/2-0.55,1.15),fm);face.rotation.y=PI;face.renderOrder=2;
  const fwrap=new THREE.Group();fwrap.add(face);fwrap.rotation.y=PI;head.add(fwrap);
  // Haare
  const hs=L.hair||0,cap=(r,cut)=>{const m=mesh(new THREE.SphereGeometry(r||0.215,22,12,0,TAU,0,cut||PI*0.5),hairC);return m};
  if(L.age===2&&hs!==3){const c=cap(0.214,PI*0.38);c.rotation.x=-0.3;head.add(c);for(let i=0;i<7;i++){const b=mesh(new THREE.SphereGeometry(0.07,8,6),hairC);const a=-1.2+i*0.4;b.position.set(Math.sin(a)*0.19,0.09,Math.cos(a)*-0.12);head.add(b)}}
  else if(hs===0){const c=cap(0.215,PI*0.45);c.rotation.x=-0.25;head.add(c)}
  else if(hs===1){const c=cap(0.216,PI*0.5);c.rotation.x=-0.35;head.add(c);const f=mesh(new THREE.BoxGeometry(0.3,0.07,0.1),hairC);f.position.set(0.04,0.15,0.15);f.rotation.z=-0.25;head.add(f)}
  else if(hs===2){const c=cap(0.212,PI*0.42);c.rotation.x=-0.2;head.add(c);for(let i=0;i<8;i++){const k=mesh(new THREE.ConeGeometry(0.05,0.13,6),hairC);const a=i*TAU/8;k.position.set(Math.cos(a)*0.11,0.2,Math.sin(a)*0.11);k.rotation.set(Math.sin(a)*0.5,0,-Math.cos(a)*0.5);head.add(k)}}
  else if(hs===3){const c=cap(0.222,PI*0.55);c.rotation.x=-0.3;head.add(c);const bk=mesh(new THREE.CapsuleGeometry(0.17,0.25,4,10),hairC);bk.scale.z=0.55;bk.position.set(0,-0.12,-0.1);head.add(bk)}
  else if(hs===4){const c=cap(0.218,PI*0.5);c.rotation.x=-0.3;head.add(c);const bn=mesh(new THREE.SphereGeometry(0.09,10,8),hairC);bn.position.set(0,0.2,-0.13);head.add(bn)}
  else if(hs===5){const t=mesh(new THREE.TorusGeometry(0.18,0.045,6,20),hairC);t.rotation.x=PI/2+0.3;t.position.y=0.02;head.add(t)}
  else{const c=cap(0.22,PI*0.5);c.rotation.x=-0.3;head.add(c);for(let i=0;i<6;i++){const b=mesh(new THREE.SphereGeometry(0.06,8,6),hairC);b.position.set(-0.16+i*0.065,0.13,0.12);head.add(b)}}
  if(L.beard){const b=mesh(new THREE.SphereGeometry(0.2,16,10,0,TAU,PI*0.55,PI*0.4),hairC);b.scale.set(1.02,1,1.05);head.add(b)}
  if(L.glasses){const gm=mc('#1a1a1a');for(const sgn of[-1,1]){const r=mesh(new THREE.TorusGeometry(0.05,0.009,6,16),gm,false);r.position.set(sgn*0.075,0.02,0.2);head.add(r)}const br=mesh(new THREE.BoxGeometry(0.05,0.01,0.01),gm,false);br.position.set(0,0.025,0.205);head.add(br)}
  const hat=L.hat,hcol=L.hatc||mix(L.shirt||'#3498db','#000000',0.25);
  if(hat==='cap'){const c=mesh(new THREE.SphereGeometry(0.222,18,10,0,TAU,0,PI*0.42),mc(hcol));c.rotation.x=-0.15;head.add(c);const br=mesh(new THREE.CylinderGeometry(0.15,0.15,0.02,16,1,false,0,PI),mc(hcol));br.rotation.y=PI/2;br.position.set(0,0.1,0.14);br.scale.z=0.8;head.add(br)}
  else if(hat==='beanie'){const c=mesh(new THREE.SphereGeometry(0.228,18,10,0,TAU,0,PI*0.5),mc('#3a6ea5'));c.position.y=0.02;head.add(c);const pp=mesh(new THREE.SphereGeometry(0.06,8,6),mc('#f2f2f2'));pp.position.y=0.25;head.add(pp)}
  else if(hat==='hut'){const c=mesh(new THREE.CylinderGeometry(0.17,0.19,0.16,18),mc(L.hatc||'#5a3a2a'));c.position.y=0.22;head.add(c);const br=mesh(new THREE.CylinderGeometry(0.32,0.32,0.02,22),mc(L.hatc||'#5a3a2a'));br.position.y=0.15;head.add(br);const bd=mesh(new THREE.CylinderGeometry(0.175,0.19,0.04,18),mc('#a8302a'));bd.position.y=0.17;head.add(bd)}
  else if(hat==='bow'){for(const sgn of[-1,1]){const b=mesh(new THREE.ConeGeometry(0.06,0.11,4),mc('#ff5fa2'));b.rotation.z=sgn*PI/2;b.position.set(0.1+sgn*0.06,0.18,0.06);head.add(b)}}
  else if(hat==='scarf'){const c=mesh(new THREE.SphereGeometry(0.235,18,12,0,TAU,0,PI*0.62),mc(L.hatc||'#c0392b'));c.rotation.x=-0.45;head.add(c)}
  else if(hat==='headband'){const t=mesh(new THREE.TorusGeometry(0.205,0.025,6,24),mc('#e8e8e8'));t.rotation.x=PI/2-0.2;t.position.y=0.09;head.add(t)}
  else if(hat==='beret'){const c=mesh(new THREE.CylinderGeometry(0.2,0.24,0.06,20),mc('#2a2a2a'));c.position.y=0.18;c.rotation.z=0.25;head.add(c)}
  else if(hat==='helmet'){const c=mesh(new THREE.SphereGeometry(0.235,18,10,0,TAU,0,PI*0.5),mc('#f2f2f2'));head.add(c)}
  if(L.bag){const bg=mesh(new THREE.BoxGeometry(0.2,0.24,0.08),mc('#8a5a3a'));bg.position.set(0.34*s,0.78,0.02);body.add(bg)}
  if(L.clip){const cb=mesh(new THREE.BoxGeometry(0.18,0.24,0.02),mc('#c8a070'));cb.position.set(0,-0.38,0.08);arms[1].add(cb);const pp=mesh(new THREE.BoxGeometry(0.15,0.19,0.005),mc('#ffffff'));pp.position.set(0,-0.38,0.095);arms[1].add(pp)}
  P.userData={legs,arms,head,body,face:fm,mood:'neutral',t:Math.random()*10,walk:0,wave:0,jump:0,shake:0,sit:0};
  const k=L.age===0?0.8:1;P.scale.setScalar(k);
  return P;
}
function setMood(P,m){const u=P.userData;if(u.mood!==m){u.mood=m;u.face.map=G3.faces[m]||G3.faces.neutral;u.face.needsUpdate=true}}
function animPerson(P,dt){const u=P.userData;u.t+=dt;const t=u.t;
  const w=u.walk;u.legs[0].rotation.x=Math.sin(t*9)*0.6*w;u.legs[1].rotation.x=-Math.sin(t*9)*0.6*w;
  u.arms[0].rotation.x=-Math.sin(t*9)*0.5*w;u.arms[1].rotation.x=Math.sin(t*9)*0.5*w;
  if(u.sit>0){u.legs[0].rotation.x=-PI/2*u.sit;u.legs[1].rotation.x=-PI/2*u.sit;u.body.position.y=-0.42*u.sit}
  else u.body.position.y=Math.abs(Math.sin(t*9))*0.04*w+Math.max(0,Math.sin(u.jump*PI))*0.25;
  if(u.wave>0){u.arms[1].rotation.z=-2.6+Math.sin(t*12)*0.35;u.arms[1].rotation.x=0}else u.arms[1].rotation.z=0.08;
  u.head.rotation.z=u.shake>0?Math.sin(t*30)*0.15:Math.sin(t*1.3)*0.04;u.head.rotation.y=u.look||0;
  u.body.rotation.z=w>0?0:Math.sin(t*1.7)*0.015;u.jump=Math.max(0,u.jump-dt*2);u.shake=Math.max(0,u.shake-dt)}
