/* Minigry Chicken Studio: Walnij lisa, Kurczak strzelec, Ucieczka przed lisem, Kurza Liga, Ziarenko po ziarenku, Obrona kurnika.
   Kazda gra rysuje sie na <canvas> 960x540 i sama sie sprzata, gdy canvas zniknie ze strony. */
(function(){
'use strict';
const OUT='#2b2118',FONT='Nunito,"Segoe UI",Arial,sans-serif';

/* ---------- wspolne ---------- */
/* podglad gry w czacie Chicken AI (#ckplay): kurczak gra za darmo - bez monetek, dodatkow i rekordow */
function BOT(){return!!document.getElementById('ckplay')}
const AUTO=ctl=>!!(ctl&&ctl.bot);
const ST=(()=>{let s={};try{s=JSON.parse(localStorage.getItem('cpgry'))||{}}catch(e){}
  return{get:(k,d)=>s[k]===undefined?d:s[k],set:(k,v)=>{if(BOT())return;s[k]=v;try{localStorage.setItem('cpgry',JSON.stringify(s))}catch(e){}}}})();
const IMC={};
/* sklep Chicken Shop: CKU = zuzyj po 1 sztuce dodatkow gry na start rozgrywki, CKW = nagroda monetkami za wygrana (tier 0-3, -1 = brak) */
const CKU=g=>window.CHK&&!BOT()?CHK.use(g):{},
  /* nagroda od razu po osiagnieciu progu: doplaca roznice do tego, co juz wyplacono w tej rozgrywce */
  CKP=(g,t,paid,l)=>t>paid&&window.CHK&&(!BOT()||CHK.isPro())&&CHK.win(g,t,l,paid)?t:paid,CKW=(g,t,l)=>{if(window.CHK&&(!BOT()||CHK.isPro())&&t>=0)CHK.win(g,t,l)};
function cimg(col){let i=IMC[col];if(i)return i;const u=typeof chick=='function'?chick(col):'';i=new Image();i.src=u;
  if(typeof CH=='undefined'||CH[col]||u!==CH['#6BBF59']||col=='#6BBF59')IMC[col]=i;return i}
/* kurczak z obrazka (patrzy w lewo; right=true odwraca) */
function chk(g,x,y,h,col,right,rot,alpha){const i=cimg(col||'#F5C518');if(!i.complete||!i.naturalWidth)return;const w=h*i.naturalWidth/i.naturalHeight;
  g.save();g.translate(x,y);if(rot)g.rotate(rot);if(right)g.scale(-1,1);if(alpha!=null)g.globalAlpha=alpha;g.drawImage(i,-w/2,-h/2,w,h);g.restore()}
function mk(box){const c=document.createElement('canvas');c.width=960;c.height=540;c.tabIndex=0;
  c.style.cssText='width:100%;max-width:960px;aspect-ratio:16/9;height:auto;border:3px solid '+OUT+';border-radius:16px;background:#fff;display:block;touch-action:none;user-select:none;-webkit-user-select:none;outline:none;margin:0 auto';
  box.append(c);return c}
function pt(c,e){const r=c.getBoundingClientRect();return{x:(e.clientX-r.left)*960/r.width,y:(e.clientY-r.top)*540/r.height}}
function keys(){const k={_h:{}},d=e=>{if(e.target.closest&&e.target.closest('input,textarea,select'))return;k[e.code]=1;if(!e.repeat)k._h[e.code]=1;if(/^Arrow|^Space$|^Enter$|^Key[WASDF]$/.test(e.code))e.preventDefault()},u=e=>{k[e.code]=0};
  addEventListener('keydown',d);addEventListener('keyup',u);k.off=()=>{removeEventListener('keydown',d);removeEventListener('keyup',u)};return k}
/* joystick na telefon */
function pad(c,k,o){o=o||{};if(!(matchMedia('(pointer:coarse)').matches||'ontouchstart' in window))return;
  const w=document.createElement('div');w.className='gpad';
  w.style.cssText='display:flex;justify-content:space-between;align-items:center;max-width:960px;margin:10px auto 0;padding:0 8px;touch-action:none;user-select:none;-webkit-user-select:none';
  const base=document.createElement('div'),kn=document.createElement('div');
  base.style.cssText='position:relative;width:132px;height:132px;border-radius:50%;background:rgba(27,27,38,.55);border:3px solid rgba(255,255,255,.75);box-shadow:0 4px 14px rgba(0,0,0,.35);touch-action:none;flex:none';
  for(const[t,s]of[['▲','left:50%;top:6px;transform:translateX(-50%)'],['▼','left:50%;bottom:6px;transform:translateX(-50%)'],['◀','left:9px;top:50%;transform:translateY(-50%)'],['▶','right:9px;top:50%;transform:translateY(-50%)']]){const a=document.createElement('span');a.textContent=t+'\uFE0E';a.style.cssText='position:absolute;'+s+';color:rgba(255,255,255,.8);font:14px/1 system-ui,sans-serif;pointer-events:none';base.append(a)}
  kn.style.cssText='position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFE680,#F5C518 60%,#D9A800);border:3px solid '+OUT+';box-shadow:0 3px 0 '+OUT+';pointer-events:none;transition:transform .08s';
  base.append(kn);w.append(base);
  const D=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'],set=(a)=>D.forEach(d=>{const v=a.includes(d)?1:0;if(v&&!k[d])k._h[d]=1;k[d]=v});
  let id=null;const mv=e=>{const r=base.getBoundingClientRect(),R=r.width/2;let x=e.clientX-r.left-R,y=e.clientY-r.top-R;const l=Math.hypot(x,y),m=R*.55;if(l>m){x*=m/l;y*=m/l}
    kn.style.transform='translate('+x+'px,'+y+'px)';const nx=x/m,ny=y/m,a=[];
    if(Math.hypot(nx,ny)>.22){if(o.four){if(Math.abs(nx)>Math.abs(ny))a.push(nx<0?D[0]:D[1]);else a.push(ny<0?D[2]:D[3])}else{if(nx<-.38)a.push(D[0]);if(nx>.38)a.push(D[1]);if(ny<-.38)a.push(D[2]);if(ny>.38)a.push(D[3])}}set(a)};
  const tm=e=>{if(id!==null&&e.cancelable)e.preventDefault()},mw=e=>{if(e.pointerId===id)mv(e)},uw=e=>{if(e.pointerId===id){removeEventListener('pointermove',mw);removeEventListener('pointerup',uw);removeEventListener('pointercancel',uw);up(e)}};base.addEventListener('touchmove',tm,{passive:false});addEventListener('touchmove',tm,{passive:false});
  base.addEventListener('pointerdown',e=>{e.preventDefault();id=e.pointerId;try{base.setPointerCapture(id)}catch(_){}kn.style.transition='none';mv(e);addEventListener('pointermove',mw);addEventListener('pointerup',uw);addEventListener('pointercancel',uw)});

  const up=e=>{if(e.pointerId!==id)return;id=null;kn.style.transition='transform .08s';kn.style.transform='';set([])};

  const bs=document.createElement('div');bs.style.cssText='display:flex;gap:14px;align-items:center';
  (o.b||[['Space','A']]).forEach(([code,t],i)=>{const b=document.createElement('button');b.textContent=t;
    const z=i?64:88;b.style.cssText='width:'+z+'px;height:'+z+'px;border-radius:50%;border:3px solid '+OUT+';box-shadow:0 4px 0 '+OUT+';background:'+(i?'#9AD0F5':'#E5534B')+';color:#fff;font:800 '+(i?22:30)+'px/1 system-ui,sans-serif;text-shadow:0 2px 0 rgba(0,0,0,.35);touch-action:none;-webkit-tap-highlight-color:transparent';
    const dn=e=>{e.preventDefault();k[code]=1;k._h[code]=1;b.style.transform='translateY(3px)';b.style.boxShadow='0 1px 0 '+OUT},u=e=>{k[code]=0;b.style.transform='';b.style.boxShadow='0 4px 0 '+OUT};
    b.addEventListener('pointerdown',dn);b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u);b.addEventListener('pointerleave',u);b.oncontextmenu=e=>e.preventDefault();bs.prepend(b)});
  w.append(bs);c.after(w)}
function run(c,k,f){let t0=performance.now();(function L(t){if(!c.isConnected){k.off();return}const dt=Math.min(.05,Math.max(0,(t-t0)/1000));t0=t;f(dt);if(k._h)k._h={};requestAnimationFrame(L)})(t0)}
function txt(g,s,x,y,sz,col,al){g.font='900 '+(sz||28)+'px '+FONT;g.textAlign=al||'center';g.textBaseline='middle';g.fillStyle=col||OUT;g.fillText(s,x,y)}
function rr(g,x,y,w,h,r){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h)}
function panel(g,t,ls,f){const h=150+ls.length*38,y=270-h/2;g.fillStyle='rgba(255,255,255,.94)';rr(g,150,y,660,h,24);g.fill();g.lineWidth=4;g.strokeStyle=OUT;g.stroke();
  txt(g,t,480,y+46,40);ls.forEach((s,i)=>txt(g,s,480,y+98+i*38,21,'#3a2c20'));if(f)txt(g,f,480,y+h-32,20,'#7b5cf0')}
function edge(k,p,code){const h=k._h&&k._h[code];if(h)k._h[code]=0;const v=!!k[code],r=(v||h)&&(!p[code]||h);p[code]=v;return!!r}

/* lis (glowa z przodu) */
function fox(g,x,y,s,dizzy,col){g.save();g.translate(x,y);g.scale(s,s);g.lineWidth=3/s>3?3:3;g.strokeStyle=OUT;g.lineJoin='round';g.fillStyle=col||'#E8741C';
  for(const d of[-1,1]){g.beginPath();g.moveTo(d*14,-26);g.lineTo(d*34,-62);g.lineTo(d*42,-14);g.closePath();g.fill();g.stroke()}
  g.fillStyle='#5a2a10';for(const d of[-1,1]){g.beginPath();g.moveTo(d*22,-28);g.lineTo(d*33,-52);g.lineTo(d*37,-22);g.closePath();g.fill()}
  g.fillStyle=col||'#E8741C';g.beginPath();g.moveTo(-46,-18);g.quadraticCurveTo(-48,12,0,42);g.quadraticCurveTo(48,12,46,-18);g.quadraticCurveTo(0,-46,-46,-18);g.fill();g.stroke();
  g.fillStyle='#fff';g.beginPath();g.moveTo(-42,2);g.quadraticCurveTo(-18,10,0,40);g.quadraticCurveTo(-32,28,-42,2);g.fill();
  g.beginPath();g.moveTo(42,2);g.quadraticCurveTo(18,10,0,40);g.quadraticCurveTo(32,28,42,2);g.fill();
  g.fillStyle=OUT;g.strokeStyle=OUT;
  if(dizzy){g.lineWidth=4;for(const d of[-1,1]){g.beginPath();g.moveTo(d*16-5,-13);g.lineTo(d*16+5,-3);g.moveTo(d*16+5,-13);g.lineTo(d*16-5,-3);g.stroke()}}
  else for(const d of[-1,1]){g.beginPath();g.arc(d*16,-8,5,0,7);g.fill()}
  g.beginPath();g.arc(0,32,7,0,7);g.fill();g.restore()}
/* lis z cialem (bok); patrzy w lewo, right=true w prawo */
function foxBody(g,x,y,s,right,scared,ph){const col=typeof scared=='string'?scared:scared?'#9db8ff':'#E8741C';g.save();g.translate(x,y);g.scale(right?-s:s,s);g.lineWidth=3;g.strokeStyle=OUT;g.lineJoin='round';
  g.fillStyle=col;g.beginPath();g.moveTo(20,-2);g.quadraticCurveTo(54,-26,64,2);g.quadraticCurveTo(50,16,20,8);g.closePath();g.fill();g.stroke();
  g.fillStyle='#fff';g.beginPath();g.moveTo(57,-12);g.quadraticCurveTo(68,-4,64,2);g.quadraticCurveTo(57,6,52,0);g.closePath();g.fill();
  g.lineWidth=6;const a=Math.sin(ph||0)*7;for(const[lx,d]of[[-14,a],[-4,-a],[8,a],[16,-a]]){g.beginPath();g.moveTo(lx,8);g.lineTo(lx+d,26);g.stroke()}
  g.lineWidth=3;g.fillStyle=col;g.beginPath();g.ellipse(0,2,30,15,0,0,7);g.fill();g.stroke();g.restore();
  fox(g,x+(right?24:-24)*s,y-14*s,.46*s,false,col)}
/* wrona (patrzy w lewo) */
function crow(g,x,y,s,flap,rot){g.save();g.translate(x,y);g.scale(s,s);if(rot)g.rotate(rot);g.lineWidth=3;g.strokeStyle=OUT;g.lineJoin='round';g.fillStyle='#2b2b38';
  g.beginPath();g.moveTo(14,2);g.lineTo(36,-6);g.lineTo(34,14);g.closePath();g.fill();g.stroke();
  g.beginPath();g.ellipse(0,4,22,17,0,0,7);g.fill();g.stroke();
  g.fillStyle='#454560';g.beginPath();g.ellipse(6,0-(flap||0)*10,14,8,-.3-(flap||0)*.7,0,7);g.fill();g.stroke();
  g.fillStyle='#2b2b38';g.beginPath();g.arc(-16,-12,12,0,7);g.fill();g.stroke();
  g.fillStyle='#F5A524';g.beginPath();g.moveTo(-26,-15);g.lineTo(-42,-9);g.lineTo(-26,-5);g.closePath();g.fill();g.stroke();
  if(rot){g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(-23,-19);g.lineTo(-16,-12);g.moveTo(-16,-19);g.lineTo(-23,-12);g.stroke()}
  else{g.fillStyle='#fff';g.beginPath();g.arc(-19,-15,4,0,7);g.fill();g.fillStyle=OUT;g.beginPath();g.arc(-20,-15,2,0,7);g.fill()}
  g.restore()}
function egg(g,x,y,s,rot){g.save();g.translate(x,y);if(rot)g.rotate(rot);g.fillStyle='#fff7e6';g.strokeStyle=OUT;g.lineWidth=2.5;g.beginPath();g.ellipse(0,0,10*s,13*s,0,0,7);g.fill();g.stroke();g.restore()}
function stars(g,x,y,t){for(let i=0;i<3;i++){const a=t*5+i*2.1;txt(g,'★',x+Math.cos(a)*34,y+Math.sin(a)*10,20,'#F5C518')}}

/* =========================================================
   1. WALNIJ LISA
   ========================================================= */
function walnij(box,ctl){
  let B={},paid=-1;
  const c=mk(box),g=c.getContext('2d'),k=keys(),p={},KS=['KeyQ','KeyW','KeyE','KeyA','KeyS','KeyD','KeyZ','KeyX','KeyC'],KL='QWEASDZXC';
  const H=[];for(let r=0;r<3;r++)for(let q=0;q<3;q++)H.push({x:250+q*230,y:228+r*118,who:null,up:0,t:0,hit:0,dir:0,stay:1,col:'#F5C518'});
  const TL=()=>60+(B.lis_t?15:0);
  let st='start',time=60,score=0,best=ST.get('lis',0),combo=0,spawn=0,fx=[],rec=false,T=0;
  const start=()=>{B=CKU('lis');paid=-1;st='play';time=TL();score=0;combo=0;spawn=.6;rec=false;fx=[];H.forEach(h=>{h.who=null;h.up=0;h.dir=0})};
  function whack(h){if(!h.who||h.hit||h.up<.35)return 0;h.hit=1;h.dir=-1;h.t=0;
    if(h.who=='fox'){combo++;const v=Math.round((10+Math.min(combo-1,5)*2)*(B.lis_m?1.25:1));score+=v;fx.push({x:h.x,y:h.y-120,s:'+'+v+(combo>2?'  seria x'+combo:''),t:0,c:'#1f9d55'})}
    else{combo=0;score=Math.max(0,score-15);fx.push({x:h.x,y:h.y-120,s:'Au! -15',t:0,c:'#d9534f'})}return 1}
  c.addEventListener('pointerdown',e=>{e.preventDefault();c.focus();if(st!='play'){start();return}const q=pt(c,e);
    for(const h of H)if(Math.abs(q.x-h.x)<78&&q.y<h.y+30&&q.y>h.y-135&&whack(h))return});
  c._dbg=()=>({H});
  run(c,k,dt=>{T+=dt;
    if(AUTO(ctl)&&!ctl.started){ctl.started=1;start()}
    if(st!='play'&&(edge(k,p,'Space')|edge(k,p,'Enter')))start();
    if(st=='play'){
      if(AUTO(ctl))H.forEach(h=>{if(h.who=='fox'&&!h.hit&&h.up>.8&&Math.random()<dt*7)whack(h)});
      KS.forEach((q,i)=>{if(edge(k,p,q))whack(H[i])});
      time-=dt;const L=Math.min(1,Math.max(0,1-time/TL()));
      paid=CKP('lis',score>=320?2:score>=220?1:score>=120?0:-1,paid,'Walnij lisa: '+score+' pkt');
      if(time<=0){time=0;st='end';H.forEach(h=>h.who=null);if(score>best){best=score;rec=true;ST.set('lis',best)}}
      spawn-=dt;if(spawn<=0){const f=H.filter(h=>!h.who);if(f.length){const h=f[Math.random()*f.length|0];
        Object.assign(h,{who:Math.random()<.17?'chick':'fox',dir:1,up:0,hit:0,t:0,stay:1.15-L*.65,col:['#F5C518','#4FA3E0','#6BBF59','#E5534B'][Math.random()*4|0]})}
        spawn=.8-L*.5+Math.random()*.3}
      const sp=4+L*4;
      H.forEach(h=>{if(!h.who)return;if(h.dir==1){h.up+=dt*sp;if(h.up>=1){h.up=1;h.dir=0;h.t=0}}
        else if(h.dir==0){h.t+=dt;if(h.t>h.stay)h.dir=-1}
        else{h.t+=dt;if(h.hit&&h.t<.4)return;h.up-=dt*(h.hit?3:sp);if(h.up<=0){if(!h.hit&&h.who=='fox')combo=0;h.who=null}}});
    }
    /* rysowanie */
    for(let i=0;i<16;i++){g.fillStyle=i%2?'#cf9152':'#dba166';g.fillRect(i*60,0,60,142)}
    g.strokeStyle='#a8703f';g.lineWidth=2;for(let i=0;i<=16;i++){g.beginPath();g.moveTo(i*60,0);g.lineTo(i*60,142);g.stroke()}
    g.fillStyle='#f1d48a';g.fillRect(0,142,960,398);g.strokeStyle='#d6b25c';g.lineWidth=2;
    for(let i=0;i<140;i++){const x=(i*137)%960,y=160+(i*71)%370;g.beginPath();g.moveTo(x,y);g.lineTo(x+16,y-6);g.stroke()}
    g.fillStyle=OUT;g.fillRect(0,140,960,4);
    txt(g,'Wynik: '+score,24,40,30,OUT,'left');txt(g,'Czas: '+Math.ceil(time),936,40,30,OUT,'right');txt(g,'Rekord: '+best,480,36,22);
    if(combo>2&&st=='play')txt(g,'Seria x'+combo+'!',480,82,24,'#c2410c');
    H.forEach((h,i)=>{g.fillStyle='#3a2716';g.beginPath();g.ellipse(h.x,h.y,72,24,0,0,7);g.fill();
      if(h.who){g.save();g.beginPath();g.rect(h.x-110,h.y-230,220,230);g.clip();const yy=h.y+74-h.up*114;
        if(h.who=='fox')fox(g,h.x,yy,1,!!h.hit);else chk(g,h.x,yy-6,100,h.col,i%2==1,0);
        if(h.hit)stars(g,h.x,yy-62,T);g.restore()}
      g.strokeStyle='#5a3b20';g.lineWidth=12;g.beginPath();g.ellipse(h.x,h.y,72,24,0,0,Math.PI);g.stroke();
      g.lineWidth=3;g.strokeStyle=OUT;g.beginPath();g.ellipse(h.x,h.y,78,29,0,0,7);g.stroke();
      txt(g,KL[i],h.x+96,h.y+6,16,'rgba(43,33,24,.4)')});
    fx.forEach(f=>{f.t+=dt;g.globalAlpha=Math.max(0,1-f.t/.9);txt(g,f.s,f.x,f.y-f.t*50,28,f.c)});g.globalAlpha=1;fx=fx.filter(f=>f.t<.9);
    if(st=='start')panel(g,'Walnij lisa!',['Lisy wyskakują z dziur w kurniku. Klepnij je!','Klikaj (albo klawisze Q W E · A S D · Z X C).','Nie bij kurczaków: −15 punktów.','Masz 60 sekund, seria trafień daje bonus.'],'Kliknij albo naciśnij spację, żeby zacząć');
    if(st=='end')panel(g,'Koniec czasu!',['Wynik: '+score,rec?'Nowy rekord! 🎉':'Rekord: '+best],'Kliknij, żeby zagrać jeszcze raz');
  });
}

/* =========================================================
   2. KURCZAK STRZELEC
   ========================================================= */
