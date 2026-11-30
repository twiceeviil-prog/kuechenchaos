'use strict';
/* ===== Küchen-Chaos – Menüs: Titel, Zentrale, Küchenwahl, Speisekarte, Rezeptbuch, Kochschule, Upgrades, Karriere ===== */
function bgWarm(){ctx.fillStyle=gL(0,0,0,H,['#ffc06a','#ef8a3a','#b84616']);ctx.fillRect(0,0,W,H);const vg=ctx.createRadialGradient(640,330,120,640,360,760);vg.addColorStop(0,'rgba(255,230,180,.22)');vg.addColorStop(0.6,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(60,20,4,.42)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);ctx.globalAlpha=0.06;for(let i=0;i<14;i++)for(let j=0;j<8;j++){circ(i*100+(j%2)*50,j*100,18);fillC('#fff')}ctx.globalAlpha=1}
function header(t,back){ctx.fillStyle=gL(0,0,0,86,['rgba(48,22,8,.82)','rgba(28,12,4,.6)']);ctx.fillRect(0,0,W,86);ctx.fillStyle='rgba(255,196,96,.55)';ctx.fillRect(0,84,W,3);txtO(t,640,44,38,'#fff','#5a1a08',8);if(back)button(18,14,130,58,'‹ Zurück','#5a3a2a',back,{s:22});
  coin(1090,43,14);txt(fmt(P?P.money:0),1112,44,22,'#ffd23f','left',900);drawStar(1048,43,14,1);txt(String(Math.floor(P?P.ruf:0)),1030,44,20,'#fff','right',900)}
let HUBBG=null;
function hubBg(stage,cu){const k=stage+'|'+cu;if(HUBBG!==k&&G3.ready){HUBBG=k;Front.build(stage,cu)}}
function hubRender(){if(!Front.scene)return;const c=Front.cam;const t=NOW*0.15;const p0=c.userData.p0||(c.userData.p0=c.position.clone());c.position.set(p0.x+Math.sin(t)*0.6,p0.y,p0.z);c.lookAt(0,Front.type==='truck'?1.2:0.6,Front.type==='truck'?-1:-1.5);Front.render3D()}
/* Scroll-Listen */
const LST={y:0,max:0,hits:[],v:0};
function lstDown(p){LST.drag=true;LST.y0=LST.y;LST.v=0}
function lstMove(p){if(LST.drag){LST.y=clamp(LST.y0-(p.y-PTR.sy),0,LST.max)}}
function lstUp(p){LST.drag=false;if(PTR.moved<14){for(let i=LST.hits.length-1;i>=0;i--){const h=LST.hits[i];if(inR(p,h.x,h.y,h.w,h.h)){sfx.click();h.fn();return}}}}
function lstHit(x,y,w,h,fn){if(y+h<96||y>H)return;LST.hits.push({x,y,w,h,fn})}

/* ---------- Laden ---------- */
SCREENS.boot={enter(){this.t=0},update(dt){this.t+=dt},draw(){bgWarm();txtO('KÜCHEN-CHAOS',640,300,84,'#fff','#7a2a08',14);const n=Math.floor(this.t*3)%4;txt('Küche wird eingerichtet'+'.'.repeat(n),640,420,26,'#fff','center',800);if(G3.failed)txt('3D konnte nicht starten – bitte App neu öffnen.',640,470,20,'#ffe0d0','center',700)}};

/* ---------- Titel ---------- */
SCREENS.title={enter(){hubBg(0,'mx');this.has=loadP()},render3D(){hubRender()},
  draw(){ctx.fillStyle='rgba(30,12,4,.35)';ctx.fillRect(0,0,W,H);const b=Math.sin(NOW*2)*4;
    ctx.save();ctx.translate(640,170+b);ctx.rotate(-0.03);shadow(20,'rgba(0,0,0,.5)',8);rr(-380,-80,760,160,40);fillC(gL(0,-80,0,80,['#ff7a2a','#d8401e']));noShadow();rr(-380,-80,760,160,40);strokeC('#fff',6);txtO('KÜCHEN-CHAOS',0,-6,92,'#fff','#7a2a08',14);txt('Vom Foodtruck zum Sternerestaurant',0,52,24,'#ffe8c0','center',800);ctx.restore();
    if(this.has){button(470,330,340,78,'WEITERSPIELEN','#2f9a4a',()=>go('hub'),{s:28});txt('Tag '+P.day+' · '+STAGES[P.stage].n+' · '+fmt(P.money),640,428,18,'#fff','center',800)}
    button(470,this.has?450:350,340,70,'NEUES SPIEL','#d8501e',()=>{if(this.has){this.ask=true}else{P=newProfile();saveP();go('intro')}},{s:26});
    button(470,this.has?536:436,340,62,'EINSTELLUNGEN','#3a6ea5',()=>go('settings','title'),{s:22});
    txtO('Küchen-Chaos · '+VERSION,640,690,16,'rgba(255,245,230,.85)','#3a1606',4);
    if(this.ask){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,0,W,H);panel(380,220,520,260);txt('Neues Spiel starten?',640,280,30,'#3a1a08','center',900);txt('Der bisherige Spielstand wird gelöscht.',640,326,19,'#8a3a1a','center',700);button(410,380,210,64,'Abbrechen','#7a6a5a',()=>{this.ask=false});button(660,380,210,64,'Ja, neu','#c0392b',()=>{this.ask=false;P=newProfile();saveP();go('intro')})}}};

