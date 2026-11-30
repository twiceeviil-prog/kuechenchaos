'use strict';
/* ===== Stationen: Brett, Mörser, Teig, Belegen, Spieß, Getränke ===== */
const BI={x:600,y:392,S:3.3};
function meterVal(){return SH.meterOverride!=null?SH.meterOverride:(Math.sin(SH.T*3.1)+1)/2}
function chopGrade(m){const z=hasU('messer')?0.45:0.55;if(m>=z)return{q:1,t:'Perfekt!',c:'#3ddc6a'};if(m>=z-0.2)return{q:0.75,t:'Gut',c:'#ffd23f'};if(m>=0.15)return{q:0.5,t:'OK',c:'#59c7ff'};return{q:0.3,t:'Schief!',c:'#ff7a5a'}}
function drawMeter(x,y,h){const w=34;rr(x-5,y-5,w+10,h+10,10);fillC('#2b1a10');const z=hasU('messer')?0.45:0.55;
  const seg=[[0,0.15,'#d8402a'],[0.15,z-0.2,'#59c7ff'],[z-0.2,z,'#ffd23f'],[z,1,'#26c65a']];for(const[a,b,c]of seg){rr(x,y+h*(1-b),w,h*(b-a),4);fillC(c)}
  const v=meterVal(),yy=y+h*(1-v);ctx.beginPath();ctx.moveTo(x-12,yy-9);ctx.lineTo(x-1,yy);ctx.lineTo(x-12,yy+9);fillC('#fff');ctx.beginPath();ctx.moveTo(x+w+12,yy-9);ctx.lineTo(x+w+1,yy);ctx.lineTo(x+w+12,yy+9);fillC('#fff');txt('Takt',x+w/2,y+h+22,14,'#fff','center',800)}
function makeKnife(L){const g=new THREE.Group(),h=L*0.2,sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(L*0.5,0);sh.quadraticCurveTo(L*0.66,0,L*0.73,h*0.92);sh.lineTo(L*0.7,h);sh.lineTo(0,h);sh.lineTo(0,0);
  const bg=new THREE.ExtrudeGeometry(sh,{depth:L*0.012,bevelEnabled:false});bg.translate(-L*0.36,0,-L*0.006);g.add(mesh(bg,m3('#d4dbe0',{metalness:0.85,roughness:0.22})));
  const ed=mesh(new THREE.BoxGeometry(L*0.52,h*0.1,L*0.014),m3('#f6f8fa',{metalness:0.9,roughness:0.12}),false);ed.position.set(-L*0.1,h*0.05,0);g.add(ed);
  const bo=mesh(new THREE.BoxGeometry(L*0.035,h*0.8,L*0.035),m3('#9aa3a9',{metalness:0.8,roughness:0.3}));bo.position.set(-L*0.375,h*0.55,0);g.add(bo);
  const hd=mesh(new THREE.BoxGeometry(L*0.34,h*0.55,L*0.055),m3('#c0392b',{roughness:0.45}));hd.position.set(-L*0.56,h*0.6,0);g.add(hd);return g}