function proca(box,ctl){
  let B={},paid=-1;
  const c=mk(box),g=c.getContext('2d'),k=keys(),p={},A={x:172,y:368},GR=470,GV=760,PW=6.2,MAXP=140;
  let st='start',lvl=1,score=0,best=ST.get('proca',0),eggs=0,crows=[],shots=[],splats=[],fx=[],drag=null,aim={a:-.75,p:.75},msg=0,rec=false,kb=false,T=0,clr=0;
  function level(n){lvl=n;crows=[];shots=[];splats=[];msg=1.6;clr=0;
    const gr=Math.min(2+n,6),fl=Math.min(Math.max(0,n-1),4);eggs=gr+fl+Math.max(2,5-Math.floor(n/3))+(B.proca_e?2:0);
    for(let i=0;i<gr;i++)crows.push({x:570+i*62+Math.random()*10,y:(n>3&&i%2)?246:316,tall:n>3&&i%2,fly:0,al:1,ph:Math.random()*6});
    for(let i=0;i<fl;i++)crows.push({x:540+Math.random()*360,y:90+Math.random()*120,vx:(Math.random()<.5?-1:1)*(60+n*10),fly:1,al:1,ph:Math.random()*6})}
  function begin(){B=CKU('proca');paid=-1;score=0;rec=false;st='play';level(1)}
  function pullVec(){if(drag){let dx=drag.x-drag.sx,dy=drag.y-drag.sy;const l=Math.hypot(dx,dy);if(l>MAXP){dx*=MAXP/l;dy*=MAXP/l}return{dx,dy}}
    if(kb)return{dx:-Math.cos(aim.a)*aim.p*MAXP,dy:-Math.sin(aim.a)*aim.p*MAXP};return null}
  function shoot(v){if(st!='play'||eggs<=0||clr)return;if(Math.hypot(v.dx,v.dy)<18)return;eggs--;shots.push({x:A.x,y:A.y,vx:-v.dx*PW,vy:-v.dy*PW,r:0})}
  c.addEventListener('pointerdown',e=>{e.preventDefault();c.focus();if(st!='play'){begin();return}const q=pt(c,e);drag={sx:q.x,sy:q.y,x:q.x,y:q.y};kb=false;c.setPointerCapture(e.pointerId)});
  c.addEventListener('pointermove',e=>{if(!drag)return;const q=pt(c,e);drag.x=q.x;drag.y=q.y});
  const up=()=>{if(!drag)return;const v=pullVec();drag=null;if(v)shoot(v)};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',()=>drag=null);
  /* kurczak-gracz: szuka kata i sily, przy ktorych tor jajka trafia we wrone */
  let wt=1;
  function aimBot(){const list=crows.filter(cr=>cr.al).sort((a,b)=>a.fly-b.fly);
    for(const cr of list)for(let pw=.3;pw<=1;pw+=.02)for(let a=-1.4;a<=.2;a+=.03){const vx=Math.cos(a)*pw*MAXP*PW;let x=A.x,y=A.y,vy=Math.sin(a)*pw*MAXP*PW;
      for(let t=1;t<150;t++){vy+=GV/60;x+=vx/60;y+=vy/60;if(y>=GR||x>1000)break;if(Math.hypot(x-(cr.x+(cr.fly?cr.vx*t/60:0)),y-cr.y)<16)return{a,pw}}}
    return{a:-.7,pw:.8}}
  pad(c,k);run(c,k,dt=>{T+=dt;
    if(AUTO(ctl)&&!ctl.started){ctl.started=1;begin()}
    if(AUTO(ctl)&&st=='play'&&eggs>0&&!shots.length&&!clr){wt-=dt;if(wt<=0){wt=.9;const r=aimBot();aim.a=r.a;aim.p=r.pw;kb=true;shoot(pullVec())}}
    if(st!='play'&&(edge(k,p,'Space')|edge(k,p,'Enter')))begin();
    if(st=='play'){
      if(k.ArrowUp||k.KeyW){aim.a=Math.max(-1.45,aim.a-dt*1.2);kb=true}if(k.ArrowDown||k.KeyS){aim.a=Math.min(.25,aim.a+dt*1.2);kb=true}
      if(k.ArrowRight||k.KeyD){aim.p=Math.min(1,aim.p+dt*.8);kb=true}if(k.ArrowLeft||k.KeyA){aim.p=Math.max(.2,aim.p-dt*.8);kb=true}
      if(edge(k,p,'Space')){kb=true;shoot(pullVec())}
      shots.forEach(s=>{s.vy+=GV*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.r+=dt*9;
        for(const cr of crows)if(cr.al&&Math.hypot(cr.x-s.x,cr.y-s.y)<(B.proca_b?42:30)){cr.al=0;cr.vy=-140;cr.vx=s.vx*.15;cr.rot=0;const v=(cr.fly?20:10)*lvl;score+=v;
          fx.push({x:cr.x,y:cr.y-30,s:'+'+v,t:0});splats.push({x:cr.x,y:cr.y,t:0,air:1});s.dead=1;break}
        if(!s.dead&&s.y>=GR){s.dead=1;splats.push({x:s.x,y:GR,t:0})}if(s.x>1000||s.x<-60)s.dead=1});
      shots=shots.filter(s=>!s.dead);
      crows.forEach(cr=>{if(cr.al){if(cr.fly){cr.x+=cr.vx*dt;if(cr.x<500||cr.x>930)cr.vx*=-1;cr.y+=Math.sin(T*3+cr.ph)*24*dt}}
        else{cr.vy+=GV*dt;cr.y+=cr.vy*dt;cr.x+=cr.vx*dt;cr.rot+=dt*6}});
      crows=crows.filter(cr=>cr.al||cr.y<620);
      if(!crows.some(cr=>cr.al)&&!shots.length&&!clr){clr=1.6;const b=eggs*5;score+=b;if(b)fx.push({x:480,y:200,s:'Zostałe jajka: +'+b,t:0})}
      if(clr){clr-=dt;if(clr<=0)level(lvl+1)}
      else if(eggs<=0&&!shots.length&&crows.some(cr=>cr.al)){st='end';if(score>best){best=score;rec=true;ST.set('proca',best)}}
    }
    if(st=='play')paid=CKP('proca',lvl>=8?2:lvl>=5?1:lvl>=3?0:-1,paid,'Kurczak strzelec: poziom '+lvl);
    /* rysowanie */
    const sky=g.createLinearGradient(0,0,0,GR);sky.addColorStop(0,'#9fd8ff');sky.addColorStop(1,'#e8f6ff');g.fillStyle=sky;g.fillRect(0,0,960,GR);
    g.fillStyle='#ffd84a';g.strokeStyle=OUT;g.lineWidth=3;g.beginPath();g.arc(880,78,34,0,7);g.fill();g.stroke();
    for(const[cx,cy]of[[200,90],[430,60],[690,120]]){const x=(cx+T*12)%1100-70;g.fillStyle='#fff';g.beginPath();g.arc(x,cy,22,0,7);g.arc(x+26,cy-10,26,0,7);g.arc(x+54,cy,20,0,7);g.fill()}
    g.fillStyle='#6BBF59';g.fillRect(0,GR,960,70);g.fillStyle=OUT;g.fillRect(0,GR-2,960,4);
    g.fillStyle='#a9713b';g.strokeStyle=OUT;g.lineWidth=3;
    for(let x=530;x<950;x+=62){rr(g,x,300,16,GR-300,3);g.fill();g.stroke()}
    rr(g,520,334,430,14,4);g.fill();g.stroke();rr(g,520,394,430,14,4);g.fill();g.stroke();
    crows.forEach(cr=>{if(cr.tall&&cr.al){g.fillStyle='#a9713b';rr(g,cr.x-8,266,16,GR-266,3);g.fill();g.stroke()}});
    splats.forEach(s=>{s.t+=dt;g.globalAlpha=Math.max(0,1-s.t/3);g.fillStyle='#fff';g.beginPath();g.ellipse(s.x,s.y,22,8,0,0,7);g.fill();g.fillStyle='#ffb703';g.beginPath();g.ellipse(s.x,s.y,9,5,0,0,7);g.fill();g.globalAlpha=1});
    splats=splats.filter(s=>s.t<3);
    crows.forEach(cr=>crow(g,cr.x,cr.y,1,cr.fly&&cr.al?Math.sin(T*14+cr.ph):0,cr.al?0:cr.rot||.01));
    chk(g,50,GR-40,84,'#F5C518',true);
    /* proca */
    const v=pullVec(),P=v?{x:A.x+v.dx,y:A.y+v.dy}:{x:A.x,y:A.y};
    g.lineCap='round';g.strokeStyle=OUT;g.lineWidth=16;g.beginPath();g.moveTo(A.x,GR);g.lineTo(A.x,A.y+34);g.lineTo(A.x-22,A.y-8);g.moveTo(A.x,A.y+34);g.lineTo(A.x+22,A.y-8);g.stroke();
    g.strokeStyle='#a9713b';g.lineWidth=10;g.stroke();
    g.strokeStyle='#7a2e1e';g.lineWidth=5;g.beginPath();g.moveTo(A.x-22,A.y-8);g.lineTo(P.x,P.y);g.lineTo(A.x+22,A.y-8);g.stroke();g.lineCap='butt';
    if(st=='play'&&eggs>0&&!clr)egg(g,P.x,P.y,1);
    if(v&&st=='play'&&eggs>0){let x=A.x,y=A.y,vx=-v.dx*PW,vy=-v.dy*PW;g.fillStyle='rgba(43,33,24,.45)';for(let i=0;i<22;i++){for(let j=0;j<3;j++){vy+=GV/60;x+=vx/60;y+=vy/60}if(y>GR)break;g.beginPath();g.arc(x,y,3,0,7);g.fill()}}
    shots.forEach(s=>egg(g,s.x,s.y,1,s.r));
    txt(g,'Poziom '+lvl,24,32,26,OUT,'left');txt(g,'Wynik: '+score,24,66,24,OUT,'left');txt(g,'Rekord: '+best,24,98,18,'#5b4a3a','left');
    for(let i=0;i<eggs;i++)egg(g,232+i*24,34,.8);
    fx.forEach(f=>{f.t+=dt;g.globalAlpha=Math.max(0,1-f.t);txt(g,f.s,f.x,f.y-f.t*40,26,'#1f9d55')});g.globalAlpha=1;fx=fx.filter(f=>f.t<1);
    if(st=='play'&&msg>0){msg-=dt;g.globalAlpha=Math.min(1,msg);txt(g,'Poziom '+lvl,480,200,54,'#7b5cf0');g.globalAlpha=1}
    if(st=='start')panel(g,'Kurczak strzelec',['Strzelaj jajkami z procy do wron na płocie!','Przeciągnij do tyłu i puść (myszką albo palcem).','Klawiatura: strzałki celują, spacja strzela.','Zestrzel wszystkie wrony, zanim skończą się jajka.'],'Kliknij albo naciśnij spację, żeby zacząć');
    if(st=='end')panel(g,'Koniec jajek!',['Doszedłeś do poziomu '+lvl,'Wynik: '+score,rec?'Nowy rekord! 🎉':'Rekord: '+best],'Kliknij, żeby zagrać jeszcze raz');
  });
}

/* =========================================================
   3. UCIECZKA PRZED LISEM
   ========================================================= */
function ucieczka(box,ctl){
  let B={},paid=-1;
  const c=mk(box),g=c.getContext('2d'),k=keys(),p={},X0=40,X1=920,Y0=80,Y1=500;
  let st='start',P,F=[],grains=[],hay=[],gold=null,goldT=0,scare=0,score=0,best=ST.get('ucieczka',0),T=0,rec=false,tp=null,fx=[],ph=0,shield=false;
  const free=(x,y,r)=>x>X0+r&&x<X1-r&&y>Y0+r&&y<Y1-r&&!hay.some(h=>Math.hypot(h.x-x,h.y-y)<h.r+r+6);
  function spot(){for(let i=0;i<200;i++){const x=X0+30+Math.random()*(X1-X0-60),y=Y0+30+Math.random()*(Y1-Y0-60);if(free(x,y,14)&&Math.hypot(x-P.x,y-P.y)>110)return{x,y,t:Math.random()*6}}return{x:480,y:290,t:0}}
  function addFox(){const cs=[[X0+30,Y0+30],[X1-30,Y0+30],[X0+30,Y1-30],[X1-30,Y1-30]].sort((a,b)=>Math.hypot(b[0]-P.x,b[1]-P.y)-Math.hypot(a[0]-P.x,a[1]-P.y));
    F.push({x:cs[0][0],y:cs[0][1],r:22,wait:1.3,right:false,home:{x:cs[0][0],y:cs[0][1]}})}
  function reset(){B=CKU('ucieczka');paid=-1;P={x:480,y:290,r:20,right:false};F=[];fx=[];score=0;T=0;scare=0;gold=null;goldT=12;rec=false;hay=[];shield=B.ucieczka_t;
    let n=0;while(hay.length<6&&n++<400){const h={x:X0+80+Math.random()*(X1-X0-160),y:Y0+60+Math.random()*(Y1-Y0-120),r:30+Math.random()*12};
      if(Math.hypot(h.x-P.x,h.y-P.y)<130||hay.some(o=>Math.hypot(o.x-h.x,o.y-h.y)<o.r+h.r+60))continue;hay.push(h)}
    grains=[];for(let i=0;i<4;i++)grains.push(spot());addFox();st='play'}
  function push(o){o.x=Math.min(X1-o.r,Math.max(X0+o.r,o.x));o.y=Math.min(Y1-o.r,Math.max(Y0+o.r,o.y));
    for(const h of hay){const d=Math.hypot(o.x-h.x,o.y-h.y),m=h.r+o.r;if(d<m&&d>0){o.x=h.x+(o.x-h.x)/d*m;o.y=h.y+(o.y-h.y)/d*m}}}
  c.addEventListener('pointerdown',e=>{e.preventDefault();c.focus();if(st!='play'){reset();return}tp=pt(c,e);c.setPointerCapture(e.pointerId)});
  c.addEventListener('pointermove',e=>{if(tp)tp=pt(c,e)});c.addEventListener('pointerup',()=>tp=null);c.addEventListener('pointercancel',()=>tp=null);
  c._dbg=()=>({P,F,addFox,set:(o)=>{if(o.score!=null)score=o.score;if(o.scare!=null)scare=o.scare;if(o.gold)gold=o.gold}});
  /* kurczak-gracz: probuje 24 kierunkow i wybiera ten najblizej ziarna, a daleko od lisow, stogow i plotu */
  function flee(){const goal=gold||grains.slice().sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];let best=null,bs=-1e9;
    for(let i=0;i<24;i++){const a=i*Math.PI/12,x=P.x+Math.cos(a)*55,y=P.y+Math.sin(a)*55;if(!free(x,y,P.r-6))continue;
      let v=-Math.hypot(goal.x-x,goal.y-y);if(!scare)for(const f of F){const d=Math.hypot(f.x-x,f.y-y);if(d<190)v-=(190-d)*5}
      v-=Math.max(0,90-Math.min(x-X0,X1-x))+Math.max(0,90-Math.min(y-Y0,Y1-y));if(v>bs){bs=v;best=a}}
    return best==null?[0,0]:[Math.cos(best),Math.sin(best)]}
  pad(c,k);run(c,k,dt=>{T+=dt;
    if(AUTO(ctl)&&!ctl.started){ctl.started=1;reset()}
    if(st!='play'&&(edge(k,p,'Space')|edge(k,p,'Enter')))reset();
    if(st=='play'){
      let vx=(k.ArrowRight||k.KeyD?1:0)-(k.ArrowLeft||k.KeyA?1:0),vy=(k.ArrowDown||k.KeyS?1:0)-(k.ArrowUp||k.KeyW?1:0);
      if(!vx&&!vy&&tp){const dx=tp.x-P.x,dy=tp.y-P.y,l=Math.hypot(dx,dy);if(l>8){vx=dx/l;vy=dy/l}}
      if(AUTO(ctl))[vx,vy]=flee();
      const l=Math.hypot(vx,vy),sp0=245*(B.ucieczka_s?1.12:1);if(l){P.x+=vx/l*sp0*dt;P.y+=vy/l*sp0*dt;if(vx)P.right=vx>0;ph+=dt*14}push(P);
      scare=Math.max(0,scare-dt);
      const fs=Math.min(212,132+score*3);
      F.forEach(f=>{if(f.wait>0){f.wait-=dt;return}let dx=P.x-f.x,dy=P.y-f.y,d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;if(scare){dx=-dx;dy=-dy}
        for(const h of hay){const hx=f.x-h.x,hy=f.y-h.y,hd=Math.hypot(hx,hy);if(hd<h.r+f.r+34){const w=(h.r+f.r+34-hd)/34;dx+=hx/hd*w*1.2-hy/hd*w*.8;dy+=hy/hd*w*1.2+hx/hd*w*.8}}
        for(const o of F)if(o!==f){const ox=f.x-o.x,oy=f.y-o.y,od=Math.hypot(ox,oy);if(od<60&&od>0){dx+=ox/od*.6;dy+=oy/od*.6}}
        const q=Math.hypot(dx,dy)||1,s=fs*(scare?.75:1);f.x+=dx/q*s*dt;f.y+=dy/q*s*dt;f.right=dx>0;push(f);
        if(Math.hypot(P.x-f.x,P.y-f.y)<P.r+f.r-6){if(scare){f.x=f.home.x;f.y=f.home.y;f.wait=2.5;score+=5;fx.push({x:P.x,y:P.y-40,s:'Lis przegoniony! +5',t:0})}
          else if(shield){shield=false;f.x=f.home.x;f.y=f.home.y;f.wait=2.5;fx.push({x:P.x,y:P.y-40,s:'Tarcza uratowała kurczaka!',t:0})}
          else{st='end';if(score>best){best=score;rec=true;ST.set('ucieczka',best)}}}});
      grains.forEach((q,i)=>{if(Math.hypot(P.x-q.x,P.y-q.y)<P.r+14){score++;grains[i]=spot();fx.push({x:q.x,y:q.y-20,s:'+1',t:0});if(score%8==0&&F.length<6){addFox();fx.push({x:480,y:120,s:'Nowy lis!',t:0})}}});
      paid=CKP('ucieczka',score>=50?2:score>=30?1:score>=15?0:-1,paid,'Ucieczka przed lisem: '+score);
      goldT-=dt;if(!gold&&goldT<=0){gold=spot();gold.life=6}
      if(gold){gold.life-=dt;if(gold.life<=0){gold=null;goldT=10+Math.random()*6}
        else if(Math.hypot(P.x-gold.x,P.y-gold.y)<P.r+16){scare=5;gold=null;goldT=14+Math.random()*6;fx.push({x:P.x,y:P.y-40,s:'Złota kukurydza! Lisy uciekają!',t:0})}}
    }
    /* rysowanie */
    g.fillStyle='#8fd16a';g.fillRect(0,0,960,540);g.fillStyle='#7fc35b';for(let i=0;i<60;i++){g.beginPath();g.ellipse((i*163)%960,(i*97)%540,18,7,0,0,7);g.fill()}
    g.fillStyle='rgba(255,255,255,.75)';g.fillRect(0,0,960,64);
    g.strokeStyle=OUT;g.lineWidth=3;g.fillStyle='#a9713b';
    for(let x=X0-6;x<=X1;x+=40){rr(g,x,Y0-14,10,18,2);g.fill();g.stroke();rr(g,x,Y1-4,10,18,2);g.fill();g.stroke()}
    for(let y=Y0;y<=Y1;y+=40){rr(g,X0-14,y,18,10,2);g.fill();g.stroke();rr(g,X1-4,y,18,10,2);g.fill();g.stroke()}
    g.strokeRect(X0,Y0,X1-X0,Y1-Y0);
    hay.forEach(h=>{g.fillStyle='#f2c94c';g.beginPath();g.arc(h.x,h.y,h.r,0,7);g.fill();g.stroke();g.strokeStyle='#c99a2e';for(let i=-1;i<=1;i++){g.beginPath();g.moveTo(h.x-h.r*.7,h.y+i*h.r*.4);g.lineTo(h.x+h.r*.7,h.y+i*h.r*.4);g.stroke()}g.strokeStyle=OUT});
    grains.forEach(q=>{q.t+=dt;g.fillStyle='#f4b400';for(let i=0;i<5;i++){g.beginPath();g.ellipse(q.x+Math.cos(i*1.3)*9,q.y+Math.sin(i*2.1)*6+Math.sin(q.t*3)*1.5,6,4,i,0,7);g.fill();g.strokeStyle='#a87400';g.lineWidth=1.5;g.stroke()}});
    if(gold){const s=1+Math.sin(T*8)*.12;g.save();g.translate(gold.x,gold.y);g.scale(s,s);g.fillStyle='#ffd700';g.strokeStyle=OUT;g.beginPath();g.ellipse(0,0,9,17,.3,0,7);g.fill();g.stroke();g.fillStyle='#6BBF59';g.beginPath();g.moveTo(-2,10);g.quadraticCurveTo(-18,16,-14,-4);g.quadraticCurveTo(-8,6,-2,10);g.fill();g.stroke();g.restore()}
    F.forEach(f=>{if(f.wait>0&&Math.sin(T*16)>0)return;foxBody(g,f.x,f.y,.8,f.right,scare>0,T*12)});
    if(P)chk(g,P.x,P.y-6,52,'#F5C518',P.right,Math.sin(ph)*.08);
    txt(g,'Ziarno: '+score,24,34,28,OUT,'left');txt(g,'Rekord: '+best,480,34,22);txt(g,'Lisy: '+F.length,936,34,24,OUT,'right');
    if(scare>0){g.fillStyle='#9db8ff';rr(g,330,52,300*scare/5,8,4);g.fill()}
    fx.forEach(f=>{f.t+=dt;g.globalAlpha=Math.max(0,1-f.t/1.2);txt(g,f.s,f.x,f.y-f.t*40,22,'#1f6f3a')});g.globalAlpha=1;fx=fx.filter(f=>f.t<1.2);
    if(st=='start')panel(g,'Ucieczka przed lisem',['Zbieraj ziarno i uciekaj przed lisami!','Strzałki/WASD albo przytrzymaj palec, gdzie biec.','Co 8 ziaren przychodzi nowy lis.','Złota kukurydza straszy lisy na 5 sekund.'],'Kliknij albo naciśnij spację, żeby zacząć');
    if(st=='end')panel(g,'Lis cię złapał!',['Zebrane ziarno: '+score,rec?'Nowy rekord! 🎉':'Rekord: '+best],'Kliknij, żeby zagrać jeszcze raz');
  });
}

/* =========================================================
   4. KURZA LIGA (labirynt 5 na 5, bomby usypiajace)
   ========================================================= */