/* ---------- Einführung ---------- */
SCREENS.intro={enter(){this.p=0},draw(){bgWarm();panel(190,110,900,500,'#fff7e8','#f2dcb8',28);
  const pages=[['Willkommen in deinem eigenen Foodtruck!','Du startest ganz klein: allein im Wagen, immer nur eine Bestellung. Die Kunden kommen ans Fenster, du nimmst die Bestellung auf, kochst und reichst das Essen raus.'],
    ['Kochen wie in echt','Schneiden im Takt (Würfel, Julienne, Scheiben …), Teig ausrollen, Döner vom Spieß schneiden, Sushi rollen, Burger stapeln, im Wok schwenken. Achte auf das Symbol am Garzeiger: Löffel = umrühren, Pfannenwender = schwenken oder wenden – sonst kocht es über oder brennt an!'],
    ['Deine Karriere','Verdiene Geld und Ruf, kaufe Upgrades, besuche Kochkurse für schwierigere Gerichte und steige auf: großer Foodtruck, Terrasse, Imbiss, Restaurant mit eigener Speisekarte – bis zum Gourmet-Restaurant. Jedes Gericht wird besser, je öfter du es kochst.']];
  const pg=pages[this.p];txtO(pg[0],640,180,32,'#ffd23f','#5a1a08',8);wrapT(pg[1],640,260,780,38,23,'#3a1a08','center',700);
  for(let i=0;i<3;i++){circ(610+i*30,520,8);fillC(i===this.p?'#d8501e':'#d8c0a0')}
  button(520,548,240,62,this.p<2?'WEITER':'KÜCHE WÄHLEN','#2f9a4a',()=>{if(this.p<2)this.p++;else go('cuisine')},{s:22})}};

/* ---------- Küchenwahl ---------- */
SCREENS.cuisine={enter(){this.sel=null},
  draw(){bgWarm();header('Wähle deine Küchenrichtung',null);txt('Für: '+STAGES[P.stage].n+' – die Richtung bleibt, bis du an einen neuen Standort ziehst.',640,108,18,'#fff','center',800);
    CUISINES.forEach((c,i)=>{const col=i%4,row=Math.floor(i/4),x=40+col*302,y=134+row*192,w=290,h=180;const d=DISH_LIST.find(q=>q.cu===c.id&&q.lvl===1);const n=DISH_LIST.filter(q=>q.cu===c.id&&q.lvl===1&&dishAllowed(q,P.stage)).length;
      shadow(10,'rgba(0,0,0,.4)',5);rr(x,y,w,h,20);fillC('#fff8ea');noShadow();rr(x,y,w,30,14);fillC(c.c1);rr(x,y+24,w,8,0);fillC(c.c2);txtFit(c.n,x+w/2,y+16,19,c.c1==='#f2f2f2'?'#3a1a08':'#fff',w-20,'center',900);
      drawIcon(d.id,x+64,y+100,100);wrapT(c.desc,x+190,y+74,170,20,14,'#5a3410','center',700);txt(n+' Grundrezepte',x+190,y+156,13,'#8a5a30','center',800);
      hit(x,y,w,h,()=>{this.sel=c})});
    if(this.sel){const c=this.sel;ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,0,W,H);panel(300,170,680,380);txt(c.n+' wählen?',640,226,32,'#3a1a08','center',900);
      const L=DISH_LIST.filter(q=>q.cu===c.id&&q.lvl===1&&dishAllowed(q,P.stage));L.slice(0,5).forEach((d,i)=>{drawIcon(d.id,400+i*120,320,90);txtFit(d.n,400+i*120,378,13,'#3a1a08',112,'center',800)});
      txt('Weitere Gerichte lernst du in der Kochschule.',640,420,17,'#8a5a30','center',700);
      button(340,460,260,66,'Andere','#7a6a5a',()=>{this.sel=null});button(680,460,260,66,'Los geht\'s!','#2f9a4a',()=>{P.cuisine=c.id;P.menu=L.map(d=>d.id).slice(0,MENUMAX[P.stage]);P.history.push({stage:P.stage,cu:c.id,day:P.day});saveP();go('hub')},{s:24})}}};