/* ---------- BRETT ---------- */
ST.board={size:'full',
  build(st){stRoot(st);const seg=st.seg,w=wpp(BI.x,BI.y,0,seg),bp=s2w(BI.x,BI.y+10,0,seg);
    const board=prep('cutting-board',0,PI/2,0,880*w,'x');board.position.copy(bp);st.root.add(board);st.bTop=board.userData.h;
    st.ip=s2w(BI.x,BI.y,st.bTop,seg);st.iw=96*BI.S*wpp(BI.x,BI.y,st.bTop,seg);
    st.itemG=new THREE.Group();st.itemG.position.copy(st.ip);st.root.add(st.itemG);st.cells=new THREE.Group();st.cells.position.copy(st.ip);st.root.add(st.cells);st.pieces=new THREE.Group();st.pieces.position.copy(st.ip);st.root.add(st.pieces);
    st.knife=makeKnife(st.iw);st.knife.visible=false;st.root.add(st.knife);
    const kb=prep('knife-block',0,0.4,0,120*wpp(90,230,0,seg),'x');kb.position.copy(s2w(80,236,0,seg));st.root.add(kb);const pm=prep('pepper-mill',0,0,0,46*wpp(90,430,0,seg),'x');pm.position.copy(s2w(84,440,0,seg));st.root.add(pm);const ss=prep('shaker-salt',0,0,0,40*wpp(90,520,0,seg),'x');ss.position.copy(s2w(110,540,0,seg));st.root.add(ss);
    st.cellKey='';st.pcKey=''},
  start(st,o,s){const grate=s.t==='g';Object.assign(st,{item:s.ing,kind:grate?'grate':'cut',style:grate?null:s.style,cuts:[],grades:[],done:0,lastCut:-9,g:{cs:null,dir:0,ext:0,segCut:false}});
    clearG(st.itemG);clearG(st.cells);clearG(st.pieces);st.cellKey='';st.pcKey='';
    const whole=ingWhole(s.ing,st.iw);st.whole=whole;st.itemG.add(whole);st.itemG.updateMatrixWorld(true);st.bb=new THREE.Box3().setFromObject(whole);
    // Bildschirm-Rechteck des Stücks
    const b=st.bb,c=kTmp(st.seg),P=(x,y,z)=>proj(new THREE.Vector3(x,y,z),c),my=lerp(b.min.y,b.max.y,0.6),cx=(b.min.x+b.max.x)/2,cz=(b.min.z+b.max.z)/2;
    const l=P(b.min.x,my,cz),r=P(b.max.x,my,cz),t=P(cx,my,b.min.z),bo=P(cx,my,b.max.z);st.rect={x:l.x,y:Math.min(t.y,bo.y-30),w:Math.max(60,r.x-l.x),h:Math.max(60,bo.y-t.y)};
    // Box relativ zur Gruppe
    st.lbb=st.bb.clone().translate(st.ip.clone().negate())},
  clear(st){st.item=null;clearG(st.itemG);clearG(st.cells);clearG(st.pieces);st.knife.visible=false},
  N(st){return!st.item?0:st.kind==='grate'?6:CUT[st.style].ph.reduce((a,p)=>a+p[1],0)},
  phase(st){if(!st.item||st.kind!=='cut')return null;let k=st.cuts.length;const ph=CUT[st.style].ph;for(let i=0;i<ph.length;i++){if(k<ph[i][1])return{d:ph[i][0],n:ph[i][1],i,k};k-=ph[i][1]}return null},
  fr(st,d){return st.cuts.filter(c=>c.d===d).map(c=>c.f).sort((a,b)=>a-b)},
  update(st,dt){if(!st.occ)return;if(st.cuts.length>=ST.board.N(st)){st.done+=dt;if(st.done>1.6){const q=st.grades.reduce((a,b)=>a+b,0)/st.grades.length;SH.pcuts+=st.grades.filter(g=>g>=1).length;stepDone(st,q,gradeQ(q).t,BI.x,BI.y-140)}}},
  chop(st,pos){const B=ST.board,n=B.N(st);if(st.cuts.length>=n)return;const g=chopGrade(meterVal());let cx=BI.x,cy=BI.y;const r=st.rect;
    if(st.kind==='cut'){const ph=B.phase(st),have=B.fr(st,ph.d);let best=-1,bd=1e9;for(let i=0;i<ph.n;i++){const f=(i+1)/(ph.n+1);if(have.some(h=>Math.abs(h-f)<1e-6))continue;const sp=ph.d==='v'?r.x+f*r.w:r.y+f*r.h,d=Math.abs(sp-pos);if(d<bd){bd=d;best=f}}if(best<0)return;st.cuts.push({d:ph.d,f:best});if(ph.d==='v')cx=r.x+best*r.w;else cy=r.y+best*r.h}
    else st.cuts.push({d:'g',f:0});
    st.grades.push(g.q);st.lastCut=SH.T;K.shake=1;sfx.cut();vib(12);ribbon(g.t,BI.x,446,g.c);
    const ph2=B.phase(st);if(ph2&&ph2.k===0&&ph2.i>0)toast(ph2.d==='h'?'Jetzt längs schneiden  ↔':'Jetzt quer schneiden  ↕','#ffd23f');
    const I=ING[st.item]||{},col=I.fl||I.c||'#fff';for(let i=0;i<8;i++)emit(st.kind==='grate'?BI.x+60:cx,st.kind==='grate'?BI.y:cy+rnd(-30,30),{vx:rnd(-160,160),vy:rnd(-200,-60),g:600,r:rnd(2,4),life:0.5,max:0.5,col,sc:'k'+st.seg})},
  sync(st,t){if(!st.item){st.knife.visible=false;return}const B=ST.board,n=Math.max(1,B.N(st)),k=st.cuts.length,cut=st.kind==='cut';
    st.whole.visible=st.done<(cut?1.0:0.35)&&(!cut||k===0);if(!cut){const f=1-0.65*k/n;st.whole.scale.setScalar(f);st.whole.position.x=-st.iw*0.3}
    const ck=cut&&k>0&&st.done<1.5?st.cuts.map(c=>c.d+c.f.toFixed(3)).join(','):'';
    if(ck!==st.cellKey){st.cellKey=ck;clearG(st.cells);if(ck){const bb=st.lbb,I=ING[st.item]||{},col=I.fl||I.c||'#fff';
      if(k>=n&&CUT[st.style].fam!=='half'){cutPieces(st.cells,st.item,st.style,bb,B.fr(st,'v'),B.fr(st,'h'),st.iw);st.cells.userData.fin=1}
      else{st.cells.userData.fin=0;const xs=[bb.min.x-0.02,...B.fr(st,'v').map(f=>lerp(bb.min.x,bb.max.x,f)),bb.max.x+0.02],zs=[bb.min.z-0.02,...B.fr(st,'h').map(f=>lerp(bb.min.z,bb.max.z,f)),bb.max.z+0.02],nx=xs.length-1,nz=zs.length-1,gap=st.iw*0.05;
        for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const ox=(i-(nx-1)/2)*gap,oz=(j-(nz-1)/2)*gap*2.6;
          const pl=[new THREE.Plane(new THREE.Vector3(1,0,0),-(xs[i]+ox+st.ip.x)),new THREE.Plane(new THREE.Vector3(-1,0,0),xs[i+1]+ox+st.ip.x),new THREE.Plane(new THREE.Vector3(0,0,1),-(zs[j]+oz+st.ip.z)),new THREE.Plane(new THREE.Vector3(0,0,-1),zs[j+1]+oz+st.ip.z)];
          const c=st.whole.clone(true);c.visible=true;c.scale.setScalar(1);c.position.set(ox,0,oz);c.traverse(o=>{if(o.isMesh)o.material=Array.isArray(o.material)?o.material.map(m=>fleshMat(m,col,pl)):fleshMat(o.material,col,pl)});st.cells.add(c)}}}}
    if(st.cells.userData.fin){const bb=st.lbb;st.cells.position.set(st.ip.x+(bb.min.x+bb.max.x)/2,st.ip.y+(st.done>1.2?-(st.done-1.2)*1.2:0),st.ip.z+(bb.min.z+bb.max.z)/2)}else st.cells.position.copy(st.ip);
    const gk=!cut?'g'+k:'';if(gk!==st.pcKey){st.pcKey=gk;clearG(st.pieces);if(!cut){const u=st.iw*0.32,I=ING[st.item]||{};for(let i=0;i<k*10;i++){const sd=SEED[i%120],m=mesh(new THREE.BoxGeometry(u*0.5,u*0.06,u*0.06),mc(I.fl||I.c||'#ffd84a'));m.position.set(st.iw*0.45+sd[0]*st.iw*0.25,Math.floor(i/60)*u*0.05+u*0.03,sd[1]*st.iw*0.18);m.rotation.y=sd[2];st.pieces.add(m)}}}
    st.pieces.visible=st.done<0.35;
    const ph=B.phase(st),kn=st.knife;kn.visible=!!(PTR.down&&PTR.data===st&&ph&&st.done===0);
    if(kn.visible){const lift=st.iw*0.02+clamp((SH.T-st.lastCut)*4,0,1)*st.iw*0.32,r=st.rect;
      if(ph.d==='v'){const pp=s2w(PTR.x-(st.seg*1280-K.cam.x),r.y+r.h/2,st.bTop,st.seg);kn.position.set(pp.x,st.bTop+lift,st.ip.z-st.iw*0.12);kn.rotation.set(0,PI/2-0.25,0)}
      else{const pp=s2w(r.x+r.w/2,PTR.y,st.bTop,st.seg);kn.position.set(st.ip.x+st.iw*0.1,st.bTop+lift,pp.z);kn.rotation.set(0,PI,0)}}},
  hud(st){const B=ST.board,n=B.N(st),k=st.cuts.length,r=st.rect;stepLab(st,136);
    if(st.done===0){const ph=B.phase(st);if(ph){const have=B.fr(st,ph.d);ctx.setLineDash([8,10]);for(let i=0;i<ph.n;i++){const f=(i+1)/(ph.n+1);if(have.some(h=>Math.abs(h-f)<1e-6))continue;ctx.beginPath();if(ph.d==='v'){const x=r.x+f*r.w;ctx.moveTo(x,r.y-30);ctx.lineTo(x,r.y+r.h+30)}else{const y=r.y+f*r.h;ctx.moveTo(r.x-40,y);ctx.lineTo(r.x+r.w+40,y)}strokeC('rgba(255,255,255,.85)',3)}ctx.setLineDash([]);
        if(PTR.data!==st)hintArrow(ph.d==='v'?r.x+r.w/2:r.x-70,ph.d==='v'?r.y-70:r.y+r.h/2,ph.d==='v'?'down':'right')}
      else if(st.kind==='grate'){ctx.save();ctx.translate(BI.x+150,BI.y-20);ctx.rotate(-0.5);rr(-26,-70,52,120,8);fillC(gL(-26,0,26,0,['#c9d0d5','#f4f7f9','#aab3b9']));for(let i=0;i<6;i++)for(let j=0;j<3;j++){ell(-12+j*12,-52+i*16,3,2);fillC('#5a6268')}ctx.restore();if(PTR.data!==st)hintArrow(BI.x+150,BI.y-150,'down','Schräg reiben')}}
    pill((st.kind==='grate'?'Reiben':CUT[st.style].n)+'  '+k+' / '+n,BI.x,612,18,'#fff');drawMeter(1080,200,340);trashBubble(st,BI.x+330,BI.y-170);
    // Schnittart-Symbol
    if(st.kind==='cut'){const cx=1190,cy=520;rr(cx-70,cy-50,140,100,14);fillC('rgba(25,14,6,.72)');txt('Schnitt:',cx,cy-32,13,'#ffd23f','center',800);txtFit(CUT[st.style].n,cx,cy-12,16,'#fff',130,'center',800);drawCutPreview(st.style,cx,cy+24,90)}},
  idle(st){},
  down(st,p){if(!inR(p,150,TOPH,920,520))return false;if(!st.occ){autoStart(st);return true}if(st.done>0)return true;PTR.data=st;st.g={cs:{x:p.x,y:p.y},dir:0,ext:p.y,segCut:false};return true},
  move(st,p){if(PTR.data!==st||!st.item||st.done>0||st.cuts.length>=ST.board.N(st)||!st.g.cs)return;const G=st.g,gr=st.kind==='grate',ph=gr?null:ST.board.phase(st),hz=!!(ph&&ph.d==='h');
    const val=gr?(p.x+p.y)*0.7071:hz?p.x:p.y,sv=gr?(G.cs.x+G.cs.y)*0.7071:hz?G.cs.x:G.cs.y;
    if(G.dir===0){if(Math.abs(val-sv)>10){G.dir=Math.sign(val-sv);G.ext=val}}else if((val-G.ext)*G.dir>0)G.ext=val;else if((G.ext-val)*G.dir>15){G.cs={x:p.x,y:p.y};G.dir=-G.dir;G.ext=val;G.segCut=false;return}
    if(G.segCut)return;if(gr){if(Math.abs(val-sv)>100){ST.board.chop(st,p.x);G.segCut=true}return}
    const r=st.rect;if(!hz){const lo=Math.min(p.y,G.cs.y),hi2=Math.max(p.y,G.cs.y),mx=(p.x+G.cs.x)/2,dx=Math.abs(p.x-G.cs.x);if(lo<r.y+r.h*0.3&&hi2>r.y+r.h*0.7&&dx<(hi2-lo)*0.8&&mx>r.x-30&&mx<r.x+r.w+30){ST.board.chop(st,mx);G.segCut=true}}
    else{const lo=Math.min(p.x,G.cs.x),hi2=Math.max(p.x,G.cs.x),my=(p.y+G.cs.y)/2,dy=Math.abs(p.y-G.cs.y);if(lo<r.x+r.w*0.3&&hi2>r.x+r.w*0.7&&dy<(hi2-lo)*0.8&&my>r.y-30&&my<r.y+r.h+30){ST.board.chop(st,my);G.segCut=true}}},
  finish(st){}
};
function drawCutPreview(style,cx,cy,w){const h=w*0.42;rr(cx-w/2,cy-h/2,w,h,6);fillC('#f6d9a8');const ph=CUT[style].ph;ctx.strokeStyle='#8a3a1a';ctx.lineWidth=2.5;for(const[d,n]of ph)for(let i=1;i<=n;i++){ctx.beginPath();if(d==='v'){const x=cx-w/2+w*i/(n+1);ctx.moveTo(x,cy-h/2);ctx.lineTo(x,cy+h/2)}else{const y=cy-h/2+h*i/(n+1);ctx.moveTo(cx-w/2,y);ctx.lineTo(cx+w/2,y)}ctx.stroke()}}

