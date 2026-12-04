/* Minigry Chicken Studio: Walnij lisa, Kurczak strzelec, Ucieczka przed lisem, Kurza Liga, Ziarenko po ziarenku, Obrona kurnika.
   Kazda gra rysuje sie na <canvas> 960x540 i sama sie sprzata, gdy canvas zniknie ze strony. */
(function(){
'use strict';
const OUT='#2b2118',FONT='Nunito,"Segoe UI",Arial,sans-serif';

/* ---------- wspolne ---------- */
const ST=(()=>{let s={};try{s=JSON.parse(localStorage.getItem('cpgry'))||{}}catch(e){}
  return{get:(k,d)=>s[k]===undefined?d:s[k],set:(k,v)=>{s[k]=v;try{localStorage.setItem('cpgry',JSON.stringify(s))}catch(e){}}}})();
const IMC={};
function cimg(col){let i=IMC[col];if(i)return i;const u=typeof chick=='function'?chick(col):'';i=new Image();i.src=u;
  if(typeof CH=='undefined'||CH[col]||u!==CH['#6BBF59']||col=='#6BBF59')IMC[col]=i;return i}
/* kurczak z obrazka (patrzy w lewo; right=true odwraca) */
function chk(g,x,y,h,col,right,rot,alpha){const i=cimg(col||'#F5C518');if(!i.complete||!i.naturalWidth)return;const w=h*i.naturalWidth/i.naturalHeight;
  g.save();g.translate(x,y);if(rot)g.rotate(rot);if(right)g.scale(-1,1);if(alpha!=null)g.globalAlpha=alpha;g.drawImage(i,-w/2,-h/2,w,h);g.restore()}
function mk(box){const c=document.createElement('canvas');c.width=960;c.height=540;c.tabIndex=0;
  c.style.cssText='width:100%;max-width:960px;aspect-ratio:16/9;height:auto;border:3px solid '+OUT+';border-radius:16px;background:#fff;display:block;touch-action:none;user-select:none;-webkit-user-select:none;outline:none;margin:0 auto';
  box.append(c);return c}
function pt(c,e){const r=c.getBoundingClientRect();return{x:(e.clientX-r.left)*960/r.width,y:(e.clientY-r.top)*540/r.height}}
function keys(){const k={},d=e=>{if(e.target.closest&&e.target.closest('input,textarea,select'))return;k[e.code]=1;if(/^Arrow|^Space$|^Enter$|^Key[WASDF]$/.test(e.code))e.preventDefault()},u=e=>{k[e.code]=0};
  addEventListener('keydown',d);addEventListener('keyup',u);k.off=()=>{removeEventListener('keydown',d);removeEventListener('keyup',u)};return k}
function run(c,k,f){let t0=performance.now();(function L(t){if(!c.isConnected){k.off();return}const dt=Math.min(.05,Math.max(0,(t-t0)/1000));t0=t;f(dt);requestAnimationFrame(L)})(t0)}
function txt(g,s,x,y,sz,col,al){g.font='900 '+(sz||28)+'px '+FONT;g.textAlign=al||'center';g.textBaseline='middle';g.fillStyle=col||OUT;g.fillText(s,x,y)}
function rr(g,x,y,w,h,r){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h)}
function panel(g,t,ls,f){const h=150+ls.length*38,y=270-h/2;g.fillStyle='rgba(255,255,255,.94)';rr(g,150,y,660,h,24);g.fill();g.lineWidth=4;g.strokeStyle=OUT;g.stroke();
  txt(g,t,480,y+46,40);ls.forEach((s,i)=>txt(g,s,480,y+98+i*38,21,'#3a2c20'));if(f)txt(g,f,480,y+h-32,20,'#7b5cf0')}
function edge(k,p,code){const v=!!k[code],r=v&&!p[code];p[code]=v;return r}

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
function foxBody(g,x,y,s,right,scared,ph){const col=scared?'#9db8ff':'#E8741C';g.save();g.translate(x,y);g.scale(right?-s:s,s);g.lineWidth=3;g.strokeStyle=OUT;g.lineJoin='round';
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
function walnij(box){
  const c=mk(box),g=c.getContext('2d'),k=keys(),p={},KS=['KeyQ','KeyW','KeyE','KeyA','KeyS','KeyD','KeyZ','KeyX','KeyC'],KL='QWEASDZXC';
  const H=[];for(let r=0;r<3;r++)for(let q=0;q<3;q++)H.push({x:250+q*230,y:228+r*118,who:null,up:0,t:0,hit:0,dir:0,stay:1,col:'#F5C518'});
  let st='start',time=60,score=0,best=ST.get('lis',0),combo=0,spawn=0,fx=[],rec=false,T=0;
  const start=()=>{st='play';time=60;score=0;combo=0;spawn=.6;rec=false;fx=[];H.forEach(h=>{h.who=null;h.up=0;h.dir=0})};
  function whack(h){if(!h.who||h.hit||h.up<.35)return 0;h.hit=1;h.dir=-1;h.t=0;
    if(h.who=='fox'){combo++;const v=10+Math.min(combo-1,5)*2;score+=v;fx.push({x:h.x,y:h.y-120,s:'+'+v+(combo>2?'  seria x'+combo:''),t:0,c:'#1f9d55'})}
    else{combo=0;score=Math.max(0,score-15);fx.push({x:h.x,y:h.y-120,s:'Au! -15',t:0,c:'#d9534f'})}return 1}
  c.addEventListener('pointerdown',e=>{e.preventDefault();c.focus();if(st!='play'){start();return}const q=pt(c,e);
    for(const h of H)if(Math.abs(q.x-h.x)<78&&q.y<h.y+30&&q.y>h.y-135&&whack(h))return});
  c._dbg=()=>({H});
  run(c,k,dt=>{T+=dt;
    if(st!='play'&&(edge(k,p,'Space')|edge(k,p,'Enter')))start();
    if(st=='play'){
      KS.forEach((q,i)=>{if(edge(k,p,q))whack(H[i])});
      time-=dt;const L=Math.min(1,Math.max(0,1-time/60));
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
function proca(box){
  const c=mk(box),g=c.getContext('2d'),k=keys(),p={},A={x:172,y:368},GR=470,GV=760,PW=6.2,MAXP=140;
  let st='start',lvl=1,score=0,best=ST.get('proca',0),eggs=0,crows=[],shots=[],splats=[],fx=[],drag=null,aim={a:-.75,p:.75},msg=0,rec=false,kb=false,T=0,clr=0;
  function level(n){lvl=n;eggs=Math.max(6,11-Math.floor(n/2));crows=[];shots=[];splats=[];msg=1.6;clr=0;
    const gr=Math.min(2+n,6),fl=Math.min(Math.max(0,n-1),4);
    for(let i=0;i<gr;i++)crows.push({x:570+i*62+Math.random()*10,y:(n>3&&i%2)?246:316,tall:n>3&&i%2,fly:0,al:1,ph:Math.random()*6});
    for(let i=0;i<fl;i++)crows.push({x:540+Math.random()*360,y:90+Math.random()*120,vx:(Math.random()<.5?-1:1)*(60+n*10),fly:1,al:1,ph:Math.random()*6})}
  function begin(){score=0;rec=false;st='play';level(1)}
  function pullVec(){if(drag){let dx=drag.x-drag.sx,dy=drag.y-drag.sy;const l=Math.hypot(dx,dy);if(l>MAXP){dx*=MAXP/l;dy*=MAXP/l}return{dx,dy}}
    if(kb)return{dx:-Math.cos(aim.a)*aim.p*MAXP,dy:-Math.sin(aim.a)*aim.p*MAXP};return null}
  function shoot(v){if(st!='play'||eggs<=0||clr)return;if(Math.hypot(v.dx,v.dy)<18)return;eggs--;shots.push({x:A.x,y:A.y,vx:-v.dx*PW,vy:-v.dy*PW,r:0})}
  c.addEventListener('pointerdown',e=>{e.preventDefault();c.focus();if(st!='play'){begin();return}const q=pt(c,e);drag={sx:q.x,sy:q.y,x:q.x,y:q.y};kb=false;c.setPointerCapture(e.pointerId)});
  c.addEventListener('pointermove',e=>{if(!drag)return;const q=pt(c,e);drag.x=q.x;drag.y=q.y});
  const up=()=>{if(!drag)return;const v=pullVec();drag=null;if(v)shoot(v)};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',()=>drag=null);
  run(c,k,dt=>{T+=dt;
    if(st!='play'&&(edge(k,p,'Space')|edge(k,p,'Enter')))begin();
    if(st=='play'){
      if(k.ArrowUp||k.KeyW){aim.a=Math.max(-1.45,aim.a-dt*1.2);kb=true}if(k.ArrowDown||k.KeyS){aim.a=Math.min(.25,aim.a+dt*1.2);kb=true}
      if(k.ArrowRight||k.KeyD){aim.p=Math.min(1,aim.p+dt*.8);kb=true}if(k.ArrowLeft||k.KeyA){aim.p=Math.max(.2,aim.p-dt*.8);kb=true}
      if(edge(k,p,'Space')){kb=true;shoot(pullVec())}
      shots.forEach(s=>{s.vy+=GV*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.r+=dt*9;
        for(const cr of crows)if(cr.al&&Math.hypot(cr.x-s.x,cr.y-s.y)<30){cr.al=0;cr.vy=-140;cr.vx=s.vx*.15;cr.rot=0;const v=(cr.fly?20:10)*lvl;score+=v;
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
function ucieczka(box){
  const c=mk(box),g=c.getContext('2d'),k=keys(),p={},X0=40,X1=920,Y0=80,Y1=500;
  let st='start',P,F=[],grains=[],hay=[],gold=null,goldT=0,scare=0,score=0,best=ST.get('ucieczka',0),T=0,rec=false,tp=null,fx=[],ph=0;
  const free=(x,y,r)=>x>X0+r&&x<X1-r&&y>Y0+r&&y<Y1-r&&!hay.some(h=>Math.hypot(h.x-x,h.y-y)<h.r+r+6);
  function spot(){for(let i=0;i<200;i++){const x=X0+30+Math.random()*(X1-X0-60),y=Y0+30+Math.random()*(Y1-Y0-60);if(free(x,y,14)&&Math.hypot(x-P.x,y-P.y)>110)return{x,y,t:Math.random()*6}}return{x:480,y:290,t:0}}
  function addFox(){const cs=[[X0+30,Y0+30],[X1-30,Y0+30],[X0+30,Y1-30],[X1-30,Y1-30]].sort((a,b)=>Math.hypot(b[0]-P.x,b[1]-P.y)-Math.hypot(a[0]-P.x,a[1]-P.y));
    F.push({x:cs[0][0],y:cs[0][1],r:22,wait:1.3,right:false,home:{x:cs[0][0],y:cs[0][1]}})}
  function reset(){P={x:480,y:290,r:20,right:false};F=[];fx=[];score=0;T=0;scare=0;gold=null;goldT=12;rec=false;hay=[];
    let n=0;while(hay.length<6&&n++<400){const h={x:X0+80+Math.random()*(X1-X0-160),y:Y0+60+Math.random()*(Y1-Y0-120),r:30+Math.random()*12};
      if(Math.hypot(h.x-P.x,h.y-P.y)<130||hay.some(o=>Math.hypot(o.x-h.x,o.y-h.y)<o.r+h.r+60))continue;hay.push(h)}
    grains=[];for(let i=0;i<4;i++)grains.push(spot());addFox();st='play'}
  function push(o){o.x=Math.min(X1-o.r,Math.max(X0+o.r,o.x));o.y=Math.min(Y1-o.r,Math.max(Y0+o.r,o.y));
    for(const h of hay){const d=Math.hypot(o.x-h.x,o.y-h.y),m=h.r+o.r;if(d<m&&d>0){o.x=h.x+(o.x-h.x)/d*m;o.y=h.y+(o.y-h.y)/d*m}}}
  c.addEventListener('pointerdown',e=>{e.preventDefault();c.focus();if(st!='play'){reset();return}tp=pt(c,e);c.setPointerCapture(e.pointerId)});
  c.addEventListener('pointermove',e=>{if(tp)tp=pt(c,e)});c.addEventListener('pointerup',()=>tp=null);c.addEventListener('pointercancel',()=>tp=null);
  c._dbg=()=>({P,F,addFox,set:(o)=>{if(o.score!=null)score=o.score;if(o.scare!=null)scare=o.scare;if(o.gold)gold=o.gold}});
  run(c,k,dt=>{T+=dt;
    if(st!='play'&&(edge(k,p,'Space')|edge(k,p,'Enter')))reset();
    if(st=='play'){
      let vx=(k.ArrowRight||k.KeyD?1:0)-(k.ArrowLeft||k.KeyA?1:0),vy=(k.ArrowDown||k.KeyS?1:0)-(k.ArrowUp||k.KeyW?1:0);
      if(!vx&&!vy&&tp){const dx=tp.x-P.x,dy=tp.y-P.y,l=Math.hypot(dx,dy);if(l>8){vx=dx/l;vy=dy/l}}
      const l=Math.hypot(vx,vy);if(l){P.x+=vx/l*245*dt;P.y+=vy/l*245*dt;if(vx)P.right=vx>0;ph+=dt*14}push(P);
      scare=Math.max(0,scare-dt);
      const fs=Math.min(212,132+score*3);
      F.forEach(f=>{if(f.wait>0){f.wait-=dt;return}let dx=P.x-f.x,dy=P.y-f.y,d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;if(scare){dx=-dx;dy=-dy}
        for(const h of hay){const hx=f.x-h.x,hy=f.y-h.y,hd=Math.hypot(hx,hy);if(hd<h.r+f.r+34){const w=(h.r+f.r+34-hd)/34;dx+=hx/hd*w*1.2-hy/hd*w*.8;dy+=hy/hd*w*1.2+hx/hd*w*.8}}
        for(const o of F)if(o!==f){const ox=f.x-o.x,oy=f.y-o.y,od=Math.hypot(ox,oy);if(od<60&&od>0){dx+=ox/od*.6;dy+=oy/od*.6}}
        const q=Math.hypot(dx,dy)||1,s=fs*(scare?.75:1);f.x+=dx/q*s*dt;f.y+=dy/q*s*dt;f.right=dx>0;push(f);
        if(Math.hypot(P.x-f.x,P.y-f.y)<P.r+f.r-6){if(scare){f.x=f.home.x;f.y=f.home.y;f.wait=2.5;score+=5;fx.push({x:P.x,y:P.y-40,s:'Lis przegoniony! +5',t:0})}
          else{st='end';if(score>best){best=score;rec=true;ST.set('ucieczka',best)}}}});
      grains.forEach((q,i)=>{if(Math.hypot(P.x-q.x,P.y-q.y)<P.r+14){score++;grains[i]=spot();fx.push({x:q.x,y:q.y-20,s:'+1',t:0});if(score%8==0&&F.length<6){addFox();fx.push({x:480,y:120,s:'Nowy lis!',t:0})}}});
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
function liga(box){
  const c=mk(box),g=c.getContext('2d'),k=keys(),p={},C=32,R=18,TS=30,TEAM=['#3b82f6','#ef4444'],TN=['Niebiescy','Czerwoni'];
  let own=ST.get('ligaSkins',['#F5C518']),skin=ST.get('ligaSkin','#F5C518'),stats=ST.get('ligaStats',{w:0,l:0,d:0,z:0});if(!own.includes(skin))skin=own[0];
  let st='menu',Gd=[],TI=[],TRK=[],ents=[],bombs=[],booms=[],fx=[],time=0,clock=0,spd=1,res=null,newSkin=null,touch=false,pads={},T=0,cd=0,bg=null,me=null;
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
  function mkE(team,r,c,isP){return{team,x:c+.5,y:r+.5,dir:[team?-1:1,0],bomb:1,sleep:0,isP,path:[],plan:Math.random()*.4,mode:'',fall:0,stuck:0,lx:0,ly:0,col:isP?skin:(team?'#E5534B':'#F5C518'),wob:Math.random()*6,walk:0}}
  function newMatch(){build();ents=[];[4,6,8,10,12].forEach((r,i)=>{ents.push(mkE(0,r,3,i==2));ents.push(mkE(1,r,28,false))});me=ents.find(e=>e.isP);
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
    if(!e.isP){let ok=true;if(permSafe(i)){let s=j;while(s!=target&&!permSafe(s))s+=dir;for(let m=j;m!=s+dir&&ok;m+=dir){const d=Math.abs(m-i);for(let tt=(d-.8)/sp;tt<=(d+.8)/sp+.2;tt+=.04)if(tst(m,clock+Math.max(0,tt))==2){ok=false;break}}}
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
  function player(e,dt){const sp=4.3;let dx=(k.ArrowRight||k.KeyD?1:0)-(k.ArrowLeft||k.KeyA?1:0),dy=(k.ArrowDown||k.KeyS?1:0)-(k.ArrowUp||k.KeyW?1:0);
    if(!dx&&!dy&&touch){const d=padDir();if(d){dx=d[0];dy=d[1]}}
    if(dx&&dy){if(e.dir[0])dx=0;else dy=0}
    if(dx)move(e,dx,0,sp*dt);else if(dy)move(e,0,dy,sp*dt);
    if(edge(k,p,'Space'))throwB(e);
    const[r,c]=cellOf(e),ti=TI[r]&&TI[r][c];if(ti&&ti.t==e.team&&!e.bomb&&Math.abs(ti.i-TRK[ti.t].nest)<=1){e.bomb=1;fx.push({x:e.x,y:e.y-1,s:'Masz bombę! 💣',t:0})}}
  function step(dt){clock+=dt;time-=dt;
    ents.forEach(e=>{if(e.sleep)return;
      if(e.fall>0){e.fall-=dt;if(e.fall<=0){const ti=e.ftrack,t=TRK[ti.t],q=ti.i<t.cells.length/2?0:t.cells.length-1;e.x=t.cells[q][1]+.5;e.y=t.cells[q][0]+.5;e.path=[]}return}
      e.isP?player(e,dt):bot(e,dt);
      const ox=e.x,oy=e.y;if(Math.abs(ox-e.lx)+Math.abs(oy-e.ly)<.001){e.stuck+=dt;if(e.stuck>.8&&!e.isP){e.path=[];e.plan=0;e.stuck=0}}else e.stuck=0;e.lx=ox;e.ly=oy;
      const[r,c]=cellOf(e),ti=TI[r]&&TI[r][c];if(ti&&tst(ti.i,clock)==2){e.fall=.7;e.ftrack=ti;fx.push({x:e.x,y:e.y-.6,s:'Plusk!',t:0})}});
    bombs.forEach(b=>{if(b.ft<b.fly){b.ft+=dt;return}b.fuse-=dt;if(b.fuse<=0){b.dead=1;booms.push({team:b.team,own:b.own,cells:blast(b.r,b.c),t:.55})}});
    bombs=bombs.filter(b=>!b.dead);
    booms.forEach(b=>{b.t-=dt;const s=new Set(b.cells.map(([r,c])=>key(r,c)));ents.forEach(e=>{if(e.team==b.team||e.sleep||e.fall)return;const[r,c]=cellOf(e);
      if(s.has(key(r,c))){e.sleep=1;fx.push({x:e.x,y:e.y-.8,s:'Zzz',t:0});if(b.own&&b.own.isP)stats.z++}})});
    booms=booms.filter(b=>b.t>0);
    const a0=ents.filter(e=>!e.team&&!e.sleep).length,a1=ents.filter(e=>e.team&&!e.sleep).length;
    if(!a0||!a1||time<=0){time=Math.max(0,time);const w=a0>a1?1:a0<a1?-1:0;finish(w,a0,a1)}}
  function finish(w,a0,a1){st='end';res={w,a0,a1};if(w>0)stats.w++;else if(w<0)stats.l++;else stats.d++;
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
    txt(g,'◀',335,245,40,'#7b5cf0');txt(g,'▶',625,245,40,'#7b5cf0');chk(g,480,236,110,skin,false);
    const nm=(SKINS.find(s=>s[0]==skin)||['','Kurczak'])[1];txt(g,'Skórka: '+nm+'  ('+own.length+'/'+SKINS.length+')',480,318,20);
    txt(g,'Masz 1 bombę. Po rzucie wróć przez swoją bramę na obręcz labiryntu,',480,348,15,'#3a2c20');
    txt(g,'przebiegnij po znikających kafelkach do gniazda i weź nową. Każdy mecz = nowa skórka!',480,368,15,'#3a2c20');
    g.fillStyle='#7b5cf0';rr(g,370,384,220,62,16);g.fill();g.stroke();txt(g,'GRAJ',480,416,32,'#fff');
    txt(g,'Sterowanie: strzałki/WASD + SPACJA (na telefonie przyciski na ekranie) · ◀ ▶ zmienia skórkę',480,470,14,'#5b4a3a');
    txt(g,'Wygrane: '+stats.w+' · Przegrane: '+stats.l+' · Remisy: '+stats.d+' · Uśpieni przez ciebie: '+stats.z,480,496,15,'#5b4a3a')}
  c._dbg=()=>({ents,bombs,booms,time,st,Gd,TRK,clock,me});
  run(c,k,dt=>{T+=dt;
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
function waz(box){
  const c=mk(box),g=c.getContext('2d'),k=keys(),p={},CS=40,NC=22,NR=11,X0=40,Y0=84,COLS=['#F28C28','#6BBF59','#5aa9e6','#e85d75','#9b6bd6','#F5C518'];
  let st='start',S=[],dir={x:1,y:0},q=[],acc=0,score=0,best=ST.get('waz',0),rec=false,grain=null,gold=null,goldT=0,T=0,fx=[],sw=null,dead=0;
  const cx=x=>X0+x*CS+CS/2,cy=y=>Y0+y*CS+CS/2;COLS.forEach(cimg);
  const busy=(x,y)=>S.some(s=>s.x==x&&s.y==y)||(grain&&grain.x==x&&grain.y==y)||(gold&&gold.x==x&&gold.y==y);
  function spot(){const f=[];for(let x=0;x<NC;x++)for(let y=0;y<NR;y++)if(!busy(x,y))f.push({x,y,t:Math.random()*6});return f.length?f[Math.random()*f.length|0]:null}
  function reset(){S=[];for(let i=0;i<3;i++)S.push({x:6-i,y:5,px:5-i,py:5,r:true,c:i?COLS[(i-1)%COLS.length]:'#F5C518'});
    dir={x:1,y:0};q=[];acc=0;score=0;rec=false;fx=[];gold=null;goldT=10;grain=null;grain=spot();st='play'}
  function turn(x,y){const l=q.length?q[q.length-1]:dir;if(q.length<3&&!(x==l.x&&y==l.y)&&!(x==-l.x&&y==-l.y))q.push({x,y})}
  const speed=()=>Math.max(.075,.16-score*.0025);
  function step(){if(q.length)dir=q.shift();const h=S[0],nx=h.x+dir.x,ny=h.y+dir.y;
    const eat=grain&&nx==grain.x&&ny==grain.y,eg=gold&&nx==gold.x&&ny==gold.y,grow=eat||eg;
    if(nx<0||ny<0||nx>=NC||ny>=NR||S.some((s,i)=>(i<S.length-1||grow)&&s.x==nx&&s.y==ny)){
      st='end';dead=0;S.forEach(s=>{s.px=s.x;s.py=s.y});if(score>best){best=score;rec=true;ST.set('waz',best)}return}
    const t=S[S.length-1],tail={x:t.x,y:t.y,px:t.x,py:t.y,r:t.r};
    for(let i=S.length-1;i>0;i--){const s=S[i],o=S[i-1];s.px=s.x;s.py=s.y;s.x=o.x;s.y=o.y;if(s.x!=s.px)s.r=s.x>s.px}
    h.px=h.x;h.py=h.y;h.x=nx;h.y=ny;if(dir.x)h.r=dir.x>0;
    if(grow){S.push({...tail,c:COLS[(S.length-1)%COLS.length]});
      if(eat){score++;fx.push({x:cx(nx),y:cy(ny)-28,s:'+1',t:0});grain=spot()}
      else{score+=3;S.push({...tail,c:COLS[(S.length-1)%COLS.length]});fx.push({x:cx(nx),y:cy(ny)-28,s:'Złote ziarno! +3',t:0});gold=null;goldT=12+Math.random()*8}}}
  c.addEventListener('pointerdown',e=>{e.preventDefault();c.focus();if(st!='play'){if(st=='start'||dead>.6)reset();return}sw=pt(c,e)});
  c.addEventListener('pointerup',e=>{if(!sw||st!='play')return;const b=pt(c,e),dx=b.x-sw.x,dy=b.y-sw.y;sw=null;
    if(Math.hypot(dx,dy)>24){if(Math.abs(dx)>Math.abs(dy))turn(Math.sign(dx),0);else turn(0,Math.sign(dy));return}
    const l=q.length?q[q.length-1]:dir,h=S[0];if(l.x)turn(0,b.y<cy(h.y)?-1:1);else turn(b.x<cx(h.x)?-1:1,0)});
  c.addEventListener('pointercancel',()=>sw=null);
  c._dbg=()=>({S,dir,step,turn,get st(){return st},set:o=>{if(o.score!=null)score=o.score;if(o.grain)grain=o.grain;if(o.gold)gold=o.gold}});
  run(c,k,dt=>{T+=dt;dead+=dt;
    if(st!='play'&&(edge(k,p,'Space')|edge(k,p,'Enter'))&&(st=='start'||dead>.6))reset();
    if(st=='play'){
      if(edge(k,p,'ArrowUp')|edge(k,p,'KeyW'))turn(0,-1);if(edge(k,p,'ArrowDown')|edge(k,p,'KeyS'))turn(0,1);
      if(edge(k,p,'ArrowLeft')|edge(k,p,'KeyA'))turn(-1,0);if(edge(k,p,'ArrowRight')|edge(k,p,'KeyD'))turn(1,0);
      acc+=dt;let sp=speed();while(acc>=sp&&st=='play'){acc-=sp;step();sp=speed()}
      goldT-=dt;if(!gold&&goldT<=0){gold=spot();if(gold)gold.life=6}
      if(gold){gold.life-=dt;if(gold.life<=0){gold=null;goldT=12+Math.random()*8}}}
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
function kurnik(box){
  const c=mk(box),g=c.getContext('2d'),k=keys(),p={},CS=40,NC=24,NR=12,Y0=60;
  const WP=[[-1,2],[4,2],[4,9],[10,9],[10,2],[16,2],[16,9],[20,9],[20,5],[22,5]];
  const PX=WP.map(([x,y])=>({x:x*CS+20,y:Y0+y*CS+20})),PC={};let END=0;
  for(let i=0;i<WP.length-1;i++){let[x,y]=WP[i];const[bx,by]=WP[i+1],sx=Math.sign(bx-x),sy=Math.sign(by-y);while(x!=bx||y!=by){if(x>=0)PC[x+','+y]=END;x+=sx;y+=sy;END+=CS}}
  function at(d){for(let i=0;i<PX.length-1;i++){const a=PX[i],b=PX[i+1],l=Math.hypot(b.x-a.x,b.y-a.y);
    if(d<=l||i==PX.length-2){const t=Math.max(0,Math.min(1,d/l));return{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,dx:Math.sign(b.x-a.x)}}d-=l}}
  const TOOLS=[{id:'kura',n:'Kura',cost:50},{id:'plot',n:'Płot',cost:20},{id:'strach',n:'Strach',cost:40}];
  const KL=[{r:125,rate:.85,dmg:1},{r:150,rate:.6,dmg:1.6},{r:175,rate:.42,dmg:2.4}],UP=[60,110],KCOL=['#F5C518','#F28C28','#e85d75'],SR=100;
  const BT=[...TOOLS.map((t,i)=>({...t,x:396+i*104,w:98})),{id:'spd',x:710,w:66},{id:'go',x:784,w:168}];
  let st='start',tw={},F=[],E=[],Q=[],fx=[],money=150,lives=10,wave=0,spawnT=0,tool='kura',hv=null,spd=1,T=0,best=ST.get('kurnik',0),rec=false,dead=0;
  const kurC=(x,y)=>x>=22&&y>=3&&y<=7;KCOL.forEach(cimg);
  function reset(){tw={};F=[];E=[];Q=[];fx=[];money=150;lives=10;wave=0;spd=1;rec=false;st='build'}
  function mkWave(n){const hp=3*Math.pow(1.22,n-1),L=[];for(let i=0;i<4+n*2;i++)L.push({k:'n',hp,sp:50,rw:5,s:.6,dmg:1,gap:.9});
    if(n>=3)for(let i=0;i<=n/2;i++)L.splice(1+Math.random()*L.length|0,0,{k:'f',hp:hp*.55,sp:96,rw:5,s:.5,dmg:1,gap:.55});
    if(n%5==0)for(let i=0;i<n/5;i++)L.push({k:'b',hp:hp*9,sp:32,rw:35,s:.9,dmg:3,gap:1.6});return L}
  const say=(x,y,s,col,big)=>fx.push({x,y,s,t:0,c:col,big});
  function startWave(){if(st!='build')return;wave++;Q=mkWave(wave);spawnT=0;st='wave';say(480,300,'Fala '+wave+'!'+(wave%5==0?' Uwaga, wielki lis!':''),'#7b5cf0',1)}
  function cellAt(q){const x=Math.floor(q.x/CS),y=Math.floor((q.y-Y0)/CS);return q.y>=Y0&&x>=0&&x<NC&&y>=0&&y<NR?{x,y}:null}
  function canPlace(tl,x,y){const key=x+','+y;if(tw[key]||kurC(x,y))return false;const onP=key in PC;
    if(tl=='plot')return onP&&x>=1&&!F.some(f=>Math.abs(f.d-PC[key])<34);return!onP}
  function click(q){
    if(st=='start'){reset();return}if(st=='end'){if(dead>.6)reset();return}
    if(q.y<Y0){for(const b of BT)if(q.x>=b.x&&q.x<=b.x+b.w){if(b.id=='go')startWave();else if(b.id=='spd')spd=spd==1?2:1;else tool=b.id}return}
    const ce=cellAt(q);if(!ce)return;const key=ce.x+','+ce.y,t=tw[key];
    if(t){if(t.t=='kura'){if(t.lv>=3)say(t.cx,t.cy-34,'Najwyższy poziom!','#7b5cf0');
        else if(money>=UP[t.lv-1]){money-=UP[t.lv-1];t.lv++;say(t.cx,t.cy-34,'Ulepszona! Poziom '+t.lv,'#1f6f3a')}
        else say(t.cx,t.cy-34,'Ulepszenie: '+UP[t.lv-1]+' ziarna','#d9534f')}return}
    const tl=TOOLS.find(o=>o.id==tool);
    if(!canPlace(tool,ce.x,ce.y)){say(q.x,q.y-24,tool=='plot'?'Płot stawiasz na ścieżce':'Tu nie można postawić','#d9534f');return}
    if(money<tl.cost){say(q.x,q.y-24,'Za mało ziarna','#d9534f');return}
    money-=tl.cost;tw[key]={t:tool,x:ce.x,y:ce.y,cx:ce.x*CS+20,cy:Y0+ce.y*CS+20,lv:1,cd:0,hp:8,max:8,d:PC[key],face:true,ph:Math.random()*6}}
  c.addEventListener('pointerdown',e=>{e.preventDefault();c.focus();hv=pt(c,e);click(hv)});
  c.addEventListener('pointermove',e=>{hv=pt(c,e)});c.addEventListener('pointerleave',()=>hv=null);
  function step(dt){
    if(st=='wave'){spawnT-=dt;if(Q.length&&spawnT<=0){const o=Q.shift();F.push({...o,max:o.hp,d:-20,x:-20,y:PX[0].y,r:true,ph:0});spawnT=o.gap}}
    const L=Object.values(tw);F.sort((a,b)=>b.d-a.d);let lim=1e9;
    for(const f of F){let sl=1;for(const t of L)if(t.t=='strach'&&Math.hypot(t.cx-f.x,t.cy-f.y)<SR)sl=f.k=='b'?.65:.45;f.slow=sl<1;
      let bl=null;for(const t of L)if(t.t=='plot'&&t.hp>0&&t.d>f.d&&t.d-f.d<30&&(!bl||t.d<bl.d))bl=t;
      if(bl){bl.hp-=dt*f.dmg;f.ph+=dt*8;f.bite=1;if(bl.hp<=0){delete tw[bl.x+','+bl.y];say(bl.cx,bl.cy-24,'Płot przegryziony!','#d9534f')}}
      else{const nd=Math.max(f.d,Math.min(f.d+f.sp*sl*dt,lim));f.ph+=(nd-f.d)*.25;f.d=nd;f.bite=0}
      lim=(bl||f.d>=lim-.01)?f.d-26:1e9;
      const q=at(f.d);f.x=q.x;f.y=q.y;if(q.dx)f.r=q.dx>0;
      if(f.d>=END-22&&!f.dead){f.dead=1;lives=Math.max(0,lives-f.dmg);say(905,150,'-'+f.dmg+' jajk'+(f.dmg>1?'a':'o')+'!','#d9534f')}}
    for(const t of L)if(t.t=='kura'){t.cd-=dt;const K=KL[t.lv-1];if(t.cd<=0){let tg=null;
      for(const f of F)if(!f.dead&&f.d>0&&Math.hypot(f.x-t.cx,f.y-t.cy)<K.r&&(!tg||f.d>tg.d))tg=f;
      if(tg){E.push({x:t.cx,y:t.cy-14,tg,dmg:K.dmg,tx:tg.x,ty:tg.y,rot:0});t.cd=K.rate;t.face=tg.x>t.cx}}}
    for(const e of E){if(!e.tg.dead){e.tx=e.tg.x;e.ty=e.tg.y-6}const dx=e.tx-e.x,dy=e.ty-e.y,l=Math.hypot(dx,dy),s=560*dt;e.rot+=dt*12;
      if(l<=s+8){e.done=1;if(!e.tg.dead){e.tg.hp-=e.dmg;if(e.tg.hp<=0){e.tg.dead=1;money+=e.tg.rw;say(e.tg.x,e.tg.y-30,'+'+e.tg.rw+' ziarna','#1f6f3a')}}}
      else{e.x+=dx/l*s;e.y+=dy/l*s}}
    E=E.filter(e=>!e.done);F=F.filter(f=>!f.dead);
    if(lives<=0&&st!='end'){st='end';dead=0;return}
    if(st=='wave'&&!Q.length&&!F.length){st='build';const b=15+wave*3;money+=b;say(480,300,'Fala '+wave+' przetrwana! +'+b+' ziarna','#1f6f3a',1);
      if(wave>best){best=wave;rec=true;ST.set('kurnik',best)}}}
  function ring(x,y,r){g.fillStyle='rgba(255,255,255,.2)';g.strokeStyle='rgba(43,33,24,.45)';g.lineWidth=2;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke()}
  function icon(id,x,y){if(id=='kura')chk(g,x,y,34,'#F5C518',true);else if(id=='plot')fence(g,x,y+2,.7);else scarecrow(g,x,y+6,.62,0)}
  function draw(dt){
    g.fillStyle='#8fd16a';g.fillRect(0,0,960,540);g.fillStyle='#7fc35b';for(let i=0;i<60;i++){g.beginPath();g.ellipse((i*163)%960,Y0+(i*97)%480,18,7,0,0,7);g.fill()}
    g.lineCap='round';g.lineJoin='round';g.beginPath();PX.forEach((q,i)=>i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));g.strokeStyle='#8a6334';g.lineWidth=40;g.stroke();g.strokeStyle='#d6ab6a';g.lineWidth=32;g.stroke();g.lineCap='butt';
    /* kurnik */
    g.lineWidth=3;g.strokeStyle=OUT;g.fillStyle='#c0392b';rr(g,884,200,72,150,6);g.fill();g.stroke();
    g.fillStyle='#8e2a20';g.beginPath();g.moveTo(872,208);g.lineTo(920,158);g.lineTo(968,208);g.closePath();g.fill();g.stroke();
    g.fillStyle='#fff7e6';g.beginPath();g.arc(920,186,9,0,7);g.fill();g.stroke();
    g.fillStyle='#4a2410';rr(g,880,258,28,44,6);g.fill();g.stroke();
    g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(918,232);g.lineTo(946,232);g.moveTo(918,320);g.lineTo(946,320);g.stroke();
    g.fillStyle='#a0703c';g.strokeStyle=OUT;g.beginPath();g.ellipse(920,398,40,13,0,0,7);g.fill();g.stroke();
    for(let i=0;i<lives;i++)egg(g,892+(i%5)*14,392-(i/5|0)*12,.5);
    /* podglad stawiania */
    const hc=hv&&(st=='build'||st=='wave')?cellAt(hv):null;
    if(hc){const t=tw[hc.x+','+hc.y],x=hc.x*CS+20,y=Y0+hc.y*CS+20;
      if(t&&t.t=='kura'){ring(x,y,KL[t.lv-1].r);if(t.lv<3)txt(g,'Kliknij: ulepsz za '+UP[t.lv-1],x,y+34,15,money>=UP[t.lv-1]?'#1f6f3a':'#d9534f')}
      else if(t&&t.t=='strach')ring(x,y,SR);
      else if(!t){const ok=canPlace(tool,hc.x,hc.y);if(ok&&tool=='kura')ring(x,y,KL[0].r);if(ok&&tool=='strach')ring(x,y,SR);
        g.fillStyle=ok?'rgba(255,255,255,.45)':'rgba(217,83,79,.4)';g.fillRect(hc.x*CS,Y0+hc.y*CS,CS,CS)}}
    /* obiekty od gory do dolu */
    const O=[...Object.values(tw).map(t=>({y:t.cy,t})),...F.map(f=>({y:f.y,f}))].sort((a,b)=>a.y-b.y);
    for(const o of O){if(o.t){const t=o.t;
        if(t.t=='kura'){g.fillStyle='#a0703c';g.strokeStyle=OUT;g.lineWidth=2.5;g.beginPath();g.ellipse(t.cx,t.cy+12,18,7,0,0,7);g.fill();g.stroke();
          chk(g,t.cx,t.cy-2,40,KCOL[t.lv-1],t.face);if(t.lv>1)txt(g,'★'.repeat(t.lv-1),t.cx,t.cy+15,13,'#fff')}
        else if(t.t=='strach')scarecrow(g,t.cx,t.cy+4,.8,T*2+t.ph);
        else{fence(g,t.cx,t.cy,.95);if(t.hp<t.max){g.fillStyle='#fff';g.fillRect(t.cx-16,t.cy-26,32,5);g.fillStyle='#d9534f';g.fillRect(t.cx-16,t.cy-26,32*t.hp/t.max,5)}}}
      else{const f=o.f;foxBody(g,f.x,f.y-4,f.s,f.r,f.slow,f.ph);const w=30*f.s/.6,hy=f.y-40*f.s/.6;
        g.fillStyle='#fff';g.fillRect(f.x-w/2-1,hy-1,w+2,6);g.fillStyle=f.k=='b'?'#7b5cf0':'#d9534f';g.fillRect(f.x-w/2,hy,w*Math.max(0,f.hp/f.max),4);
        if(f.bite&&Math.sin(T*14)>0)txt(g,'chrup!',f.x,hy-12,13,'#5a2a10')}}
    E.forEach(e=>egg(g,e.x,e.y,.6,e.rot));
    /* pasek */
    g.fillStyle='rgba(255,255,255,.88)';g.fillRect(0,0,960,Y0-2);g.fillStyle=OUT;g.fillRect(0,Y0-2,960,2);
    txt(g,'Ziarno: '+money,14,20,20,OUT,'left');txt(g,'Jajka: '+lives,14,44,18,'#5b4a3a','left');txt(g,'Fala: '+wave,200,20,20,OUT,'left');txt(g,'Rekord: '+best,200,44,16,'#5b4a3a','left');
    for(const b of BT){const on=b.id==tool,dis=b.cost&&money<b.cost;
      g.fillStyle=b.id=='go'?(st=='build'?'#7b5cf0':'#ddd6f7'):on?'#ffe48a':'#fff';rr(g,b.x,6,b.w,44,12);g.fill();g.lineWidth=on?4:2.5;g.strokeStyle=OUT;g.stroke();
      if(b.cost){icon(b.id,b.x+24,28);txt(g,b.n,b.x+66,18,16,OUT);txt(g,String(b.cost),b.x+66,38,15,dis?'#d9534f':'#5b4a3a')}
      else if(b.id=='spd')txt(g,spd==2?'⏩ x2':'▶ x1',b.x+b.w/2,28,16);
      else txt(g,st=='wave'?'Fala trwa…':'Start fali ▶',b.x+b.w/2,28,19,st=='build'?'#fff':'#6a5fa0')}
    if(st=='build'&&wave==0&&!Object.keys(tw).length){g.fillStyle='rgba(255,255,255,.9)';rr(g,190,498,580,32,12);g.fill();txt(g,'Postaw kury przy ścieżce, potem kliknij „Start fali”',480,514,17)}
    fx.forEach(f=>{f.t+=dt;const L=f.big?2:1.2;g.globalAlpha=Math.max(0,1-f.t/L);txt(g,f.s,f.x,f.y-f.t*(f.big?14:36),f.big?34:17,f.c||'#1f6f3a')});g.globalAlpha=1;fx=fx.filter(f=>f.t<(f.big?2:1.2));
    if(st=='start')panel(g,'Obrona kurnika',['Lisy idą ścieżką do kurnika. Nie oddaj jajek!','Kura (50) rzuca jajkami. Kliknij ją, żeby ulepszyć.','Płot (20) na ścieżce: lis musi go przegryźć.','Strach na wróble (40) spowalnia lisy obok.'],'Kliknij albo naciśnij spację, żeby zacząć');
    if(st=='end')panel(g,'Lisy dobrały się do jajek!',['Przetrwane fale: '+(wave-1),rec?'Nowy rekord! 🎉':'Rekord: '+best+' fal'],'Kliknij, żeby zagrać jeszcze raz')}
  c._dbg=()=>({tw,F,E,Q,PC,END,step,draw,click,startWave,get st(){return st},set:o=>{if(o.money!=null)money=o.money;if(o.lives!=null)lives=o.lives;if(o.wave!=null)wave=o.wave}});
  run(c,k,dt=>{T+=dt;dead+=dt;
    if(edge(k,p,'Space')|edge(k,p,'Enter')){if(st=='start'||(st=='end'&&dead>.6))reset();else startWave()}
    if(edge(k,p,'Digit1'))tool='kura';if(edge(k,p,'Digit2'))tool='plot';if(edge(k,p,'Digit3'))tool='strach';if(edge(k,p,'KeyF'))spd=spd==1?2:1;
    if(st=='build'||st=='wave')for(let i=0;i<spd;i++)step(dt);
    draw(dt)});
}

/* ---------- lista gier dla strony ---------- */
window.GRY=[
  {id:'lis',name:'Walnij lisa',built:1,run:walnij,pics:['img/gra-lis.jpg'],desc:'Lisy wyskakują z dziur w kurniku, a Ty je klepiesz! Masz 60 sekund. Seria trafień daje bonus, ale uważaj: za uderzenie kurczaka tracisz punkty.\n\nSterowanie: klik albo dotyk, a na klawiaturze Q W E · A S D · Z X C (każda litera to jedna dziura).'},
  {id:'proca',name:'Kurczak strzelec',built:1,run:proca,pics:['img/gra-proca.jpg'],desc:'Strzelaj jajkami z procy do wron na płocie! Z każdym poziomem wron jest więcej, a niektóre latają. Zostałe jajka dają bonus.\n\nSterowanie: przeciągnij do tyłu i puść (myszką albo palcem). Na klawiaturze strzałki celują, a spacja strzela.'},
  {id:'ucieczka',name:'Ucieczka przed lisem',built:1,run:ucieczka,pics:['img/gra-ucieczka.jpg'],desc:'Biegasz po podwórku, zbierasz ziarno i uciekasz przed lisami. Co 8 ziaren przychodzi nowy lis! Złota kukurydza na chwilę straszy lisy, a wtedy możesz je przegonić.\n\nSterowanie: strzałki albo WASD, a na telefonie przytrzymaj palec tam, gdzie kurczak ma biec.'},
  {id:'liga',name:'Kurza Liga',built:1,run:liga,pics:['img/gra-liga.jpg'],desc:'Sport kurczaków! Labirynt i dwie drużyny 5 na 5: Ty i 4 boty przeciwko 5 botom. Rzucasz bombami usypiającymi. Masz tylko 1 bombę: po rzucie musisz się wycofać przez swoją bramę na obręcz labiryntu i przebiec po znikających kafelkach do gniazda po nową.\n\nJak zaśniesz, oglądasz mecz, aż boty się rozstrzygną (można przyspieszyć). Za każdy mecz dostajesz nową skórkę kurczaka.\n\nSterowanie: strzałki/WASD i spacja, a na telefonie przyciski na ekranie.'},
  {id:'waz',name:'Ziarenko po ziarenku',built:1,run:waz,pics:['img/gra-waz.jpg'],desc:'Zbierasz ziarno, a za Tobą maszerują kolejne kurczaczki! Im dłuższy ogonek, tym trudniej. Nie możesz wpaść na płot ani na własny ogonek. Złote ziarno daje +3 i dwa kurczaczki naraz, a z każdym ziarnem marsz jest trochę szybszy.\n\nSterowanie: strzałki albo WASD, a na telefonie przesuń palcem w stronę, w którą ma skręcić kurczak.'},
  {id:'kurnik',name:'Obrona kurnika',built:1,run:kurnik,pics:['img/gra-kurnik.jpg'],desc:'Lisy idą ścieżką prosto do kurnika po jajka! Stawiasz przy ścieżce kury, które rzucają jajkami, płoty, które lisy muszą przegryźć, i strachy na wróble, które je spowalniają. Za każdego lisa dostajesz ziarno na nowe obrony. Co 5 fal przychodzi wielki lis.\n\nSterowanie: myszka albo dotyk. Klawisze 1, 2, 3 wybierają kurę, płot albo stracha, spacja zaczyna falę, a F przełącza przyspieszenie. Kliknij postawioną kurę, żeby ją ulepszyć.'}
];
})();