/* ---------- Zentrale ---------- */
SCREENS.hub={enter(){hubBg(P.stage,P.cuisine||'it');this.tip=null},render3D(){hubRender()},
  draw(){const S0=STAGES[P.stage];ctx.fillStyle='rgba(20,8,2,.25)';ctx.fillRect(0,0,W,H);
    header(S0.n+(S0.cuisine==='one'&&P.cuisine?' · '+CUI[P.cuisine].n:''),()=>go('title'));
    txt('Tag '+P.day,640,108,20,'#fff','center',900);
    const can=SCREENS.career.nextOk();
    button(440,520,400,96,'SCHICHT STARTEN','#2f9a4a',()=>{if(!P.menu.length){toast('Erst die Speisekarte füllen!','#ffd23f');go('menu');return}go('shift',{mode:'shift'})},{s:34,r:28});
    const tiles=[['Speisekarte','#d8501e',()=>go('menu'),'menu'],['Rezeptbuch','#8a5a2a',()=>go('book'),'book'],['Kochschule','#3a6ea5',()=>go('school'),'school'],['Upgrades','#8e44ad',()=>go('shop'),'shop'],['Stammgäste','#e84393',()=>go('regs'),'regs'],['Karriere','#f39c12',()=>go('career'),'career']];
    tiles.forEach((t,i)=>{const x=40+(i%3)*0+(i<3?0:1020),y=130+(i%3)*124;button(i<3?30:1030,y,220,100,t[0],t[1],t[2],{s:22,r:22});if(t[3]==='career'&&can){circ(i<3?240:1240,y+8,14);fillC('#e8201a');txt('!',i<3?240:1240,y+9,18,'#fff','center',900)}});
    // Info
    panel(440,410,400,96,'rgba(255,248,234,.92)','rgba(242,220,184,.92)',20);txt(P.menu.length+' Gerichte auf der Karte',640,438,19,'#3a1a08','center',800);
    const nx=STAGES[P.stage+1];if(nx)txt('Nächster Standort: '+nx.n+' ('+fmt(nx.cost)+', Ruf '+nx.ruf+')',640,474,15,'#8a5a30','center',700);else txt('Höchste Stufe erreicht – Gourmet!',640,474,16,'#8a5a30','center',800);
    button(1150,640,110,60,'⚙','#5a3a2a',()=>go('settings','hub'),{s:30})},back(){go('title')}};