/* ---------- MÖRSER / RÜHRSCHÜSSEL ---------- */
ST.mix={size:'third',
  build(st){stRoot(st);const p=s2w(st.x,VCY+40,0,st.seg),w=wpp(st.x,VCY+40,0,st.seg);st.u=190*w;
    const mt=prep('mortar',0,0,0,st.u,'x');mt.position.copy(p);st.root.add(mt);st.mt=mt;st.top=mt.userData.h;
    st.paste=mesh(new THREE.CylinderGeometry(st.u*0.36,st.u*0.3,0.01,28),m3('#ffffff',{roughness:0.6}),false);st.paste.position.set(p.x,st.top*0.78,p.z);st.root.add(st.paste);
    st.pc=new THREE.Group();st.pc.position.set(p.x,st.top*0.8,p.z);st.root.add(st.pc);
    const pe=prep('mortar-pestle',0,0,0,st.u*0.75,'max');st.pestle=new THREE.Group();st.pestle.add(pe);st.root.add(st.pestle);st.pp=p;st.ang=0},
  start(st,o,s){Object.assign(st,{items:s.items,p:0,good:0,tot:0,spd:0,ang:0});clearG(st.pc);s.items.forEach((id,k)=>{for(let i=0;i<4;i++){const sd=SEED[k*9+i*2],m=pieceMesh(id,st.u*0.5,'cube');m.position.x+=sd[0]*st.u*0.25;m.position.z+=sd[1]*st.u*0.25;st.pc.add(m)}});st.paste.material.color.set(colMix(s.items))},
  clear(st){clearG(st.pc);st.items=null},
  update(st,dt){st.spd*=Math.pow(0.1,dt);if(st.occ&&st.p>=1){stepDone(st,st.good/Math.max(1e-3,st.tot),null,st.x,250)}},
  sync(st,t){const on=!!st.occ;st.paste.visible=on;st.pc.visible=on;if(on){st.pc.scale.setScalar(1-st.p*0.85);st.paste.scale.setScalar(0.3+st.p*0.7)}
    const a=st.ang;st.pestle.position.set(st.pp.x+Math.cos(a)*st.u*0.12*(on?1:0),st.top*0.55,st.pp.z+Math.sin(a)*st.u*0.1*(on?1:0));st.pestle.rotation.set(Math.sin(a)*0.4,0,Math.cos(a)*0.4-0.2)},
  hud(st){stepLab(st,136);const x=st.x,y=230;rr(x-110,y-14,220,28,14);fillC('rgba(25,14,6,.75)');rr(x-104,y-8,208*clamp(st.p,0,1),16,8);fillC('#3ddc6a');txt(Math.round(st.p*100)+' %',x,y+1,14,'#fff','center',800);
    // Tempo-Anzeige
    const sp=clamp(st.spd/18,0,1),ty=y+40;rr(x-110,ty-10,220,20,10);fillC('#2b1a10');rr(x-104,ty-6,208*0.28,12,6);fillC('#59c7ff');rr(x-104+208*0.28,ty-6,208*0.5,12,6);fillC('#26c65a');rr(x-104+208*0.78,ty-6,208*0.22,12,6);fillC('#f03a24');const mx=x-104+208*sp;ctx.beginPath();ctx.moveTo(mx,ty-12);ctx.lineTo(mx-7,ty-22);ctx.lineTo(mx+7,ty-22);fillC('#fff');
    pill(st.spd>14?'Zu schnell – es spritzt!':st.spd<5&&st.tot>0?'Schneller kreisen!':'Im Kreis wischen = mörsern',x,ty+34,15,st.spd>14?'#ffb3a8':'#fff');trashBubble(st,x-130,330)},
  down(st,p){if(dist(p.x,p.y,st.x,VCY+20)>180)return false;if(!st.occ){autoStart(st);return true}PTR.data=st;st.la=Math.atan2(p.y-(VCY+20),p.x-st.x);return true},
  move(st,p){if(PTR.data!==st||!st.occ)return;const a=Math.atan2(p.y-(VCY+20),p.x-st.x);let da=a-st.la;if(da>PI)da-=TAU;if(da<-PI)da+=TAU;st.la=a;const r=dist(p.x,p.y,st.x,VCY+20);if(r<25)return;const ad=Math.abs(da);st.ang+=da;st.spd=lerp(st.spd,ad/Math.max(DT,0.008),0.25);st.tot+=ad;if(st.spd>=5&&st.spd<=14)st.good+=ad;else if(st.spd>14)st.good+=ad*0.4;else st.good+=ad*0.7;st.p+=ad/(TAU*4);if(Math.random()<ad*0.6)sfx.grind()},
  finish(st){}
};