const SKINS=[['#F5C518','Żółty'],['#6BBF59','Zielony'],['#4FA3E0','Niebieski'],['#E5534B','Czerwony'],['#8C6BFF','Fioletowy'],['#ff8fb1','Różowy'],['#ff9f1c','Pomarańczowy'],['#2ec4b6','Turkusowy'],['#ffffff','Biały'],['#555555','Czarny'],['#a0522d','Brązowy'],['#c0c0c0','Srebrny'],['#ffd700','Złoty']];
function liga(box,ctl){
  let B={};
  const c=mk(box),g=c.getContext('2d'),k=keys(),p={},C=32,R=18,TS=30,TEAM=['#3b82f6','#ef4444'],TN=['Niebiescy','Czerwoni'];
  let own=ST.get('ligaSkins',['#F5C518']),skin=ST.get('ligaSkin','#F5C518'),stats=ST.get('ligaStats',{w:0,l:0,d:0,z:0});if(!own.includes(skin))skin=own[0];
  if(ctl&&ctl.color)skin=ctl.color;
  let st='menu',Gd=[],TI=[],TRK=[],ents=[],bombs=[],booms=[],fx=[],time=0,clock=0,spd=1,res=null,newSkin=null,touch=false,pads={},T=0,cd=0,bg=null,me=null,foe='#E5534B';
  const hexRgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),cdist=(a,b)=>{const x=hexRgb(a),y=hexRgb(b);return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])};
  /* rywale zawsze w innym, wyraznie roznym kolorze niz druzyna gracza */
  function pickFoe(){const L=SKINS.map(q=>q[0]).filter(q=>q!=skin),far=L.filter(q=>cdist(q,skin)>=150);const P=far.length?far:L;return P[Math.random()*P.length|0]}
  const key=(r,c)=>r*C+c,cellOf=e=>[Math.floor(e.y),Math.floor(e.x)];
  const solid=(r,c)=>r<0||c<0||r>=R||c>=C||Gd[r][c]==1;
  /* --- mapa --- */
  function build(){
    for(let tries=0;tries<300;tries++){
      Gd=[];TI=[];for(let r=0;r<R;r++){Gd.push(new Array(C).fill(1));TI.push(new Array(C).fill(null))}
      const L=[];for(let c=9;c>=1;c--)L.push([1,c]);for(let r=2;r<=16;r++)L.push([r,1]);for(let c=2;c<=9;c++)L.push([16,c]);
      TRK=[{cells:L},{cells:L.map(([r,c])=>[r,31-c])}];
      TRK.forEach((t,ti)=>{t.cells.forEach(([r,c],i)=>{Gd[r][c]=2;TI[r][c]={t:ti,i}});t.nest=Math.floor(t.cells.length/2);const gc=t.cells[0][1];
        t.gates=[{cell:[2,gc],ti:0},{cell:[15,gc],ti:t.cells.length-1}];t.gates.forEach(q=>Gd[q.cell[0]][q.cell[1]]=3)});
      const chance=tries>200?.08:.2;
      for(let r=3;r<=14;r++)for(let c=3;c<=15;c++){let w=0;if((r-3)%2==1&&(c-3)%2==1)w=1;else if(c>5&&Math.random()<chance)w=1;
        if(c==9&&(r==3||r==14))w=0;Gd[r][c]=w;Gd[r][31-c]=w}
      const seen=bfsAll([8,3]);let ok=true;for(let r=0;r<R;r++)for(let c=0;c<C;c++)if((Gd[r][c]==0||Gd[r][c]==3)&&!seen.has(key(r,c)))ok=false;
      if(ok)break}
    bg=document.createElement('canvas');bg.width=960;bg.height=540;const b=bg.getContext('2d');
    for(let r=0;r<R;r++)for(let c=0;c<C;c++){const x=c*TS,y=r*TS,t=Gd[r][c];
      if(t==1){b.fillStyle=(r+c)%2?'#8a6239':'#94693e';b.fillRect(x,y,TS,TS);b.fillStyle='rgba(255,255,255,.12)';b.fillRect(x,y,TS,5);b.strokeStyle='rgba(43,33,24,.5)';b.lineWidth=1;b.strokeRect(x+.5,y+.5,TS-1,TS-1)}
      else if(t==0||t==3){b.fillStyle=(r+c)%2?'#efe2bf':'#f4e8c8';b.fillRect(x,y,TS,TS)}
      else{b.fillStyle='#1c1814';b.fillRect(x,y,TS,TS)}}
    TRK.forEach((t,ti)=>t.gates.forEach(q=>{const[r,c]=q.cell;b.fillStyle=TEAM[ti];b.globalAlpha=.35;b.fillRect(c*TS,r*TS,TS,TS);b.globalAlpha=1}))}
  function bfsAll(s){const seen=new Set([key(s[0],s[1])]),q=[s];while(q.length){const[r,c]=q.shift();for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]]){const nr=r+dr,nc=c+dc;
    if(nr<0||nc<0||nr>=R||nc>=C)continue;const t=Gd[nr][nc];if(t==1||t==2||seen.has(key(nr,nc)))continue;seen.add(key(nr,nc));q.push([nr,nc])}}return seen}
  /* sciezka BFS po labiryncie (bez toru); goal(r,c) */
  function pathTo(e,goal,avoid){const[sr,sc]=cellOf(e),prev=new Map([[key(sr,sc),null]]),q=[[sr,sc]];let end=null;
    while(q.length){const[r,c]=q.shift();if((r!=sr||c!=sc)&&goal(r,c)){end=[r,c];break}
      for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]].sort(()=>Math.random()-.5)){const nr=r+dr,nc=c+dc,kk=key(nr,nc);if(nr<0||nc<0||nr>=R||nc>=C||prev.has(kk))continue;
        const t=Gd[nr][nc];if(t==1||t==2)continue;if(avoid&&avoid.has(kk)&&!goal(nr,nc))continue;prev.set(kk,[r,c]);q.push([nr,nc])}}
    if(!end)return null;const out=[];let cur=end;while(cur&&(cur[0]!=sr||cur[1]!=sc)){out.unshift(cur);cur=prev.get(key(cur[0],cur[1]))}return out}
  /* znikajace kafelki toru */
  const permSafe=i=>{const n=TRK[0].cells.length;return i<2||i>n-3||Math.abs(i-TRK[0].nest)<=1||i%5==0};
  const tst=(i,t)=>{if(permSafe(i))return 0;const ph=((t*.85+i*.31)%3.4+3.4)%3.4;return ph<2.2?0:ph<2.8?1:2};
  /* --- mecz --- */
  function mkE(team,r,c,isP){return{team,x:c+.5,y:r+.5,dir:[team?-1:1,0],bomb:1,sleep:0,isP,shield:isP&&B.liga_b,path:[],plan:Math.random()*.4,mode:'',fall:0,stuck:0,lx:0,ly:0,col:team?foe:skin,wob:Math.random()*6,walk:0}}
  function newMatch(){B=CKU('liga');foe=pickFoe();SKINS.forEach(q=>cimg(q[0]));build();ents=[];[4,6,8,10,12].forEach((r,i)=>{ents.push(mkE(0,r,3,i==2));ents.push(mkE(1,r,28,false))});me=ents.find(e=>e.isP);
    bombs=[];booms=[];fx=[];time=180;clock=0;spd=1;res=null;newSkin=null;st='count';cd=3}
  function onTrack(e){const[r,c]=cellOf(e);return Gd[r]&&Gd[r][c]==2}
  function move(e,dx,dy,dist){if(dist<=0||(!dx&&!dy))return;e.walk+=dist*6;
    if(dx){const cy=Math.floor(e.y)+.5,d=cy-e.y;if(Math.abs(d)>.001){const m=Math.min(Math.abs(d),dist);e.y+=Math.sign(d)*m;dist-=m}if(dist<=0)return;
      const nx=e.x+dx*dist,cx=Math.floor(nx+dx*.42),r=Math.floor(e.y);if(solid(r,cx))e.x=dx>0?Math.min(nx,cx-.42):Math.max(nx,cx+1.42);else e.x=nx;e.dir=[dx,0]}
    else{const cx=Math.floor(e.x)+.5,d=cx-e.x;if(Math.abs(d)>.001){const m=Math.min(Math.abs(d),dist);e.x+=Math.sign(d)*m;dist-=m}if(dist<=0)return;
      const ny=e.y+dy*dist,cy=Math.floor(ny+dy*.42),c=Math.floor(e.x);if(solid(cy,c))e.y=dy>0?Math.min(ny,cy-.42):Math.max(ny,cy+1.42);else e.y=ny;e.dir=[0,dy]}}
  function blast(r,c){const out=[[r,c]];for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]])for(let i=1;i<=2;i++){const nr=r+dr*i,nc=c+dc*i;if(solid(nr,nc))break;out.push([nr,nc])}return out}
  function throwB(e){if(!e.bomb||e.sleep||e.fall||onTrack(e))return;const[r,c]=cellOf(e),[dx,dy]=e.dir;let lr=r,lc=c;
    for(let i=1;i<=4;i++){const nr=r+dy*i,nc=c+dx*i;if(solid(nr,nc)||Gd[nr][nc]==2)break;lr=nr;lc=nc;if(ents.some(o=>o.team!=e.team&&!o.sleep&&cellOf(o)[0]==nr&&cellOf(o)[1]==nc))break}
    e.bomb=0;bombs.push({team:e.team,own:e,fx:e.x,fy:e.y,r:lr,c:lc,ft:0,fly:.32,fuse:1.3})}
  function danger(team){const s=new Set();bombs.forEach(b=>{if(b.team!=team)blast(b.r,b.c).forEach(([r,c])=>s.add(key(r,c)))});booms.forEach(b=>{if(b.team!=team)b.cells.forEach(([r,c])=>s.add(key(r,c)))});return s}
  function spots(team){const m=new Map();ents.forEach(o=>{if(o.team==team||o.sleep||o.fall||onTrack(o))return;const[er,ec]=cellOf(o);
    for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]])for(let i=1;i<=4;i++){const sr=er-dr*i,sc=ec-dc*i;if(solid(sr,sc)||Gd[sr][sc]==2)break;if(!m.has(key(sr,sc)))m.set(key(sr,sc),[dc,dr])}});return m}
  function follow(e,sp,dt){if(!e.path||!e.path.length)return;const[nr,nc]=e.path[0],tx=nc+.5,ty=nr+.5;
    if(Math.abs(tx-e.x)>.06)move(e,Math.sign(tx-e.x),0,sp*dt);else if(Math.abs(ty-e.y)>.06)move(e,0,Math.sign(ty-e.y),sp*dt);else{e.x=tx;e.y=ty;e.path.shift()}}
  function trackStep(e,sp,dt){const[r,c]=cellOf(e),ti=TI[r][c];if(!ti)return;const t=TRK[ti.t],i=ti.i,n=t.cells.length;
    if(!e.bomb&&ti.t==e.team&&Math.abs(i-t.nest)<=1){e.bomb=1;fx.push({x:e.x,y:e.y-1,s:'💣',t:0})}
    let target;if(!e.bomb&&ti.t==e.team)target=t.nest;else target=i<n/2?0:n-1;
    if(i==target&&e.bomb){/* wyjscie przez brame */const q=t.gates.find(q=>q.ti==i);e.path=[q.cell];follow(e,sp,dt);return}
    if(i==target){e.path=[];return}
    const dir=Math.sign(target-i),j=i+dir;
    if(!e.isP||AUTO(ctl)){let ok=true;if(permSafe(i)){let s=j;while(s!=target&&!permSafe(s))s+=dir;for(let m=j;m!=s+dir&&ok;m+=dir){const d=Math.abs(m-i);for(let tt=(d-.8)/sp;tt<=(d+.8)/sp+.2;tt+=.04)if(tst(m,clock+Math.max(0,tt))==2){ok=false;break}}}
      if(!ok){e.path=[];/* czekaj na srodku bezpiecznego kafla */const tx=c+.5,ty=r+.5;if(Math.abs(tx-e.x)>.05)move(e,Math.sign(tx-e.x),0,sp*dt);else if(Math.abs(ty-e.y)>.05)move(e,0,Math.sign(ty-e.y),sp*dt);return}}
    e.path=[t.cells[j]];follow(e,sp,dt)}
  function bot(e,dt){const sp=3.7,[r,c]=cellOf(e);
    if(Gd[r][c]==2){trackStep(e,sp,dt);return}
    const dz=danger(e.team);
    if(dz.has(key(r,c))){if(e.mode!='flee'||!e.path.length){e.path=pathTo(e,(rr,cc)=>!dz.has(key(rr,cc)),null)||[];e.mode='flee'}follow(e,sp*1.05,dt);return}
    if(e.mode=='flee'){e.mode='';e.path=[]}
    e.plan-=dt;const t=TRK[e.team],gate=t.gates.find(q=>q.cell[0]==r&&q.cell[1]==c);
    if(gate&&!e.bomb){e.path=[t.cells[gate.ti]];follow(e,sp,dt);return}
    if(e.plan<=0||!e.path.length){e.plan=.3+Math.random()*.25;
      if(e.bomb){const sp2=spots(e.team),here=sp2.get(key(r,c));
        if(here&&Math.abs(e.x-(c+.5))<.15&&Math.abs(e.y-(r+.5))<.15){e.dir=here;throwB(e);e.path=[];return}
        const mates=new Set(ents.filter(o=>o!==e&&o.team==e.team&&!o.sleep).map(o=>{const p=o.path&&o.path.length?o.path[o.path.length-1]:cellOf(o);return key(p[0],p[1])}));
        e.path=pathTo(e,(rr,cc)=>sp2.has(key(rr,cc))&&!mates.has(key(rr,cc)),dz)||pathTo(e,(rr,cc)=>sp2.has(key(rr,cc)),dz);
        if(!e.path){/* brak celu: idz w strone wroga */const en=ents.filter(o=>o.team!=e.team&&!o.sleep);const tgt=en[0];
          e.path=tgt?pathTo(e,(rr,cc)=>Math.abs(rr-tgt.y)+Math.abs(cc-tgt.x)<3,dz):[];if(!e.path)e.path=[]}}
      else e.path=pathTo(e,(rr,cc)=>t.gates.some(q=>q.cell[0]==rr&&q.cell[1]==cc),dz)||[]}
    follow(e,sp,dt)}
  function player(e,dt){const sp=4.3*(B.liga_s?1.1:1);let dx=(k.ArrowRight||k.KeyD?1:0)-(k.ArrowLeft||k.KeyA?1:0),dy=(k.ArrowDown||k.KeyS?1:0)-(k.ArrowUp||k.KeyW?1:0);
    if(!dx&&!dy&&touch){const d=padDir();if(d){dx=d[0];dy=d[1]}}
    if(dx&&dy){if(e.dir[0])dx=0;else dy=0}
    if(dx)move(e,dx,0,sp*dt);else if(dy)move(e,0,dy,sp*dt);
    if(edge(k,p,'Space')){if(e.bomb&&onTrack(e))fx.push({x:e.x,y:e.y-1,s:'Na obręczy nie rzucisz – wyjdź przez bramę',t:0});else if(!e.bomb)fx.push({x:e.x,y:e.y-1,s:'Nie masz bomby – weź nową z gniazda',t:0});else throwB(e)}
    const[r,c]=cellOf(e),ti=TI[r]&&TI[r][c];if(ti&&ti.t==e.team&&!e.bomb&&Math.abs(ti.i-TRK[ti.t].nest)<=1){e.bomb=1;fx.push({x:e.x,y:e.y-1,s:'Masz bombę! 💣',t:0})}}
  function step(dt){clock+=dt;time-=dt;
    ents.forEach(e=>{if(e.sleep)return;
      if(e.fall>0){e.fall-=dt;if(e.fall<=0){const ti=e.ftrack,t=TRK[ti.t],q=ti.i<t.cells.length/2?0:t.cells.length-1;e.x=t.cells[q][1]+.5;e.y=t.cells[q][0]+.5;e.path=[]}return}
      e.isP&&!AUTO(ctl)?player(e,dt):bot(e,dt);
      const ox=e.x,oy=e.y;if(Math.abs(ox-e.lx)+Math.abs(oy-e.ly)<.001){e.stuck+=dt;if(e.stuck>.8&&(!e.isP||AUTO(ctl))){e.path=[];e.plan=0;e.stuck=0}}else e.stuck=0;e.lx=ox;e.ly=oy;
      const[r,c]=cellOf(e),ti=TI[r]&&TI[r][c];if(ti&&tst(ti.i,clock)==2){e.fall=.7;e.ftrack=ti;fx.push({x:e.x,y:e.y-.6,s:'Plusk!',t:0})}});
    bombs.forEach(b=>{if(b.ft<b.fly){b.ft+=dt;return}b.fuse-=dt;if(b.fuse<=0){b.dead=1;booms.push({team:b.team,own:b.own,cells:blast(b.r,b.c),t:.55})}});
    bombs=bombs.filter(b=>!b.dead);
    booms.forEach(b=>{b.t-=dt;const s=new Set(b.cells.map(([r,c])=>key(r,c)));ents.forEach(e=>{if(e.team==b.team||e.sleep||e.fall)return;const[r,c]=cellOf(e);
      if(s.has(key(r,c))){if(e.shield){e.shield=0;fx.push({x:e.x,y:e.y-.8,s:'Tarcza!',t:0});return}e.sleep=1;fx.push({x:e.x,y:e.y-.8,s:'Zzz',t:0});if(b.own&&b.own.isP)stats.z++}})});
    booms=booms.filter(b=>b.t>0);
    const a0=ents.filter(e=>!e.team&&!e.sleep).length,a1=ents.filter(e=>e.team&&!e.sleep).length;
    if(!a0||!a1||time<=0){time=Math.max(0,time);const w=a0>a1?1:a0<a1?-1:0;finish(w,a0,a1)}}
  function finish(w,a0,a1){st='end';res={w,a0,a1};CKW('liga',w>0?1:-1,'Kurza Liga');if(w>0)stats.w++;else if(w<0)stats.l++;else stats.d++;
    const locked=SKINS.filter(s=>!own.includes(s[0]));if(locked.length){newSkin=locked[Math.random()*locked.length|0];own.push(newSkin[0]);ST.set('ligaSkins',own)}
    ST.set('ligaStats',stats)}
  /* --- dotyk --- */
  const PAD={x:96,y:440,r:78},BTN={x:866,y:448,r:52};
  function padDir(){for(const id in pads){const q=pads[id],dx=q.x-PAD.x,dy=q.y-PAD.y;if(Math.hypot(dx,dy)<PAD.r*1.5&&Math.hypot(dx,dy)>12)return Math.abs(dx)>Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)]}return null}
  const inBtn=q=>Math.hypot(q.x-BTN.x,q.y-BTN.y)<BTN.r+10;
  function menuClick(q){if(q.y>380&&q.y<450&&q.x>370&&q.x<590){newMatch();return}
    const i=own.indexOf(skin);if(q.y>190&&q.y<300){if(q.x>300&&q.x<370)skin=own[(i-1+own.length)%own.length];if(q.x>590&&q.x<660)skin=own[(i+1)%own.length];ST.set('ligaSkin',skin)}}
  c.addEventListener('pointerdown',e=>{e.preventDefault();c.focus();const q=pt(c,e);if(e.pointerType=='touch')touch=true;
    if(st=='menu'){menuClick(q);return}if(st=='end'){st='menu';return}
    pads[e.pointerId]=q;try{c.setPointerCapture(e.pointerId)}catch(_){}
    if(touch&&inBtn(q)){if(me.sleep)spd=spd==1?3:1;else throwB(me)}
    else if(me&&me.sleep&&!touch)spd=spd==1?3:1});
  c.addEventListener('pointermove',e=>{if(pads[e.pointerId])pads[e.pointerId]=pt(c,e)});
  const rel=e=>{delete pads[e.pointerId]};c.addEventListener('pointerup',rel);c.addEventListener('pointercancel',rel);
  /* --- rysowanie --- */
  function drawE(e){const px=e.x*TS,py=e.y*TS;let a=1;if(e.fall>0){a=e.fall/.7}
    g.globalAlpha=a*.85;g.fillStyle=TEAM[e.team];g.beginPath();g.ellipse(px,py+10,13,5,0,0,7);g.fill();g.globalAlpha=1;
    if(e.sleep){chk(g,px,py+4,26,e.col,e.dir[0]>0,Math.PI/2*(e.dir[0]>0?1:-1),.75);txt(g,'z',px+10,py-12+Math.sin(T*3+e.wob)*2,12,'#7b5cf0');return}
    const s=e.fall>0?a:1;chk(g,px,py-3+Math.abs(Math.sin(e.walk))*-2,32*s,e.col,e.dir[0]>0,0,a);
    if(e.bomb){g.fillStyle='#6d28d9';g.strokeStyle=OUT;g.lineWidth=1.5;g.beginPath();g.arc(px+(e.dir[0]>0?-11:11),py-14,5,0,7);g.fill();g.stroke()}
    if(e.isP){txt(g,'▼',px,py-25+Math.sin(T*6)*2,14,'#7b5cf0');txt(g,'TY',px,py-36,11,'#7b5cf0')}}
  function draw(){g.drawImage(bg,0,0);
    TRK.forEach((t,ti)=>t.cells.forEach(([r,c],i)=>{const s=tst(i,clock);if(s==2)return;const x=c*TS,y=r*TS;
      if(s==1&&Math.sin(T*28)>0){g.fillStyle='#b7a98d'}else g.fillStyle=permSafe(i)?'#cfe8c0':'#d8d2c4';g.fillRect(x+1,y+1,TS-2,TS-2);
      g.strokeStyle='rgba(43,33,24,.35)';g.lineWidth=1;g.strokeRect(x+1.5,y+1.5,TS-3,TS-3);
      if(i==t.nest){g.fillStyle='#a9713b';g.beginPath();g.ellipse(x+15,y+19,12,7,0,0,7);g.fill();g.fillStyle='#fff7e6';g.beginPath();g.ellipse(x+11,y+15,4,5,0,0,7);g.ellipse(x+19,y+15,4,5,0,0,7);g.fill();g.fillStyle=TEAM[ti];g.fillRect(x+3,y+2,6,6)}}));
    bombs.forEach(b=>{let x,y;if(b.ft<b.fly){const t=b.ft/b.fly;x=(b.fx+(b.c+.5-b.fx)*t)*TS;y=(b.fy+(b.r+.5-b.fy)*t)*TS-Math.sin(t*Math.PI)*22}else{x=(b.c+.5)*TS;y=(b.r+.5)*TS}
      const pul=b.ft>=b.fly?1+Math.sin(T*18)*.12:1;g.fillStyle='#6d28d9';g.strokeStyle=OUT;g.lineWidth=2;g.beginPath();g.arc(x,y,9*pul,0,7);g.fill();g.stroke();txt(g,'z',x,y,10,'#fff')});
    booms.forEach(b=>{g.globalAlpha=Math.min(1,b.t*2)*.6;g.fillStyle='#a78bfa';b.cells.forEach(([r,c])=>{g.beginPath();g.arc((c+.5)*TS,(r+.5)*TS,15+Math.sin(T*10+r+c)*2,0,7);g.fill()});g.globalAlpha=1});
    ents.filter(e=>e.sleep).forEach(drawE);ents.filter(e=>!e.sleep).sort((a,b)=>a.y-b.y).forEach(drawE);
    fx.forEach(f=>{f.t+=1/60;g.globalAlpha=Math.max(0,1-f.t);txt(g,f.s,f.x*TS,(f.y-f.t)*TS,16,'#5b21b6');g.globalAlpha=1});fx=fx.filter(f=>f.t<1);
    /* HUD */
    g.fillStyle='rgba(28,24,20,.88)';g.fillRect(0,0,960,TS);
    const a0=ents.filter(e=>!e.team&&!e.sleep).length,a1=ents.filter(e=>e.team&&!e.sleep).length;
    txt(g,TN[0],16,15,16,'#93c5fd','left');for(let i=0;i<5;i++){g.fillStyle=i<a0?TEAM[0]:'#444';g.beginPath();g.arc(118+i*16,15,6,0,7);g.fill()}
    txt(g,TN[1],944,15,16,'#fca5a5','right');for(let i=0;i<5;i++){g.fillStyle=i<a1?TEAM[1]:'#444';g.beginPath();g.arc(842-i*16,15,6,0,7);g.fill()}
    const mm=Math.floor(Math.max(0,time)/60),ss=String(Math.floor(Math.max(0,time)%60)).padStart(2,'0');txt(g,mm+':'+ss,480,15,18,'#fff');
    g.fillStyle='rgba(28,24,20,.88)';g.fillRect(0,540-TS,960,TS);
    let hint=me.sleep?'Śpisz 💤 Oglądasz mecz. '+(touch?'Przycisk':'Kliknij albo F')+': przyspiesz x'+(spd==1?3:1):me.fall>0?'Plusk! Wracasz na początek toru.':onTrack(me)?(me.bomb?'Masz bombę! Wracaj przez bramę do labiryntu.':'Biegnij po obręczy do gniazda z jajkami. Uważaj na znikające kafelki!'):me.bomb?'Masz bombę usypiającą: SPACJA rzuca w stronę, w którą patrzysz':'Brak bomby: wróć przez swoją bramę na obręcz po nową';
    txt(g,hint,480,540-TS/2,14,'#fff');
    if(touch){g.globalAlpha=.35;g.fillStyle='#fff';g.strokeStyle=OUT;g.lineWidth=3;g.beginPath();g.arc(PAD.x,PAD.y,PAD.r,0,7);g.fill();g.stroke();
      for(const[a,s]of[[0,'▶'],[Math.PI/2,'▼'],[Math.PI,'◀'],[-Math.PI/2,'▲']])txt(g,s,PAD.x+Math.cos(a)*50,PAD.y+Math.sin(a)*50,22,OUT);
      g.fillStyle=me.sleep?'#fde68a':me.bomb?'#c4b5fd':'#ddd';g.beginPath();g.arc(BTN.x,BTN.y,BTN.r,0,7);g.fill();g.stroke();g.globalAlpha=.85;txt(g,me.sleep?'x'+(spd==1?3:1):'💣',BTN.x,BTN.y,26,OUT);g.globalAlpha=1}
    if(me.sleep&&spd>1)txt(g,'▶▶ x'+spd,940,48,16,'#7b5cf0','right')}
  function drawMenu(){g.fillStyle='#f4e8c8';g.fillRect(0,0,960,540);g.globalAlpha=.25;for(let r=0;r<R;r++)for(let c=0;c<C;c++)if((r+c)%7==0){g.fillStyle='#94693e';g.fillRect(c*TS,r*TS,TS,TS)}g.globalAlpha=1;
    g.fillStyle='rgba(255,255,255,.94)';rr(g,120,24,720,492,26);g.fill();g.lineWidth=4;g.strokeStyle=OUT;g.stroke();
    txt(g,'Kurza Liga',480,70,46);txt(g,'Labirynt 5 na 5 · bomby usypiające',480,110,20,'#5b4a3a');
    txt(g,'◀',335,245,40,'#7b5cf0');txt(g,'▶',625,245,40,'#7b5cf0');chk(g,420,250,70,skin,false);chk(g,540,250,70,skin,true);chk(g,480,232,96,skin,false);
    const nm=(SKINS.find(s=>s[0]==skin)||['','Kurczak'])[1];txt(g,'Skórka drużyny: '+nm+'  ('+own.length+'/'+SKINS.length+')',480,318,20);
    txt(g,'Masz 1 bombę. Po rzucie wróć przez swoją bramę na obręcz labiryntu,',480,348,15,'#3a2c20');
    txt(g,'przebiegnij po znikających kafelkach do gniazda i weź nową. Każdy mecz = nowa skórka!',480,368,15,'#3a2c20');
    g.fillStyle='#7b5cf0';rr(g,370,384,220,62,16);g.fill();g.stroke();txt(g,'GRAJ',480,416,32,'#fff');
    txt(g,'Sterowanie: strzałki/WASD + SPACJA (na telefonie przyciski na ekranie) · ◀ ▶ zmienia skórkę drużyny',480,470,14,'#5b4a3a');
    txt(g,'Wygrane: '+stats.w+' · Przegrane: '+stats.l+' · Remisy: '+stats.d+' · Uśpieni przez ciebie: '+stats.z,480,496,15,'#5b4a3a')}
  c._dbg=()=>({ents,bombs,booms,time,st,Gd,TRK,clock,me});
  pad(c,k,{b:[['Space','💣'],['KeyF','⏩']]});run(c,k,dt=>{T+=dt;
    if(AUTO(ctl)&&!ctl.started){ctl.started=1;newMatch()}
    if(st=='menu'){const i=own.indexOf(skin);if(edge(k,p,'ArrowLeft')|edge(k,p,'KeyA')){skin=own[(i-1+own.length)%own.length];ST.set('ligaSkin',skin)}
      if(edge(k,p,'ArrowRight')|edge(k,p,'KeyD')){skin=own[(own.indexOf(skin)+1)%own.length];ST.set('ligaSkin',skin)}
      if(edge(k,p,'Enter')|edge(k,p,'Space'))newMatch();drawMenu();return}
    if(st=='count'){cd-=dt;draw();txt(g,cd>0?String(Math.ceil(cd)):'START!',480,270,90,'#7b5cf0');if(cd<=-.4)st='play';return}
    if(st=='play'){if(me.sleep&&edge(k,p,'KeyF'))spd=spd==1?3:1;else edge(k,p,'KeyF');const n=me.sleep?spd:1;for(let i=0;i<n;i++)if(st=='play')step(dt);draw();return}
    if(st=='end'){draw();if(edge(k,p,'Enter')|edge(k,p,'Space'))st='menu';
      const ls=['Niebiescy '+res.a0+' : '+res.a1+' Czerwoni'];if(newSkin)ls.push('Nowa skórka: '+newSkin[1]+'! Wybierz ją w menu.');else ls.push('Masz już wszystkie skórki! 🏆');
      panel(g,res.w>0?'Wygrana! 🏆':res.w<0?'Przegrana':'Remis',ls,'Kliknij, żeby wrócić do menu');if(newSkin)chk(g,760,200,60,newSkin[0],false)}});
}

/* =========================================================
   5. ZIARENKO PO ZIARENKU (waz z kurczaczkow)
   ========================================================= */