/* ---------- Speisekarte ---------- */
SCREENS.menu={enter(){LST.y=0;this.tab=P.cuisine||'it'},
  list(){const S0=STAGES[P.stage];const cu=S0.cuisine==='one'?P.cuisine:this.tab;return DISH_LIST.filter(d=>d.cu===cu)},
  draw(){bgWarm();const S0=STAGES[P.stage],mx=MENUMAX[P.stage];header('Speisekarte  '+P.menu.length+'/'+mx,()=>{if(!P.menu.length){toast('Mindestens ein Gericht wählen!','#ffd23f');return}saveP();go('hub')});LST.hits=[];
    let y0=100;if(S0.cuisine==='mix'){CUISINES.forEach((c,i)=>{const x=20+i*113,on=this.tab===c.id,n=P.menu.filter(id=>DISHES[id].cu===c.id).length;rr(x,y0,108,44,12);fillC(on?'#fff8ea':'rgba(30,14,6,.5)');txtFit(c.n.split('/')[0],x+54,y0+22,14,on?'#3a1a08':'#fff',98,'center',800);if(n){circ(x+100,y0+6,11);fillC('#2f9a4a');txt(String(n),x+100,y0+7,12,'#fff','center',900)}hit(x,y0,108,44,()=>{this.tab=c.id;LST.y=0})});y0+=54}
    else txt('Nur '+CUI[P.cuisine].n+' – passend zu deinem '+S0.n+'.',640,y0+12,17,'#fff','center',800),y0+=30;
    const L=this.list(),cols=4,cw=300,ch=128;ctx.save();ctx.beginPath();ctx.rect(0,y0,W,H-y0);ctx.clip();
    L.forEach((d,i)=>{const x=24+(i%cols)*(cw+10),y=y0+8+Math.floor(i/cols)*(ch+10)-LST.y;if(y>H||y+ch<y0)return;const kn=knows(d.id),al=dishAllowed(d,P.stage),on=P.menu.includes(d.id);
      shadow(8,'rgba(0,0,0,.35)',4);rr(x,y,cw,ch,16);fillC(on?'#e8ffd8':kn&&al?'#fff8ea':'#e8dccc');noShadow();if(on){rr(x,y,cw,ch,16);strokeC('#2f9a4a',4)}
      ctx.globalAlpha=kn&&al?1:0.45;drawIcon(d.id,x+60,y+64,96);ctx.globalAlpha=1;txtFit(d.n,x+118,y+30,17,'#3a1a08',cw-128,'left',900);txt(fmt(Math.round(d.price*S0.pay))+' · '+LOCN[d.loc],x+118,y+56,14,'#8a5a30','left',700);stars(x+150,y+84,mlvl(d.id),8,5);
      txt(!kn?'🔒 '+LVLN[d.lvl]:!al?(S0.id==='gourmet'?'zu einfach fürs Gourmet':'erst ab '+LOCN[d.loc]):on?'✓ auf der Karte':'antippen = aufnehmen',x+118,y+110,13,!kn||!al?'#a8402a':on?'#2f9a4a':'#8a5a30','left',800);
      lstHit(x,y,cw,ch,()=>{if(!kn){toast('Lerne das Gericht im '+LVLN[d.lvl]+' der Kochschule.','#ffd23f');return}if(!al){toast(S0.id==='gourmet'?'Im Gourmet-Restaurant nur feine Küche.':'Das passt erst ab '+LOCN[d.loc]+'.','#ffd23f');return}if(on)P.menu=P.menu.filter(q=>q!==d.id);else if(P.menu.length>=mx)toast('Die Karte ist voll ('+mx+'). Erst ein Gericht entfernen.','#ffd23f');else P.menu.push(d.id)})});
    ctx.restore();LST.max=Math.max(0,Math.ceil(L.length/cols)*(ch+10)-(H-y0)+20)},
  down:lstDown,move:lstMove,up:lstUp,back(){go('hub')}};

/* ---------- Rezeptbuch ---------- */
SCREENS.book={enter(){LST.y=0;this.tab=P.cuisine||'it';this.det=null},
  draw(){bgWarm();header('Rezeptbuch',()=>go('hub'));LST.hits=[];let y0=100;
    CUISINES.forEach((c,i)=>{const x=20+i*113,on=this.tab===c.id;rr(x,y0,108,44,12);fillC(on?'#fff8ea':'rgba(30,14,6,.5)');txtFit(c.n.split('/')[0],x+54,y0+22,14,on?'#3a1a08':'#fff',98,'center',800);hit(x,y0,108,44,()=>{this.tab=c.id;LST.y=0})});y0+=56;
    const L=DISH_LIST.filter(d=>d.cu===this.tab),cols=5,cw=240,ch=170;const known=L.filter(d=>knows(d.id)).length,mast=L.filter(d=>mlvl(d.id)>=5).length;txt(known+'/'+L.length+' gelernt · '+mast+' gemeistert',640,y0+8,15,'#fff','center',800);y0+=20;
    ctx.save();ctx.beginPath();ctx.rect(0,y0,W,H-y0);ctx.clip();
    L.forEach((d,i)=>{const x=22+(i%cols)*(cw+10),y=y0+8+Math.floor(i/cols)*(ch+10)-LST.y;if(y>H||y+ch<y0)return;const kn=knows(d.id),n=P.cooked[d.id]||0,ml=mlvl(d.id),nx=masterNext(n);
      shadow(8,'rgba(0,0,0,.35)',4);rr(x,y,cw,ch,16);fillC(kn?'#fff8ea':'#e0d4c4');noShadow();ctx.globalAlpha=kn?1:0.4;drawIcon(d.id,x+cw/2,y+60,100);ctx.globalAlpha=1;
      txtFit(d.n,x+cw/2,y+116,15,'#3a1a08',cw-16,'center',900);if(kn){stars(x+cw/2,y+140,ml,9,5);rr(x+30,y+154,cw-60,7,3);fillC('rgba(0,0,0,.15)');rr(x+30,y+154,(cw-60)*(nx?clamp((n-MASTER[ml-1])/(nx-MASTER[ml-1]),0,1):1),7,3);fillC('#ffb020')}else txt('🔒 '+LVLN[d.lvl],x+cw/2,y+142,13,'#8a3a1a','center',800);
      lstHit(x,y,cw,ch,()=>{this.det=d})});ctx.restore();LST.max=Math.max(0,Math.ceil(L.length/cols)*(ch+10)-(H-y0)+20);
    if(this.det){const d=this.det;ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,0,W,H);const n=d.steps.length,h=Math.min(640,200+n*40);panel(240,(H-h)/2,800,h);const y=(H-h)/2;
      drawIcon(d.id,330,y+80,130);txtFit(d.n,410,y+50,30,'#3a1a08',560,'left',900);txt(CUI[d.cu].n+' · '+LVLN[d.lvl]+' · '+LOCN[d.loc]+' · '+fmt(d.price),410,y+86,16,'#8a5a30','left',700);
      const c=P.cooked[d.id]||0,nx=masterNext(c);txt('Meisterschaft '+mlvl(d.id)+'/5 · '+c+'× gekocht'+(nx?' · nächste Stufe ab '+nx:' · Maximum!'),410,y+116,15,'#3a1a08','left',800);stars(940,y+50,mlvl(d.id),12,5);
      d.steps.forEach((s,i)=>{const ry=y+156+i*40;rr(270,ry,140,30,15);fillC(STCOL[s.st]);txtFit(stepVerb(s),340,ry+16,13,'#fff',132,'center',900);txtFit(stepLabel(s),424,ry+16,16,'#3a1a08',580,'left',700)});
      hit(0,0,W,H,()=>{this.det=null})}},
  down(p){if(this.det){this.det=null;return}lstDown(p)},move:lstMove,up(p){if(!this.det)lstUp(p)},back(){if(this.det)this.det=null;else go('hub')}};

