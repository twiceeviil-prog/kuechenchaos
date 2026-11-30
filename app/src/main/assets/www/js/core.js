'use strict';
/* ===== Küchen-Chaos – Kern: Hilfsfunktionen, Zeichnen, Audio, Eingabe, Speichern, Bildschirme ===== */
const W=1280,H=720;
function tapHint(x,y){const pr=26+Math.sin(NOW*6)*7;ctx.beginPath();ctx.arc(x,y,pr,0,TAU);ctx.lineWidth=4;strokeC('rgba(255,214,70,.9)');ctx.beginPath();ctx.arc(x,y,pr*0.42,0,TAU);fillC('rgba(255,214,70,.3)');txtO('Tippen',x,y-pr-14,17,'#fff','#5a1a08',4)}
const VERSION='Pre-Alpha 2';
const FONT='"Baloo 2",Fredoka,"Nunito",system-ui,Roboto,"Segoe UI",sans-serif';
const F=(s,w)=>(w||700)+' '+s+'px '+FONT;
const PI=Math.PI,TAU=PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const dist=(ax,ay,bx,by)=>Math.hypot(ax-bx,ay-by);
const inR=(p,x,y,w,h)=>p.x>=x&&p.x<=x+w&&p.y>=y&&p.y<=y+h;
const SEED=Array.from({length:120},(_,i)=>{const r=Math.sqrt((i*0.618034)%1)*0.85,a=i*2.39996;return[Math.cos(a)*r,Math.sin(a)*r,(i*1.7)%TAU]});
function hashS(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
function rng(seed){let s=seed>>>0||1;return()=>{s=Math.imul(s^(s>>>15),2246822507);s=Math.imul(s^(s>>>13),3266489909);s^=s>>>16;return(s>>>0)/4294967296}}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const fmt=v=>Math.round(v).toLocaleString('de-AT')+' €';

/* ---------- Canvas ---------- */
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
let scr={w:1,h:1,dpr:1,s:1,ox:0,oy:0};
function resize(){
  const dpr=Math.min(window.devicePixelRatio||1,2.5),w=innerWidth,h=innerHeight;
  cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);cv.style.width=w+'px';cv.style.height=h+'px';
  const s=Math.min(w/W,h/H);scr={w,h,dpr,s,ox:(w-W*s)/2,oy:(h-H*s)/2};
  if(window.G3&&G3.R)G3.resize();
}
addEventListener('resize',resize);
function toGame(cx,cy){return{x:(cx-scr.ox)/scr.s,y:(cy-scr.oy)/scr.s}}
function beginFrame(clear){ctx.setTransform(1,0,0,1,0,0);if(clear)ctx.clearRect(0,0,cv.width,cv.height);else{ctx.fillStyle='#1a100a';ctx.fillRect(0,0,cv.width,cv.height)}const d=scr.dpr;ctx.setTransform(d,0,0,d,0,0);ctx.translate(scr.ox,scr.oy);ctx.scale(scr.s,scr.s)}