function waz(box,ctl){
  let B={},paid=-1;
  const c=mk(box),g=c.getContext('2d'),k=keys(),p={},CS=40,NC=22,NR=11,X0=40,Y0=84,COLS=['#F28C28','#6BBF59','#5aa9e6','#e85d75','#9b6bd6','#F5C518'];
  let st='start',S=[],dir={x:1,y:0},q=[],acc=0,score=0,best=ST.get('waz',0),rec=false,grain=null,gold=null,goldT=0,T=0,fx=[],sw=null,dead=0;
  const cx=x=>X0+x*CS+CS/2,cy=y=>Y0+y*CS+CS/2;COLS.forEach(cimg);const GF=()=>B.waz_g?.55:1;
  const busy=(x,y)=>S.some(s=>s.x==x&&s.y==y)||(grain&&grain.x==x&&grain.y==y)||(gold&&gold.x==x&&gold.y==y);
  function spot(){const f=[];for(let x=0;x<NC;x++)for(let y=0;y<NR;y++)if(!busy(x,y))f.push({x,y,t:Math.random()*6});return f.length?f[Math.random()*f.length|0]:null}
  function reset(){B=CKU('waz');paid=-1;S=[];for(let i=0;i<3;i++)S.push({x:6-i,y:5,px:5-i,py:5,r:true,c:i?COLS[(i-1)%COLS.length]:'#F5C518'});
    dir={x:1,y:0};q=[];acc=0;score=0;rec=false;fx=[];gold=null;goldT=10*GF();grain=null;grain=spot();st='play'}
  function turn(x,y){const l=q.length?q[q.length-1]:dir;if(q.length<3&&!(x==l.x&&y==l.y)&&!(x==-l.x&&y==-l.y))q.push({x,y})}
  const speed=()=>Math.max(.075,.16-score*.0025)*(B.waz_s?1.14:1);
  function step(){if(q.length)dir=q.shift();const h=S[0],nx=h.x+dir.x,ny=h.y+dir.y;
    const eat=grain&&nx==grain.x&&ny==grain.y,eg=gold&&nx==gold.x&&ny==gold.y,grow=eat||eg;
    if(nx<0||ny<0||nx>=NC||ny>=NR||S.some((s,i)=>(i<S.length-1||grow)&&s.x==nx&&s.y==ny)){
      st='end';dead=0;S.forEach(s=>{s.px=s.x;s.py=s.y});if(score>best){best=score;rec=true;ST.set('waz',best)}return}
    const t=S[S.length-1],tail={x:t.x,y:t.y,px:t.x,py:t.y,r:t.r};
    for(let i=S.length-1;i>0;i--){const s=S[i],o=S[i-1];s.px=s.x;s.py=s.y;s.x=o.x;s.y=o.y;if(s.x!=s.px)s.r=s.x>s.px}
    h.px=h.x;h.py=h.y;h.x=nx;h.y=ny;if(dir.x)h.r=dir.x>0;
    if(grow){S.push({...tail,c:COLS[(S.length-1)%COLS.length]});
      if(eat){score++;fx.push({x:cx(nx),y:cy(ny)-28,s:'+1',t:0});grain=spot()}
      else{score+=3;S.push({...tail,c:COLS[(S.length-1)%COLS.length]});fx.push({x:cx(nx),y:cy(ny)-28,s:'Złote ziarno! +3',t:0});gold=null;goldT=(12+Math.random()*8)*GF()}}}
  c.addEventListener('pointerdown',e=>{e.preventDefault();c.focus();if(st!='play'){if(st=='start'||dead>.6)reset();return}sw=pt(c,e)});
  c.addEventListener('pointerup',e=>{if(!sw||st!='play')return;const b=pt(c,e),dx=b.x-sw.x,dy=b.y-sw.y;sw=null;
    if(Math.hypot(dx,dy)>24){if(Math.abs(dx)>Math.abs(dy))turn(Math.sign(dx),0);else turn(0,Math.sign(dy));return}
    const l=q.length?q[q.length-1]:dir,h=S[0];if(l.x)turn(0,b.y<cy(h.y)?-1:1);else turn(b.x<cx(h.x)?-1:1,0)});
  c.addEventListener('pointercancel',()=>sw=null);
  c._dbg=()=>({S,dir,step,turn,get st(){return st},set:o=>{if(o.score!=null)score=o.score;if(o.grain)grain=o.grain;if(o.gold)gold=o.gold}});
  /* kurczak-gracz: najkrotsza droga do ziarna omijajaca ogonek; gdy jej nie ma, ruch z najwieksza wolna przestrzenia */
  function pilot(){const h=S[0],body=new Set(S.slice(0,-1).map(s=>s.x+','+s.y)),D=[[1,0],[-1,0],[0,1],[0,-1]].filter(([x,y])=>!(x==-dir.x&&y==-dir.y));
    const ok=(x,y)=>x>=0&&y>=0&&x<NC&&y<NR&&!body.has(x+','+y);
    const flood=(sx,sy,t)=>{const seen=new Set([sx+','+sy]),w=[[sx,sy,0]];for(let i=0;i<w.length;i++){const[x,y,d]=w[i];if(t&&x==t.x&&y==t.y)return{n:seen.size,d};for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+a,ny=y+b,kk=nx+','+ny;if(!seen.has(kk)&&ok(nx,ny)){seen.add(kk);w.push([nx,ny,d+1])}}}return{n:seen.size,d:1e6}};
    let best=null,bs=-1e18;for(const[dx,dy]of D){const x=h.x+dx,y=h.y+dy;if(!ok(x,y))continue;const room=flood(x,y).n,to=grain?flood(x,y,grain).d:0,v=(room>=S.length+2?1e9:room*1e6)-to;if(v>bs){bs=v;best={x:dx,y:dy}}}
    return best||dir}
  pad(c,k,{four:1});run(c,k,dt=>{T+=dt;dead+=dt;
    if(AUTO(ctl)&&!ctl.started){ctl.started=1;reset()}
    if(st!='play'&&(edge(k,p,'Space')|edge(k,p,'Enter'))&&(st=='start'||dead>.6))reset();
    if(st=='play'){
      if(edge(k,p,'ArrowUp')|edge(k,p,'KeyW'))turn(0,-1);if(edge(k,p,'ArrowDown')|edge(k,p,'KeyS'))turn(0,1);
      if(edge(k,p,'ArrowLeft')|edge(k,p,'KeyA'))turn(-1,0);if(edge(k,p,'ArrowRight')|edge(k,p,'KeyD'))turn(1,0);
      acc+=dt;let sp=speed();while(acc>=sp&&st=='play'){acc-=sp;if(AUTO(ctl))q=[pilot()];step();sp=speed()}
      paid=CKP('waz',score>=50?2:score>=30?1:score>=15?0:-1,paid,'Ziarenko po ziarenku: '+score);
      goldT-=dt;if(!gold&&goldT<=0){gold=spot();if(gold)gold.life=6}
      if(gold){gold.life-=dt;if(gold.life<=0){gold=null;goldT=(12+Math.random()*8)*GF()}}}
    /* rysowanie */
    const fr=st=='play'?Math.min(1,acc/speed()):1;
    g.fillStyle='#8fd16a';g.fillRect(0,0,960,540);g.fillStyle='#86c962';
    for(let x=0;x<NC;x++)for(let y=0;y<NR;y++)if((x+y)%2)g.fillRect(X0+x*CS,Y0+y*CS,CS,CS);
    g.fillStyle='rgba(255,255,255,.75)';g.fillRect(0,0,960,64);
    g.strokeStyle=OUT;g.lineWidth=3;g.fillStyle='#a9713b';const X1=X0+NC*CS,Y1=Y0+NR*CS;
    for(let x=X0-6;x<=X1;x+=40){rr(g,x,Y0-14,10,18,2);g.fill();g.stroke();rr(g,x,Y1-4,10,18,2);g.fill();g.stroke()}
    for(let y=Y0;y<=Y1;y+=40){rr(g,X0-14,y,18,10,2);g.fill();g.stroke();rr(g,X1-4,y,18,10,2);g.fill();g.stroke()}
    g.strokeRect(X0,Y0,X1-X0,Y1-Y0);
    if(grain){grain.t+=dt;const x=cx(grain.x),y=cy(grain.y);g.fillStyle='#f4b400';for(let i=0;i<5;i++){g.beginPath();g.ellipse(x+Math.cos(i*1.3)*9,y+Math.sin(i*2.1)*6+Math.sin(grain.t*3)*1.5,6,4,i,0,7);g.fill();g.strokeStyle='#a87400';g.lineWidth=1.5;g.stroke()}}
    if(gold&&(gold.life>1.5||Math.sin(T*20)>0)){const s=1+Math.sin(T*8)*.12;g.save();g.translate(cx(gold.x),cy(gold.y));g.scale(s,s);g.lineWidth=3;g.fillStyle='#ffd700';g.strokeStyle=OUT;g.beginPath();g.ellipse(0,0,9,17,.3,0,7);g.fill();g.stroke();g.fillStyle='#6BBF59';g.beginPath();g.moveTo(-2,10);g.quadraticCurveTo(-18,16,-14,-4);g.quadraticCurveTo(-8,6,-2,10);g.fill();g.stroke();g.restore()}
    for(let i=S.length-1;i>=0;i--){const s=S[i],x=cx(s.px+(s.x-s.px)*fr),y=cy(s.py+(s.y-s.py)*fr);
      if(i){const hop=st=='play'?Math.abs(Math.sin(T*10+i*.8))*3:0;chk(g,x,y-4-hop,32,s.c,s.r)}else chk(g,x,y-6,48,'#F5C518',s.r)}
    if(st=='end'&&S[0])stars(g,cx(S[0].x),cy(S[0].y)-34,T);
    txt(g,'Ziarno: '+score,24,34,28,OUT,'left');txt(g,'Rekord: '+best,480,34,22);txt(g,'Kurczaczki: '+Math.max(0,S.length-1),936,34,24,OUT,'right');
    fx.forEach(f=>{f.t+=dt;g.globalAlpha=Math.max(0,1-f.t/1.2);txt(g,f.s,f.x,f.y-f.t*40,22,'#1f6f3a')});g.globalAlpha=1;fx=fx.filter(f=>f.t<1.2);
    if(st=='start')panel(g,'Ziarenko po ziarenku',['Zbieraj ziarno, a za Tobą pomaszerują kurczaczki!','Nie wpadaj na płot ani na własny ogonek.','Złote ziarno: +3 i dwa kurczaczki naraz.','Strzałki/WASD albo przesuń palcem.'],'Kliknij albo naciśnij spację, żeby zacząć');
    if(st=='end')panel(g,'Ups! Koniec marszu',['Zebrane ziarno: '+score+' · Kurczaczki: '+(S.length-1),rec?'Nowy rekord! 🎉':'Rekord: '+best],'Kliknij, żeby zagrać jeszcze raz');
  });
}

/* =========================================================
   6. OBRONA KURNIKA (tower defense)
   ========================================================= */
function scarecrow(g,x,y,s,w){g.save();g.translate(x,y);g.scale(s,s);g.rotate(Math.sin(w||0)*.06);g.lineWidth=3;g.strokeStyle=OUT;g.lineJoin='round';
  g.fillStyle='#8b5a2b';g.fillRect(-3,-10,6,34);g.strokeRect(-3,-10,6,34);g.fillRect(-24,-6,48,6);g.strokeRect(-24,-6,48,6);
  g.fillStyle='#f2c94c';for(const d of[-1,1]){g.beginPath();g.moveTo(d*22,-4);g.lineTo(d*32,-10);g.lineTo(d*32,2);g.closePath();g.fill();g.stroke()}
  g.fillStyle='#d9534f';g.beginPath();g.moveTo(-16,-8);g.lineTo(16,-8);g.lineTo(12,14);g.lineTo(-12,14);g.closePath();g.fill();g.stroke();
  g.fillStyle='#f3d9a4';g.beginPath();g.arc(0,-20,10,0,7);g.fill();g.stroke();
  g.fillStyle=OUT;for(const d of[-1,1]){g.beginPath();g.arc(d*4,-21,1.8,0,7);g.fill()}
  g.fillStyle='#a0703c';g.beginPath();g.ellipse(0,-28,17,4,0,0,7);g.fill();g.stroke();rr(g,-8,-41,16,13,3);g.fill();g.stroke();g.restore()}
function fence(g,x,y,s){g.save();g.translate(x,y);g.scale(s,s);g.lineWidth=3;g.strokeStyle=OUT;g.lineJoin='round';g.fillStyle='#b07a3c';
  for(const px of[-13,0,13]){g.beginPath();g.moveTo(px-5,16);g.lineTo(px-5,-12);g.lineTo(px,-18);g.lineTo(px+5,-12);g.lineTo(px+5,16);g.closePath();g.fill();g.stroke()}
  g.fillStyle='#c88d4a';rr(g,-20,-7,40,7,2);g.fill();g.stroke();rr(g,-20,5,40,7,2);g.fill();g.stroke();g.restore()}
function wall(g,x,y,s){g.save();g.translate(x,y);g.scale(s,s);g.lineWidth=2.5;g.strokeStyle=OUT;
  for(const[bx,by,w]of[[-20,2,20],[0,2,20],[-10,-10,20],[-20,-10,10],[10,-10,10]]){g.fillStyle=(bx+by)%3?'#a9a9b3':'#9097a0';rr(g,bx,by,w,12,2);g.fill();g.stroke()}g.restore()}