/* ---------- Kochschule ---------- */
SCREENS.school={enter(){LST.y=0;this.ask=null},
  draw(){bgWarm();header('Kochschule',()=>go('hub'));LST.hits=[];const y0=96;txt('Lerne neue Gerichte – du kochst sie einmal mit dem Kochlehrer, danach kannst du sie überall anbieten, wo sie passen.',640,y0+16,16,'#fff','center',800);
    ctx.save();ctx.beginPath();ctx.rect(0,y0+34,W,H-y0-34);ctx.clip();
    CUISINES.forEach((c,i)=>{const y=y0+44+i*96-LST.y;if(y>H||y+90<y0)return;rr(30,y,1220,88,18);fillC('rgba(255,248,234,.94)');rr(30,y,14,88,7);fillC(c.c1);txt(c.n,60,y+44,20,'#3a1a08','left',900);
      COURSES.filter(q=>q.cu===c.id).forEach((C,k)=>{const x=330+k*306,done=P.courses[C.id],lock=P.stage<C.st,ds=DISH_LIST.filter(d=>d.cu===c.id&&d.lvl===C.lvl);
        rr(x,y+8,290,72,14);fillC(done?'#d8f8c8':lock?'#e0d4c4':'#fff');rr(x,y+8,290,72,14);strokeC(done?'#2f9a4a':'#c8a070',2);txt(LVLN[C.lvl],x+12,y+28,16,'#3a1a08','left',900);
        ds.slice(0,4).forEach((d,j)=>{ctx.globalAlpha=done?1:0.7;drawIcon(d.id,x+30+j*40,y+58,36);ctx.globalAlpha=1});txt(done?'✓ gelernt':lock?'🔒 ab '+STAGES[C.st].n:fmt(C.cost),x+278,y+28,15,done?'#2f9a4a':lock?'#8a3a1a':'#d8501e','right',900);txt(ds.length+' Gerichte',x+278,y+58,13,'#8a5a30','right',700);
        lstHit(x,y+8,290,72,()=>{if(done){toast('Schon gelernt!');return}if(lock){toast('Dieser Kurs ist erst ab '+STAGES[C.st].n+' möglich.','#ffd23f');return}this.ask=C})})});
    ctx.restore();LST.max=Math.max(0,CUISINES.length*96-(H-y0-60));
    if(this.ask){const C=this.ask,ds=DISH_LIST.filter(d=>d.cu===C.cu&&d.lvl===C.lvl);ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,0,W,H);panel(240,130,800,460);txt(C.n,640,180,30,'#3a1a08','center',900);
      ds.forEach((d,i)=>{const x=640+(i-(ds.length-1)/2)*140;drawIcon(d.id,x,280,110);txtFit(d.n,x,350,14,'#3a1a08',130,'center',800)});
      txt('Kosten: '+fmt(C.cost)+'  ·  Du kochst jedes Gericht einmal in Ruhe.',640,410,18,'#5a3410','center',800);
      const ok=P.money>=C.cost;button(330,480,280,70,'Abbrechen','#7a6a5a',()=>{this.ask=null});button(670,480,280,70,ok?'Kurs starten':'Zu wenig Geld','#2f9a4a',()=>{P.money-=C.cost;saveP();const q=ds.map(d=>d.id);this.ask=null;go('shift',{mode:'course',course:C,queue:q,menu:q,drinks:cuisineDrinks()})},{off:!ok,s:22})}},
  down(p){if(!this.ask)lstDown(p)},move:lstMove,up(p){if(!this.ask)lstUp(p)},back(){if(this.ask)this.ask=null;else go('hub')}};