/* ---------- Zeichenhelfer ---------- */
const _hc={};
function hx(h){if(_hc[h])return _hc[h];let r;if(h[0]==='#')r=[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];else{const c=document.createElement('canvas').getContext('2d');c.fillStyle=h;const v=c.fillStyle;r=[parseInt(v.slice(1,3),16),parseInt(v.slice(3,5),16),parseInt(v.slice(5,7),16)]}return _hc[h]=r}
function mix(a,b,t){t=clamp(t,0,1);const A=hx(a),B=hx(b);return'#'+[0,1,2].map(i=>Math.round(lerp(A[i],B[i],t)).toString(16).padStart(2,'0')).join('')}
function rr(x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function circ(x,y,r){ctx.beginPath();ctx.arc(x,y,Math.max(0.01,r),0,TAU)}
function ell(x,y,rx,ry,rot){ctx.beginPath();ctx.ellipse(x,y,Math.max(0.01,rx),Math.max(0.01,ry),rot||0,0,TAU)}
function fillC(c){ctx.fillStyle=c;ctx.fill()}
function strokeC(c,w){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}
function txt(t,x,y,s,c,al,w){ctx.font=F(s,w);ctx.fillStyle=c;ctx.textAlign=al||'center';ctx.textBaseline='middle';ctx.fillText(t,x,y)}
function txtO(t,x,y,s,c,oc,lw,al){ctx.font=F(s,800);ctx.textAlign=al||'center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=lw||6;ctx.strokeStyle=oc||'#2b160a';ctx.strokeText(t,x,y);ctx.fillStyle=c;ctx.fillText(t,x,y)}
function txtFit(t,x,y,s,c,maxW,al,w){ctx.font=F(s,w);let z=s;while(z>9&&ctx.measureText(t).width>maxW){z--;ctx.font=F(z,w)}txt(t,x,y,z,c,al,w);return z}
function wrapT(str,x,y,maxW,lh,s,c,al,w){ctx.font=F(s,w||600);const words=String(str).split(' ');let line='',yy=y;for(const wd of words){const t=line?line+' '+wd:wd;if(ctx.measureText(t).width>maxW&&line){txt(line,x,yy,s,c,al||'center',w||600);line=wd;yy+=lh}else line=t}if(line)txt(line,x,yy,s,c,al||'center',w||600);return yy}
function gL(x0,y0,x1,y1,st){const g=ctx.createLinearGradient(x0,y0,x1,y1);st.forEach((c,i)=>g.addColorStop(i/(st.length-1),c));return g}
function gR(x,y,r0,r1,st){const g=ctx.createRadialGradient(x,y,r0,x,y,r1);st.forEach((c,i)=>g.addColorStop(i/(st.length-1),c));return g}
function shadow(b,c,oy){ctx.shadowBlur=b;ctx.shadowColor=c||'rgba(0,0,0,.35)';ctx.shadowOffsetY=oy||0}
function noShadow(){ctx.shadowBlur=0;ctx.shadowColor='transparent';ctx.shadowOffsetY=0}
function drawStar(x,y,r,fill,col){ctx.save();ctx.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,r2=i%2?r*0.45:r;ctx.lineTo(x+Math.cos(a)*r2,y+Math.sin(a)*r2)}ctx.closePath();if(fill){ctx.fillStyle=col||'#ffd23f';ctx.fill();ctx.lineWidth=Math.max(1.5,r*0.14);ctx.strokeStyle='#a8641a';ctx.stroke()}else{ctx.fillStyle='rgba(0,0,0,.28)';ctx.fill();ctx.lineWidth=Math.max(1.5,r*0.12);ctx.strokeStyle='rgba(255,255,255,.45)';ctx.stroke()}ctx.restore()}
function stars(x,y,n,r,max){max=max||3;for(let i=0;i<max;i++){const sx=x+(i-(max-1)/2)*r*2.1;drawStar(sx,y,r,i<n-0.25);if(n-i>0.25&&n-i<0.75){ctx.save();ctx.beginPath();ctx.rect(sx-r,y-r,r,r*2);ctx.clip();drawStar(sx,y,r,1);ctx.restore()}}}
function coin(x,y,r){circ(x,y,r);fillC(gL(x,y-r,x,y+r,['#ffe680','#f2b01e']));circ(x,y,r);strokeC('#a8641a',Math.max(1.5,r*0.15));txt('€',x,y+1,r*1.2,'#a8641a','center',900)}
function pill(t,x,y,s,c,bg){ctx.font=F(s,800);const w=ctx.measureText(t).width+s*1.4;rr(x-w/2,y-s*0.85,w,s*1.7,s*0.85);fillC(bg||'rgba(25,14,6,.66)');txt(t,x,y+1,s,c||'#fff','center',800);return w}
function panel(x,y,w,h,c1,c2,r){r=r||22;shadow(18,'rgba(0,0,0,.5)',7);rr(x,y,w,h,r);fillC(gL(0,y,0,y+h,[c1||'#fffaf0',c2||'#f0d8b0']));noShadow();
  ctx.save();rr(x+2,y+2,w-4,h-4,r-2);ctx.clip();rr(x+2,y+2,w-4,h*0.5,r-2);fillC('rgba(255,255,255,.28)');ctx.restore();
  rr(x,y,w,h,r);strokeC('rgba(70,38,16,.6)',3);rr(x+3,y+3,w-6,h-6,r-3);strokeC('rgba(255,255,255,.4)',1.5)}
function rib(x,y,t,c,sz){ctx.font=F(sz,800);const w=ctx.measureText(t).width+sz*1.4,h=sz*1.5,dc=mix(c,'#000000',0.35);ctx.fillStyle=dc;for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(x+s*w/2,y-h*0.32);ctx.lineTo(x+s*(w/2+h*0.55),y-h*0.32);ctx.lineTo(x+s*(w/2+h*0.32),y+h*0.08);ctx.lineTo(x+s*(w/2+h*0.55),y+h*0.48);ctx.lineTo(x+s*w/2,y+h*0.48);ctx.closePath();ctx.fill()}shadow(6,'rgba(0,0,0,.35)',3);rr(x-w/2,y-h/2,w,h,6);fillC(c);noShadow();txtO(t,x,y+1,sz,'#fff',dc,5)}