function kurnik(box,ctl){
  let B={};
  const c=mk(box),g=c.getContext('2d'),k=keys(),p={},CS=40,NC=24,NR=11,Y0=56,YB=Y0+NR*CS;
  const MAPS=[
    {n:'Łąka',d:'łatwa',dc:'#1f9d55',wp:[[-1,2],[4,2],[4,9],[10,9],[10,2],[16,2],[16,9],[20,9],[20,5],[22,5]],bg:'#8fd16a',bg2:'#7fc35b',money:260},
    {n:'Las',d:'średnia',dc:'#d08a00',wp:[[-1,9],[3,9],[3,1],[8,1],[8,6],[13,6],[13,1],[18,1],[18,8],[20,8],[20,5],[22,5]],bg:'#74b85e',bg2:'#66a852',tree:1,money:280,hp:1.1},
    {n:'Strumyk',d:'trudna',dc:'#d9534f',wp:[[-1,5],[6,5],[6,1],[12,1],[12,9],[17,9],[17,5],[22,5]],bg:'#9ad672',bg2:'#88c862',water:1,money:270,hp:1.25}];
  /* rodzaje obrony: lv = statystyki na kolejnych poziomach, up = koszt ulepszen */
  const TT={
    kura:{n:'Kura',s:'Kura',cost:50,shoot:1,sp:560,col:['#F5C518','#F28C28','#e85d75'],up:[40,80],d:'Postaw ją, potem kliknij: menu ulepszeń zmieni ją w inną kurę.',
      lv:[{r:130,rate:.8,dmg:1.2},{r:150,rate:.58,dmg:2},{r:175,rate:.4,dmg:3.2}]},
    lod:{n:'Kura lodowa',s:'Lodowa',cost:70,shoot:1,sp:520,col:['#bfe6ff','#8ccaf5','#5aa9e6'],up:[50,90],b:'❄',d:'Lodowe jajka spowalniają lisy.',
      lv:[{r:115,rate:1,dmg:.5,slow:.55,st:1.5},{r:130,rate:.85,dmg:.8,slow:.45,st:2},{r:145,rate:.7,dmg:1.2,slow:.35,st:2.5}]},
    snajp:{n:'Kura snajperka',s:'Snajperka',cost:90,shoot:1,sp:1400,col:['#6BBF59','#3f9c3a','#2a6e2a'],up:[70,120],b:'🎯',tg:2,d:'Strzela bardzo daleko i przebija zbroję.',
      lv:[{r:250,rate:1.8,dmg:6},{r:290,rate:1.5,dmg:11},{r:330,rate:1.2,dmg:19}]},
    bomba:{n:'Kura bombowa',s:'Bombowa',cost:100,shoot:1,sp:380,col:['#b48ce6','#9b6bd6','#7b4fc0'],up:[75,130],b:'💥',d:'Wybuchowe jajka ranią kilka lisów naraz.',
      lv:[{r:135,rate:1.4,dmg:2.6,spl:60},{r:150,rate:1.2,dmg:4.5,spl:70},{r:165,rate:1,dmg:7.5,spl:82}]},
    kogut:{n:'Kogut',s:'Kogut',cost:120,aura:1,col:['#d9534f','#c0392b','#8e2a20'],up:[70,110],b:'👑',d:'Pobudza kury obok: rzucają szybciej.',
      lv:[{r:100,buf:.25},{r:115,buf:.4},{r:130,buf:.6}]},
    zlota:{n:'Złota kura',s:'Złota',cost:100,col:['#ffd84d','#ffc400','#ffae00'],up:[70,120],b:'🥚',d:'Po każdej fali znosi złote jajko = ziarno.',
      lv:[{gold:14},{gold:24},{gold:38}]},
    ninja:{n:'Kura ninja',s:'Ninja',cost:60,shoot:1,sp:760,col:['#4a4a62','#33334a','#1c1c2c'],up:[60,110],b:'✴',d:'Bardzo szybkie gwiazdki. Widzi lisy-cienie.',
      lv:[{r:140,rate:.45,dmg:1.3,det:1},{r:155,rate:.34,dmg:2.1,det:1},{r:170,rate:.25,dmg:3.3,det:1}]},
    mag:{n:'Kura czarodziejka',s:'Czarodziejka',cost:90,shoot:1,sp:900,col:['#a58cf5','#7b5cf0','#5233c4'],up:[80,140],b:'⚡',d:'Błyskawica przeskakuje na kilka lisów. Przebija tarcze.',
      lv:[{r:140,rate:1.1,dmg:2.4,ch:2},{r:150,rate:.95,dmg:4,ch:3},{r:165,rate:.8,dmg:6.5,ch:4}]},
    super:{n:'Super kura',s:'Super',cost:220,shoot:1,sp:1700,col:['#e83a3a','#2f6bdc','#ffc400'],up:[220,380],b:'★',d:'Strzela laserami jak karabin. Droga, ale potężna.',
      lv:[{r:170,rate:.1,dmg:1.5},{r:190,rate:.075,dmg:2.5},{r:210,rate:.055,dmg:4}]},
    bank:{n:'Bank kur',s:'Bank',cost:130,col:['#9ad46b','#6fbf4a','#3f9c3a'],up:[90,150],b:'💰',d:'Produkuje ziarno tylko w czasie fali. Maks. 3 banki naraz.',
      lv:[{inc:1},{inc:2},{inc:3.6}]},
    plot:{n:'Płot',s:'Płot',cost:20,path:1,up:[40],d:'Na ścieżkę. Lisy muszą go przegryźć (wrony przelatują).',lv:[{hp:8},{hp:24}]},
    strach:{n:'Strach na wróble',s:'Strach',cost:40,up:[60],d:'Spowalnia lisy, a wrony bardzo straszy.',lv:[{r:100,sl:.5},{r:125,sl:.35}]}};
  const TL=['kura','bank','plot','strach'],EVO=['lod','snajp','bomba','kogut','zlota','ninja','mag','super'],TG=['pierwszy','ostatni','najsilniejszy','najbliższy'];
  const EN={n:{hp:1,sp:50,rw:5,s:.6,dmg:1,gap:.9},f:{hp:.55,sp:96,rw:4,s:.5,dmg:1,gap:.5},a:{hp:1.5,sp:40,rw:8,s:.66,dmg:2,gap:1.1,arm:1.2},
    w:{hp:.6,sp:78,rw:5,s:.6,dmg:1,gap:.6,fly:1},m:{hp:2.4,sp:42,rw:10,s:.78,dmg:2,gap:1.3},b:{hp:10,sp:30,rw:40,s:.95,dmg:4,gap:1.8,arm:1,big:1},r:{hp:2,sp:55,rw:8,s:.64,dmg:2,gap:.9},c:{hp:1.4,sp:72,rw:8,s:.6,dmg:2,gap:.8},t:{hp:3,sp:45,rw:10,s:.7,dmg:3,gap:1},G:{hp:60,sp:24,rw:60,s:1.25,dmg:15,gap:3,arm:2,big:1},T:{hp:220,sp:19,rw:150,s:1.6,dmg:40,gap:4,arm:3,big:1},K:{hp:900,sp:14,rw:400,s:2,dmg:100,gap:5,arm:4,big:1},baby:{hp:.35,sp:85,rw:2,s:.42,dmg:1}};
  const ENN={n:'lisy',f:'szybkie lisy',a:'lisy w zbroi',w:'wrony',m:'mamy lisów',b:'WIELKI LIS',r:'lisy regenerujące',c:'lisy-cienie',t:'lisy z tarczą',G:'OLBRZYMY',T:'TYTANI',K:'KRÓL LISÓW'};
  /* kto wyskakuje z pokonanego lisa: [rodzaj, ile] */
  const CH={f:['n',1],a:['f',2],m:['baby',3],r:['a',2],c:['f',2],t:['a',2],b:['a',3],G:['t',4],T:['G',3],K:['T',2]},BIG=['b','G','T','K'],FC={m:'#c0601a',r:'#e070b0',t:'#8a8f99',G:'#7a3b12',T:'#5a2d82',K:'#2b2b33'};
  const NEWS={3:'Nowy wróg: szybki lis!',4:'Nowy wróg: lis w zbroi! Snajperka przebija pancerz.',5:'Uwaga, wielki lis!',6:'Nowy wróg: wrony! Przelatują nad płotami.',8:'Nowy wróg: mama lis! Zostawia 3 liski.',12:'Lis regenerujący! Odrasta mu zdrowie, gdy go nie bijesz.',15:'Lis-cień! Widzą go tylko ninja, snajperka i kury tuż obok.',18:'Lis z tarczą! Zwykłe jajka prawie nie działają – bomby, pioruny, snajper.',25:'OLBRZYMI LIS! Po pokonaniu wyskakują z niego 4 lisy z tarczą!',45:'TYTAN LISÓW! W środku 3 olbrzymy!',80:'KRÓL LISÓW!!! W środku 2 tytani!'};
  /* poziomy trudnosci: b/g = zycie lisow (start, wzrost na fale), c0/c1 = ile lisow, sh = o ile fal pozniej wchodza nowe rodzaje,
     m = ziarno na start, r = nagroda za lisa, bo = premia za fale, a = pancerz, sp = tempo lisow */
  const DF=[{n:'Łatwy',b:2.2,g:1.075,c0:3,c1:.9,sh:1,m:1.4,r:1.3,bo:1.2,a:28,sp:.95,d:'Lisy wchodzą wolniej, jest więcej ziarna, a nowe rodzaje lisów pojawiają się trochę później.',col:'#1f9d55'},
    {n:'Normalny',b:2.9,g:1.115,c0:4,c1:1.3,sh:0,m:1,r:1,bo:.85,a:18,sp:1.03,d:'Twardsze i liczniejsze lisy, mało ziarna. Banki już nie wystarczą, trzeba stawiać obronę.',col:'#d08a00'},
    {n:'Trudny',b:3.5,g:1.15,c0:5,c1:1.6,sh:0,m:.8,r:.85,bo:.65,a:11,sp:1.12,d:'Bardzo twarde i szybkie lisy, prawie bez zapasów. Każde ziarno się liczy.',col:'#d9534f'}];
  let di=1;
  let mi=0,M,PX,PC,END,BLK;
  const kurC=(x,y)=>x>=22&&y>=3&&y<=7;
  function setMap(i){mi=i;M=MAPS[i];PX=M.wp.map(([x,y])=>({x:x*CS+20,y:Y0+y*CS+20}));PC={};END=0;BLK={};
    for(let j=0;j<M.wp.length-1;j++){let[x,y]=M.wp[j];const[bx,by]=M.wp[j+1],sx=Math.sign(bx-x),sy=Math.sign(by-y);while(x!=bx||y!=by){if(x>=0)PC[x+','+y]=END;x+=sx;y+=sy;END+=CS}}
    if(M.tree){let s=11;const rnd=()=>(s=s*16807%2147483647)/2147483647;let n=0,t=0;while(n<28&&t++<800){const x=rnd()*22|0,y=rnd()*NR|0,q=x+','+y;if(q in PC||BLK[q]||kurC(x,y))continue;BLK[q]='tree';n++}}
    if(M.water){for(let y=0;y<NR;y++)if(!(('9,'+y)in PC))BLK['9,'+y]='water';for(const q of['1,8','2,8','1,9','2,9','2,10','20,0','21,0','20,1','21,1'])if(!(q in PC))BLK[q]='water'}}
  function at(d){for(let i=0;i<PX.length-1;i++){const a=PX[i],b=PX[i+1],l=Math.hypot(b.x-a.x,b.y-a.y);
    if(d<=l||i==PX.length-2){const t=Math.max(0,Math.min(1,d/l));return{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,dx:Math.sign(b.x-a.x)}}d-=l}}
  Object.keys(TT).forEach(t=>TT[t].col&&TT[t].col.forEach(cimg));EVO.forEach((t,i)=>TT[t].ev=[30,45,55,70,40,60,90,220][i]);
  const bests=[0,1,2].map(i=>ST.get(i?'kurnik'+i:'kurnik',0));
  let st='menu',tw={},F=[],E=[],Q=[],fx=[],booms=[],rains=[],money=0,lives=20,wave=0,spawnT=0,tool='kura',sel=null,hv=null,spd=1,T=0,rec=false,dead=0,kills=0,rainCd=0,rainMode=0;
  setMap(0);
  /* ulepszenia specjalne: kazdy rodzaj kury ma swoje, do 4 poziomow (ostatni = HIPER) */
  const UP=(id,n,d,c,f)=>({id,n,d,c,f});
  const rt=(c)=>UP('sp','Szybkość','strzela szybciej',c,(s,n)=>{s.rate*=Math.pow(.86,n)});
  const UPS={
    kura:[rt([35,55,80,160]),UP('dm','Siła','mocniejsze jajka',[35,55,80,160],(s,n)=>{s.dmg*=1+.3*n}),UP('rg','Zasięg','dalej sięga',[30,45,65,120],(s,n)=>{s.r+=14*n})],
    lod:[rt([35,55,80,160]),UP('fr','Mróz','mocniej zamraża',[40,60,90,170],(s,n)=>{s.slow=Math.max(.15,s.slow*Math.pow(.86,n))}),UP('du','Czas','dłużej zamraża',[35,55,80,150],(s,n)=>{s.st+=.8*n})],
    snajp:[UP('dm','Siła','mocniej strzela',[50,80,120,220],(s,n)=>{s.dmg*=1+.35*n}),rt([50,80,120,220]),UP('rg','Zasięg','dalej sięga',[40,60,90,150],(s,n)=>{s.r+=25*n})],
    bomba:[UP('ar','Obszar','większy wybuch',[45,70,100,190],(s,n)=>{s.spl+=9*n}),rt([45,70,100,190]),UP('dm','Siła','mocniejszy wybuch',[45,70,100,190],(s,n)=>{s.dmg*=1+.3*n})],
    kogut:[UP('rg','Zasięg','obejmuje więcej kur',[45,70,100],(s,n)=>{s.r+=14*n}),UP('bf','Moc','kury strzelają szybciej',[60,90,130,220],(s,n)=>{s.buf+=.12*n})],
    ninja:[rt([40,60,90,170]),UP('dm','Siła','ostrzejsze gwiazdki',[40,60,90,170],(s,n)=>{s.dmg*=1+.3*n}),UP('rg','Zasięg','dalej sięga',[30,45,65,120],(s,n)=>{s.r+=14*n})],
    mag:[UP('ch','Łańcuch','trafia więcej lisów',[60,90,140,240],(s,n)=>{s.ch+=n}),UP('dm','Siła','mocniejsze pioruny',[55,85,130,230],(s,n)=>{s.dmg*=1+.3*n}),rt([50,80,120,210])],
    super:[rt([150,250,400,800]),UP('dm','Siła','mocniejsze lasery',[150,250,400,800],(s,n)=>{s.dmg*=1+.3*n}),UP('rg','Zasięg','dalej sięga',[80,120,180,300],(s,n)=>{s.r+=16*n})],
    zlota:[UP('go','Złote jajka','więcej ziarna po fali',[60,90,130,220],(s,n)=>{s.gold+=9*n})],
    bank:[UP('in','Produkcja','więcej ziarna na sekundę',[70,110,160,260],(s,n)=>{s.inc*=1+.25*n})],
    strach:[UP('rg','Zasięg','dalej sięga',[30,50,80],(s,n)=>{s.r+=18*n}),UP('sl','Moc','mocniej spowalnia',[35,55,85],(s,n)=>{s.sl=Math.max(.15,s.sl*Math.pow(.88,n))})]};
  const SS=t=>{const b=TT[t.t].lv[t.lv-1],u=t.u,L=UPS[t.t];if(!u||!L)return b;const s={...b};for(const o of L){const n=u[o.id];if(n)o.f(s,n)}return s};
  function lockU(t,o){const L=UPS[t.t],u=t.u||{},n=u[o.id]||0;if(L.length<2)return'';
    const oth=L.filter(q=>q.id!=o.id);if(!n&&oth.filter(q=>u[q.id]).length>=2)return'Maks. 2 ścieżki';if(n>=2&&oth.some(q=>(u[q.id]||0)>2))return'Tylko 1 ścieżka > 2';return''}
  function buyU(t,o){const n=(t.u&&t.u[o.id])||0;const lk=lockU(t,o);if(lk){say(t.cx,t.cy-34,lk,'#d9534f');return}if(n>=o.c.length){say(t.cx,t.cy-34,'Maksimum!','#7b5cf0');return}const c=o.c[n];
    if(money<c){say(t.cx,t.cy-34,'Za mało ziarna ('+c+')','#d9534f');return}money-=c;t.spent+=c;t.u=t.u||{};t.u[o.id]=n+1;say(t.cx,t.cy-34,n+1==o.c.length?'HIPER: '+o.n+'!':o.n+' '+(n+1),'#1f6f3a')}
  const say=(x,y,s,col,big)=>fx.push({x,y,s,t:0,c:col,big});
  function start(i){B=CKU('kurnik');setMap(i);tw={};F=[];E=[];Q=[];fx=[];booms=[];rains=[];money=Math.round(M.money*DF[di].m)+(B.kurnik_z?120:0);lives=20;wave=0;spd=1;rec=false;kills=0;sel=null;rainCd=0;rainMode=0;tool='kura';st='build';if(B.kurnik_k)freeHen()}
  /* dodatek ze sklepu: darmowa kura ★2 w miejscu, gdzie jest najwiecej sciezki w poblizu */
  function freeHen(){let bx=-1,by=-1,bn=-1;for(let x=3;x<NC-2;x++)for(let y=0;y<NR;y++){if(!canPlace('kura',x,y))continue;let n=0;for(const q in PC){const[a,b]=q.split(',').map(Number);if(Math.hypot(a-x,b-y)<2.6)n++}if(n>bn){bn=n;bx=x;by=y}}
    if(bx>=0)tw[bx+','+by]={t:'kura',x:bx,y:by,cx:bx*CS+20,cy:Y0+by*CS+20,lv:2,cd:0,hp:0,max:0,d:PC[bx+','+by],face:true,ph:Math.random()*6,spent:0,tg:0}}
  function counts(n){const D=DF[di],m=n-D.sh,o={n:Math.max(2,Math.round(D.c0+n*D.c1))};if(m>=3)o.f=Math.floor(m/2)+1;if(m>=4)o.a=Math.floor((m-2)/2);if(m>=6)o.w=Math.floor(m/2)-1;if(m>=8)o.m=Math.floor((m-6)/2);if(m>=5&&m%5==0)o.b=m/5;if(m>=12)o.r=Math.floor((m-9)/3);if(m>=15)o.c=Math.floor((m-12)/3);if(m>=18)o.t=Math.floor((m-15)/3);if(m>=25&&(m%5==0||m>=40))o.G=Math.max(1,Math.floor((m-25)/8));if(m>=45&&(m%10==0||m>=70))o.T=Math.max(1,Math.floor((m-45)/15));if(m>=80&&(m%20==0||m>=110))o.K=Math.max(1,Math.floor((m-80)/15));return o}
  function mkWave(n){const D=DF[di],h=D.b*Math.pow(D.g,n-1)*(M.hp||1)*Math.pow(1.03,Math.max(0,n-30)),c=counts(n),L=[];for(const q in c)if(!BIG.includes(q))for(let i=0;i<c[q];i++)L.push(q);
    for(let i=L.length-1;i>1;i--){const j=1+Math.random()*i|0;[L[i],L[j]]=[L[j],L[i]]}for(const q of BIG)for(let i=0;i<(c[q]||0);i++)L.push(q);
    return L.map(q=>{const e=EN[q];return{...e,sp:e.sp*D.sp,k:q,hp:e.hp*h,max:e.hp*h,h0:h,arm:(e.arm||0)*(1+n/D.a)}})}
  function startWave(){if(st!='build')return;wave++;Q=mkWave(wave);spawnT=0;st='wave';say(480,250,'Fala '+wave+'!','#7b5cf0',1);if(NEWS[wave-DF[di].sh])say(480,300,NEWS[wave-DF[di].sh],'#d9534f',1)}
  function cellAt(q){const x=Math.floor(q.x/CS),y=Math.floor((q.y-Y0)/CS);return q.y>=Y0&&q.y<YB&&x>=0&&x<NC&&y>=0&&y<NR?{x,y}:null}
  function canPlace(tl,x,y){const q=x+','+y;if(tw[q]||kurC(x,y)||BLK[q])return false;const onP=q in PC;
    if(TT[tl].path)return onP&&x>=1&&!F.some(f=>!f.fly&&Math.abs(f.d-PC[q])<34);return!onP}
  function upg(t,to){const T=TT[t.t];
    if(to&&to!='kura'){if(t.t!='kura'||t.lv!=1)return;const c3=TT[to].ev;if(money<c3){say(t.cx,t.cy-34,'Za mało ziarna ('+c3+')','#d9534f');return}
      money-=c3;t.spent+=c3;t.t=to;t.lv=1;t.cd=0;t.tg=TT[to].tg||0;say(t.cx,t.cy-34,TT[to].n+'!','#1f6f3a');return}if(t.lv>=T.lv.length){say(t.cx,t.cy-34,'Najwyższy poziom!','#7b5cf0');return}const c2=T.up[t.lv-1];
    if(money<c2){say(t.cx,t.cy-34,'Za mało ziarna ('+c2+')','#d9534f');return}money-=c2;t.spent+=c2;t.lv++;if(t.t=='plot'){t.max=t.hp=SS(t).hp}
    say(t.cx,t.cy-34,t.t=='plot'?'Kamienny mur!':'Poziom '+t.lv+'!','#1f6f3a')}
  function sell(t){const v=Math.floor(t.spent*.5);money+=v;delete tw[t.x+','+t.y];say(t.cx,t.cy-30,'+'+v,'#1f6f3a');if(sel===t)sel=null}
  /* przyciski */
  const inR=(q,b)=>q.x>=b.x&&q.x<=b.x+b.w&&q.y>=b.y&&q.y<=b.y+b.h;
  const tb=i=>({x:4+i*158,y:YB+4,w:154,h:38});
  function topB(){const L=[{id:'rain',x:704,y:6,w:96,h:44},{id:'spd',x:804,y:6,w:52,h:44},{id:'go',x:860,y:6,w:94,h:44}];
    if(sel){if(!popB())L.push({id:'up',x:446,y:6,w:84,h:44});L.push({id:'sell',x:534,y:6,w:76,h:44});if(TT[sel.t].shoot)L.push({id:'tg',x:614,y:6,w:86,h:44})}return L}
  function popB(){if(!sel||sel.t!='kura'||sel.lv!=1)return null;const w=3*128+16,h=Math.ceil((1+EVO.length)/3)*60+40;let x=Math.max(4,Math.min(956-w,sel.cx-w/2)),y=sel.cy-34-h;if(y<Y0+4)y=sel.cy+30;if(y+h>YB-4)y=YB-4-h;
    const ops=[{to:'kura',n:'Kura ★2',c:TT.kura.up[0]},...EVO.map(t=>({to:t,n:TT[t].s,c:TT[t].ev}))];
    ops.forEach((o,i)=>{o.x=x+8+(i%3)*128;o.y=y+32+(i/3|0)*60;o.w=122;o.h=54});return{x,y,w,h,ops}}
  function popU(){if(!sel||popB())return null;const L=UPS[sel.t];if(!L)return null;const w=L.length*128+16,h=104;let x=Math.max(4,Math.min(956-w,sel.cx-w/2)),y=sel.cy-34-h;if(y<Y0+4)y=sel.cy+30;if(y+h>YB-4)y=YB-4-h;
    return{x,y,w,h,ops:L.map((u,i)=>({...u,x:x+8+i*128,y:y+34,w:122,h:62}))}}
  function drawU(){const pu=popU();if(!pu)return;g.fillStyle='#e9f6ff';rr(g,pu.x,pu.y,pu.w,pu.h,14);g.fill();g.lineWidth=4;g.strokeStyle='#0d2236';g.stroke();g.strokeStyle='#3fb0e6';g.lineWidth=2;rr(g,pu.x+3,pu.y+3,pu.w-6,pu.h-6,12);g.stroke();txt(g,'Ulepszenia: '+TT[sel.t].n,pu.x+pu.w/2,pu.y+17,14);
    pu.ops.forEach((o,i)=>{const n=(sel.u&&sel.u[o.id])||0,mx=o.c.length,cost=o.c[n],ok=cost!=null&&money>=cost,on=hv&&inR(hv,o);g.fillStyle=on?'#fff4c2':cost==null?'#e8e4ff':ok?'#e6f7e0':'#f3f0ee';rr(g,o.x,o.y,o.w,o.h,10);g.fill();g.lineWidth=on?3:2;g.strokeStyle=OUT;g.stroke();
      txt(g,(i+1)+'. '+o.n,o.x+o.w/2,o.y+13,14);const lk=cost!=null&&lockU(sel,o);for(let j=0;j<mx;j++){const bx=o.x+o.w/2-(mx*20-4)/2+j*20;g.fillStyle=j<n?(j==3?'#ffb400':'#3fbf2f'):j==n&&!lk?'#ffe48a':'#cfd8e0';rr(g,bx,o.y+23,16,13,3);g.fill();g.lineWidth=2;g.strokeStyle=HK;g.stroke()}
      if(lk){g.fillStyle='rgba(60,70,80,.35)';rr(g,o.x,o.y,o.w,o.h,10);g.fill()}txt(g,lk?'🔒 '+lk:cost==null?'MAKS':(n==mx-1?'HIPER ':'')+cost+' ziarna',o.x+o.w/2,o.y+49,lk?11:12,lk?'#5b4a3a':cost==null?'#7b5cf0':ok?'#1f6f3a':'#d9534f')})}
  const mb=i=>({x:170+i*214,y:178,w:196,h:206}),dbt=i=>({x:196+i*190,y:392,w:178,h:34});
  function act(id){if(id=='go')startWave();else if(id=='spd')spd=spd==1?2:spd==2?3:1;
    else if(id=='rain'){if(rainCd<=0)rainMode=!rainMode;else say(752,80,'Jeszcze '+Math.ceil(rainCd)+' s','#d9534f')}
    else if(id=='up'&&sel)upg(sel);else if(id=='sell'&&sel)sell(sel);else if(id=='tg'&&sel)sel.tg=(sel.tg+1)%4}
  function click(q){
    if(st=='menu'){for(let i=0;i<3;i++)if(inR(q,dbt(i))){di=i;return}for(let i=0;i<3;i++)if(inR(q,mb(i))){start(i);return}return}
    if(st=='end'){if(dead>.6)st='menu';return}
    if(q.y<Y0){for(const b of topB())if(inR(q,b)){act(b.id);return}return}
    if(q.y>=YB){TL.forEach((t,i)=>{if(inR(q,tb(i))){tool=t;sel=null;rainMode=0}});return}
    if(rainMode){rains.push({x:q.x,y:q.y,t:0,dmg:6+wave*1.5});rainMode=0;rainCd=70;return}
    const pb=popB()||popU();if(pb&&inR(q,pb)){const o=pb.ops.find(o=>inR(q,o));if(o){if(o.id)buyU(sel,o);else upg(sel,o.to)}return}
    const ce=cellAt(q);if(!ce)return;const t=tw[ce.x+','+ce.y];
    if(t){sel=sel===t?null:t;return}if(sel){sel=null;return}
    const T=TT[tool];if(tool=='bank'&&Object.values(tw).filter(o=>o.t=='bank').length>=3&&!tw[ce.x+','+ce.y]){say(q.x,q.y-24,'Maksymalnie 3 banki','#d9534f');return}
    if(!canPlace(tool,ce.x,ce.y)){say(q.x,q.y-24,T.path?'Płot stawiasz na ścieżce':'Tu nie można postawić','#d9534f');return}
    if(money<T.cost){say(q.x,q.y-24,'Za mało ziarna','#d9534f');return}
    money-=T.cost;tw[ce.x+','+ce.y]={t:tool,x:ce.x,y:ce.y,cx:ce.x*CS+20,cy:Y0+ce.y*CS+20,lv:1,cd:0,hp:T.lv[0].hp||0,max:T.lv[0].hp||0,d:PC[ce.x+','+ce.y],face:true,ph:Math.random()*6,spent:T.cost,tg:T.tg||0}}
  c.addEventListener('pointerdown',e=>{e.preventDefault();c.focus();hv=pt(c,e);if(e.button==2){rainMode=0;sel=null;return}click(hv)});
  c.addEventListener('pointermove',e=>{hv=pt(c,e)});c.addEventListener('pointerleave',()=>hv=null);c.addEventListener('contextmenu',e=>e.preventDefault());
  /* kurczak-gracz: stawia kury przy sciezce, ulepsza je i puszcza fale */
  let think=0,pause=2;
  function builder(dt){think-=dt;if(st=='build')pause-=dt;if(think>0)return;think=.6;sel=null;rainMode=0;
    const hens=Object.values(tw).filter(t=>TT[t.t].shoot),want=Math.min(18,4+wave);
    if(hens.length<want&&money>=TT.kura.cost){let bc=null,bn=-1;for(let x=0;x<NC;x++)for(let y=0;y<NR;y++){if(!canPlace('kura',x,y))continue;let n=0;for(const q in PC){const[a,b]=q.split(',').map(Number);if(Math.hypot(a-x,b-y)<2.6)n++}if(n>bn){bn=n;bc={x,y}}}
      if(bc){tool='kura';click({x:bc.x*CS+20,y:Y0+bc.y*CS+20});return}}
    const t=hens.filter(t=>t.lv<TT[t.t].lv.length).sort((a,b)=>a.lv-b.lv)[0];
    if(t){if(t.t=='kura'&&t.lv==1&&hens.indexOf(t)%3==2&&money>=TT.bomba.ev){upg(t,'bomba');return}if(money>=TT[t.t].up[t.lv-1]){upg(t);return}}
    if(st=='build'&&pause<=0){pause=2;startWave()}}
  /* logika */
  function hurt(f,d,pierce,NEW,src){if(f.dead)return;if(f.k=='t'&&(src=='kura'||src=='lod'||src=='ninja'))d*=.15;f.lh=0;f.hp-=pierce?d:Math.max(d*.3,d-(f.arm||0));f.hit=.1;
    if(f.hp<=0){f.dead=1;f.rw=Math.round(f.rw*DF[di].r);money+=f.rw;kills++;say(f.x,f.y-30,'+'+f.rw,'#1f6f3a');
      const C=CH[f.k];if(C){const e=EN[C[0]],D=DF[di];if(f.big)say(f.x,f.y-50*f.s,'BUM!','#7b5cf0',1);for(let i=0;i<C[1];i++)NEW.push({...e,k:C[0],sp:e.sp*D.sp,hp:e.hp*f.h0,max:e.hp*f.h0,h0:f.h0,arm:(e.arm||0)*(1+wave/D.a),d:Math.max(0,f.d-i*14),x:f.x,y:f.y,r:f.r,ph:0,ice:0,iceS:1,lh:0})}}}
  function buff(t,L){let b=0;for(const o of L)if(o.t=='kogut'){const s=SS(o);if(Math.hypot(o.cx-t.cx,o.cy-t.cy)<=s.r)b=Math.max(b,s.buf)}return b}
  function endWave(){st='build';if(wave%10==0)CKW('kurnik',di,'Obrona kurnika: fala '+wave);const b=Math.round((30+wave*6)*DF[di].bo);money+=b;say(480,270,'Fala '+wave+' przetrwana! +'+b+' ziarna','#1f6f3a',1);
    for(const t of Object.values(tw))if(t.t=='zlota'){const v=SS(t).gold;money+=v;say(t.cx,t.cy-30,'Złote jajko! +'+v,'#b8860b')}
    if(wave>bests[mi]){bests[mi]=wave;rec=true;ST.set(mi?'kurnik'+mi:'kurnik',wave)}}
  function step(dt){
    if(rainCd>0)rainCd=Math.max(0,rainCd-dt);
    if(st=='wave'){spawnT-=dt;if(Q.length&&spawnT<=0){const o=Q.shift();F.push({...o,d:-20,x:-20,y:PX[0].y,r:true,ph:0,ice:0,iceS:1});spawnT=o.gap}}
    const L=Object.values(tw),NEW=[];F.sort((a,b)=>b.d-a.d);let lim=1e9;
    for(const f of F){if(f.dead)continue;let sl=1;
      for(const t of L)if(t.t=='strach'){const s=SS(t);if(Math.hypot(t.cx-f.x,t.cy-f.y)<s.r)sl=Math.min(sl,f.fly?.3:f.big?Math.max(.65,s.sl):s.sl)}
      if(f.ice>0){f.ice-=dt;sl=Math.min(sl,f.iceS);if(f.ice<=0)f.iceS=1}
      f.slow=sl<1;if(f.hit>0)f.hit-=dt;f.lh=(f.lh||0)+dt;if(f.k=='r'&&f.lh>1.2&&f.hp<f.max)f.hp=Math.min(f.max,f.hp+f.max*.15*dt);
      if(f.fly){f.d+=f.sp*sl*dt;f.ph+=dt*10}
      else{let bl=null;for(const t of L)if(t.t=='plot'&&t.hp>0&&t.d>f.d&&t.d-f.d<30&&(!bl||t.d<bl.d))bl=t;
        if(bl){bl.hp-=dt*f.dmg;f.ph+=dt*8;f.bite=1;if(bl.hp<=0){delete tw[bl.x+','+bl.y];if(sel===bl)sel=null;say(bl.cx,bl.cy-24,'Przegryzione!','#d9534f')}}
        else{const nd=Math.max(f.d,Math.min(f.d+f.sp*sl*dt,lim));f.ph+=(nd-f.d)*.25;f.d=nd;f.bite=0}
        lim=(bl||f.d>=lim-.01)?f.d-26:1e9}
      const q=at(f.d);f.x=q.x;f.y=q.y;if(q.dx)f.r=q.dx>0;
      if(f.d>=END-22){f.dead=1;lives=Math.max(0,lives-f.dmg);say(905,140,'-'+f.dmg+(f.dmg==1?' jajko!':f.dmg<5?' jajka!':' jajek!'),'#d9534f')}}
    for(const t of L){const T=TT[t.t];if(t.kick>0)t.kick-=dt;if(t.t=='bank'&&st=='wave'){t.acc=(t.acc||0)+dt*SS(t).inc;if(t.acc>=1){const v=Math.floor(t.acc);t.acc-=v;money+=v;t.sh=(t.sh||0)+v;if(t.sh>=5){say(t.cx,t.cy-30,'+'+t.sh,'#b8860b');t.sh=0}}}if(!T.shoot)continue;const s=SS(t);t.cd-=dt*(1+buff(t,L));if(t.cd>0)continue;
      let tg=null,bv=0;for(const f of F){if(f.dead||f.d<=0)continue;const dd=Math.hypot(f.x-t.cx,f.y-t.cy);if(dd>s.r)continue;if(f.k=='c'&&!s.det&&t.t!='snajp'&&dd>70)continue;
        const v=t.tg==0?f.d:t.tg==1?-f.d:t.tg==2?f.hp:-dd;if(!tg||v>bv){tg=f;bv=v}}
      if(tg){E.push({k:t.t,x:t.cx,y:t.cy-14,tg,dmg:s.dmg,tx:tg.x,ty:tg.y,rot:0,spl:s.spl,slow:s.slow,st:s.st,sp:T.sp,ch:s.ch,t0:0,dist:Math.hypot(tg.x-t.cx,tg.y-t.cy)});t.cd=s.rate;t.face=tg.x>t.cx;t.kick=.15}}
    for(const e of E){if(!e.tg.dead){e.tx=e.tg.x;e.ty=e.tg.y-(e.tg.fly?24:6)}const dx=e.tx-e.x,dy=e.ty-e.y,l=Math.hypot(dx,dy),s=e.sp*dt;e.rot+=dt*12;e.t0+=dt;
      if(l<=s+8){e.done=1;
        if(e.k=='bomba'){booms.push({x:e.tx,y:e.ty,r:e.spl,t:0});for(const f of F)if(!f.dead&&Math.hypot(f.x-e.tx,f.y-(f.fly?24:6)-e.ty)<e.spl)hurt(f,e.dmg,0,NEW)}
        else if(e.k=='mag'){const hit=[];let a=e.tg;const z=[];for(let i=0;i<=(e.ch||2)&&a;i++){hit.push(a);z.push([i?hit[i-1].x:e.x,i?hit[i-1].y-8:e.y,a.x,a.y-8]);hurt(a,e.dmg,1,NEW,'mag');
            let b=null,bd=95;for(const f of F)if(!f.dead&&!hit.includes(f)){const d2=Math.hypot(f.x-a.x,f.y-a.y);if(d2<bd){bd=d2;b=f}}a=b}booms.push({zap:z,t:0})}
        else if(!e.tg.dead){const f=e.tg;hurt(f,e.dmg,e.k=='snajp',NEW,e.k);if(e.k=='lod'&&!f.dead){f.ice=Math.max(f.ice,e.st);f.iceS=Math.min(f.iceS,f.big?Math.max(.6,e.slow):e.slow)}}}
      else{e.x+=dx/l*s;e.y+=dy/l*s}}
    for(const r of rains){r.t+=dt;if(r.t>=.7&&!r.done){r.done=1;booms.push({x:r.x,y:r.y,r:90,t:0,gold:1});for(const f of F)if(!f.dead&&Math.hypot(f.x-r.x,f.y-r.y)<90)hurt(f,r.dmg,0,NEW)}}
    rains=rains.filter(r=>r.t<.8);booms.forEach(b=>b.t+=dt);booms=booms.filter(b=>b.t<.45);
    E=E.filter(e=>!e.done);F=F.filter(f=>!f.dead);F.push(...NEW);
    if(lives<=0){st='end';dead=0;return}
    if(st=='wave'&&!Q.length&&!F.length)endWave()}
  /* rysowanie */
  function ring(x,y,r,col){g.fillStyle=col||'rgba(255,255,255,.2)';g.strokeStyle='rgba(43,33,24,.45)';g.lineWidth=2;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke()}
  function eggc(x,y,s,rot,col){g.save();g.translate(x,y);g.rotate(rot||0);g.fillStyle=col;g.strokeStyle=OUT;g.lineWidth=2.5;g.beginPath();g.ellipse(0,0,10*s,13*s,0,0,7);g.fill();g.stroke();g.restore()}
  function hen(t,x,y,h,lv,face){const T=TT[t];chk(g,x,y,h,T.col[lv-1],face);if(T.b){g.font='14px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText(T.b,x+h*.32,y+h*.28)}}
  function icon(t,x,y){if(t=='plot')fence(g,x,y+2,.7);else if(t=='strach')scarecrow(g,x,y+6,.6,0);else hen(t,x,y,32,1,true)}
  function tree(x,y){g.lineWidth=2.5;g.strokeStyle=OUT;g.fillStyle='#7a4a22';g.fillRect(x-4,y+2,8,14);g.strokeRect(x-4,y+2,8,14);
    g.fillStyle='#2f7d32';g.beginPath();g.arc(x,y-4,15,0,7);g.fill();g.stroke();g.fillStyle='#43a047';g.beginPath();g.arc(x-4,y-8,7,0,7);g.fill()}
  function field(){g.fillStyle=M.bg;g.fillRect(0,0,960,540);g.fillStyle=M.bg2;for(let i=0;i<60;i++){g.beginPath();g.ellipse((i*163)%960,Y0+(i*97)%(YB-Y0),18,7,0,0,7);g.fill()}
    for(const q in BLK)if(BLK[q]=='water'){const[x,y]=q.split(',').map(Number);g.fillStyle='#5aa9e6';g.fillRect(x*CS,Y0+y*CS,CS,CS);g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=2;
      g.beginPath();const o=Math.sin(T*2+x+y)*4;g.moveTo(x*CS+6+o,Y0+y*CS+14);g.lineTo(x*CS+18+o,Y0+y*CS+14);g.moveTo(x*CS+16-o,Y0+y*CS+28);g.lineTo(x*CS+30-o,Y0+y*CS+28);g.stroke()}
    g.lineCap='round';g.lineJoin='round';g.beginPath();PX.forEach((q,i)=>i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));g.strokeStyle='#8a6334';g.lineWidth=40;g.stroke();g.strokeStyle='#d6ab6a';g.lineWidth=32;g.stroke();g.lineCap='butt';
    if(M.water)for(const q in PC){const[x,y]=q.split(',').map(Number);if(x==9){g.fillStyle='#b07a3c';g.fillRect(x*CS,Y0+y*CS+4,CS,32);g.strokeStyle=OUT;g.lineWidth=2.5;
      for(let i=1;i<4;i++){g.beginPath();g.moveTo(x*CS+i*10,Y0+y*CS+4);g.lineTo(x*CS+i*10,Y0+y*CS+36);g.stroke()}g.lineWidth=4;g.beginPath();g.moveTo(x*CS-4,Y0+y*CS+3);g.lineTo(x*CS+44,Y0+y*CS+3);g.moveTo(x*CS-4,Y0+y*CS+37);g.lineTo(x*CS+44,Y0+y*CS+37);g.stroke()}}
    for(const q in BLK)if(BLK[q]=='tree'){const[x,y]=q.split(',').map(Number);tree(x*CS+20,Y0+y*CS+20)}
    g.save();g.translate(0,Y0-60);g.lineWidth=3;g.strokeStyle=OUT;g.fillStyle='#c0392b';rr(g,884,200,72,150,6);g.fill();g.stroke();
    g.fillStyle='#8e2a20';g.beginPath();g.moveTo(872,208);g.lineTo(920,158);g.lineTo(968,208);g.closePath();g.fill();g.stroke();
    g.fillStyle='#fff7e6';g.beginPath();g.arc(920,186,9,0,7);g.fill();g.stroke();g.fillStyle='#4a2410';rr(g,880,258,28,44,6);g.fill();g.stroke();
    g.strokeStyle='#fff';g.beginPath();g.moveTo(918,232);g.lineTo(946,232);g.moveTo(918,320);g.lineTo(946,320);g.stroke();
    g.fillStyle='#a0703c';g.strokeStyle=OUT;g.beginPath();g.ellipse(920,402,42,16,0,0,7);g.fill();g.stroke();
    for(let i=0;i<lives;i++)egg(g,886+(i%7)*11,398-(i/7|0)*9,.4);g.restore()}
  function statTxt(t){const T=TT[t.t],s=SS(t),f=v=>+v.toFixed(1);
    if(T.shoot)return'Zasięg '+s.r+' · Siła '+f(s.dmg)+' · co '+f(s.rate)+' s'+(s.slow?' · spowalnia '+Math.round((1-s.slow)*100)+'%':'')+(s.spl?' · wybuch '+s.spl:'')+(t.t=='snajp'?' · przebija zbroję':'');
    if(t.t=='kogut')return'Zasięg '+s.r+' · kury obok rzucają o '+Math.round(s.buf*100)+'% szybciej';
    if(t.t=='zlota')return'+'+s.gold+' ziarna po każdej fali';
    if(t.t=='bank')return'+'+(+s.inc.toFixed(1))+' ziarna na sekundę podczas fali';
    if(t.t=='plot')return'Wytrzymałość '+Math.ceil(t.hp)+' / '+t.max;
    return'Zasięg '+s.r+' · spowalnia lisy o '+Math.round((1-s.sl)*100)+'%, wrony o 70%'}
  /* ===== HUD w stylu Bloons TD 6: grube ciemne obrysy, biały tekst z obwódką, monety i serca ===== */
  const HK='#0d2236',lumH=h=>{const m=/^#(..)(..)(..)$/.exec(h||'');return m?parseInt(m[1],16)*.3+parseInt(m[2],16)*.59+parseInt(m[3],16)*.11:255};
  function txtO(s,x,y,sz,fill,al){g.font='900 '+sz+'px '+FONT;g.textAlign=al||'center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=Math.max(3,sz/4);g.strokeStyle=HK;g.strokeText(s,x,y);g.fillStyle=fill||'#fff';g.fillText(s,x,y)}
  function coin(x,y,r){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle='#ffc21a';g.fill();g.lineWidth=2.5;g.strokeStyle=HK;g.stroke();g.beginPath();g.arc(x,y,r*.62,0,7);g.strokeStyle='#d98f00';g.lineWidth=2;g.stroke();g.fillStyle='rgba(255,255,255,.65)';g.beginPath();g.ellipse(x-r*.3,y-r*.38,r*.24,r*.14,-.6,0,7);g.fill()}
  function heart(x,y,s){g.save();g.translate(x,y);g.scale(s,s);g.beginPath();g.moveTo(0,9);g.bezierCurveTo(-18,-3,-9,-16,0,-7);g.bezierCurveTo(9,-16,18,-3,0,9);g.closePath();g.fillStyle='#e8344a';g.fill();g.lineWidth=2.5;g.strokeStyle=HK;g.stroke();g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.ellipse(-5,-6,3.2,2,-.6,0,7);g.fill();g.restore()}
  function pill(x,y,w,h){g.fillStyle='rgba(13,34,54,.86)';rr(g,x,y,w,h,h/2);g.fill();g.lineWidth=3;g.strokeStyle=HK;g.stroke();g.strokeStyle='rgba(120,200,255,.5)';g.lineWidth=1.5;rr(g,x+3,y+3,w-6,h-6,h/2-3);g.stroke()}
  function price(x,y,c,ok){coin(x+8,y,8);g.font='900 14px '+FONT;g.textAlign='left';g.textBaseline='middle';g.fillStyle=ok?'#7a5200':'#d9534f';g.fillText(String(c),x+21,y)}
  function bar(y,h,top){const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,top?'#f3fbff':'#bfe3f8');gr.addColorStop(1,top?'#b4dcf4':'#e9f6ff');g.fillStyle=gr;g.fillRect(0,y,960,h);g.fillStyle=HK;g.fillRect(0,top?y+h-3:y,960,3);g.fillStyle='#3fb0e6';g.fillRect(0,top?y+h-5:y+3,960,2)}
  function hud(){pill(8,8,88,40);heart(30,29,1.15);txtO(String(Math.ceil(lives)),50,29,22,'#fff','left');
    pill(100,8,106,40);coin(122,28,13);txtO(String(Math.floor(money)),142,29,22,'#ffe27a','left');
    pill(826,Y0+6,128,42);txtO('FALA '+wave,890,Y0+20,19);g.font='800 11px '+FONT;g.textAlign='center';g.fillStyle='#9fd6ff';g.fillText('rekord '+bests[mi],890,Y0+38)}
  function btn(b,label,on,col,sz){const f=col||(on?'#ffe48a':'#fff');rr(g,b.x,b.y,b.w,b.h,12);g.fillStyle=f;g.fill();g.save();rr(g,b.x,b.y,b.w,b.h,12);g.clip();g.fillStyle='rgba(255,255,255,.3)';g.fillRect(b.x,b.y,b.w,b.h*.46);g.fillStyle='rgba(0,0,0,.13)';g.fillRect(b.x,b.y+b.h*.8,b.w,b.h*.2);g.restore();
    rr(g,b.x,b.y,b.w,b.h,12);g.lineWidth=on?4:3;g.strokeStyle=on?'#ffb400':HK;g.stroke();
    if(label){const dark=lumH(f)<175,ls=label.split('\n');ls.forEach((s,i)=>{const yy=b.y+b.h/2+(i-(ls.length-1)/2)*16;if(dark)txtO(s,b.x+b.w/2,yy,sz||15);else txt(g,s,b.x+b.w/2,yy,sz||15,OUT)})}}
  function draw(dt){
    field();
    const hc=hv&&(st=='build'||st=='wave')&&!rainMode?cellAt(hv):null;
    if(sel){const s=SS(sel);if(s.r)ring(sel.cx,sel.cy,s.r,sel.t=='kogut'?'rgba(217,83,79,.15)':null)}
    if(hc&&!sel){const t=tw[hc.x+','+hc.y],x=hc.x*CS+20,y=Y0+hc.y*CS+20;
      if(t){const s=SS(t);if(s.r)ring(x,y,s.r)}
      else{const ok=canPlace(tool,hc.x,hc.y),r=TT[tool].lv[0].r;if(ok&&r)ring(x,y,r);g.fillStyle=ok?'rgba(255,255,255,.45)':'rgba(217,83,79,.4)';g.fillRect(hc.x*CS,Y0+hc.y*CS,CS,CS)}}
    const O=[...Object.values(tw).map(t=>({y:t.cy,t})),...F.map(f=>({y:f.y+(f.fly?30:0),f}))].sort((a,b)=>a.y-b.y);
    for(const o of O){if(o.t){const t=o.t,kick=t.kick>0?-4:0;
        if(t.t=='plot'){if(t.lv>1)wall(g,t.cx,t.cy,1);else fence(g,t.cx,t.cy,.95);if(t.hp<t.max){g.fillStyle='#fff';g.fillRect(t.cx-16,t.cy-26,32,5);g.fillStyle='#d9534f';g.fillRect(t.cx-16,t.cy-26,32*t.hp/t.max,5)}}
        else if(t.t=='strach')scarecrow(g,t.cx,t.cy+4,t.lv>1?.95:.8,T*2+t.ph);
        else{if(t.t=='zlota'||t.t=='bank'){g.fillStyle='rgba(255,215,0,'+(.25+Math.sin(T*3+t.ph)*.12)+')';g.beginPath();g.arc(t.cx,t.cy,22,0,7);g.fill()}
          g.fillStyle='#a0703c';g.strokeStyle=OUT;g.lineWidth=2.5;g.beginPath();g.ellipse(t.cx,t.cy+12,18,7,0,0,7);g.fill();g.stroke();
          hen(t.t,t.cx,t.cy-2+kick,t.t=='kogut'?46:40,t.lv,t.face);if(t.lv>1)txt(g,'★'.repeat(t.lv-1),t.cx,t.cy+15,12,'#fff')}
        if(t===sel){g.strokeStyle='#7b5cf0';g.lineWidth=3;g.strokeRect(t.x*CS+2,Y0+t.y*CS+2,CS-4,CS-4)}}
      else{const f=o.f;
        if(f.fly){g.fillStyle='rgba(0,0,0,.15)';g.beginPath();g.ellipse(f.x,f.y+6,16,5,0,0,7);g.fill();g.save();g.translate(f.x,f.y-24);if(f.r)g.scale(-1,1);crow(g,0,0,.75,Math.sin(f.ph)*.8);g.restore();
          if(f.slow){g.fillStyle='rgba(157,184,255,.5)';g.beginPath();g.arc(f.x,f.y-24,20,0,7);g.fill()}}
        else{if(f.k=='c')g.globalAlpha=.42;foxBody(g,f.x,f.y-4,f.s,f.r,f.ice>0?'#a8dcff':f.slow?'#9db8ff':FC[f.k]||false,f.ph);g.globalAlpha=1;
          if(f.k=='t'){const hx=f.x+(f.r?30:-30)*f.s;g.fillStyle='#c9d1da';g.strokeStyle=OUT;g.lineWidth=2.5;g.beginPath();g.ellipse(hx,f.y-14*f.s,11*f.s/.7,16*f.s/.7,0,0,7);g.fill();g.stroke();g.fillStyle='#8a96a3';g.beginPath();g.arc(hx,f.y-14*f.s,4,0,7);g.fill()}
          if(f.k=='r'&&f.lh>1.2&&f.hp<f.max)txt(g,'+',f.x,f.y-40*f.s/.6,18,'#1f9d55');
          if(f.k=='K'){const cx=f.x+(f.r?24:-24)*f.s,cy=f.y-4-62*f.s;g.fillStyle='#ffd23f';g.strokeStyle=OUT;g.lineWidth=3;g.beginPath();g.moveTo(cx-22,cy+12);g.lineTo(cx-22,cy-6);g.lineTo(cx-11,cy+3);g.lineTo(cx,cy-12);g.lineTo(cx+11,cy+3);g.lineTo(cx+22,cy-6);g.lineTo(cx+22,cy+12);g.closePath();g.fill();g.stroke()}
          if(f.k=='a'||f.k=='b'){const hx=f.x+(f.r?24:-24)*f.s,hy=f.y-4-14*f.s;g.fillStyle='#9aa3ad';g.strokeStyle=OUT;g.lineWidth=2.5;g.beginPath();g.arc(hx,hy-8*f.s,24*f.s,Math.PI,0);g.closePath();g.fill();g.stroke();
            g.beginPath();g.moveTo(hx-4*f.s,hy-32*f.s);g.lineTo(hx,hy-44*f.s);g.lineTo(hx+4*f.s,hy-32*f.s);g.fill();g.stroke()}
          if(f.bite&&Math.sin(T*14)>0)txt(g,'chrup!',f.x,f.y-48*f.s/.6,13,'#5a2a10')}
        if(f.hit>0){g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.arc(f.x,f.y-(f.fly?24:8),18*f.s/.6,0,7);g.fill()}
        const w=30*f.s/.6,hy=f.y-(f.fly?48:40*f.s/.6);g.fillStyle='#fff';g.fillRect(f.x-w/2-1,hy-1,w+2,6);g.fillStyle=f.big?'#7b5cf0':f.arm?'#7a8590':'#d9534f';g.fillRect(f.x-w/2,hy,w*Math.max(0,f.hp/f.max),4)}}
    for(const e of E){if(e.k=='snajp'){const a=Math.atan2(e.ty-e.y,e.tx-e.x);g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.moveTo(e.x-Math.cos(a)*22,e.y-Math.sin(a)*22);g.lineTo(e.x,e.y);g.stroke();eggc(e.x,e.y,.45,a+1.57,'#e8ffe0')}
      else if(e.k=='bomba'){const pr=Math.min(1,e.t0*e.sp/Math.max(1,e.dist)),yy=e.y-Math.sin(pr*Math.PI)*36;eggc(e.x,yy,.75,e.rot,'#b48ce6');if(Math.sin(T*30)>0){g.fillStyle='#ffb000';g.beginPath();g.arc(e.x,yy-12,3,0,7);g.fill()}}
      else if(e.k=='ninja'){g.save();g.translate(e.x,e.y);g.rotate(e.rot*2);g.fillStyle='#3a3a4a';g.strokeStyle='#fff';g.lineWidth=1.5;g.beginPath();for(let i=0;i<8;i++){const r=i%2?3:9,a=i*Math.PI/4;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill();g.stroke();g.restore()}
      else if(e.k=='super'){const a=Math.atan2(e.ty-e.y,e.tx-e.x);g.lineCap='round';g.strokeStyle='#ff3b3b';g.lineWidth=6;g.beginPath();g.moveTo(e.x-Math.cos(a)*24,e.y-Math.sin(a)*24);g.lineTo(e.x,e.y);g.stroke();g.strokeStyle='#fff6a0';g.lineWidth=2.5;g.stroke();g.lineCap='butt'}
      else if(e.k=='mag'){g.fillStyle='rgba(180,150,255,.45)';g.beginPath();g.arc(e.x,e.y,12,0,7);g.fill();g.fillStyle='#fff';g.strokeStyle='#7b5cf0';g.lineWidth=3;g.beginPath();g.arc(e.x,e.y,6,0,7);g.fill();g.stroke()}
      else eggc(e.x,e.y,.6,e.rot,e.k=='lod'?'#bfe6ff':'#fff7e6')}
    for(const b of booms){const a=1-b.t/.45;if(b.zap){g.lineCap='round';for(const[x1,y1,x2,y2]of b.zap){const mx=(x1+x2)/2+(Math.random()-.5)*16,my=(y1+y2)/2+(Math.random()-.5)*16;g.strokeStyle='rgba(123,92,240,'+a+')';g.lineWidth=7;g.beginPath();g.moveTo(x1,y1);g.lineTo(mx,my);g.lineTo(x2,y2);g.stroke();g.strokeStyle='rgba(255,255,255,'+a+')';g.lineWidth=2.5;g.stroke()}g.lineCap='butt';continue}g.fillStyle=b.gold?'rgba(255,215,0,'+a*.5+')':'rgba(255,150,40,'+a*.55+')';g.beginPath();g.arc(b.x,b.y,b.r*(.4+b.t/.45*.6),0,7);g.fill();g.strokeStyle='rgba(255,255,255,'+a+')';g.lineWidth=3;g.stroke()}
    for(const r of rains)if(r.t<.7)for(let i=0;i<9;i++){const a=i*2.4,d=(i%3)*28;eggc(r.x+Math.cos(a)*d,r.y-180+r.t/.7*180+Math.sin(a)*d*.5,.7,r.t*8+i,'#fff7e6')}
    if(rainMode&&hv&&hv.y>Y0&&hv.y<YB)ring(hv.x,hv.y,90,'rgba(255,215,0,.25)');
    if(st=='build'){const c2=counts(wave+1),s='Następna fala: '+Object.keys(c2).map(q=>ENN[q]+' ×'+c2[q]).join(', ');g.font='800 14px '+FONT;const w=g.measureText(s).width+20;
      g.fillStyle='rgba(255,255,255,.85)';rr(g,6,YB-30,w,24,8);g.fill();txt(g,s,16,YB-18,14,'#3a2c20','left')}
    drawU();const pb=popB();if(pb){g.fillStyle='#e9f6ff';rr(g,pb.x,pb.y,pb.w,pb.h,14);g.fill();g.lineWidth=4;g.strokeStyle='#0d2236';g.stroke();g.strokeStyle='#3fb0e6';g.lineWidth=2;rr(g,pb.x+3,pb.y+3,pb.w-6,pb.h-6,12);g.stroke();txt(g,'Menu ulepszeń kury – wybierz:',pb.x+pb.w/2,pb.y+17,15);
      pb.ops.forEach((o,i)=>{const ok=money>=o.c,on=hv&&inR(hv,o);g.fillStyle=on?'#fff4c2':ok?'#e6f7e0':'#f3f0ee';rr(g,o.x,o.y,o.w,o.h,10);g.fill();g.lineWidth=on?3:2;g.strokeStyle=OUT;g.stroke();
        hen(o.to,o.x+24,o.y+27,34,o.to=='kura'?2:1,true);txt(g,(i+1)+'. '+o.n,o.x+46,o.y+18,12,OUT,'left');txt(g,o.c+' ziarna',o.x+48,o.y+38,12,ok?'#1f6f3a':'#d9534f','left')})}
    /* gorny pasek */
    bar(0,Y0,1);hud();
    if(rainMode){txt(g,'Kliknij na mapie, gdzie spadnie deszcz jajek',452,20,16);txt(g,'(prawy przycisk albo Esc anuluje)',452,40,13,'#5b4a3a')}
    else if(pb&&hv&&pb.ops.some(o=>inR(hv,o))){const o=pb.ops.find(o=>inR(hv,o));txt(g,(o.to=='kura'?'Kura poziom 2':TT[o.to].n)+' · '+o.c+' ziarna',212,18,16,OUT,'left');txt(g,o.to=='kura'?'Mocniejsza, szybsza i z większym zasięgiem.':TT[o.to].d,212,40,13,'#5b4a3a','left')}
    else if(sel){const T=TT[sel.t];txt(g,(sel.t=='plot'&&sel.lv>1?'Kamienny mur':T.n)+(sel.lv>1&&sel.t!='plot'?' '+'★'.repeat(sel.lv-1):''),212,16,16,OUT,'left');g.font='800 12px '+FONT;
      let s=statTxt(sel),s2='';while(g.measureText(s).width>228&&s.includes(' · ')){const i=s.lastIndexOf(' · ');s2=s.slice(i+3)+(s2?' · '+s2:'');s=s.slice(0,i)}
      txt(g,s,212,34,12,'#5b4a3a','left');if(s2)txt(g,s2,212,48,12,'#5b4a3a','left')}
    else{const T=TT[tool];txt(g,T.n+' · '+T.cost+' ziarna',212,18,16,OUT,'left');txt(g,T.d,212,40,13,'#5b4a3a','left')}
    for(const b of topB()){
      if(b.id=='go')btn(b,st=='wave'?'Fala trwa…':'START\n▶▶',0,st=='build'?'#3fbf2f':'#8fc98a',st=='wave'?13:16);
      else if(b.id=='spd')btn(b,'▶ x'+spd,spd>1,spd>1?'#ffb400':'#5ab0e6',15);
      else if(b.id=='rain')btn(b,rainCd>0?'Deszcz\n'+Math.ceil(rainCd)+' s':'Deszcz\njajek',rainMode,rainCd>0?'#9db3c4':'#f7a72b',13);
      else if(b.id=='up'){const T=TT[sel.t];btn(b,sel.lv>=T.lv.length?'Maks.':'Ulepsz\n'+T.up[sel.lv-1],0,sel.lv<T.lv.length&&money>=T.up[sel.lv-1]?'#c8f0c0':'#fff',13)}
      else if(b.id=='sell')btn(b,'Sprzedaj\n+'+Math.floor(sel.spent*.5),0,'#e0463c',13);
      else btn(b,'Cel:\n'+TG[sel.tg],0,'#fff',12)}
    /* dolny pasek */
    bar(YB,540-YB,0);
    TL.forEach((t,i)=>{const b=tb(i),T=TT[t],ok=money>=T.cost;btn(b,'',t==tool&&!sel,t==tool&&!sel?'#fff0b0':ok?'#fff':'#dde6ee');icon(t,b.x+26,b.y+19);txt(g,(i+1)+'. '+T.s,b.x+90,b.y+12,14,OUT);price(b.x+72,b.y+28,T.cost,ok)});
    txt(g,'Kliknij kurę → ulepszenia:',798,YB+14,13,OUT);txt(g,'lód·snajper·bomba·kogut·złota·ninja·czarodziejka·super',798,YB+31,10,'#34556e');
    fx.forEach(f=>{f.t+=dt;const L=f.big?2.2:1.2;g.globalAlpha=Math.max(0,1-f.t/L);txt(g,f.s,f.x,f.y-f.t*(f.big?12:36),f.big?28:16,f.c||'#1f6f3a')});g.globalAlpha=1;fx=fx.filter(f=>f.t<(f.big?2.2:1.2));
    if(st=='end')panel(g,'Lisy dobrały się do jajek!',['Mapa: '+M.n+' · przetrwane fale: '+(wave-1)+' · pokonane lisy: '+kills,rec?'Nowy rekord! 🎉':'Rekord na tej mapie: '+bests[mi]+' fal'],'Kliknij, żeby wrócić do wyboru mapy')}
  function drawMenu(){field();g.fillStyle='rgba(255,255,255,.94)';rr(g,140,74,680,420,24);g.fill();g.lineWidth=4;g.strokeStyle=OUT;g.stroke();
    txt(g,'Obrona kurnika',480,112,38);txt(g,'Wybierz poziom trudności i mapę:',480,150,17,'#3a2c20');
    MAPS.forEach((m,i)=>{const b=mb(i),on=hv&&inR(hv,b);g.fillStyle=on?'#fff4c2':'#fff';rr(g,b.x,b.y,b.w,b.h,16);g.fill();g.lineWidth=on?4:2.5;g.strokeStyle=OUT;g.stroke();
      g.save();rr(g,b.x+10,b.y+10,b.w-20,100,10);g.clip();g.fillStyle=m.bg;g.fillRect(b.x+10,b.y+10,b.w-20,100);const sx=(b.w-20)/960,sy=100/(YB-Y0);
      if(m.water){g.fillStyle='#5aa9e6';g.fillRect(b.x+10+9*CS*sx,b.y+10,CS*sx,100)}if(m.tree){g.fillStyle='#2f7d32';for(let j=0;j<14;j++){g.beginPath();g.arc(b.x+20+(j*53)%160,b.y+18+(j*37)%86,4,0,7);g.fill()}}
      g.lineCap='round';g.lineJoin='round';g.beginPath();m.wp.forEach(([x,y],j)=>{const px=b.x+10+(x*CS+20)*sx,py=b.y+10+(y*CS+20)*sy;j?g.lineTo(px,py):g.moveTo(px,py)});g.strokeStyle='#d6ab6a';g.lineWidth=7;g.stroke();
      g.fillStyle='#c0392b';g.fillRect(b.x+b.w-26,b.y+46,14,20);g.restore();g.lineCap='butt';
      txt(g,(i+1)+'. '+m.n,b.x+b.w/2,b.y+132,22);txt(g,'Układ: '+m.d,b.x+b.w/2,b.y+160,15,m.dc);txt(g,'Rekord: '+bests[i]+' fal',b.x+b.w/2,b.y+184,15,'#5b4a3a')});
    DF.forEach((d,i)=>{const b=dbt(i);btn(b,d.n,di==i,di==i?'#ffe48a':'#fff',17);if(di==i){g.strokeStyle=d.col;g.lineWidth=4;rr(g,b.x,b.y,b.w,b.h,10);g.stroke()}});txt(g,DF[di].d,480,440,14,DF[di].col);txt(g,'Poziom: kliknij lub Q / W / E · mapa: kliknij lub 1, 2, 3',480,462,16,'#7b5cf0');txt(g,'Wskazówka: kliknij postawioną kurę, żeby ją ulepszyć, sprzedać albo zmienić cel.',480,484,13,'#5b4a3a')}
  c._dbg=()=>({tw,F,E,Q,PC,BLK,END,step,draw,click,startWave,start,upg,sell,mkWave,counts,TT,get st(){return st},get money(){return money},get lives(){return lives},get wave(){return wave},
    set:o=>{if(o.money!=null)money=o.money;if(o.lives!=null)lives=o.lives;if(o.wave!=null)wave=o.wave;if(o.tool)tool=o.tool;if(o.sel!==undefined)sel=o.sel}});
  run(c,k,dt=>{T+=dt;dead+=dt;
    if(AUTO(ctl)&&!ctl.started){ctl.started=1;di=0;start(0)}
    if(st=='menu'){if(edge(k,p,'KeyQ'))di=0;if(edge(k,p,'KeyW'))di=1;if(edge(k,p,'KeyE'))di=2;for(let i=0;i<3;i++)if(edge(k,p,'Digit'+(i+1)))start(i);if(st=='menu'){if(edge(k,p,'Space')|edge(k,p,'Enter'))start(mi);drawMenu();return}}
    if(edge(k,p,'Space')|edge(k,p,'Enter')){if(st=='end'){if(dead>.6)st='menu'}else startWave()}
    if(AUTO(ctl)&&(st=='build'||st=='wave'))builder(dt);
    if(st=='build'||st=='wave'){const pk=popB()||popU();if(pk)pk.ops.forEach((o,i)=>{if(edge(k,p,'Digit'+(i+1))){if(o.id)buyU(sel,o);else upg(sel,o.to)}});else TL.forEach((t,i)=>{if(edge(k,p,'Digit'+(i+1))){tool=t;sel=null;rainMode=0}});
      if(edge(k,p,'KeyF'))act('spd');if(edge(k,p,'KeyR'))act('rain');if(edge(k,p,'Escape')){sel=null;rainMode=0}
      if(sel){if(edge(k,p,'KeyU'))upg(sel);if(edge(k,p,'KeyX'))sell(sel);if(edge(k,p,'KeyT'))sel.tg=(sel.tg+1)%4}else{edge(k,p,'KeyU');edge(k,p,'KeyX');edge(k,p,'KeyT')}
      for(let i=0;i<spd;i++)if(st=='build'||st=='wave')step(dt)}
    if(st=='menu')drawMenu();else draw(dt)});
}

/* =========================================================
   7. CHICKEN FOOTBALL (im dluzej biegniesz prosto, tym mocniej kopiesz)
   ========================================================= */
function football(box,ctl){
  let B={};
  const c=mk(box),g=c.getContext('2d'),k=keys(),p={},FX=40,FY=56,FW=880,FH=460,MY=FY+FH/2,GT=MY-70,GB=MY+70,PR=17,BR=11,COL=['#F5C518','#E5534B'];
  let st='start',T=0,time=90,sc=[0,0],P=[],ball,tp=null,fx=[],wins=ST.get('footballW',0),wait=0,dead=0;
  const mkP=(team,x,me,gk)=>({team,x,y:MY,hx:x,vx:0,vy:0,dx:team?-1:1,dy:0,run:0,me,gk,cd:0});
  function kickoff(){P=[mkP(0,330,1),mkP(0,FX+40,0,1),mkP(1,630,0),mkP(1,FX+FW-40,0,1)];ball={x:480,y:MY,vx:0,vy:0,rot:0};wait=1}
  function reset(){B=CKU('football');sc=[0,0];time=90;fx=[];kickoff();st='play'}
  const charge=q=>Math.min(1,q.run/1.8);
  function steer(q,ux,uy,dt,mx){const l=Math.hypot(ux,uy);
    if(l<.1){q.run=Math.max(0,q.run-dt*4);q.vx*=.8;q.vy*=.8;return}
    ux/=l;uy/=l;if(ux*q.dx+uy*q.dy>-.2){q.run+=dt;const b=Math.min(1,dt*1.5);q.dx+=(ux-q.dx)*b;q.dy+=(uy-q.dy)*b;const m=Math.hypot(q.dx,q.dy)||1;q.dx/=m;q.dy/=m}else{q.run=0;q.dx=ux;q.dy=uy}
    const s=(170+170*charge(q))*(mx||1);q.vx=ux*s;q.vy=uy*s}
  function bot(q,dt){const tgx=q.team?FX:FX+FW,own=q.team?FX+FW:FX;let tx,ty;
    if(q.gk){const near=Math.abs(ball.x-own)<170;if(near){tx=ball.x;ty=ball.y}else{tx=own+(q.team?-40:40);ty=Math.max(GT,Math.min(GB,ball.y))}
      const dx=tx-q.x,dy=ty-q.y;if(Math.hypot(dx,dy)<6){steer(q,0,0,dt);return}steer(q,dx,dy,dt,.85);return}
    /* napastnik: zajdz pilke od tylu i rozpedz sie w strone bramki */
    const gx=tgx-ball.x,gy=MY-ball.y,gl=Math.hypot(gx,gy)||1,bx=ball.x-gx/gl*34,by=ball.y-gy/gl*34;
    const behind=((q.x-ball.x)*gx+(q.y-ball.y)*gy)<0;
    if(behind&&Math.hypot(q.x-bx,q.y-by)<60){tx=ball.x+gx/gl*40;ty=ball.y+gy/gl*40}else{tx=bx;ty=by+(behind?0:(q.y<ball.y?-40:40))}
    steer(q,tx-q.x,ty-q.y,dt,.92)}
  c.addEventListener('pointerdown',e=>{e.preventDefault();c.focus();if(st!='play'){if(st=='start'||dead>.8)reset();return}tp=pt(c,e);c.setPointerCapture(e.pointerId)});
  c.addEventListener('pointermove',e=>{if(tp)tp=pt(c,e)});c.addEventListener('pointerup',()=>tp=null);c.addEventListener('pointercancel',()=>tp=null);
  function goal(team){sc[team]++;fx.push({s:team?'Gol dla botów…':'GOOOL! ⚽',t:0,big:1});wait=1.6;st='goal'}
  function step(dt){time-=dt;
    for(const q of P){q.cd-=dt;
      if(q.me&&!AUTO(ctl)){let ux=(k.ArrowRight||k.KeyD?1:0)-(k.ArrowLeft||k.KeyA?1:0),uy=(k.ArrowDown||k.KeyS?1:0)-(k.ArrowUp||k.KeyW?1:0);
        if(!ux&&!uy&&tp){const dx=tp.x-q.x,dy=tp.y-q.y;if(Math.hypot(dx,dy)>22){ux=dx;uy=dy}}steer(q,ux,uy,dt,B.football_b?1.12:1)}else bot(q,dt);
      q.x=Math.max(FX+PR,Math.min(FX+FW-PR,q.x+q.vx*dt));q.y=Math.max(FY+PR,Math.min(FY+FH-PR,q.y+q.vy*dt))}
    for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>0&&d<PR*2){const m=(PR*2-d)/2;a.x-=dx/d*m;a.y-=dy/d*m;b.x+=dx/d*m;b.y+=dy/d*m}}
    for(const q of P){const dx=ball.x-q.x,dy=ball.y-q.y,d=Math.hypot(dx,dy);if(d<PR+BR&&q.cd<=0){const ch=charge(q),pw=(230+720*ch)*(q.me&&B.football_k?1.15:1);
      let kx=q.dx*.65+dx/d*.35,ky=q.dy*.65+dy/d*.35;const l=Math.hypot(kx,ky)||1;ball.vx=kx/l*pw;ball.vy=ky/l*pw;ball.x=q.x+dx/d*(PR+BR+1);ball.y=q.y+dy/d*(PR+BR+1);
      q.cd=.22;if(ch>.75)fx.push({s:'BUM!',x:ball.x,y:ball.y-24,t:0});q.run*=.25}}
    const f=Math.exp(-1.05*dt);ball.vx*=f;ball.vy*=f;ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;ball.rot+=Math.hypot(ball.vx,ball.vy)*dt/BR;
    if(ball.y<FY+BR){ball.y=FY+BR;ball.vy=Math.abs(ball.vy)*.8}if(ball.y>FY+FH-BR){ball.y=FY+FH-BR;ball.vy=-Math.abs(ball.vy)*.8}
    const inG=ball.y>GT+BR*.4&&ball.y<GB-BR*.4;
    if(ball.x<FX+BR){if(inG){if(ball.x<FX-14)goal(1)}else{ball.x=FX+BR;ball.vx=Math.abs(ball.vx)*.8}}
    if(ball.x>FX+FW-BR){if(inG){if(ball.x>FX+FW+14)goal(0)}else{ball.x=FX+FW-BR;ball.vx=-Math.abs(ball.vx)*.8}}
    if(time<=0){time=0;st='end';dead=0;if(sc[0]>sc[1]){wins++;ST.set('footballW',wins);CKW('football',1,'Chicken Football')}}}
  kickoff();
  c._dbg=()=>({P,ball,step,get st(){return st},sc,set:o=>{if(o.time!=null)time=o.time}});
  pad(c,k);run(c,k,dt=>{T+=dt;dead+=dt;
    if(AUTO(ctl)&&!ctl.started){ctl.started=1;reset()}
    if(st!='play'&&st!='goal'&&(edge(k,p,'Space')|edge(k,p,'Enter'))&&(st=='start'||dead>.8))reset();
    if(st=='play'){if(wait>0)wait-=dt;else step(dt)}
    if(st=='goal'){wait-=dt;if(wait<=0){st='play';kickoff()}}
    /* boisko */
    for(let i=0;i<11;i++){g.fillStyle=i%2?'#4caf50':'#55b85a';g.fillRect(i*960/11,0,960/11+1,540)}
    g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=4;g.strokeRect(FX,FY,FW,FH);g.beginPath();g.moveTo(480,FY);g.lineTo(480,FY+FH);g.stroke();
    g.beginPath();g.arc(480,MY,62,0,7);g.stroke();g.strokeRect(FX,MY-120,110,240);g.strokeRect(FX+FW-110,MY-120,110,240);
    for(const s of[-1,1]){const x=s<0?FX:FX+FW;g.fillStyle='rgba(255,255,255,.35)';g.fillRect(s<0?x-30:x,GT,30,GB-GT);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(s<0?x-30:x,GT,30,GB-GT);
      g.lineWidth=1;g.strokeStyle='rgba(255,255,255,.7)';for(let y=GT;y<GB;y+=10){g.beginPath();g.moveTo(s<0?x-30:x,y);g.lineTo(s<0?x:x+30,y);g.stroke()}}
    /* zawodnicy */
    for(const q of[...P].sort((a,b)=>a.y-b.y)){const ch=charge(q);g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse(q.x,q.y+14,16,6,0,0,7);g.fill();
      if(ch>.4&&(q.vx||q.vy)){g.strokeStyle='rgba(255,255,255,'+(ch*.7)+')';g.lineWidth=3;for(const o of[-8,0,8]){g.beginPath();g.moveTo(q.x-q.dx*22-q.dy*o,q.y-q.dy*22+q.dx*o);g.lineTo(q.x-q.dx*(22+30*ch)-q.dy*o,q.y-q.dy*(22+30*ch)+q.dx*o);g.stroke()}}
      if(q.me){g.strokeStyle='#7b5cf0';g.lineWidth=3;g.beginPath();g.ellipse(q.x,q.y+14,20,8,0,0,7);g.stroke()}
      chk(g,q.x,q.y-4,q.gk?36:40,COL[q.team],q.dx>0,Math.sin(T*16)*.06*(Math.hypot(q.vx,q.vy)>30));
      if(q.gk)txt(g,'🧤',q.x,q.y-30,13);
      if(ch>.05){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(q.x-20,q.y+22,40,6);g.fillStyle=ch>=1?'#ff3b30':ch>.6?'#ff9f1c':'#8bd450';g.fillRect(q.x-20,q.y+22,40*ch,6);if(ch>=1&&q.me)txt(g,'MAX!',q.x,q.y+36,12,'#fff')}}
    /* pilka */
    g.save();g.translate(ball.x,ball.y);g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(2,BR-2,BR,4,0,0,7);g.fill();g.rotate(ball.rot);g.fillStyle='#fff';g.strokeStyle=OUT;g.lineWidth=2;g.beginPath();g.arc(0,0,BR,0,7);g.fill();g.stroke();
    g.fillStyle=OUT;for(let i=0;i<5;i++){const a=i*1.257;g.beginPath();g.arc(Math.cos(a)*7,Math.sin(a)*7,2.4,0,7);g.fill()}g.beginPath();g.arc(0,0,3,0,7);g.fill();g.restore();
    /* HUD */
    g.fillStyle='rgba(255,255,255,.88)';rr(g,330,6,300,40,14);g.fill();g.lineWidth=2.5;g.strokeStyle=OUT;g.stroke();
    txt(g,'Ty '+sc[0]+' : '+sc[1]+' Boty',430,27,22);const tt=Math.ceil(time);txt(g,Math.floor(tt/60)+':'+String(tt%60).padStart(2,'0'),585,27,20,'#7b5cf0');
    txt(g,'Wygrane: '+wins,FX,28,16,'#fff','left');
    fx.forEach(f=>{f.t+=dt;g.globalAlpha=Math.max(0,1-f.t/1.4);if(f.big)txt(g,f.s,480,240-f.t*20,54,'#fff');else txt(g,f.s,f.x,f.y-f.t*30,20,'#fff');g.globalAlpha=1});fx=fx.filter(f=>f.t<1.4);
    if(st=='play'&&wait>0)txt(g,'Start!',480,200,40,'#fff');
    if(st=='start')panel(g,'Chicken Football ⚽',['Biegnij kurczakiem w jedną stronę, żeby się rozpędzić.','Im dłużej biegniesz prosto, tym mocniej kopiesz!','Skręt albo zatrzymanie kasuje rozpęd (pasek pod kurczakiem).','Strzałki/WASD albo przytrzymaj palec, gdzie biec.'],'Kliknij albo naciśnij spację, żeby zacząć');
    if(st=='end')panel(g,sc[0]>sc[1]?'Wygrana! 🏆':sc[0]<sc[1]?'Przegrana':'Remis',['Wynik: Ty '+sc[0]+' : '+sc[1]+' Boty','Wygrane mecze: '+wins],'Kliknij, żeby zagrać jeszcze raz')});
}

/* =========================================================
   8. CHICKEN PING PONG (pierwszy do 7 punktow, 3 poziomy trudnosci)
   ========================================================= */
function pingpong(box,ctl){
  let B={};
  const c=mk(box),g=c.getContext('2d'),k=keys(),p={},FX=40,FY=56,FW=880,FH=460,MY=FY+FH/2,PW=14,PH=96,BR=11,WIN=7,LX=FX+34,RX=FX+FW-34;
  const LV=[{n:'Łatwy',sp:260,aim:.15,err:80,rt:.3,v0:330,acc:26,col:'#1f9d55',d:'Wolny bot, który często się myli.'},
    {n:'Normalny',sp:430,aim:.65,err:42,rt:.14,v0:400,acc:34,col:'#d08a00',d:'Bot dobrze celuje, ale piłka z czasem przyspiesza.'},
    {n:'Trudny',sp:640,aim:1,err:24,rt:.05,v0:470,acc:44,col:'#d9534f',d:'Szybki i celny bot. Wygra, jeśli popełnisz błąd.'},
    {n:'HIPER EKSTRA HARD',sp:1150,aim:1,err:5,rt:.01,v0:600,acc:70,col:'#c21dd9',d:'🔥 Bot prawie nie popełnia błędów, a jajko lata jak szalone. Powodzenia!'}];
  let lv=Math.min(3,Math.max(0,+ST.get('pingLv',1)||1)),st='menu',T=0,dead=0,sc=[0,0],ball,rally=0,maxR=0,fx=[],wait=0,ptr=null,PF=[];
  const me={y:MY,vy:0},bot={y:MY,ty:MY,t:0,off:0},bests=[0,1,2,3].map(i=>ST.get('pingB'+i,0)),wins=[0,1,2,3].map(i=>ST.get('pingW'+i,0));
  const BTN=i=>({x:157+i*164,y:330,w:154,h:50}),inB=(q,b)=>q.x>=b.x&&q.x<=b.x+b.w&&q.y>=b.y&&q.y<=b.y+b.h;
  const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),PHM=()=>B.pingpong_p?Math.round(PH*1.3):PH;
  const mis=()=>(Math.random()*2-1)*LV[lv].err*(.4+Math.hypot(ball.vx,ball.vy)/450);
  function serve(dir){ball={x:480,y:MY,vx:dir*LV[lv].v0,vy:(Math.random()-.5)*220,rot:0};rally=0;wait=.9;bot.off=mis()}
  function begin(i){B=CKU('pingpong');lv=i;ST.set('pingLv',lv);sc=[0,0];maxR=0;me.y=bot.y=bot.ty=MY;st='play';serve(Math.random()<.5?1:-1)}
  function land(){const t=(RX-PW/2-BR-ball.x)/ball.vx,H=FH-2*BR;let y=ball.y-FY-BR+ball.vy*t;y=((y%(2*H))+2*H)%(2*H);if(y>H)y=2*H-y;return y+FY+BR}
  function hit(pd,dir){const off=cl((ball.y-pd.y)/((pd===me?PHM():PH)/2),-1,1),s=Math.min(lv==3?1700:1250,Math.hypot(ball.vx,ball.vy)+LV[lv].acc*(B.pingpong_s?.5:1)),a=pd===bot?(me.y<MY?1:-1)*LV[lv].aim*(.6+.4*Math.random())+(Math.random()-.5)*.1:off*1.12+(Math.random()-.5)*.12;
    ball.vx=Math.cos(a)*s*dir;ball.vy=Math.sin(a)*s+(pd.vy||0)*.2;ball.x=dir>0?LX+PW/2+BR:RX-PW/2-BR;rally++;if(rally>maxR)maxR=rally;pd.kick=.12;bot.off=mis()}
  function point(w){sc[w]++;fx.push({s:w?'Bot punkt':'Punkt!',t:0});
    if(sc[w]>=WIN){st='end';dead=0;if(!w){wins[lv]++;ST.set('pingW'+lv,wins[lv]);CKW('pingpong',lv,'Chicken Ping Pong')}if(maxR>bests[lv]){bests[lv]=maxR;ST.set('pingB'+lv,maxR)}return}
    if(maxR>bests[lv]){bests[lv]=maxR;ST.set('pingB'+lv,maxR)}serve(w?1:-1)}
  function step(dt){const L=LV[lv];
    if(AUTO(ctl)){if(ball.vx<0){const t=(ball.x-LX-PW/2-BR)/-ball.vx,H=FH-2*BR;let y=ball.y-FY-BR+ball.vy*t;y=((y%(2*H))+2*H)%(2*H);if(y>H)y=2*H-y;ptr=y+FY+BR+Math.sin(rally*2.3)*PHM()*.35}else ptr=MY}
    let dy=(k.ArrowDown||k.KeyS?1:0)-(k.ArrowUp||k.KeyW?1:0),py=me.y;
    if(dy)me.y+=dy*560*dt;else if(ptr!=null){const d=ptr-me.y;me.y+=Math.sign(d)*Math.min(Math.abs(d),820*dt)}
    me.y=cl(me.y,FY+PHM()/2,FY+FH-PHM()/2);me.vy=(me.y-py)/Math.max(dt,.001);
    /* bot */
    bot.t-=dt;if(bot.t<=0){bot.t=L.rt;bot.ty=ball.vx>0?land()+bot.off:MY+(ball.vx<0?(ball.y-MY)*.15:0)}
    const by=bot.y,dd=bot.ty-bot.y;bot.y=cl(bot.y+Math.sign(dd)*Math.min(Math.abs(dd),L.sp*dt),FY+PH/2,FY+FH-PH/2);bot.vy=(bot.y-by)/Math.max(dt,.001);
    if(me.kick>0)me.kick-=dt;if(bot.kick>0)bot.kick-=dt;
    if(wait>0){wait-=dt;return}
    ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;ball.rot+=ball.vx*dt/BR;
    if(ball.y<FY+BR){ball.y=FY+BR;ball.vy=Math.abs(ball.vy)}if(ball.y>FY+FH-BR){ball.y=FY+FH-BR;ball.vy=-Math.abs(ball.vy)}
    if(ball.vx<0&&ball.x-BR<=LX+PW/2&&ball.x>LX-PW&&Math.abs(ball.y-me.y)<=PHM()/2+BR)hit(me,1);
    else if(ball.vx>0&&ball.x+BR>=RX-PW/2&&ball.x<RX+PW&&Math.abs(ball.y-bot.y)<=PH/2+BR)hit(bot,-1);
    if(ball.x<FX-30)point(1);else if(ball.x>FX+FW+30)point(0)}
  c.addEventListener('pointerdown',e=>{e.preventDefault();c.focus();const q=pt(c,e);
    if(st=='menu'||(st=='end'&&dead>.6)){if(st=='end'){st='menu';return}for(let i=0;i<4;i++)if(inB(q,BTN(i))){begin(i);return}return}ptr=q.y});
  c.addEventListener('pointermove',e=>{if(st=='play')ptr=pt(c,e).y});
  c._dbg=()=>({me,bot,get ball(){return ball},step,begin,point,get sc(){return sc},get st(){return st},get maxR(){return maxR},get rally(){return rally},LV,set:o=>{if(o.ptr!==undefined)ptr=o.ptr}});
  function pad2(x,y,h,col,right,pd){g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse(x+(right?-6:6),y+h/2+8,26,7,0,0,7);g.fill();
    chk(g,x+(right?24:-24),y,50,col,!right);g.save();g.translate(x,y);const kk=pd.kick>0?(right?-5:5):0;g.fillStyle='#b07a3c';g.strokeStyle=OUT;g.lineWidth=3;rr(g,-PW/2+kk,-h/2,PW,h,6);g.fill();g.stroke();g.fillStyle='#d95b43';rr(g,-PW/2+3+kk,-h/2+8,PW-6,h-16,4);g.fill();g.restore()}
  run(c,k,dt=>{T+=dt;dead+=dt;
    if(AUTO(ctl)&&!ctl.started){ctl.started=1;begin(1)}
    if(st=='menu'){for(let i=0;i<4;i++)if(edge(k,p,'Digit'+(i+1)))begin(i);if(st=='menu'&&(edge(k,p,'Space')|edge(k,p,'Enter')))begin(lv)}
    else if(st=='end'){if(dead>.6&&(edge(k,p,'Space')|edge(k,p,'Enter')))st='menu'}
    else step(dt);
    /* stol */
    g.fillStyle='#2f7d32';g.fillRect(0,0,960,540);g.fillStyle='#1b5fa8';rr(g,FX-14,FY-14,FW+28,FH+28,18);g.fill();g.lineWidth=4;g.strokeStyle=OUT;g.stroke();
    g.fillStyle='#2272c4';g.fillRect(FX,FY,FW,FH);g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=4;g.strokeRect(FX,FY,FW,FH);
    g.setLineDash([16,14]);g.beginPath();g.moveTo(480,FY);g.lineTo(480,FY+FH);g.stroke();g.setLineDash([]);
    g.fillStyle='rgba(255,255,255,.55)';g.fillRect(476,FY-2,8,FH+4);
    pad2(LX,me.y,PHM(),'#F5C518',false,me);pad2(RX,bot.y,PH,'#E5534B',true,bot);
    /* ogien: 25 odbic = malutki plomyk, 50 = zloty, 100 = fioletowy */
    if(ball&&st=='play'&&rally>=25){const tr=rally>=100?2:rally>=50?1:0,C=[['#ff8a1e','#ffc04d'],['#ffd700','#fff3a0','#ffb000'],['#9b30ff','#d38cff','#6a00ff']][tr],n=[Math.random()<.35?1:0,3,6][tr];
      for(let i=0;i<n;i++)PF.push({x:ball.x+(Math.random()-.5)*BR,y:ball.y+(Math.random()-.5)*BR,vx:-ball.vx*.1+(Math.random()-.5)*50,vy:-ball.vy*.1-40-Math.random()*50,r:[2.5,7,11][tr]*(.6+Math.random()*.6),l:1,c:C[Math.random()*C.length|0]});
      if(tr){g.fillStyle=tr==2?'rgba(155,48,255,.3)':'rgba(255,215,0,.28)';g.beginPath();g.arc(ball.x,ball.y,BR*(1.9+Math.sin(T*20)*.2),0,7);g.fill()}}
    PF.forEach(q=>{q.l-=.045;q.x+=q.vx/60;q.y+=q.vy/60});PF=PF.filter(q=>q.l>0);if(PF.length){PF.forEach(q=>{g.globalAlpha=Math.min(1,q.l*1.3);g.fillStyle=q.c;g.beginPath();g.arc(q.x,q.y,q.r*(.35+q.l*.65),0,7);g.fill()});g.globalAlpha=1}
    if(ball&&st!='menu'){g.save();g.translate(ball.x,ball.y);g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(3,BR,BR,4,0,0,7);g.fill();g.rotate(ball.rot*.5);g.fillStyle='#fff7e6';g.strokeStyle=OUT;g.lineWidth=2.5;g.beginPath();g.ellipse(0,0,BR*.82,BR,0,0,7);g.fill();g.stroke();g.fillStyle='rgba(180,140,90,.5)';g.beginPath();g.arc(-2,-3,2,0,7);g.arc(3,3,1.6,0,7);g.fill();g.restore()}
    /* HUD */
    g.fillStyle='rgba(255,255,255,.9)';rr(g,300,8,360,40,14);g.fill();g.lineWidth=2.5;g.strokeStyle=OUT;g.stroke();
    txt(g,'Ty '+sc[0]+' : '+sc[1]+' Bot',480,29,22);txt(g,LV[lv].n,FX,28,16,'#fff','left');txt(g,'Wymiana: '+rally+' · rekord '+bests[lv],FX+FW,28,15,'#fff','right');
    fx.forEach(f=>{f.t+=dt;g.globalAlpha=Math.max(0,1-f.t/1.2);txt(g,f.s,480,200-f.t*24,44,'#fff');g.globalAlpha=1});fx=fx.filter(f=>f.t<1.2);
    if(st=='play'&&wait>.2&&sc[0]+sc[1]==0)txt(g,'Gotowi?',480,200,40,'#fff');
    if(st=='menu'){g.fillStyle='rgba(255,255,255,.95)';rr(g,150,96,660,330,24);g.fill();g.lineWidth=4;g.strokeStyle=OUT;g.stroke();
      txt(g,'Chicken Ping Pong 🏓',480,136,36);txt(g,'Pierwszy do '+WIN+' punktów wygrywa. Odbijaj jajko deską!',480,180,17,'#3a2c20');
      txt(g,'Im dalej od środka deski trafisz, tym ostrzejszy kąt. Każde odbicie przyspiesza piłkę.',480,208,15,'#5b4a3a');
      txt(g,'Sterowanie: strzałki / W S albo przesuwaj palec lub myszkę w górę i w dół.',480,236,15,'#5b4a3a');
      txt(g,'Wybierz poziom (klik albo 1 / 2 / 3 / 4):',480,300,17,'#7b5cf0');
      LV.forEach((l,i)=>{const b=BTN(i),on=lv==i;g.fillStyle=on?'#ffe48a':'#fff';rr(g,b.x,b.y,b.w,b.h,12);g.fill();g.lineWidth=on?4:2.5;g.strokeStyle=on?l.col:OUT;g.stroke();if(i==3){g.fillStyle='rgba(194,29,217,'+(.18+Math.sin(T*6)*.1)+')';rr(g,b.x,b.y,b.w,b.h,12);g.fill()}txt(g,(i+1)+'. '+l.n,b.x+b.w/2,b.y+20,i==3?12:18,i==3?'#c21dd9':OUT);txt(g,'wygrane: '+wins[i],b.x+b.w/2,b.y+39,12,'#5b4a3a')});
      txt(g,LV[lv].d,480,402,14,LV[lv].col)}
    if(st=='end')panel(g,sc[0]>sc[1]?'Wygrana! 🏆':'Bot wygrał',['Wynik: Ty '+sc[0]+' : '+sc[1]+' Bot · poziom '+LV[lv].n,'Najdłuższa wymiana: '+maxR+' (rekord '+bests[lv]+')'],'Kliknij, żeby wrócić do wyboru poziomu')});
}