/* ---------- TEIG AUSROLLEN ---------- */
ST.dough={size:'full',
  build(st){stRoot(st);const seg=st.seg,w=wpp(640,410,0,seg),bp=s2w(640,420,0,seg);
    const bd=mesh(new THREE.BoxGeometry(900*w,0.1,430*w),m3('#ffffff',{map:woodTex('#d8a86a','#b07a42',[3,2]),roughness:0.8}));bd.position.set(bp.x,0.05,bp.z);st.root.add(bd);st.top=0.1;
    const fl=mesh(new THREE.CircleGeometry(380*w,32),m3('#fbf8f0',{transparent:true,opacity:0.55,roughness:1}),false);fl.rotation.x=-PI/2;fl.position.set(bp.x,0.102,bp.z);st.root.add(fl);
    st.R=300*w;st.dg=mesh(new THREE.CylinderGeometry(1,1,1,40),m3('#f6e2b8',{roughness:0.85}));st.dg.position.set(bp.x,0.1,bp.z);st.root.add(st.dg);st.c=bp;
    const pin=prep('rollingPin',0,0,0,520*w,'max');if(pin.userData.d>pin.userData.w)pin.rotation.y=PI/2;pin.position.y=-pin.userData.h/2;st.pinR=new THREE.Group();st.pinR.add(pin);st.pinR.position.y=pin.userData.h/2;st.pin=new THREE.Group();st.pin.add(st.pinR);st.pinA=0;st.root.add(st.pin);st.pinP=new THREE.Vector3(bp.x,0.1,bp.z+st.R*1.2);st.pin.position.copy(st.pinP);
    const fb=prep('bowl',0,0,0,160*wpp(160,300,0,seg),'x');fb.position.copy(s2w(150,300,0,seg));st.root.add(fb);const fm=mesh(new THREE.SphereGeometry(55*wpp(160,300,0,seg),12,8,0,TAU,0,PI/2),mc('#fbf8f0'));fm.scale.y=0.5;fm.position.copy(s2w(150,300,0,seg));fm.position.y+=fb.userData.h*0.6;st.root.add(fm);st.r=0.45},
  start(st,o,s){Object.assign(st,{dough:s.dough,r:0.42,strokes:0,torn:false,g:{dir:0,ext:0,acc:0}});st.dg.material.color.set(DOUGH[s.dough].c)},
  clear(st){st.dough=null},
  update(st,dt){},
  sync(st,t){const on=!!st.occ;st.dg.visible=on;if(on){const D=DOUGH[st.dough],r=st.R*st.r*D.r,th=0.06*(0.55/Math.max(0.3,st.r));st.dg.scale.set(r*(D.oval?1.25:1),Math.max(0.006,th),r*(D.oval?0.72:1));st.dg.position.y=st.top+th/2}
    if(on&&PTR.down&&PTR.data===st){const p=s2w(PTR.x-(st.seg*1280-K.cam.x),PTR.y,st.top+0.06,st.seg);const q=st.pin.position.clone();st.pin.position.lerp(p,0.5);const mv=st.pin.position.clone().sub(q);const ta=st.g.vert?0:PI/2;st.pinA+=(ta-st.pinA)*0.15;st.pin.rotation.set(0,st.pinA,0);st.pinR.rotation.x+=(st.g.vert?mv.z:-mv.x)/0.06}else st.pin.position.lerp(st.pinP,0.1)},
  hud(st){stepLab(st,136);const D=DOUGH[st.dough];// Zielring
    const c=kTmp(st.seg),cp=proj(new THREE.Vector3(st.c.x,st.top,st.c.z),c),ep=proj(new THREE.Vector3(st.c.x+st.R*D.r*(D.oval?1.25:1),st.top,st.c.z),c),zp=proj(new THREE.Vector3(st.c.x,st.top,st.c.z+st.R*D.r*(D.oval?0.72:1)),c);
    const rx=ep.x-cp.x,ry=zp.y-cp.y;ctx.setLineDash([10,8]);for(const k of[0.92,1.08]){ell(cp.x,cp.y,rx*k,ry*k);strokeC(k<1?'rgba(61,220,106,.9)':'rgba(255,255,255,.7)',3)}ctx.setLineDash([]);
    const q=1-Math.abs(st.r-1)*3,ok=st.r>=0.7;pill(st.torn?'Gerissen! Zu dünn':st.r<0.92?'Ausrollen: hin und her wischen':st.r<=1.08?'Perfekte Größe! ✓ drücken':'Zu groß!',640,612,18,st.r>=0.92&&st.r<=1.08?'#3ddc6a':st.r>1.08?'#ffb3a8':'#fff');
    rr(500,590-44,280,14,7);fillC('rgba(0,0,0,.4)');rr(500,590-44,280*clamp(st.r/1.3,0,1),14,7);fillC(st.r<0.92?'#59c7ff':st.r<=1.08?'#3ddc6a':'#f03a24');ctx.fillStyle='#fff';ctx.fillRect(500+280*0.92/1.3,590-48,3,22);ctx.fillRect(500+280*1.08/1.3,590-48,3,22);
    if(ok)okBubble(st,900,330);trashBubble(st,380,330);if(st.strokes===0&&PTR.data!==st)hintArrow(640,330,'right','Wischen')},
  down(st,p){if(!inR(p,170,180,940,440))return false;if(!st.occ){autoStart(st);return true}PTR.data=st;st.g={dir:0,ext:0,acc:0,sx:p.x,sy:p.y,vert:false};return true},
  move(st,p){if(PTR.data!==st||!st.occ||st.torn)return;const G=st.g,dx=p.x-PTR.lx,dy=p.y-PTR.ly;const vert=Math.abs(dy)>Math.abs(dx);G.vert=vert;const v=vert?dy:dx,d=Math.sign(v);G.acc+=Math.abs(v);
    if(d&&G.dir&&d!==G.dir&&G.acc>80){st.strokes++;st.r+=0.07*clamp(G.acc/220,0.6,1.3);G.acc=0;sfx.roll();if(st.r>1.28){st.torn=true;sfx.bad();toast('Zu dünn ausgerollt – der Teig reißt!','#ffb3a8')}}if(d)G.dir=d},
  finish(st){const q=st.torn?0.25:clamp(1-Math.abs(st.r-1)*3.2,0.2,1);stepDone(st,q,st.torn?'Gerissen!':q>=0.9?'Perfekt!':st.r<1?'Etwas dick':'Etwas dünn',640,300)}
};