/* ---------- Knöpfe (Trefferflächen je Frame) ---------- */
let BTNS=[];
function hit(x,y,w,h,fn,o){BTNS.push(Object.assign({x,y,w,h,fn},o||{}))}
function button(x,y,w,h,label,col,fn,o){o=o||{};const off=o.off,dn=PTR.down&&inR(PTR,x,y,w,h);ctx.save();if(off)ctx.globalAlpha=0.5;shadow(dn?4:12,'rgba(0,0,0,.45)',dn?2:5);rr(x,y+(dn?2:0),w,h,o.r!=null?o.r:Math.min(h/2,22));fillC(gL(0,y,0,y+h,[mix(col,'#ffffff',0.34),col,mix(col,'#000000',0.2)]));noShadow();const br=o.r!=null?o.r:Math.min(h/2,22);ctx.save();rr(x+2,y+(dn?2:0)+2,w-4,h-4,br-2);ctx.clip();rr(x+2,y+(dn?2:0)+2,w-4,h*0.46,br-2);fillC('rgba(255,255,255,.3)');ctx.restore();rr(x,y+(dn?2:0),w,h,br);strokeC('rgba(0,0,0,.32)',2.5);rr(x+2.5,y+(dn?2:0)+2.5,w-5,h-5,br-2);strokeC('rgba(255,255,255,.32)',1.5);
  const s=o.s||Math.min(30,h*0.42);if(o.icon){o.icon(x+(label?h*0.55:w/2),y+h/2+(dn?2:0),h*0.32)}if(label)txtFit(label,x+w/2+(o.icon?h*0.28:0),y+h/2+1+(dn?2:0),s,o.tc||'#fff',w-(o.icon?h*0.9:16)-12,'center',800);ctx.restore();if(!off||o.offFn)hit(x,y,w,h,off?o.offFn:fn)}
function roundBtn(x,y,r,col,icon,fn,o){o=o||{};const dn=PTR.down&&dist(PTR.x,PTR.y,x,y)<r;ctx.save();if(o.off)ctx.globalAlpha=0.45;shadow(10,'rgba(0,0,0,.45)',4);circ(x,y+(dn?2:0),r);fillC(gR(x-r*0.3,y-r*0.4,r*0.1,r*1.3,[mix(col,'#ffffff',0.35),col,mix(col,'#000000',0.3)]));noShadow();circ(x,y+(dn?2:0),r);strokeC('rgba(255,255,255,.75)',3);if(icon)icon(x,y+(dn?2:0),r*0.55);ctx.restore();if(!o.off)hit(x-r,y-r,r*2,r*2,fn)}