/* ---------- Spadajacy Kurczak: w dol starej wiezy na ziarno ---------- */
function spada(box,ctl){const c=mk(box),g=c.getContext('2d'),k=keys();pad(c,k,{b:[['Space','🪶']]});
  const L=180,R=780,CY=170,RD=21,GOAL=[100,250,500,1000];
  let st='menu',T=0,dead=0,p={},B,x,m,hp,grain,en,inv,paid,Y,beams,dots,last,ptr=null,hold=false,fx,best=ST.get('spadaB',0),msg='',msgT=0;
  const cl=(v,a,b)=>v<a?a:v>b?b:v,speed=()=>cl(190+m*.55,190,440);
  function add(y){const w=Math.max(130,210-m*.12),reach=420*(250/speed())*.6;
    last=cl(last+(Math.random()*2-1)*reach,L+w/2+8,R-w/2-8);
    beams.push({y,gx:last,w,done:false,broken:false,rake:Math.random()<.3});
    if(Math.random()<.75)dots.push({y:y+110+Math.random()*40,x:cl(last+(Math.random()*160-80),L+30,R-30),gold:Math.random()<.08,got:false})}
  function start(){B=CKU('spada');x=480;m=0;hp=3+(B.spada_h?1:0);grain=0;en=1;inv=0;paid=-1;Y=0;beams=[];dots=[];fx=[];last=480;ptr=null;msg='';msgT=0;
    for(let i=0;i<3;i++)add(470+i*250);st='play';dead=0}
  function end(){st='end';dead=0;if(m>best){best=Math.floor(m);ST.set('spadaB',best)}}
  function hurt(){hp--;inv=1.3;fx.push({s:'Auć!',t:0});if(hp<=0)end()}
  function step(dt){let dir=(k.ArrowRight||k.KeyD?1:0)-(k.ArrowLeft||k.KeyA?1:0);
    let flap=!!(k.Space||k.ArrowUp||k.KeyW||hold);
    if(AUTO(ctl)){const b=beams.find(b=>!b.done&&!b.broken);dir=0;if(b){const d=b.gx-x;if(Math.abs(d)>8)x+=Math.sign(d)*Math.min(Math.abs(d),420*dt);flap=Math.abs(d)>b.w/2-RD&&b.y-CY<130}else flap=false}
    else if(dir)x+=dir*420*dt;else if(ptr!=null){const d=ptr-x;x+=Math.sign(d)*Math.min(Math.abs(d),420*dt)}
    x=cl(x,L+RD,R-RD);
    flap=flap&&en>.02;en=cl(en+(flap?-.55:.22)*dt,0,1);
    const v=speed()*(flap?.45:1);Y+=v*dt;m+=v*dt/45;if(inv>0)inv-=dt;
    beams.forEach(b=>{b.y-=v*dt;
      if(!b.done&&!b.broken&&Math.abs(b.y-CY)<RD+9&&inv<=0&&(x-RD*.7<b.gx-b.w/2||x+RD*.7>b.gx+b.w/2)){b.broken=true;hurt()}
      if(!b.done&&b.y<CY-RD-9)b.done=true});
    dots.forEach(d=>{d.y-=v*dt;const rr2=B.spada_m?90:34;
      if(!d.got&&Math.hypot(d.x-x,d.y-CY)<rr2){d.got=true;grain+=d.gold?5:1;en=cl(en+(d.gold?.5:.12),0,1);if(d.gold)fx.push({s:'Złote ziarno +5',t:0})}});
    beams=beams.filter(b=>b.y>-40);dots=dots.filter(d=>d.y>-30&&!d.got);
    while(beams.length<4)add(beams[beams.length-1].y+250);
    if(st=='play'){const t=paid+1;if(t<4&&m>=GOAL[t]){fx.push({s:GOAL[t]+' metrów!',t:0});paid=CKP('spada',t,paid,'Spadający Kurczak: '+GOAL[t]+' m')}}}
  c.addEventListener('pointerdown',e=>{e.preventDefault();c.focus();if(st!='play'){if(st=='menu'||dead>.6)start();return}ptr=pt(c,e).x;hold=e.button==2});
  c.addEventListener('pointermove',e=>{if(st=='play'&&(e.pointerType=='mouse'||e.buttons))ptr=pt(c,e).x});
  c.addEventListener('pointerup',()=>{hold=false});c.oncontextmenu=e=>e.preventDefault();
  c._dbg=()=>({start,step,get st(){return st},get m(){return m},get hp(){return hp},get x(){return x},get beams(){return beams}});
  x=480;m=0;hp=3;grain=0;en=1;inv=0;paid=-1;Y=0;beams=[];dots=[];fx=[];last=480;
  run(c,k,dt=>{T+=dt;dead+=dt;
    if(AUTO(ctl)&&!ctl.started){ctl.started=1;start()}
    if(st=='play')step(dt);else if(dead>.6&&(edge(k,p,'Space')|edge(k,p,'Enter')))start();
    /* wieza z desek */
    g.fillStyle='#3b2a20';g.fillRect(0,0,960,540);
    const sky=g.createLinearGradient(0,0,0,540);sky.addColorStop(0,'#c98d52');sky.addColorStop(1,'#8a5a36');g.fillStyle=sky;g.fillRect(L,0,R-L,540);
    g.strokeStyle='rgba(43,33,24,.25)';g.lineWidth=3;for(let i=1;i<8;i++){g.beginPath();g.moveTo(L+i*75,0);g.lineTo(L+i*75,540);g.stroke()}
    for(let y=-(Y%90);y<560;y+=90){for(const sx of[L-34,R+8]){g.fillStyle='#6b4a33';rr(g,sx,y,26,70,5);g.fill();g.lineWidth=3;g.strokeStyle=OUT;g.stroke()}}
    beams.forEach(b=>{const a=b.gx-b.w/2,z=b.gx+b.w/2;g.fillStyle=b.broken?'rgba(176,122,60,.35)':'#b07a3c';g.strokeStyle=OUT;g.lineWidth=3;
      for(const[q,w]of[[L,a-L],[z,R-z]]){if(w<1)continue;rr(g,q,b.y-9,w,18,6);g.fill();g.stroke()}
      if(b.rake&&!b.broken){g.fillStyle='#9aa3ad';for(let q=L+14;q<R-8;q+=26){if(q>a-10&&q<z+10)continue;g.beginPath();g.moveTo(q-7,b.y-9);g.lineTo(q,b.y-24);g.lineTo(q+7,b.y-9);g.closePath();g.fill();g.stroke()}}});
    dots.forEach(d=>{g.fillStyle=d.gold?'#ffd21e':'#f3e2a0';g.strokeStyle=OUT;g.lineWidth=2.5;g.beginPath();g.ellipse(d.x,d.y,d.gold?11:8,d.gold?15:11,Math.sin(T*3+d.x)*.4,0,7);g.fill();g.stroke()});
    if(inv<=0||Math.floor(T*12)%2){const up=st=='play'&&en>.02&&(k.Space||k.ArrowUp||k.KeyW||hold);
      for(const s of[-1,1]){g.save();g.translate(x+s*20,CY);g.rotate(s*(-.5+Math.sin(T*(up?38:10))*.55));g.fillStyle='#ffe48a';g.strokeStyle=OUT;g.lineWidth=2.5;g.beginPath();g.ellipse(s*11,0,15,7,0,0,7);g.fill();g.stroke();g.restore()}
      chk(g,x,CY,54,'#F5C518',false,st=='play'?Math.sin(T*7)*.12:0)}
    /* HUD */
    for(let i=0;i<hp;i++)txt(g,'❤️',30+i*34,30,26);
    txt(g,Math.floor(m)+' m',930,30,30,'#fff','right');txt(g,'🌾 '+grain,930,66,20,'#ffe48a','right');txt(g,'rekord '+best+' m',930,94,15,'#e8d8c4','right');
    g.fillStyle='rgba(255,255,255,.25)';rr(g,20,52,140,14,7);g.fill();g.fillStyle='#9AD0F5';rr(g,20,52,Math.max(2,140*en),14,7);g.fill();txt(g,'skrzydła',90,80,14,'#fff');
    fx.forEach(f=>{f.t+=dt;g.globalAlpha=Math.max(0,1-f.t/1.2);txt(g,f.s,480,300-f.t*30,34,'#fff');g.globalAlpha=1});fx=fx.filter(f=>f.t<1.2);
    if(st=='menu')panel(g,'Spadający Kurczak 🪶',['Lecisz w dół starej wieży. Traf w luki między belkami!','Ruch: strzałki / A D, myszka albo palec','Machanie skrzydłami (spacja) zwalnia spadanie','Monetki za 100, 250, 500 i 1000 metrów'],'Kliknij albo naciśnij spację');
    if(st=='end')panel(g,'Bęc!',['Spadłeś '+Math.floor(m)+' m · ziarno: '+grain,'Rekord: '+best+' m'],'Kliknij, żeby spróbować jeszcze raz')});
}