SCREENS.courseDone={enter(C){this.C=C},draw(){bgWarm();const C=this.C,ds=DISH_LIST.filter(d=>d.cu===C.cu&&d.lvl===C.lvl);panel(240,120,800,480);txtO('Kurs abgeschlossen!',640,180,42,'#ffd23f','#5a1a08',9);txt(C.n,640,230,22,'#3a1a08','center',800);
  ds.forEach((d,i)=>{const x=640+(i-(ds.length-1)/2)*140;drawIcon(d.id,x,330,110);txtFit(d.n,x,400,14,'#3a1a08',130,'center',800);txt(dishAllowed(d,P.stage)?'jetzt möglich':'ab '+LOCN[d.loc],x,422,12,dishAllowed(d,P.stage)?'#2f9a4a':'#8a5a30','center',800)});
  txt('Neue Gerichte kannst du jetzt auf die Speisekarte setzen.',640,470,18,'#5a3410','center',700);button(500,510,280,66,'Zur Speisekarte','#2f9a4a',()=>go('menu'),{s:22})}};

/* ---------- Upgrades ---------- */
SCREENS.shop={enter(){LST.y=0},
  draw(){bgWarm();header('Upgrades',()=>go('hub'));LST.hits=[];const y0=96;ctx.save();ctx.beginPath();ctx.rect(0,y0,W,H-y0);ctx.clip();
    UPGRADES.forEach((u,i)=>{const x=30+(i%2)*615,y=y0+10+Math.floor(i/2)*104-LST.y;if(y>H||y+96<y0)return;const own=P.upg[u.id],lock=P.stage<u.st,ok=P.money>=u.cost;
      rr(x,y,605,96,18);fillC(own?'#d8f8c8':lock?'#e0d4c4':'rgba(255,248,234,.95)');circ(x+50,y+48,34);fillC(own?'#2f9a4a':lock?'#9a8a7a':'#d8501e');txt(upIcon(u.ic),x+50,y+50,30,'#fff','center',900);
      txt(u.n,x+100,y+30,20,'#3a1a08','left',900);wrapT(u.d,x+100,y+58,340,18,14,'#5a3410','left',700);
      txt(own?'✓ gekauft':lock?'🔒 '+STAGES[u.st].n:fmt(u.cost),x+590,y+48,18,own?'#2f9a4a':lock?'#8a3a1a':ok?'#d8501e':'#9a8a7a','right',900);
      lstHit(x,y,605,96,()=>{if(own)return;if(lock){toast('Erst ab '+STAGES[u.st].n+'.','#ffd23f');return}if(!ok){toast('Zu wenig Geld.','#ffb3a8');return}P.money-=u.cost;P.upg[u.id]=1;saveP();sfx.coin();sparkle(x+50,y+48,16)})});
    ctx.restore();LST.max=Math.max(0,Math.ceil(UPGRADES.length/2)*104-(H-y0)+20)},down:lstDown,move:lstMove,up:lstUp,back(){go('hub')}};
function upIcon(k){return{knife:'🔪',bell:'⏰',pan:'🍳',pot:'🍲',lights:'✨',fry:'🍟',oven:'🔥',spit:'⚙',music:'♪',pan2:'+',sign:'💡',card:'💳',pot2:'+',plant:'🌿',drink:'🥤',clean:'🧽',board:'+',helper:'🙋',candle:'🕯'}[k]||'★'}