/* ---------- BELEGEN / ANRICHTEN / PANIEREN ---------- */
const DISTRACT=['ketchup','mayo','kaese','salatblatt','zwiebel','gurken','senf','oliven','chili','sesam','koriander','joghurt','salsa','petersilie'];
const STACKB=new Set(['bun','toast']);
ST.assemble={size:'full',
  build(st){stRoot(st);const seg=st.seg,w=wpp(640,380,0,seg),bp=s2w(640,380,0,seg);st.u=320*w;st.c=bp;
    const mat=mesh(new THREE.BoxGeometry(980*w,0.04,470*w),m3('#ffffff',{map:woodTex('#e0b880','#b88a52',[3,2]),roughness:0.8}));mat.position.set(bp.x,0.02,bp.z+40*w);st.root.add(mat);
    st.work=new THREE.Group();st.work.position.set(bp.x,0.04,bp.z);st.root.add(st.work);st.bins=[]},
  start(st,o,s){const coat=s.t==='k';const layers=s.layers.slice();
    const prepd=new Set(o.steps.filter(z=>z.state==='done').map(z=>z.out));
    let base=s.base;let L=layers;if(!coat&&L[0]===base&&(base==='hotdogbun'||base==='pita'||base==='tortilla'||base==='lavash'||base==='baguette'||base==='spiess'||base==='yufka'||base==='teigblatt'||base==='reispapier'||base==='wanblatt'||base==='maisblatt'||base==='pfannkuchen'||base==='dosa'||base==='crepe'||base==='nori'))L=L.slice(1);
    // Brötchen/Toast: erste Lage = Unterteil
    const stack=STACKB.has(BASES[base])||base==='semmel';
    Object.assign(st,{dish:o.d,step:s,off:s.layers.length-L.length,coat,base,L,idx:0,err:0,stack,roll:s.roll,fold:s.fold,phase:'layers',rolls:0,done:0,dip:0,prepd,y:0,shakeBin:-1,shakeT:0});
    const uniq=[...new Set(L)];const dis=shuffle(DISTRACT.filter(d=>!uniq.includes(d))).slice(0,Math.max(1,Math.min(2,7-uniq.length)));
    st.bins=shuffle(uniq.concat(dis).map(id=>({id,prep:prepd.has(id)})));
    clearG(st.work);st.layerG=new THREE.Group();
    if(coat){const it=ingWhole(s.ing,st.u*0.8);st.coatMats=ownMats(it);st.coatBase=st.coatMats.map(m=>'#'+m.color.getHexString());st.item=it;st.work.add(it);
      st.bowls=[];}
    else{const bm=baseMesh(base==='teller'&&st.L.includes('bun')?'teller':base,st.u);st.bm=bm;st.work.add(bm);st.y=bm.userData.top;st.layerG.position.y=0;st.work.add(st.layerG);st.kindB=bm.userData.kind}
    st.rollG=null;st.prev=null;if(!coat)ST.assemble.refresh(st,false)},
  clear(st){clearG(st.work);st.bins=[];st.item=null;st.prev=null},
  refresh(st,done){if(st.coat||typeof assemblePreview!=='function')return false;let m;try{m=assemblePreview(st.dish,st.step,st.off+st.idx,st.u*1.35,done)}catch(e){console.error('preview',e);return false}
    if(st.prev){st.work.remove(st.prev);disposeTree(st.prev)}m.traverse(q=>{if(q.isMesh){q.castShadow=true;q.receiveShadow=true}});st.prev=m;st.work.add(m);if(st.bm)st.bm.visible=false;if(st.layerG)st.layerG.visible=false;m.userData.pop=st.idx>0?1:0;return true},
  addLayer(st,id){const u=st.u;let m;const kind=st.kindB;
    if(st.stack||st.base==='bun'||st.base==='semmel'||st.base==='toast'){const last=st.idx===st.L.length-1;m=layerMesh(id,u*0.85,{stack:true,top:last&&(id==='bun'||id==='semmel'||id==='toast')});m.position.y=st.y;st.y+=m.userData.h;st.layerG.add(m);m.userData.drop=1;return}
    if(kind==='stick'){const n=3;for(let i=0;i<n;i++){const p=pieceMesh(id,u*0.7,'cube');p.position.set((st.idx*0.5+i-1.5)*u*0.16,u*0.09,0);st.layerG.add(p)}return}
    if(kind==='nori'){const cols=ING[id]?ING[id].c:ingC(id);if(id==='sushireis'||id==='reis'){m=mesh(new THREE.BoxGeometry(u*0.9,u*0.04,u*0.7),mc('#fbfaf4',{roughness:0.95}));m.position.y=st.y+u*0.02;st.y+=u*0.04}else{m=mesh(new THREE.BoxGeometry(u*0.9,u*0.05,u*0.1),m3(ING[id]&&ING[id].fl||cols));m.position.set(0,st.y+u*0.025,(st.idx-2)*u*0.06)}st.layerG.add(m);return}
    if(kind==='nigiri'){if(id==='sushireis'||id==='reis'){m=mesh(new THREE.CapsuleGeometry(u*0.1,u*0.25,4,10),mc('#fbfaf4',{roughness:0.95}));m.rotation.z=PI/2;m.scale.set(1,1,1.3);m.position.y=st.y+u*0.1;st.y+=u*0.18}else if(id==='nori'){m=mesh(new THREE.BoxGeometry(u*0.06,u*0.24,u*0.34),mc('#1c2a1c'));m.position.y=st.y-u*0.02}else if(id==='wasabi'||id==='umeboshi'){m=mesh(new THREE.SphereGeometry(u*0.04,8,6),mc(ING[id].c));m.position.y=st.y+u*0.01}else{m=mesh(new THREE.BoxGeometry(u*0.5,u*0.04,u*0.3),m3(ING[id]&&ING[id].fl||ingC(id)));m.position.set(0,st.y+u*0.02,0);m.rotation.y=0.05*st.idx;st.y+=u*0.03;if(id==='lachs'){for(let i=0;i<4;i++){const s2=mesh(new THREE.BoxGeometry(u*0.01,u*0.041,u*0.3),mc('#fff0e0'));s2.position.set(-u*0.18+i*u*0.12,m.position.y,0);s2.rotation.y=0.4;st.layerG.add(s2)}}}st.layerG.add(m);return}
    const sc=kind==='oval'?[1.2,0.7]:kind==='long'?[1.6,0.45]:kind==='bowl'?[0.7,0.7]:kind==='dish'?[1.1,0.75]:kind==='sheet'?[1,0.8]:kind==='leaf'||kind==='halfveg'?[0.9,0.55]:kind==='pocket'?[0.7,0.3]:kind==='slab'?[0.85,0.55]:[1,1];
    m=layerMesh(id,u*0.9*(kind==='plate'?0.85:1),{fam:'cube'});m.scale.set(sc[0],1,sc[1]);m.position.y=st.y+st.idx*0.003+(kind==='pocket'?u*0.15:0);st.layerG.add(m)},
  update(st,dt){st.dip=Math.max(0,st.dip-dt*2.5);st.shakeT=Math.max(0,st.shakeT-dt*3);if(!st.occ)return;
    if(st.phase==='done'){st.done+=dt;if(st.done>0.7){const q=clamp(1-st.err*0.25,0.2,1);stepDone(st,q,st.err?(st.err===1?'Ein Fehler':st.err+' Fehler'):'Perfekt!',640,260)}}},
  sync(st,t){if(!st.occ)return;
    if(st.coat&&st.item){st.item.position.y=-Math.sin(st.dip*PI)*st.u*0.1;st.item.rotation.z=Math.sin(st.dip*PI*2)*0.2;const k=st.idx/Math.max(1,st.L.length);st.coatMats.forEach((m,i)=>{const lc=st.idx>0?(ING[st.L[st.idx-1]]||{}).c||'#e0a850':st.coatBase[i];m.color.set(st.idx>0?mix(st.coatBase[i],lc,0.55+k*0.35):st.coatBase[i])})}
    st.layerG&&st.layerG.children.forEach(m=>{if(m.userData.drop>0){m.userData.drop=Math.max(0,m.userData.drop-DT*5);m.position.y+=m.userData.drop*0.02}});
    if(st.rollG){st.rollG.scale.y=lerp(st.rollG.scale.y,1,0.2)}
    if(st.prev&&st.prev.userData.pop>0){const p=st.prev.userData.pop=Math.max(0,st.prev.userData.pop-DT*4);st.prev.scale.set(1+p*0.04,1-p*0.05,1+p*0.04)}},
  hud(st){stepLab(st,136);const n=st.bins.length,bw=Math.min(150,1060/n),x0=640-(n-1)*bw/2,by=596;
    if(st.phase==='layers'){
      // Reihenfolge-Leiste
      const L=st.L,sw=Math.min(84,900/L.length),sx0=640-(L.length-1)*sw/2;L.forEach((id,i)=>{const x=sx0+i*sw,done=i<st.idx,cur=i===st.idx;rr(x-sw/2+3,172,sw-6,52,10);fillC(done?'rgba(61,220,106,.85)':cur?'rgba(255,210,63,.95)':'rgba(25,14,6,.6)');drawIcon(ikey(st,id),x,192,34);txtFit(ingN(id),x,214,11,done||cur?'#2a1408':'#fff',sw-10,'center',800);if(i<L.length-1){ctx.beginPath();ctx.moveTo(x+sw/2-3,198);ctx.lineTo(x+sw/2+3,198);strokeC('#fff',2)}});
      st.bins.forEach((b,i)=>{const x=x0+i*bw,sh=st.shakeBin===i?Math.sin(st.shakeT*30)*8*st.shakeT:0,dn=PTR.down&&inR(PTR,st.seg*1280-K.cam.x+x-bw/2+6,by-56,bw-12,112);
        ctx.save();ctx.translate(x+sh,by+(dn?3:0));shadow(8,'rgba(0,0,0,.4)',4);rr(-bw/2+6,-56,bw-12,112,16);fillC(gL(0,-56,0,56,['#fff8ea','#efd6ae']));noShadow();rr(-bw/2+6,-56,bw-12,112,16);strokeC('#8a5a30',2.5);
        drawIcon(ikey(st,b.id),0,-14,64);txtFit(ingN(b.id),0,38,14,'#3a1a08',bw-22,'center',800);if(b.prep){circ(bw/2-16,-44,10);fillC('#3ddc6a');txt('✓',bw/2-16,-43,12,'#fff','center',900)}ctx.restore();
        sHit(st,x-bw/2+6,by-56,bw-12,112,()=>ST.assemble.tap(st,i))})}
    else if(st.phase==='roll'||st.phase==='fold'){hintArrow(640,320,st.phase==='roll'?'up':'right',st.phase==='roll'?'Nach oben wischen = einrollen ('+st.rolls+'/2)':'Zur Seite wischen = zuklappen');pill('Jetzt '+(st.phase==='roll'?'rollen':'falten')+'!',640,600,20,'#ffd23f')}
    trashBubble(st,1080,300);if(st.err)pill('Fehler: '+st.err,1080,360,15,'#ffb3a8')},
  tap(st,i){const b=st.bins[i];if(st.phase!=='layers')return;const want=st.L[st.idx];
    if(b.id===want){if(st.coat){st.dip=1;sfx.plop()}else{if(!st.prev)ST.assemble.addLayer(st,b.id);sfx.pop()}st.idx++;if(st.prev)ST.assemble.refresh(st,false);vib(8);
      if(st.idx>=st.L.length){if(st.roll){st.phase='roll';toast('Alles drauf – jetzt einrollen!','#ffd23f')}else if(st.fold){st.phase='fold';toast('Alles drin – jetzt zuklappen!','#ffd23f')}else st.phase='done'}}
    else{st.err++;st.shakeBin=i;st.shakeT=1;sfx.bad();vib(40);toast('Falsch! Als Nächstes: '+ingN(want),'#ffb3a8')}},
  makeRoll(st,fold){if(st.prev&&ST.assemble.refresh(st,true)){st.prev.userData.pop=1.5;return}const u=st.u,bc=st.kindB==='nori'?'#1c2a1c':(ING[st.base]||{}).c||'#f2dca0';st.layerG.visible=false;if(st.bm)st.bm.visible=st.kindB==='nori';
    let m;if(fold){m=mesh(new THREE.CylinderGeometry(u*0.42,u*0.42,u*0.1,28,1,false,0,PI),m3(bc,{roughness:0.8}));m.position.y=u*0.05}
    else{const cols=st.L.map(id=>(ING[id]||{}).c||'#888');m=new THREE.Group();const c=mesh(new THREE.CylinderGeometry(u*0.13,u*0.13,u*0.85,24),[m3(bc,{roughness:0.8}),m3(cols[1]||cols[0]||'#fff'),m3(cols[1]||cols[0]||'#fff')]);c.rotation.z=PI/2;c.position.y=u*0.13;m.add(c)}
    st.rollG=m;m.scale.y=0.2;st.work.add(m)},
  down(st,p){if(!inR(p,150,150,980,520))return false;if(!st.occ){autoStart(st);return true}PTR.data=st;st.g={sx:p.x,sy:p.y,f:false};return true},
  move(st,p){if(PTR.data!==st||!st.occ||st.g.f)return;
    if(st.phase==='roll'&&st.g.sy-p.y>90){st.g.f=true;st.rolls++;sfx.roll();if(st.rolls>=2){ST.assemble.makeRoll(st,false);st.phase='done';ribbon('Gerollt!',640,300,'#3ddc6a')}}
    else if(st.phase==='fold'&&Math.abs(p.x-st.g.sx)>110){st.g.f=true;sfx.roll();ST.assemble.makeRoll(st,true);st.phase='done';ribbon('Zugeklappt!',640,300,'#3ddc6a')}},
  finish(st){}
};

