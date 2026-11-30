'use strict';
/* ===== Küchen-Chaos – Schicht: Ablauf, Kunden, Zwischenfälle, HUD, Eingabe ===== */
const SH={T:0,len:210,mode:'shift'};
const MENUMAX=[5,6,6,8,10,8];
function cuisineBase(){const S0=STAGES[P.stage];if(S0.cuisine==='mix')return S0.id==='gourmet'?['wasser','traube','holunder']:['wasser','kola','apfelschorle'];return CUI[P.cuisine].dr}
function cuisineSoft(){const S0=STAGES[P.stage];if(S0.cuisine==='mix')return S0.id==='gourmet'?['mineral','gingerale']:['mineral','orangenlimo','gazoz'];return(CUI[P.cuisine].soft||[]).filter(d=>!CUI[P.cuisine].dr.includes(d))}
function cuisineDrinks(){return cuisineBase().concat(cuisineSoft())}
SH.begin=function(o){
  o=o||{};SH.mode=o.mode||'shift';SH.stage=P.stage;SH.T=0;SH.len=SH.mode==='course'?9999:(240+SH.stage*18);SH.view=SH.mode==='course'?'kitchen':'front';
  SH.menu=o.menu||P.menu.slice();SH.drinks=o.drinks||cuisineDrinks();SH.soft=cuisineSoft().filter(d=>SH.drinks.includes(d));SH.earn=0;SH.tips=0;SH.served=0;SH.perfect=0;SH.angry=0;SH.pcuts=0;SH.drinksN=0;SH.ruf=0;SH.starsSum=0;SH.ups=[];SH.regUps=[];SH.hyg=100;SH.trashed=0;
  SH.paused=false;SH.intro=SH.mode==='course'?false:true;SH.over=false;SH.closed=false;SH.nextSpawn=2;SH.events=[];SH.flashFront=0;SH.chefMsg=null;SH.meterOverride=null;SH.course=o.course||null;SH.queueD=o.queue||[];SH.autoNav=true;
  const sc=1+P.stage*0.9;SH.goals=SH.mode==='course'?[]:shuffle(GOALS.slice()).slice(0,3).map(g=>Object.assign(g.f(sc),{done:false}));
  if(SH.mode==='shift'&&P.stage>=1){const ev=[];if(Math.random()<0.55)ev.push('ratte');if(Math.random()<0.5)ev.push('kontrolle');if(Math.random()<0.45)ev.push('ansturm');if(P.stage>=3&&Math.random()<0.6)ev.push('kritiker');shuffle(ev).slice(0,2).forEach((e,i)=>SH.events.push({k:e,t:rnd(45,80)+i*60,done:false}))}
  SH.regPlan=[];if(SH.mode==='shift'&&P.day>=2){const n=Math.random()<0.5?1:2;shuffle(REGULARS.slice()).slice(0,n).forEach(r=>SH.regPlan.push({id:r.id,t:rnd(20,150)}))}
  kitchenBuild(P.stage,SH.menu,{cuisine:P.cuisine||'it',drinks:SH.drinks});
  Front.build(P.stage,P.cuisine||'it');
  if(SH.mode==='course'){SH.view='kitchen';SH.courseNext()}
};
SH.chef=function(m,t){SH.chefMsg={t,m,life:1.6}};
SH.spawnRate=function(){const sp=STAGES[SH.stage].spawn;return lerp(sp[0],sp[1],clamp(SH.T/SH.len,0,1))*(hasU('schild')?0.87:1)};
SH.spawnGuest=function(o){if(Front.type==='restaurant'||Front.type==='gourmet'){const r=Math.random();let n=r<0.2?1:r<0.65?2:r<0.8?3:4;if(o&&(o.reg||o.critic))n=Math.min(n,2);n=Math.min(n,Math.max(...Front.tables.map(T=>T.cap)));return Front.spawnParty(n,o)}return Front.spawn(o)};
SH.capacity=function(){if(Front.type==='restaurant'||Front.type==='gourmet'){const ps=new Set(Front.custs.filter(c=>c.party&&c.state!=='leaving').map(c=>c.party));const waiting=[...ps].filter(p=>p.members.some(m=>m.state==='entrance')).length;return waiting<2&&ps.size<Front.tables.length+1}const t=Front.type;const n=Front.custs.filter(c=>c.state!=='leaving').length;const S0=STAGES[SH.stage];return n<(t==='truck'?S0.maxO+2+S0.seats:S0.seats+3)};
SH.update=function(dt){
  if(SH.paused||SH.intro||SH.over)return;SH.T+=dt;
  K.cam.x+=(K.cam.tx-K.cam.x)*Math.min(1,dt*8);if(Math.abs(K.cam.tx-K.cam.x)<0.5)K.cam.x=K.cam.tx;
  for(const st of K.stations)try{st.st.update(st,dt)}catch(e){console.error('upd',st.type,e)}
  ratUpdate(dt);if(SH.chefMsg){SH.chefMsg.life-=dt;if(SH.chefMsg.life<=0)SH.chefMsg=null}SH.flashFront=Math.max(0,SH.flashFront-dt);
  if(SH.mode==='course')return;
  Front.update(dt);
  // Kunden
  if(SH.T>=SH.nextSpawn&&SH.T<SH.len-20){if(SH.capacity())SH.spawnGuest();SH.nextSpawn=SH.T+SH.spawnRate()+rnd(-2,2)}
  for(const r of SH.regPlan)if(!r.done&&SH.T>=r.t&&SH.T<SH.len-30&&SH.capacity()){r.done=true;const R=REGULARS.find(q=>q.id===r.id);SH.spawnGuest({look:R.look,reg:R.id});toast('★ Stammgast: '+R.n+' kommt vorbei!','#ffd23f')}
  for(const e of SH.events)if(!e.done&&SH.T>=e.t){e.done=true;SH.event(e.k)}
  // Ende
  // Ladenschluss: keine neuen Gäste mehr, die restlichen werden noch fertig bedient – erst dann ist Feierabend
  if(SH.T>=SH.len){const left=Front.custs.filter(c=>c.state!=='leaving');
    if(!SH.closed){SH.closed=true;if(left.length)toast('Ladenschluss! Bediene noch die restlichen Gäste.','#ffd23f',3.2)}
    if(!left.length||SH.T>SH.len+600){SH.finish()}}
  // Brutzel-Geräusche
  let s=0,b=0;for(const st of K.stations){if(!st.occ)continue;if((st.type==='pan'||st.type==='wok'||st.type==='grill')&&st.heat)s+=0.02*st.heat;if(st.type==='fryer'&&st.down)s+=0.035;if(st.type==='pot'&&st.heat)b+=0.012*st.heat}
  const vk=SH.view==='kitchen'?1:0.3;loopGain(sizG,s*vk);loopGain(bubG,b*vk);
  // Ziele
  for(const g of SH.goals){const v={earn:SH.earn+SH.tips,serve:SH.served,perfect:SH.perfect,tips:SH.tips,drinks:SH.drinksN,pcuts:SH.pcuts}[g.k];if(g.k!=='noangry'&&v!=null&&!g.done&&v>=g.v){g.done=true;sfx.fanfare();toast('Tagesziel geschafft: '+g.n,'#3ddc6a',2.6)}}
};
SH.event=function(k){
  if(k==='ratte')ratSpawn();
  else if(k==='kontrolle'){if(Front.type==='truck'||Front.type==='imbiss'){Front.spawn({look:{skin:0,hair:5,hat:'helmet',shirt:'#f2f2f2',pants:'#3a4a6a',glasses:1,body:1.05,clip:1},insp:1});toast('Achtung: Hygienekontrolle! Verschüttetes aufwischen!','#8fd4ff',3)}else{SH.inspT=16;toast('Achtung: Hygienekontrolle! Alles sauber halten!','#8fd4ff',3);setTimeout(()=>SH.inspect(null),16000)}}
  else if(k==='ansturm'){toast('Eine Reisegruppe kommt – Ansturm!','#ffd23f',3);for(let i=0;i<3;i++)setTimeout(()=>{if(SH.capacity())SH.spawnGuest()},i*1500)}
  else if(k==='kritiker'){SH.spawnGuest({look:{skin:0,hair:5,hat:'beret',shirt:'#2a2a2a',pants:'#1a1a1a',glasses:1,body:0.95,beard:1},critic:1});toast('Ein Restaurantkritiker ist da – gib dein Bestes!','#ffd23f',3)}
};
SH.inspect=function(c){const dirty=Front.tables.filter(T=>T.dirty>0).length;const h=clamp(SH.hyg-K.spills.length*10-dirty*8-(K.rat?15:0)-(K.smoke>0?5:0),0,100);
  if(h>=70){SH.ruf+=2;SH.earn+=20;sfx.fanfare();toast('Kontrolle bestanden! +20 € Prämie, Ruf +2','#3ddc6a',3)}else{SH.ruf-=2;SH.earn-=30;sfx.bad();toast('Kontrolle nicht bestanden: −30 € Strafe, Ruf −2','#ffb3a8',3)}};