/* ---------- Audio ---------- */
let AC=null,NB=null,sizG=null,bubG=null,musG=null;
const OPT={mute:false,music:true,vib:true};
function initAudio(){if(AC){if(AC.state==='suspended')AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)();const n=AC.sampleRate;NB=AC.createBuffer(1,n,n);const d=NB.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  const mk=(type,fr)=>{const s=AC.createBufferSource();s.buffer=NB;s.loop=true;const f=AC.createBiquadFilter();f.type=type;f.frequency.value=fr;const g=AC.createGain();g.gain.value=0;s.connect(f);f.connect(g);g.connect(AC.destination);s.start();return g};
  sizG=mk('highpass',3200);bubG=mk('lowpass',500)}catch(e){AC=null}}
function tone(fr,dur,type,vol,to,delay){if(!AC||OPT.mute)return;const t=AC.currentTime+(delay||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(fr,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);g.gain.setValueAtTime(vol||0.12,t);g.gain.exponentialRampToValueAtTime(0.001,t+dur);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+dur+0.02)}
function nz(dur,vol,fr,q){if(!AC||OPT.mute)return;const t=AC.currentTime,s=AC.createBufferSource();s.buffer=NB;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=fr;f.Q.value=q||1;const g=AC.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+dur);s.connect(f);f.connect(g);g.connect(AC.destination);s.start(t,Math.random()*0.5);s.stop(t+dur+0.02)}
const sfx={cut:()=>{nz(0.07,0.5,2600,2);tone(170,0.06,'triangle',0.15,90)},flip:()=>nz(0.2,0.35,800),stir:()=>nz(0.14,0.22,1400),toss:()=>{nz(0.18,0.3,1100);tone(240,0.08,'triangle',0.05,180)},
  ding:()=>{tone(1047,0.18,'sine',0.12);tone(1568,0.3,'sine',0.1,0,0.1)},coin:()=>{tone(988,0.08,'square',0.05);tone(1319,0.25,'square',0.05,0,0.08)},bad:()=>tone(220,0.35,'sawtooth',0.06,110),
  click:()=>tone(700,0.04,'triangle',0.1),bell:()=>{tone(1400,0.5,'sine',0.07);tone(2100,0.4,'sine',0.035)},plop:()=>tone(300,0.09,'sine',0.14,520),trash:()=>nz(0.25,0.3,500),
  pop:()=>tone(520,0.07,'sine',0.12,880),roll:()=>nz(0.25,0.18,300,0.8),grind:()=>nz(0.12,0.2,900,3),door:()=>{tone(660,0.12,'sine',0.08);tone(880,0.2,'sine',0.07,0,0.12)},
  whoosh:()=>nz(0.3,0.16,700,0.6),pour:()=>nz(0.18,0.1,1100,0.7),fanfare:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,0.25,'triangle',0.08,0,i*0.12))},
  squeak:()=>{tone(1800,0.06,'square',0.04,2400);tone(2000,0.06,'square',0.04,2600,0.08)},boil:()=>nz(0.3,0.18,350,1.2)};
function vib(ms){if(!OPT.vib)return;try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}}
function loopGain(g,v){if(AC&&g)g.gain.setTargetAtTime(OPT.mute?0:v,AC.currentTime,0.15)}

/* ---------- Spielstand ---------- */
const SAVE_KEY='kc5_save';
let P=null;// Profil
function newProfile(){return{v:5,money:60,ruf:0,day:1,stage:0,cuisine:null,menu:[],learned:{},cooked:{},best:{},upg:{},courses:{},regs:{},stats:{served:0,earned:0,perfect:0,angry:0,days:0},tutorial:{},history:[]}}
function loadP(){try{const s=localStorage.getItem(SAVE_KEY);if(s){const p=JSON.parse(s);if(p&&p.v===5){P=Object.assign(newProfile(),p);return true}}}catch(e){}P=null;return false}
function saveP(){try{if(P)localStorage.setItem(SAVE_KEY,JSON.stringify(P))}catch(e){}}
function loadOpt(){try{const o=JSON.parse(localStorage.getItem('kc5_opt')||'{}');Object.assign(OPT,o)}catch(e){}}
function saveOpt(){try{localStorage.setItem('kc5_opt',JSON.stringify(OPT))}catch(e){}}
function knows(id){const d=DISHES[id];return d.lvl===1||!!P.learned[id]}
function hasU(id){return!!(P&&P.upg[id])}
function mlvl(id){return masterLvl(P.cooked[id]||0)}