/* ---------- DREHSPIESS (Döner, Gyros, Al Pastor) ---------- */
const SPITC={doener:['#a8642e','#6a3a14','#c88a5a'],gyros:['#b06a30','#7a4418','#d09868'],pastor:['#c8502a','#8a2a10','#e07a4a']};
ST.spit={size:'full',
  build(st){stRoot(st);const seg=st.seg,w=wpp(640,500,0,seg),bp=s2w(640,560,0,seg);st.w=w;const H2=440*w;st.H=H2;st.base=bp;
    const tray=mesh(new THREE.BoxGeometry(300*w,0.06,200*w),m3('#b9c1c7',{metalness:0.75,roughness:0.28}));tray.position.set(bp.x,0.03,bp.z);st.root.add(tray);
    const back=mesh(new THREE.BoxGeometry(320*w,H2*1.25,40*w),m3('#d5dbdf',{metalness:0.7,roughness:0.3}));back.position.set(bp.x,H2*0.62,bp.z-150*w);st.root.add(back);
    st.heater=mesh(new THREE.BoxGeometry(230*w,H2*1.0,8*w),m3('#3a1a0a',{emissive:'#ff3a0a',emissiveIntensity:0.6}),false);st.heater.position.set(bp.x,H2*0.6,bp.z-128*w);st.root.add(st.heater);
    const rod=mesh(new THREE.CylinderGeometry(6*w,6*w,H2*1.35,10),m3('#e6ebee',{metalness:0.9,roughness:0.2}));rod.position.set(bp.x,H2*0.67,bp.z);st.root.add(rod);
    const C=SPITC[st.kind]||SPITC.doener;st.meatM=m3(C[0],{roughness:0.9,flatShading:true});
    const prof=[];for(let i=0;i<=12;i++){const y=i/12;prof.push([(1-y*0.45)*95*w*(1+0.04*Math.sin(i*2.7)),0.05*H2+y*H2])}prof.unshift([0,0.05*H2]);prof.push([0,1.05*H2]);
    st.cone=latheMesh(prof,st.meatM,24);st.cone.position.set(bp.x,0,bp.z);st.root.add(st.cone);
    if(st.kind==='pastor'){const an=prep('pineapple',0,0,0,90*w,'x');an.position.set(bp.x,H2*1.08,bp.z);st.root.add(an)}
    st.knife=makeKnife(240*w);st.knife.visible=false;st.root.add(st.knife);
    st.shav=new THREE.Group();st.root.add(st.shav);st.crust=0.6;st.slices=0},
  start(st,o,s){st.slices=0;st.sq=[];st.need=3;clearG(st.shav)},
  clear(st){clearG(st.shav);st.slices=0},
  update(st,dt){const r=hasU('motor')?0.085:0.11;if(st.occ)st.crust=Math.min(1.5,st.crust+r*dt);else st.crust+=(0.85-st.crust)*Math.min(1,dt*0.15);
    if(st.occ&&st.slices>=st.need){st.fin=(st.fin||0)+dt;if(st.fin>0.6){st.fin=0;const q=st.sq.reduce((a,b)=>a+b,0)/st.sq.length;stepDone(st,q,gradeQ(q).t,640,260)}}},
  sync(st,t){st.cone.rotation.y=t*0.8;const C=SPITC[st.kind]||SPITC.doener,c=st.crust;st.meatM.color.set(c<0.9?mix(C[2],C[0],c/0.9):mix(C[0],'#2a1408',(c-0.9)/0.6));st.heater.material.emissiveIntensity=0.5+Math.sin(t*4)*0.1;
    st.knife.visible=!!(PTR.down&&PTR.data===st);if(st.knife.visible){const p=s2wz(PTR.x-(st.seg*1280-K.cam.x),PTR.y,st.base.z+95*st.w*0.8,st.seg);st.knife.position.copy(p);st.knife.rotation.set(0,0,-PI/2+0.15)}
    st.shav.children.forEach(m=>{if(m.userData.v!=null){m.position.y=Math.max(0.07,m.position.y+m.userData.v*DT);m.userData.v-=9*DT}})},
  hud(st){stepLab(st,136);drawGauge(1000,240,46,st.crust,null,null,'Kruste');pill('Scheiben '+st.slices+' / '+st.need,640,612,18,'#fff');
    pill(st.crust<0.72?'Kruste noch zu hell – kurz warten':st.crust<=1.05?'Jetzt abschneiden! ↓':'Zu dunkel – schnell schneiden!',640,190,16,st.crust<0.72?'#8fd4ff':st.crust<=1.05?'#3ddc6a':'#ffab1f');
    if(PTR.data!==st)hintArrow(760,330,'down','Von oben nach unten');trashBubble(st,330,300)},
  idle(st){drawGauge(1000,240,46,st.crust,null,null,'Kruste')},
  down(st,p){if(!inR(p,420,140,440,500))return false;if(!st.occ){autoStart(st);return true}PTR.data=st;st.g={sy:p.y,done:false};return true},
  move(st,p){if(PTR.data!==st||!st.occ||st.g.done||st.slices>=st.need)return;if(p.y-st.g.sy>150){st.g.done=true;const g=gradeD(st.crust);st.sq.push(g.q);st.slices++;st.crust=Math.max(0.15,st.crust-0.42);sfx.cut();vib(14);K.shake=0.6;ribbon(g.t,640,420,g.c);
      const C=SPITC[st.kind]||SPITC.doener;for(let i=0;i<6;i++){const m=mesh(new THREE.BoxGeometry(40*st.w,4*st.w,18*st.w),mc(C[0]));m.position.set(st.base.x+rnd(-0.3,0.3),st.H*rnd(0.3,0.8),st.base.z+90*st.w);m.rotation.set(rnd(0,3),rnd(0,3),rnd(0,3));m.userData.v=0;st.shav.add(m)}}},
  up(st){if(PTR.data===st)st.g.done=false},
  finish(st){}
};