SH.serve=function(o,c,pf){
  const ml=mlvl(o.dish),q=clamp(o.q+(ml-1)*0.04,0,1),S0=STAGES[SH.stage];
  let price=o.d.price*S0.pay*(0.4+0.6*q)*(1+0.08*(ml-1))*(hasU('kasse')?1.05:1)*(S0.id==='gourmet'&&hasU('weinkarte')?1.1:1);if(o.drink)price+=3*S0.pay*(o.steps[o.steps.length-1].q>0.6?1:0.6);
  const score=q*0.75+pf*0.25;let st=score>0.85?3:score>0.65?2:score>0.4?1:0;if(S0.id==='gourmet'&&q<0.7)st=Math.max(0,st-1);
  let tip=o.d.price*0.3*pf*(hasU('musik')?1.15:1)*(st/3);
  if(c.reg){const R=P.regs[c.reg];if(R){if(st>=2&&R.h<5){R.h++;SH.regUps.push(c.reg)}tip*=1+0.15*R.h}}
  if(c.critic){price*=2;SH.ruf+=st>=3?4:st>=2?1:-3;toast(st>=3?'Der Kritiker ist begeistert! Ruf +4':st>=2?'Der Kritiker ist zufrieden.':'Der Kritiker ist enttäuscht … Ruf −3',st>=2?'#3ddc6a':'#ffb3a8',3)}
  price=Math.round(price);tip=Math.round(tip);SH.earn+=price;SH.tips+=tip;SH.served++;SH.starsSum+=st;if(q>=0.9)SH.perfect++;SH.ruf+=st/3;
  const before=mlvl(o.dish);P.cooked[o.dish]=(P.cooked[o.dish]||0)+1;P.best[o.dish]=Math.max(P.best[o.dish]||0,st);if(mlvl(o.dish)>before){SH.ups.push(o.dish);toast('Meisterschaft: '+o.d.n+' jetzt Stufe '+mlvl(o.dish)+'!','#ffd23f',2.6)}
  const s=Front.custScr(c);coinBurst(s.x,s.y+40,6+st*2);ribbon('+'+price+' €'+(tip?'  (+'+tip+' Trinkgeld)':''),s.x,s.y-30,'#ffd23f',18);sfx.coin();setMood(c.P,st>=2?'happy':st>=1?'neutral':'sad');c.P.userData.jump=st>=2?1:0;
  FLOATS.push({t:'★'.repeat(st)+'☆'.repeat(3-st),x:s.x,y:s.y-70,c:'#ffd23f',s:24,life:1.6})};