/* ---------- Effekte (2D) ---------- */
let FX=[],FLOATS=[],TOAST=null;
function emit(x,y,o){FX.push(Object.assign({x,y,vx:0,vy:0,r:6,life:1,max:1,col:'#fff',g:0,grow:0,a:1,sc:null},o))}
function float(t,x,y,c,s){FLOATS.push({t,x,y,c:c||'#fff',s:s||22,life:1.4})}
function ribbon(t,x,y,c,s){FLOATS.push({t,x,y,c:c||'#3ddc6a',s:s||20,life:1.3,rib:1})}
function toast(t,c,d){TOAST={t,c:c||'#fff',life:d||2.2}}
function sparkle(x,y,n,col){for(let i=0;i<(n||14);i++){const a=rnd(0,TAU),s=rnd(80,220);emit(x,y,{vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:rnd(3,6),life:0.7,max:0.7,col:col||'#ffd23f',star:1})}}
function coinBurst(x,y,n){for(let i=0;i<(n||8);i++)emit(x,y,{vx:rnd(-160,160),vy:rnd(-320,-160),g:700,r:9,life:1,max:1,coin:1})}
function updFx(dt){for(let i=FX.length-1;i>=0;i--){const p=FX[i];p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;p.r=Math.max(0.2,p.r+p.grow*dt);if(p.life<=0)FX.splice(i,1)}
  for(let i=FLOATS.length-1;i>=0;i--){const f=FLOATS[i];f.life-=dt;f.y-=(f.rib?0:34)*dt;if(f.life<=0)FLOATS.splice(i,1)}if(TOAST){TOAST.life-=dt;if(TOAST.life<=0)TOAST=null}}
function drawFx(sc){for(const p of FX){if(p.sc!==sc)continue;ctx.globalAlpha=clamp(p.life/p.max,0,1)*p.a;if(p.star)drawStar(p.x,p.y,p.r*1.6,1);else if(p.coin)coin(p.x,p.y,p.r);else{circ(p.x,p.y,p.r);fillC(p.col)}}ctx.globalAlpha=1}
function drawFloats(){for(const f of FLOATS){ctx.globalAlpha=clamp(f.life/0.4,0,1);if(f.rib){const a=1.3-f.life,sc=a<0.12?0.4+a/0.12*0.9:a<0.26?1.3-(a-0.12)/0.14*0.3:1;ctx.save();ctx.translate(f.x,f.y);ctx.scale(sc,sc);rib(0,0,f.t,f.c,f.s+4);ctx.restore()}else txtO(f.t,f.x,f.y,f.s,f.c,'#2b160a',6)}ctx.globalAlpha=1}
function drawToast(){if(!TOAST)return;ctx.globalAlpha=clamp(TOAST.life/0.3,0,1);ctx.font=F(21,800);const w=ctx.measureText(TOAST.t).width+56;shadow(10,'rgba(0,0,0,.4)',4);rr(640-w/2,118,w,44,22);fillC('rgba(30,15,6,.92)');noShadow();txt(TOAST.t,640,141,21,TOAST.c,'center',800);ctx.globalAlpha=1}

/* ---------- Bildschirme ---------- */
const SCREENS={};let CUR=null,CURN='';
let FADE=0,FADEN=null,FADEA=null;
function go(name,arg,instant){if(instant||!CUR){_go(name,arg);return}FADEN=name;FADEA=arg;FADE=0.001}
function _go(name,arg){if(CUR&&CUR.leave)CUR.leave();CURN=name;CUR=SCREENS[name];FX=[];FLOATS=[];if(CUR.enter)CUR.enter(arg)}