/* ---------- GETRÄNKE ---------- */
const TAPX=[400,640,880];
ST.drinks={size:'full',
  build(st){stRoot(st);const seg=st.seg,tray=s2w(640,602,0,seg),tw=wpp(640,602,0,seg);st.dk=SH.drinks;
    const tr=mesh(new THREE.BoxGeometry(780*tw,0.06,120*tw),m3('#2f3338',{metalness:0.5,roughness:0.5}));tr.position.set(tray.x,0.03,tray.z);st.root.add(tr);
    for(let i=0;i<40;i++){const b=mesh(new THREE.BoxGeometry(6*tw,0.012,110*tw),mc('#4b5058'),false);b.position.set(tray.x-380*tw+i*19.5*tw,0.066,tray.z);st.root.add(b)}
    st.trayTop=0.07;st.cupZ=tray.z;const ur=60*tw;const zFace=tray.z-ur*2.6;
    const tl=s2wz(250,132,zFace,seg),br=s2wz(1030,432,zFace,seg),MW=br.x-tl.x,MD=0.7,MH=tl.y;
    const body=mesh(new THREE.BoxGeometry(MW,MH,MD),m3('#e4e7ea',{metalness:0.55,roughness:0.3}));body.position.set((tl.x+br.x)/2,MH/2,zFace-MD/2);st.root.add(body);
    const hh=(tl.y-s2wz(250,176,zFace,seg).y);const head=mesh(new THREE.BoxGeometry(MW+0.02,hh,0.06),new THREE.MeshStandardMaterial({map:labelTex('GETRÄNKE','#2d3440','#ffffff',1024,64,36),roughness:0.5}));head.position.set(body.position.x,MH-hh/2,zFace+0.03);st.root.add(head);
    st.btn=[];st.noz=[];
    st.dk.forEach((k,i)=>{const D=DRINK[k],x=TAPX[i],pc=s2wz(x,256,zFace,seg),pw2=208*(MW/780),ph=pw2*140/208;
      const pt=cTex(416,280,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,D.p);g.addColorStop(1,D.p2);c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.moveTo(0,20);c.lineTo(170,0);c.lineTo(50,h);c.lineTo(0,h);c.fill();c.fillStyle='#fff';let fs=78;c.font='900 '+fs+'px sans-serif';while(c.measureText(D.n.toUpperCase()).width>w-30&&fs>30){fs-=4;c.font='900 '+fs+'px sans-serif'}c.textAlign='center';c.textBaseline='middle';c.lineWidth=10;c.strokeStyle=D.p2;c.strokeText(D.n.toUpperCase(),w/2,110);c.fillText(D.n.toUpperCase(),w/2,110);c.font='bold 26px sans-serif';c.fillStyle='rgba(255,255,255,.9)';c.fillText('gedrückt halten',w/2,205)});
      const pn=mesh(new THREE.BoxGeometry(pw2,ph,0.05),[mc(D.p2),mc(D.p2),mc(D.p2),mc(D.p2),new THREE.MeshStandardMaterial({map:pt,roughness:0.4}),mc(D.p2)]);pn.position.set(pc.x,pc.y,zFace+0.03);st.root.add(pn);
      const bp=s2wz(x,366,zFace,seg),bt=mesh(new THREE.CylinderGeometry(30*MW/780,30*MW/780,0.12,24),m3(D.p,{roughness:0.35}));bt.rotation.x=PI/2;bt.position.set(bp.x,bp.y,zFace+0.06);bt.userData.z=zFace+0.06;st.root.add(bt);st.btn.push(bt);
      const np=s2wz(x,418,zFace,seg),nz3=mesh(new THREE.CylinderGeometry(12*MW/780,9*MW/780,0.3,12),m3('#2b2f35',{metalness:0.6,roughness:0.3}));nz3.position.set(np.x,np.y,zFace+0.16);st.root.add(nz3);st.noz.push(nz3)});
    const cg=new THREE.Group();st.root.add(cg);st.cupG=cg;const CH=s2wz(640,438,tray.z,seg).y-st.trayTop;st.CH=CH;const rT=62*tw,rB=47*tw;st.rT=rT;st.rB=rB;
    const glass=new THREE.Mesh(new THREE.CylinderGeometry(rT,rB,CH,40,1,true),new THREE.MeshStandardMaterial({color:0xe8f2f8,transparent:true,opacity:0.28,roughness:0.05,side:THREE.DoubleSide,depthWrite:false}));glass.position.y=CH/2;glass.renderOrder=3;cg.add(glass);
    const rim=mesh(new THREE.TorusGeometry(rT,rT*0.035,8,40),m3('#ffffff',{transparent:true,opacity:0.7}),false);rim.rotation.x=PI/2;rim.position.y=CH;cg.add(rim);
    st.liqM=m3('#888888',{roughness:0.2});const lq=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,32),st.liqM);lq.renderOrder=1;cg.add(lq);st.lq=lq;
    const fo=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,32),m3('#fbfbf2',{roughness:0.9}));fo.renderOrder=2;cg.add(fo);st.foam=fo;
    for(const L of[0.78,0.92]){const r=rB+(rT-rB)*L,t=new THREE.Mesh(new THREE.TorusGeometry(r*1.01,r*0.025,6,40),new THREE.MeshBasicMaterial({color:0x1faa4f}));t.rotation.x=PI/2;t.position.y=CH*L;t.renderOrder=4;cg.add(t)}
    const sm=new THREE.Mesh(new THREE.CylinderGeometry(tw*5,tw*5,1,10),st.liqM);st.root.add(sm);st.stream=sm;st.cup={x:640,level:0,foam:0,drink:null,mixed:false,pour:null,spill:0};st.pourT=0},
  start(st,o,s){st.want=s.drink;st.cup={x:640,level:0,foam:0,drink:null,mixed:false,pour:null,spill:0}},
  clear(st){st.cup={x:640,level:0,foam:0,drink:null,mixed:false,pour:null,spill:0};st.want=null},
  update(st,dt){const c=st.cup;c.x+=((c.pour?TAPX[st.dk.indexOf(c.pour)]:640)-c.x)*Math.min(1,dt*10);
    if(c.pour&&!c.spill){c.level+=0.3*(hasU('zapf')?1.35:1)*dt;c.foam=Math.min(DRINK[c.pour].foam?0.12:0.06,c.foam+0.25*dt);st.pourT-=dt;if(st.pourT<=0){sfx.pour();st.pourT=0.14}if(c.level+c.foam>1.03){c.spill=0.01;c.pour=null;sfx.bad();vib(60);toast('Übergelaufen!','#ffb3a8')}}
    else c.foam=Math.max(0,c.foam-0.06*dt);if(c.spill){c.spill+=dt;if(c.spill>1.4){st.cup={x:640,level:0,foam:0,drink:null,mixed:false,pour:null,spill:0}}}},
  sync(st,t){const c=st.cup;st.dk.forEach((k,i)=>{const b=st.btn[i];b.position.z=b.userData.z-(c.pour===k?0.05:0)});
    const cp=s2w(c.x,598,st.trayTop,st.seg);st.cupG.position.set(cp.x,st.trayTop,st.cupZ);st.cupG.visible=!!st.occ;
    const col=c.mixed?'#6b5a3a':c.drink?DRINK[c.drink].c:'#888888',L=clamp(c.level,0,1.05),lh=Math.max(0.001,L*st.CH),rAt=f=>st.rB+(st.rT-st.rB)*clamp(f,0,1);
    st.liqM.color.set(col);st.lq.visible=L>0.005;st.lq.scale.set(rAt(L)*0.97,lh,rAt(L)*0.97);st.lq.position.y=lh/2;
    const fh=c.foam*st.CH;st.foam.visible=L>0.005&&fh>0.002;st.foam.scale.set(rAt(L+c.foam)*0.97,Math.max(0.001,fh),rAt(L+c.foam)*0.97);st.foam.position.y=lh+fh/2;
    const sm=st.stream;sm.visible=!!(c.pour&&!c.spill);if(sm.visible){const nz=st.noz[st.dk.indexOf(c.pour)],y0=nz.position.y-0.15,y1=st.trayTop+lh+fh;sm.position.set(nz.position.x,(y0+y1)/2,st.cupZ);sm.scale.set(1,Math.max(0.01,y0-y1),1)}},
  hud(st){stepLab(st,136);const c=st.cup;pill('Bestellt: '+DRINK[st.want].n,640,150+46,18,'#ffd23f');
    if(c.drink&&c.level>0.02&&!c.spill)okBubble(st,c.x+118,470);trashBubble(st,c.x-118,470);
    if(!c.drink){const i=st.dk.indexOf(st.want);if(i>=0)hintArrow(TAPX[i],156,'down','Halten')}else pill('Bis zur grünen Linie füllen',640,656,15,'#fff')},
  idle(st){},
  down(st,p){for(let i=0;i<st.dk.length;i++){const x=TAPX[i];if(inR(p,x-108,180,216,222)){if(!st.occ){autoStart(st);return true}const k=st.dk[i],c=st.cup;if(c.spill)return true;if(!c.drink)c.drink=k;else if(c.drink!==k)c.mixed=true;c.pour=k;PTR.data=st;return true}}if(!st.occ&&inR(p,250,130,780,520)){autoStart(st);return true}return false},
  move(st,p){},
  up(st){st.cup.pour=null},
  finish(st){const c=st.cup,L=c.level+c.foam;let q,t;if(c.mixed){q=0.2;t='Gemischt!'}else if(c.drink!==st.want){q=0.15;t='Falsches Getränk!'}else if(L>=0.78&&L<=1.0){q=1;t='Perfekt!'}else if(L>=0.6){q=0.65;t='Etwas wenig'}else{q=0.35;t='Viel zu wenig'}SH.drinksN++;stepDone(st,q,t,640,300)}
};

function ikey(st,id){const d=st.dish;return d&&stepOf(d,id)?'p:'+d.id+':'+id:'i:'+id}