/* ---------- Kosmiczny Kurnik: ziarnem w lisy w latajacych spodkach ---------- */
function kosmos(box,ctl){const c=mk(box),g=c.getContext('2d'),k=keys();pad(c,k,{b:[['Space','🌽']]});
  const GOAL=[3,6,10,15];
  let st='menu',T=0,dead=0,p={},B,me,hp,inv,wave,score,paid,E=[],S=[],D=[],P=[],fx=[],cool=0,power=0,gap=0,ptr=null,best=ST.get('kosmosB',0);
  const stars=Array.from({length:70},()=>({x:Math.random()*960,y:Math.random()*540,s:.5+Math.random()*2}));
  const cl=(v,a,b)=>v<a?a:v>b?b:v;
  function newWave(){wave++;E=[];gap=0;const hard=1+wave*.07;
    if(wave%5==0){E.push({kind:'boss',x:480,y:-90,r:62,hp:30+wave*4,max:30+wave*4,t:0,fire:1.5});fx.push({s:'Lis Kapitan!',t:0});return}
    const n=Math.min(12,4+wave),kind=['zyg','kolo','nur'][(wave-1)%3];
    for(let i=0;i<n;i++){const e={kind,i,n,r:26,hp:wave>6?2:1,t:-i*.35,x:-60,y:-60,fire:2+Math.random()*4/hard,side:i%2?1:-1,v:hard};E.push(e)}
    fx.push({s:'Fala '+wave,t:0})}
  function move(e,dt){e.t+=dt;if(e.kind=='boss'){e.y=Math.min(120,e.y+90*dt);e.x=480+Math.sin(e.t*.8)*330;return}
    if(e.t<0){e.x=-60;e.y=-60;return}
    if(e.kind=='zyg'){const u=e.t*150*e.v,w=1040,pass=Math.floor(u/w),q=u%w;const dir=(pass%2?-1:1)*e.side;e.x=dir>0?-40+q:1000-q;e.y=70+(pass%4)*55+Math.sin(e.t*3)*28}
    else if(e.kind=='kolo'){const a=e.i/e.n*6.283+e.t*.9*e.v,rad=Math.min(1,e.t/1.5);e.x=480+Math.cos(a)*300*rad+Math.sin(e.t*.4)*90;e.y=-60+rad*230+Math.sin(a)*95*rad}
    else{const hx=110+(e.i%6)*148,hy=80+Math.floor(e.i/6)*70,cyc=(e.t+e.i*.9)%6;const inY=Math.min(1,e.t/1.2);
      if(cyc<4.2){e.x=hx+Math.sin(e.t*1.7+e.i)*26;e.y=-60+(hy+60)*inY}else{const q=(cyc-4.2)/1.8,s=Math.sin(q*Math.PI);e.x=hx+(me.x-hx)*s*.8;e.y=hy+s*(330-hy)*inY}}}
  function start(){B=CKU('kosmos');me={x:480,y:470};hp=3+(B.kosmos_h?1:0);inv=0;wave=0;score=0;paid=-1;S=[];D=[];P=[];fx=[];cool=0;power=0;ptr=null;newWave();st='play';dead=0}
  function end(){st='end';dead=0;if(score>best){best=score;ST.set('kosmosB',best)}}
  function hurt(){if(inv>0)return;hp--;inv=1.6;power=0;fx.push({s:'Trafiony!',t:0});if(hp<=0)end()}
  function shoot(){const two=power>0||B.kosmos_s;cool=.24;
    if(two){S.push({x:me.x-12,y:me.y-30,vx:power>0?-90:0},{x:me.x+12,y:me.y-30,vx:power>0?90:0});if(power>0)S.push({x:me.x,y:me.y-38,vx:0})}else S.push({x:me.x,y:me.y-34,vx:0})}
  function step(dt){let dx=(k.ArrowRight||k.KeyD?1:0)-(k.ArrowLeft||k.KeyA?1:0),dy=(k.ArrowDown||k.KeyS?1:0)-(k.ArrowUp||k.KeyW?1:0),fire=!!(k.Space||ptr);
    if(AUTO(ctl)){fire=true;let tx=480,bd=1e9;for(const e of E)if(e.t>=0&&e.y>0){const d=Math.abs(e.x-me.x);if(d<bd){bd=d;tx=e.x}}
      for(const d of D)if(d.y>me.y-190&&d.y<me.y+20&&Math.abs(d.x-me.x)<55)tx=me.x+(d.x>me.x?-130:130)*(me.x<80||me.x>880?-1:1);
      const q=tx-me.x;me.x+=Math.sign(q)*Math.min(Math.abs(q),390*dt)}
    else if(dx||dy){me.x+=dx*430*dt;me.y+=dy*340*dt}else if(ptr){const ax=ptr.x-me.x,ay=ptr.y-40-me.y,l=Math.hypot(ax,ay),s=Math.min(l,620*dt);if(l>1){me.x+=ax/l*s;me.y+=ay/l*s}}
    me.x=cl(me.x,34,926);me.y=cl(me.y,300,500);
    cool-=dt;if(fire&&cool<=0)shoot();if(inv>0)inv-=dt;if(power>0)power-=dt;
    S.forEach(s=>{s.y-=640*dt;s.x+=s.vx*dt});
    for(const e of E){move(e,dt);if(e.t<0||e.y<-20)continue;
      e.fire-=dt;if(e.fire<=0){const boss=e.kind=='boss';e.fire=boss?Math.max(.55,1.3-wave*.03):(2.5+Math.random()*4)/e.v;
        const sp=170+wave*7;if(boss)for(const a of[-.35,0,.35])D.push({x:e.x,y:e.y+40,vx:Math.sin(a)*sp,vy:Math.cos(a)*sp});else if(e.y<330)D.push({x:e.x,y:e.y+18,vx:0,vy:sp})}
      for(const s of S)if(!s.hit&&Math.hypot(s.x-e.x,(s.y-e.y)*1.5)<e.r+8){s.hit=true;e.hp--;if(e.hp<=0){e.dead=true;score+=e.kind=='boss'?500:10*(wave>6?2:1);
          for(let i=0;i<10;i++)P.push({x:e.x,y:e.y,vx:(Math.random()-.5)*320,vy:(Math.random()-.5)*320,l:1});
          if(Math.random()<.07||e.kind=='boss')D.push({x:e.x,y:e.y,vx:0,vy:130,good:e.kind=='boss'?'life':'corn'});break}}
      if(!e.dead&&Math.hypot(e.x-me.x,e.y-me.y)<e.r+18)hurt()}
    D.forEach(d=>{d.x+=d.vx*dt;d.y+=d.vy*dt;if(Math.hypot(d.x-me.x,d.y-me.y)<(d.good?38:22)){d.hit=true;
      if(d.good=='corn'){power=8;fx.push({s:'Kolba! Potrójny strzał',t:0})}else if(d.good=='life'){hp++;fx.push({s:'+1 życie',t:0})}else hurt()}});
    S=S.filter(s=>!s.hit&&s.y>-20);D=D.filter(d=>!d.hit&&d.y<570);E=E.filter(e=>!e.dead);
    P.forEach(q=>{q.x+=q.vx*dt;q.y+=q.vy*dt;q.l-=dt*1.8});P=P.filter(q=>q.l>0);
    if(st=='play'&&!E.length){if(!gap){const t=GOAL.indexOf(wave);if(t>paid)paid=CKP('kosmos',t,paid,'Kosmiczny Kurnik: fala '+wave)}gap+=dt;if(gap>1.4)newWave()}}
  c.addEventListener('pointerdown',e=>{e.preventDefault();c.focus();if(st!='play'){if(st=='menu'||dead>.6)start();return}ptr=pt(c,e)});
  c.addEventListener('pointermove',e=>{if(st=='play'&&ptr)ptr=pt(c,e)});
  for(const ev of['pointerup','pointercancel','pointerleave'])c.addEventListener(ev,()=>{ptr=null});
  c._dbg=()=>({start,step,get st(){return st},get wave(){return wave},get hp(){return hp},get score(){return score},get E(){return E}});
  me={x:480,y:470};hp=3;inv=0;wave=0;score=0;
  function ufo(e){const s=e.r/26;g.save();g.translate(e.x,e.y);g.scale(s,s);g.lineWidth=3/s;g.strokeStyle=OUT;
    g.fillStyle='rgba(150,220,255,.45)';g.beginPath();g.arc(0,-4,23,Math.PI,0);g.fill();g.stroke();
    fox(g,0,-9,.3);g.lineWidth=3/s;g.strokeStyle=OUT;
    g.fillStyle=e.kind=='boss'?'#8b5cf6':e.hp>1?'#e5534b':'#aeb8c4';g.beginPath();g.ellipse(0,5,36,12,0,0,7);g.fill();g.stroke();
    for(let i=-1;i<=1;i++){g.fillStyle=Math.floor(T*5+i)%2?'#ffe48a':'#fff';g.beginPath();g.arc(i*19,7,3.5,0,7);g.fill()}g.restore()}
  run(c,k,dt=>{T+=dt;dead+=dt;
    if(AUTO(ctl)&&!ctl.started){ctl.started=1;start()}
    if(st=='play')step(dt);else if(dead>.6&&(edge(k,p,'Space')|edge(k,p,'Enter')))start();
    g.fillStyle='#141a3a';g.fillRect(0,0,960,540);
    g.fillStyle='#fff';stars.forEach(s=>{s.y=(s.y+s.s*22*dt)%540;g.globalAlpha=.3+s.s*.3;g.fillRect(s.x,s.y,s.s,s.s)});g.globalAlpha=1;
    E.forEach(e=>{if(e.t>=0)ufo(e)});
    const boss=E.find(e=>e.kind=='boss');if(boss){g.fillStyle='rgba(255,255,255,.25)';rr(g,330,14,300,14,7);g.fill();g.fillStyle='#e5534b';rr(g,330,14,Math.max(3,300*boss.hp/boss.max),14,7);g.fill()}
    g.lineWidth=2;g.strokeStyle=OUT;S.forEach(s=>{g.fillStyle='#ffd21e';g.beginPath();g.ellipse(s.x,s.y,5,9,0,0,7);g.fill();g.stroke()});
    D.forEach(d=>{if(d.good){txt(g,d.good=='life'?'❤️':'🌽',d.x,d.y,28)}else{g.fillStyle='#7be05a';g.beginPath();g.arc(d.x,d.y,8+Math.sin(T*14+d.x)*1.5,0,7);g.fill();g.stroke()}});
    P.forEach(q=>{g.globalAlpha=q.l;g.fillStyle=q.l>.5?'#ffd21e':'#e8741c';g.beginPath();g.arc(q.x,q.y,3+q.l*4,0,7);g.fill()});g.globalAlpha=1;
    if(st!='end'&&(inv<=0||Math.floor(T*12)%2)){
      g.fillStyle='#ff9d2e';g.beginPath();g.moveTo(me.x-12,me.y+24);g.lineTo(me.x,me.y+44+Math.sin(T*30)*6);g.lineTo(me.x+12,me.y+24);g.closePath();g.fill();
      chk(g,me.x,me.y-10,48,'#F5C518',false);
      g.fillStyle='#b07a3c';g.strokeStyle=OUT;g.lineWidth=3;g.beginPath();g.moveTo(me.x-34,me.y+4);g.quadraticCurveTo(me.x,me.y+44,me.x+34,me.y+4);g.closePath();g.fill();g.stroke();
      g.strokeStyle='#e0b46a';g.lineWidth=2;for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(me.x+i*11-6,me.y+10);g.lineTo(me.x+i*11+6,me.y+18);g.stroke()}}
    if(st!='menu'){for(let i=0;i<hp;i++)txt(g,'❤️',30+i*34,30,26);txt(g,''+score,930,30,28,'#fff','right');txt(g,'Fala '+wave+' · rekord '+best,930,60,15,'#c9d2ff','right')}
    fx.forEach(f=>{f.t+=dt;g.globalAlpha=Math.max(0,1-f.t/1.3);txt(g,f.s,480,240-f.t*24,38,'#fff');g.globalAlpha=1});fx=fx.filter(f=>f.t<1.3);
    if(st=='menu')panel(g,'Kosmiczny Kurnik 🚀',['Lisy w latających spodkach chcą porwać jajka!','Lot: strzałki / WASD albo przeciągnij palcem lub myszką','Strzelasz ziarnem: spacja albo trzymany palec','Monetki za obronione fale: 3, 6, 10 i 15'],'Kliknij albo naciśnij spację');
    if(st=='end')panel(g,'Lisy wygrały tę rundę',['Doleciałeś do fali '+wave+' · punkty: '+score,'Rekord: '+best],'Kliknij, żeby zagrać jeszcze raz')});
}