SH.finish=function(){if(SH.over)return;SH.over=true;loopGain(sizG,0);loopGain(bubG,0);
  if(!SH.angry)for(const g of SH.goals)if(g.k==='noangry')g.done=true;
  const gold=SH.goals.filter(g=>g.done).length,bonus=gold*Math.round(15+P.stage*12);
  const res={earn:SH.earn,tips:SH.tips,bonus,served:SH.served,perfect:SH.perfect,angry:SH.angry,ruf:SH.ruf+gold,goals:SH.goals,ups:SH.ups,regUps:SH.regUps,avg:SH.served?SH.starsSum/SH.served:0,day:P.day};
  P.money+=SH.earn+SH.tips+bonus;P.ruf=Math.max(0,P.ruf+res.ruf);P.day++;P.stats.served+=SH.served;P.stats.earned+=SH.earn+SH.tips+bonus;P.stats.perfect+=SH.perfect;P.stats.angry+=SH.angry;P.stats.days++;saveP();
  setTimeout(()=>go('summary',res),900)};
/* ---------- Kurs-Modus ---------- */
SH.courseNext=function(){const id=SH.queueD.shift();if(!id){SH.over=true;const C=SH.course;P.courses[C.id]=1;DISH_LIST.filter(d=>d.cu===C.cu&&d.lvl===C.lvl).forEach(d=>P.learned[d.id]=1);saveP();sfx.fanfare();setTimeout(()=>go('courseDone',C),900);return}
  const d=DISHES[id];newOrder(id,null,null);K.card.open=true;toast('Kochlehrer: Jetzt lernst du „'+d.n+'“. Tippe die Schritte auf der Karte an.','#ffd23f',3.5)};