/* ---------- Stammgäste ---------- */
SCREENS.regs={draw(){bgWarm();header('Stammgäste',()=>go('hub'));
  REGULARS.forEach((r,i)=>{const x=30+(i%2)*615,y=104+Math.floor(i/2)*120,R=P.regs[r.id];rr(x,y,605,110,18);fillC(R?'rgba(255,248,234,.95)':'rgba(60,30,14,.45)');
    circ(x+60,y+55,40);fillC(typeof r.look.skin==='number'?SKINS[r.look.skin]:r.look.skin);circ(x+60,y+55,40);strokeC(r.look.shirt,6);if(!R)txt('?',x+60,y+57,40,'#fff','center',900);
    txt(R?r.n:'Noch nicht getroffen',x+120,y+34,22,R?'#3a1a08':'#fff','left',900);
    if(R){for(let h=0;h<5;h++)txt(h<R.h?'♥':'♡',x+122+h*26,y+68,24,'#e84393','left',900);txt('Lieblingsgericht: '+(DISHES[R.fav]?DISHES[R.fav].n:'?'),x+120,y+96,15,'#8a5a30','left',700);drawIcon(R.fav,x+540,y+55,80)}});
  txt('Stammgäste kommen immer wieder. Serviere ihnen ihr Lieblingsgericht gut, dann wächst die Freundschaft – und das Trinkgeld.',640,700,15,'#fff','center',800)},back(){go('hub')}};

/* ---------- Karriere ---------- */
SCREENS.career={enter(){this.ask=false},
  nextOk(){const n=STAGES[P.stage+1];return!!n&&P.money>=n.cost&&P.ruf>=n.ruf&&this.dishOk()},
  dishOk(){const n=STAGES[P.stage+1];if(!n||n.id!=='gourmet')return true;return DISH_LIST.filter(d=>knows(d.id)&&dishAllowed(d,P.stage+1)).length>=3},
  draw(){bgWarm();header('Karriere',()=>go('hub'));
    STAGES.forEach((s,i)=>{const x=110+i*212,y=300,cur=i===P.stage,done=i<P.stage;if(i<STAGES.length-1){ctx.beginPath();ctx.moveTo(x+60,y);ctx.lineTo(x+152,y);ctx.setLineDash([10,8]);strokeC(done?'#fff':'rgba(255,255,255,.5)',6);ctx.setLineDash([])}
      shadow(10,'rgba(0,0,0,.4)',5);circ(x,y,cur?66:56);fillC(done?'#2f9a4a':cur?'#ffd23f':'rgba(60,30,14,.7)');noShadow();circ(x,y,cur?66:56);strokeC('#fff',4);
      txt(['🚚','🚛','⛱','🏪','🍽','⭐'][i],x,y+2,cur?50:42,'#fff','center',900);wrapT(s.n,x,y+92,190,22,18,'#fff','center',900);if(i>P.stage)txt(fmt(s.cost)+' · Ruf '+s.ruf,x,y+150,15,'#ffe8c0','center',800)});
    const n=STAGES[P.stage+1];panel(240,500,800,180);
    if(n){txt('Nächster Schritt: '+n.n,640,536,24,'#3a1a08','center',900);wrapT(n.desc,640,570,720,22,16,'#5a3410','center',700);
      const okM=P.money>=n.cost,okR=P.ruf>=n.ruf,okD=this.dishOk();txt((okM?'✓':'✗')+' '+fmt(n.cost)+'     '+(okR?'✓':'✗')+' Ruf '+n.ruf+' (du: '+Math.floor(P.ruf)+')'+(n.id==='gourmet'?'     '+(okD?'✓':'✗')+' 3 feine Gerichte gelernt':''),640,616,18,okM&&okR&&okD?'#2f9a4a':'#a8402a','center',800);
      button(500,634,280,40,'UMZIEHEN','#2f9a4a',()=>{this.ask=true},{off:!(okM&&okR&&okD),s:20})}
    else{txt('Du hast es geschafft: Gourmet-Restaurant!',640,560,26,'#3a1a08','center',900);txt('Sammle Meisterschaft in allen Gerichten und werde zur Legende.',640,606,18,'#5a3410','center',700)}
    if(this.ask){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,0,W,H);panel(330,200,620,300);txt('Umziehen nach: '+n.n+'?',640,250,26,'#3a1a08','center',900);wrapT(n.cuisine==='one'?'Du kannst dort eine neue Küchenrichtung wählen.':'Hier stellst du deine eigene Speisekarte aus allen Küchen zusammen.',640,300,540,24,18,'#5a3410','center',700);txt('Kosten: '+fmt(n.cost),640,370,20,'#d8501e','center',900);
      button(370,410,250,66,'Abbrechen','#7a6a5a',()=>{this.ask=false});button(660,410,250,66,'Umziehen!','#2f9a4a',()=>{P.money-=n.cost;P.stage++;const S0=STAGES[P.stage];sfx.fanfare();if(S0.cuisine==='one'){P.cuisine=null;P.menu=[];saveP();go('cuisine')}else{const prev=P.cuisine;P.menu=DISH_LIST.filter(d=>knows(d.id)&&dishAllowed(d,P.stage)&&(d.cu===prev||d.lvl>=2)).map(d=>d.id).slice(0,MENUMAX[P.stage]);if(P.menu.length<3)P.menu=DISH_LIST.filter(d=>knows(d.id)&&dishAllowed(d,P.stage)).map(d=>d.id).slice(0,MENUMAX[P.stage]);P.history.push({stage:P.stage,cu:'mix',day:P.day});saveP();go('menu')}},{s:22})}},back(){go('hub')}};