/* ---------- lista gier dla strony ---------- */
window.GRY=[
  {id:'lis',name:'Walnij lisa',built:1,run:walnij,pics:['img/gra-lis.jpg'],desc:'Lisy wyskakują z dziur w kurniku, a Ty je klepiesz! Masz 60 sekund. Seria trafień daje bonus, ale uważaj: za uderzenie kurczaka tracisz punkty.\n\nSterowanie: klik albo dotyk, a na klawiaturze Q W E · A S D · Z X C (każda litera to jedna dziura).'},
  {id:'proca',name:'Kurczak strzelec',built:1,run:proca,pics:['img/gra-proca.jpg'],desc:'Strzelaj jajkami z procy do wron na płocie! Z każdym poziomem wron jest więcej, a niektóre latają. Zostałe jajka dają bonus.\n\nSterowanie: przeciągnij do tyłu i puść (myszką albo palcem). Na klawiaturze strzałki celują, a spacja strzela.'},
  {id:'ucieczka',name:'Ucieczka przed lisem',built:1,run:ucieczka,pics:['img/gra-ucieczka.jpg'],desc:'Biegasz po podwórku, zbierasz ziarno i uciekasz przed lisami. Co 8 ziaren przychodzi nowy lis! Złota kukurydza na chwilę straszy lisy, a wtedy możesz je przegonić.\n\nSterowanie: strzałki albo WASD, a na telefonie przytrzymaj palec tam, gdzie kurczak ma biec.'},
  {id:'liga',name:'Kurza Liga',built:1,run:liga,pics:['img/gra-liga.jpg'],desc:'Sport kurczaków! Labirynt i dwie drużyny 5 na 5: Ty i 4 boty przeciwko 5 botom. Rzucasz bombami usypiającymi. Masz tylko 1 bombę: po rzucie musisz się wycofać przez swoją bramę na obręcz labiryntu i przebiec po znikających kafelkach do gniazda po nową.\n\nJak zaśniesz, oglądasz mecz, aż boty się rozstrzygną (można przyspieszyć). Wybierasz skórkę dla całej swojej drużyny, a rywale zawsze dostają inny kolor. Za każdy mecz dostajesz nową skórkę.\n\nSterowanie: strzałki/WASD i spacja, a na telefonie przyciski na ekranie.'},
  {id:'waz',name:'Ziarenko po ziarenku',built:1,run:waz,pics:['img/gra-waz.jpg'],desc:'Zbierasz ziarno, a za Tobą maszerują kolejne kurczaczki! Im dłuższy ogonek, tym trudniej. Nie możesz wpaść na płot ani na własny ogonek. Złote ziarno daje +3 i dwa kurczaczki naraz, a z każdym ziarnem marsz jest trochę szybszy.\n\nSterowanie: strzałki albo WASD, a na telefonie przesuń palcem w stronę, w którą ma skręcić kurczak.'},
  {id:'kurnik',name:'Obrona kurnika',built:1,run:kurnik,pics:['img/gra-kurnik.jpg'],desc:'Lisy idą ścieżką prosto do kurnika po jajka! Wybierz jedną z 3 map (Łąka, Las, Strumyk). Stawiasz zwykłe kury, a potem w menu ulepszeń wybierasz, w co je zmienić:\n\n• Kura ★★★ – coraz mocniejsze jajka\n• Kura lodowa – spowalnia lisy\n• Kura snajperka – strzela daleko i przebija zbroję\n• Kura bombowa – wybuchowe jajka\n• Kogut – przyspiesza kury obok\n• Złota kura – daje ziarno po każdej fali\n• Bank kur – produkuje ziarno w czasie fali (maks. 3 banki, nie wystarczą na całą obronę)\n\nDo tego stawiasz płoty (ulepszane w kamienny mur), które lisy muszą przegryźć, i strachy na wróble, które spowalniają lisy i straszą wrony.\n\nUważaj na szybkie lisy, lisy w zbroi, wrony, mamy lisów i wielkiego lisa co 5 fal. W razie kłopotów użyj deszczu jajek!\n\nSterowanie: myszka albo dotyk. Kliknij postawioną kurę, żeby otworzyć menu ulepszeń, sprzedać ją albo zmienić cel. Klawisze: 1–3 wybór (w menu ulepszeń 1–6), spacja = start fali, F = szybkość, R = deszcz jajek, U = ulepsz, X = sprzedaj.'},
  {id:'football',name:'Chicken Football',built:1,run:football,pics:['img/gra-football.jpg'],desc:'Piłka nożna kurczaków! Ty i Twój bramkarz kontra dwa boty. Mecz trwa 90 sekund.\n\nNajważniejsze: im dłużej biegniesz w jedną stronę, tym bardziej się rozpędzasz i tym mocniej kopiesz piłkę (pasek pod kurczakiem). Bieg w bok albo na ukos nie zabiera rozpędu – traci się go dopiero przy zawróceniu albo zatrzymaniu!\n\nSterowanie: strzałki albo WASD, a na telefonie przytrzymaj palec tam, gdzie kurczak ma biec.'},
  {id:'pingpong',name:'Chicken Ping Pong',built:1,run:pingpong,pics:['img/gra-pingpong.jpg'],desc:'Ping pong kurczaków! Odbijasz jajko deską, a bot po drugiej stronie stołu robi to samo. Pierwszy do 7 punktów wygrywa.\n\nIm dalej od środka deski trafisz jajko, tym ostrzejszy kąt odbicia. Każde odbicie przyspiesza jajko, więc wymiany robią się szalone. Masz 3 poziomy trudności (Łatwy, Normalny, Trudny) i zapisywany rekord najdłuższej wymiany.\n\nSterowanie: strzałki albo W S, a na telefonie lub myszką przesuwaj palec w górę i w dół.'},
  {id:'spada',name:'Spadający Kurczak',built:1,run:spada,pics:['img/gra-spada.jpg'],desc:'Kurczak wypadł z grzędy i leci w dół starej wieży! Traf w luki między belkami, zbieraj ziarno i machaj skrzydłami, żeby zwolnić. Im głębiej, tym szybciej.\n\nSterowanie: strzałki albo A D i spacja, a na telefonie przeciągaj palcem albo użyj joysticka i przycisku 🪶.'},
  {id:'kosmos',name:'Kosmiczny Kurnik',built:1,run:kosmos,pics:['img/gra-kosmos.jpg'],desc:'Kurczak w latającym gnieździe broni jajek przed lisami w spodkach! Strzelaj ziarnem, omijaj zielony glut i łap kolby kukurydzy. Co 5 fal nadlatuje Lis Kapitan.\n\nSterowanie: strzałki albo WASD i spacja, a na telefonie przeciągaj palcem (strzela sam).'}
];
})();