/* ---------- Eingabe ---------- */
const PTR={down:false,id:null,x:0,y:0,sx:0,sy:0,lx:0,ly:0,t0:0,moved:0,mode:null,data:null};
function dispatchDown(p){initAudio();for(let i=BTNS.length-1;i>=0;i--){const b=BTNS[i];if(inR(p,b.x,b.y,b.w,b.h)){if(!b.silent)sfx.click();PTR.mode='btn';b.fn(p);return}}if(CUR&&CUR.down)CUR.down(p)}
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(PTR.down)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}const p=toGame(e.clientX,e.clientY);Object.assign(PTR,{down:true,id:e.pointerId,x:p.x,y:p.y,sx:p.x,sy:p.y,lx:p.x,ly:p.y,t0:performance.now(),moved:0,mode:null,data:null});if(FADE>0)return;dispatchDown(p)},{passive:false});
cv.addEventListener('pointermove',e=>{if(!PTR.down||e.pointerId!==PTR.id)return;e.preventDefault();const evs=e.getCoalescedEvents?e.getCoalescedEvents():[];const step=q=>{PTR.moved+=Math.hypot(q.x-PTR.lx,q.y-PTR.ly);PTR.x=q.x;PTR.y=q.y;if(CUR&&CUR.move&&PTR.mode!=='btn')CUR.move(q);PTR.lx=q.x;PTR.ly=q.y};for(let i=0;i<evs.length-1;i++)step(toGame(evs[i].clientX,evs[i].clientY));step(toGame(e.clientX,e.clientY))},{passive:false});
const upH=e=>{if(!PTR.down||e.pointerId!==PTR.id)return;const p=toGame(e.clientX,e.clientY);if(Math.hypot(p.x-PTR.lx,p.y-PTR.ly)>1){PTR.moved+=Math.hypot(p.x-PTR.lx,p.y-PTR.ly);PTR.x=p.x;PTR.y=p.y;if(CUR&&CUR.move&&PTR.mode!=='btn')CUR.move(p);PTR.lx=p.x;PTR.ly=p.y}if(CUR&&CUR.up&&PTR.mode!=='btn')CUR.up(p);PTR.down=false;PTR.mode=null};
cv.addEventListener('pointerup',upH);cv.addEventListener('pointercancel',upH);
cv.addEventListener('wheel',e=>{if(CUR&&CUR.wheel)CUR.wheel(e.deltaY)},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&CUR&&CUR.pause)CUR.pause()});
window.appPause=()=>{if(CUR&&CUR.pause)CUR.pause();saveP()};
window.appBack=()=>{if(CUR&&CUR.back)CUR.back()};

/* ---------- Schleife ---------- */
let LAST=performance.now(),DT=0.016,NOW=0;
function frame(){const now=performance.now(),dt=Math.min(0.05,Math.max(0,(now-LAST)/1000));LAST=now;DT=dt;NOW+=dt;
  try{
    if(FADE>0){FADE+=dt*3.2;if(FADEN&&FADE>=1){_go(FADEN,FADEA);FADEN=null}if(FADE>=2)FADE=0}
    if(CUR&&CUR.update)CUR.update(dt);updFx(dt);
    const use3=!!(CUR&&CUR.render3D&&G3.ready);if(use3)CUR.render3D();else if(G3.R)G3.hide();
    beginFrame(use3);BTNS=[];if(CUR&&CUR.draw)CUR.draw();drawFloats();drawToast();
    if(FADE>0){ctx.fillStyle='rgba(20,10,4,'+(FADE<1?FADE:2-FADE)+')';ctx.fillRect(-10,-10,W+20,H+20)}
  }catch(e){console.error(e);if(window.__kcErr)window.__kcErr(e)}
  requestAnimationFrame(frame)}