/* ---------- Tagesende ---------- */
SCREENS.summary={enter(r){this.r=r;this.t=0;sfx.fanfare()},update(dt){this.t+=dt},
  draw(){bgWarm();const r=this.r;panel(150,40,980,640,'#fff7e8','#f2dcb8',28);txtO('Feierabend! Tag '+r.day,640,96,44,'#ffd23f','#5a1a08',9);stars(640,150,r.avg,22,3);
    const rows=[['Einnahmen',fmt(r.earn)],['Trinkgeld',fmt(r.tips)],['Bonus Tagesziele',fmt(r.bonus)],['Gäste bedient',String(r.served)],['Perfekte Gerichte',String(r.perfect)],['Wütend gegangen',String(r.angry)],['Ruf',(r.ruf>=0?'+':'')+r.ruf.toFixed(1)]];
    rows.forEach((w,i)=>{const y=200+i*40,a=clamp(this.t*3-i*0.3,0,1);ctx.globalAlpha=a;txt(w[0],220,y,20,'#5a3410','left',800);txt(w[1],620,y,22,'#3a1a08','right',900);ctx.globalAlpha=1});
    txt('Gesamt: '+fmt(r.earn+r.tips+r.bonus),420,490,28,'#2f9a4a','center',900);
    txt('Tagesziele',880,200,22,'#3a1a08','center',900);r.goals.forEach((g,i)=>{const y=240+i*46;rr(680,y-18,400,38,19);fillC(g.done?'rgba(61,220,106,.25)':'rgba(0,0,0,.06)');drawStar(704,y,12,g.done);txtFit(g.n,724,y+1,16,'#3a1a08',340,'left',700)});
    let y=400;if(r.ups.length){txt('Meisterschaft gestiegen:',880,y,18,'#3a1a08','center',900);r.ups.slice(0,4).forEach((id,i)=>{drawIcon(id,760+i*80,y+46,64);stars(760+i*80,y+84,mlvl(id),5,5)});y+=110}
    if(r.regUps.length){txt('♥ Freundschaft: '+[...new Set(r.regUps)].map(id=>REGULARS.find(q=>q.id===id).n).join(', '),880,y+10,15,'#e84393','center',800)}
    if(SCREENS.career.nextOk())pill('Du kannst umziehen! → Karriere',640,560,18,'#ffd23f');
    button(500,590,280,70,'WEITER','#2f9a4a',()=>go('hub'),{s:26})}};

/* ---------- Einstellungen ---------- */
SCREENS.settings={enter(from){this.from=from||'title';this.ask=false},draw(){bgWarm();header('Einstellungen',()=>go(this.from));
  button(440,160,400,70,'Ton: '+(OPT.mute?'AUS':'AN'),'#3a6ea5',()=>{OPT.mute=!OPT.mute;saveOpt()},{s:24});
  button(440,250,400,70,'Vibration: '+(OPT.vib?'AN':'AUS'),'#3a6ea5',()=>{OPT.vib=!OPT.vib;saveOpt()},{s:24});
  if(P)button(440,340,400,70,'Spielstand löschen','#c0392b',()=>{this.ask=true},{s:22});
  txt('Küchen-Chaos · 3D-Modelle: Kenney (CC0) · three.js (MIT)',640,640,15,'#fff','center',700);
  if(this.ask){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,0,W,H);panel(380,220,520,260);txt('Wirklich alles löschen?',640,290,28,'#3a1a08','center',900);button(410,380,210,64,'Nein','#7a6a5a',()=>{this.ask=false});button(660,380,210,64,'Löschen','#c0392b',()=>{try{localStorage.removeItem(SAVE_KEY)}catch(e){}P=null;this.ask=false;go('title')})}},back(){go(this.from)}};