SH.courseDone=function(o){P.cooked[o.dish]=(P.cooked[o.dish]||0)+1;ribbon(o.d.n+' gelernt!',640,330,'#3ddc6a',24);sparkle(640,330,24);removeOrder(o);setTimeout(()=>SH.courseNext(),1400)};

/* ---------- Bildschirm: Schicht ---------- */
SCREENS.shift={
  enter(o){SH.begin(o)},
  leave(){loopGain(sizG,0);loopGain(bubG,0)},
  update(dt){SH.update(dt);if(K.smoke>0)K.smoke-=dt},
  render3D(){if(SH.view==='kitchen')render3DKitchen();else Front.render3D()},
  draw(){
    if(!G3.ready){ctx.fillStyle='#2a1a10';ctx.fillRect(0,0,W,H);txt('3D wird geladen …',640,360,30,'#fff')}
    if(SH.view==='kitchen'){drawSpills();drawKitchenHUD();if(SH.chefMsg)drawChef()}else Front.draw();
    drawFx(null);drawTopBar();drawCard();
    if(SH.intro)drawIntro();else if(SH.paused)drawPause();
  },
  down(p){
    if(SH.intro||SH.paused||SH.over)return;
    if(K.card.open){const r=K.card.rect;if(r&&!inR(p,r.x,r.y,r.w,r.h)){K.card.open=false}return}
    if(p.y<TOPH)return;
    if(SH.view==='front'){Front.down(p);return}
    if(Math.abs(K.cam.x-K.cam.tx)>160)return;
    const cs=curSeg(),off=cs*1280-K.cam.x,lp={x:p.x-off,y:p.y};
    for(const st of K.segs[cs]||[]){if(st.st.down&&st.st.down(st,lp)){PTR.mode='st';PTR.st=st;return}}
    PTR.mode='pan';
  },
  move(p){if(PTR.mode==='st'&&PTR.st){const off=PTR.st.seg*1280-K.cam.x;PTR.st.st.move&&PTR.st.st.move(PTR.st,{x:p.x-off,y:p.y})}},
  up(p){if(PTR.mode==='st'&&PTR.st){const off=PTR.st.seg*1280-K.cam.x;if(PTR.st.st.up)PTR.st.st.up(PTR.st,{x:p.x-off,y:p.y});PTR.data=null;PTR.st=null}
    else if(PTR.mode==='pan'&&SH.view==='kitchen'){const dx=p.x-PTR.sx;if(Math.abs(dx)>110&&Math.abs(dx)>Math.abs(p.y-PTR.sy))goSeg(curSeg()-Math.sign(dx))}},
  pause(){if(!SH.over&&!SH.intro)SH.paused=true},
  back(){if(K.card.open)K.card.open=false;else if(SH.intro)return;else SH.paused=!SH.paused}
};
function frontAttention(){return Front.custs.filter(c=>c.state==='atspot'&&!c.insp&&Front.canOrder()||c.state==='ready'||c.state==='entrance').length+Front.pass.length+Front.tables.filter(T=>T.dirty>0).length}
function kitchenAttention(){let n=0;for(const o of K.orders)o.steps.forEach((s,i)=>{if(avail(o,i))n++});return n}
function drawTopBar(){
  ctx.fillStyle=gL(0,0,0,TOPH,['rgba(30,16,6,.5)','rgba(16,8,3,.32)']);ctx.fillRect(0,0,W,TOPH);ctx.fillStyle='rgba(255,196,96,.4)';ctx.fillRect(0,TOPH-2,W,2);
  roundBtn(50,52,36,'#5a3a2a',(x,y,r)=>{ctx.fillStyle='#fff';ctx.fillRect(x-r*0.55,y-r*0.6,r*0.38,r*1.2);ctx.fillRect(x+r*0.17,y-r*0.6,r*0.38,r*1.2)},()=>{SH.paused=true});
  drawTickets(4);
  // Geld / Zeit
  const x=880;panel(x,10,186,84,'#3a2414','#2a180c',16);coin(x+26,34,13);txt(fmt(SH.earn+SH.tips),x+46,35,22,'#ffd23f','left',900);
  if(SH.mode==='course')txt('Kochkurs',x+93,70,18,'#fff','center',800);else{const left=Math.max(0,SH.len-SH.T),m=Math.floor(left/60),s=Math.floor(left%60);if(SH.closed){const n=Front.custs.filter(c=>c.state!=='leaving').length;txt('Letzte Gäste: '+n,x+93,70,17,Math.floor(NOW*2)%2?'#ffd23f':'#fff','center',800)}else{txt('⏱ '+m+':'+String(s).padStart(2,'0'),x+20,70,19,left<30?'#ff8a6a':'#fff','left',800);txt('Tag '+P.day,x+170,70,15,'#d8c0a0','right',700)}}
  // Ansicht wechseln
  if(SH.mode!=='course'){const fr=SH.view==='front',att=fr?kitchenAttention():frontAttention(),fl=!fr&&SH.flashFront>0;const col=fl&&Math.floor(NOW*6)%2?'#3ddc6a':fr?'#d8501e':'#2f9a7a';
    button(1076,10,194,84,fr?'KÜCHE':'GASTRAUM',col,()=>{SH.view=fr?'kitchen':'front';K.card.open=false;sfx.whoosh()},{s:24,r:18});if(att){circ(1258,18,15);fillC('#e8201a');txt(String(att),1258,19,16,'#fff','center',900)}}
}
function drawChef(){const m=SH.chefMsg,a=clamp(m.life*3,0,1);ctx.globalAlpha=a;const x=88,y=620;circ(x,y,38);fillC('#fbe0c0');circ(x,y,38);strokeC('#5a3a2a',3);rr(x-30,y-66,60,34,14);fillC('#fff');circ(x-16,y-70,14);fillC('#fff');circ(x+16,y-70,14);fillC('#fff');circ(x,y-78,16);fillC('#fff');
  ell(x-12,y-6,5,7);fillC('#2a1408');ell(x+12,y-6,5,7);fillC('#2a1408');ctx.beginPath();ctx.arc(x,y+8,14,0.15*PI,0.85*PI);strokeC(m.m>0.7?'#7a2a1a':m.m>0.4?'#7a4a2a':'#3a2a2a',4);
  ctx.font=F(18,800);const w=ctx.measureText(m.t).width+30;rr(x+50,y-30,w,40,20);fillC('#fff');txt(m.t,x+50+w/2,y-9,18,'#3a1a08','center',800);ctx.globalAlpha=1}
function drawIntro(){ctx.fillStyle='rgba(20,10,4,.62)';ctx.fillRect(0,0,W,H);panel(290,110,700,500,'#fff7e8','#f2dcb8',26);
  const S0=STAGES[P.stage];txtO('Tag '+P.day,640,168,46,'#ffd23f','#5a1a08',10);txt(S0.n+(P.cuisine&&S0.cuisine==='one'?' · '+CUI[P.cuisine].n:''),640,214,22,'#5a3410','center',800);
  txt('Tagesziele',640,262,22,'#3a1a08','center',900);SH.goals.forEach((g,i)=>{const y=304+i*50;rr(360,y-20,560,40,20);fillC('rgba(255,210,63,.25)');drawStar(392,y,13,0);txt(g.n,420,y+1,19,'#3a1a08','left',700)});
  txt('Auf der Karte: '+SH.menu.length+' Gerichte',640,470,17,'#8a5a30','center',700);
  if(!P.tutorial.first){wrapT('Tipp: Kunden im Gastraum antippen = Bestellung aufnehmen. In der Küche das Ticket oben antippen, dann die Schritte. Fertige Gerichte im Gastraum servieren!',640,500,600,22,15,'#5a3410','center',700)}
  button(500,540,280,62,'LOS GEHT\'S!','#2f9a4a',()=>{SH.intro=false;P.tutorial.first=1;sfx.bell()},{s:26})}
function drawPause(){ctx.fillStyle='rgba(20,10,4,.7)';ctx.fillRect(0,0,W,H);txtO('PAUSE',640,170,80,'#ffd23f','#5a1a08',12);
  button(470,250,340,72,'WEITER','#2f9a4a',()=>{SH.paused=false},{s:28});
  button(470,340,340,64,OPT.mute?'TON AN':'TON AUS','#3a6ea5',()=>{OPT.mute=!OPT.mute;saveOpt()},{s:24});
  button(470,422,340,64,SH.mode==='course'?'KURS ABBRECHEN':'SCHICHT BEENDEN','#c0392b',()=>{if(SH.mode==='course'){go('hub')}else{SH.paused=false;SH.T=SH.len;Front.custs.forEach(c=>{if(c.state!=='leaving'){if(c.order)removeOrder(c.order);Front.leave(c,false)}});SH.finish()}},{s:22});
  txt('Schicht beenden: Gäste gehen ohne zu zahlen.',640,508,15,'#d8c0a0','center',700)}
