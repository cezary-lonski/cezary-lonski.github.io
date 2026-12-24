/* Chicken Studio: monetki, Chicken tokeny, Chicken Shop i chatbot Chicken AI.
   Monetki zdobywa sie w grach, w sklepie wymienia sie je na tokeny (100 monetek = 1 token) i jednorazowe dodatki do gier.
   Tokeny wydaje sie na rozmowe z Chicken AI: 1 token za kazde 100 znakow napisanych przez uzytkownika (tez offline).
   Stan jest zapisany w przegladarce i podpisany sumą kontrolną: reczna edycja salda w DevTools resetuje konto.
   (Bez serwera nie da sie zabezpieczyc tego w 100%, to ochrona przed przypadkowym i prostym oszukiwaniem.) */
(function(){
'use strict';
const SALT='kurczak-2026-złote-jajko',KEY='cpck',REWARD=[50,100,150,200],TIERN=['Łatwy','Normalny','Trudny','HIPER'];
/* Adres wlasnego proxy Gemini (np. Cloudflare Worker z ukrytym kluczem) dla planu Chicken. Gdy pusty, Gemini dziala tylko z kluczem wklejonym w trybie edycji (?edit). Plan Pro nie jest na razie pokazywany; planowana cena: 10 000 monetek miesiecznie albo 100 000 rocznie. */
const PROXY='';
const h53=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}
  a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);
  return(4294967296*(2097151&b)+(a>>>0)).toString(36)};
const b64=s=>btoa(unescape(encodeURIComponent(s))),unb64=s=>decodeURIComponent(escape(atob(s)));
const START_T=50,START_C=100,PER_TOKEN=100;
const NEW=()=>({c:START_C,t:START_T,own:{},dl:{},w:{},n:0,ch:0,v:2});
let S=NEW(),tampered=false;
function load(){try{const raw=localStorage.getItem(KEY);if(!raw)return;const i=raw.lastIndexOf('.'),body=raw.slice(0,i),sig=raw.slice(i+1);
  if(h53(body+SALT)!==sig)throw 0;const o=JSON.parse(unb64(body));S={...NEW(),...o};
  /* konta sprzed zmiany dostaja jednorazowo co najmniej stan startowy */
  if(!o.v){S.c=Math.max(S.c,START_C);S.t=Math.max(S.t,START_T)}}catch(e){if(localStorage.getItem(KEY)){tampered=true}S=NEW()}}
function save(){S.n++;const body=b64(JSON.stringify(S));try{localStorage.setItem(KEY,body+'.'+h53(body+SALT))}catch(e){}pill();ls.forEach(f=>f())}
const ls=[];load();

/* ---------- sklep: dodatki do gier ---------- */
const GAMES=[['lis','Walnij lisa'],['proca','Kurczak strzelec'],['ucieczka','Ucieczka przed lisem'],['liga','Kurza Liga'],['waz','Ziarenko po ziarenku'],['kurnik','Obrona kurnika'],['football','Chicken Football'],['pingpong','Chicken Ping Pong']];
const ITEMS=[
 {id:'lis_t',g:'lis',n:'Dodatkowy czas',d:'+15 sekund w każdej rundzie.',p:150,i:'⏱️'},
 {id:'lis_m',g:'lis',n:'Złoty młotek',d:'Każdy trafiony lis daje o 25% więcej punktów.',p:250,i:'🔨'},
 {id:'proca_e',g:'proca',n:'Zapas jajek',d:'+2 jajka na każdym poziomie.',p:200,i:'🥚'},
 {id:'proca_b',g:'proca',n:'Wielkie jajka',d:'Większy promień trafienia, łatwiej zestrzelić wronę.',p:150,i:'🍳'},
 {id:'ucieczka_s',g:'ucieczka',n:'Buty sprinterskie',d:'Kurczak biega o 12% szybciej.',p:200,i:'👟'},
 {id:'ucieczka_t',g:'ucieczka',n:'Tarcza kurczaka',d:'Raz na grę przeżyjesz złapanie przez lisa.',p:300,i:'🛡️'},
 {id:'liga_s',g:'liga',n:'Szybkie nogi',d:'Twój kurczak biega o 10% szybciej.',p:200,i:'💨'},
 {id:'liga_b',g:'liga',n:'Tarcza antybombowa',d:'Raz na mecz bomba przeciwnika Cię nie uśpi.',p:250,i:'🛡️'},
 {id:'waz_s',g:'waz',n:'Spokojny marsz',d:'Kurczaczki maszerują o 12% wolniej.',p:200,i:'🐢'},
 {id:'waz_g',g:'waz',n:'Złoty szczęściarz',d:'Złote ziarno pojawia się częściej.',p:200,i:'✨'},
 {id:'kurnik_z',g:'kurnik',n:'Worek ziarna',d:'+120 ziarna na start każdej mapy.',p:150,i:'🌾'},
 {id:'kurnik_k',g:'kurnik',n:'Gotowa kura ★2',d:'Zaczynasz z darmową ulepszoną kurą ★2 przy ścieżce.',p:300,i:'🐔'},
 {id:'football_b',g:'football',n:'Buty rakietowe',d:'Twój kurczak biega o 12% szybciej.',p:200,i:'🚀'},
 {id:'football_k',g:'football',n:'Mocny kop',d:'Piłka po Twoim kopnięciu leci 15% mocniej.',p:250,i:'⚽'},
 {id:'pingpong_p',g:'pingpong',n:'Większa paletka',d:'Twoja deska jest o 30% dłuższa.',p:200,i:'🏓'},
 {id:'pingpong_s',g:'pingpong',n:'Wolne jajko',d:'Jajko przyspiesza o połowę wolniej.',p:250,i:'🐌'}];
const PACKS=[[1,100],[5,500],[10,1000]];  /* [tokeny, monetki]: 100 monetek = 1 token */

/* ---------- moneta z wygrawerowana glowa kurczaka ---------- */
/* Chicken AI: obrazek kurczaka; Chicken System nie ma pliku ikony (to emoji 🐣 z jego kodu), wiec renderujemy je na canvasie */
const IM={ai:new Image(),sys:(()=>{const c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d');x.font='128px \Segoe UI Emoji\,\Apple Color Emoji\,\Noto Color Emoji\,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('🐣',80,88);return c})()};IM.ai.src='img/ck/chicken-ai.png';
const sil=(img,col,s)=>{const o=document.createElement('canvas');o.width=o.height=s;const x=o.getContext('2d');x.drawImage(img,0,0,s,s);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,s,s);return o};
function drawCoin(cv,side){const s=cv.width,x=cv.getContext('2d'),r=s/2;x.clearRect(0,0,s,s);
  const gr=x.createRadialGradient(r*.75,r*.7,r*.1,r,r,r);gr.addColorStop(0,'#fff0a0');gr.addColorStop(.55,'#f6c21a');gr.addColorStop(1,'#b87800');
  x.beginPath();x.arc(r,r,r-1,0,7);x.fillStyle=gr;x.fill();x.lineWidth=Math.max(1.5,s*.045);x.strokeStyle='#7a4d00';x.stroke();
  x.save();x.beginPath();x.arc(r,r,r*.86,0,7);x.lineWidth=Math.max(1,s*.035);x.setLineDash([s*.045,s*.035]);x.strokeStyle='rgba(122,77,0,.55)';x.stroke();x.restore();
  x.beginPath();x.arc(r,r,r*.74,0,7);x.lineWidth=Math.max(1,s*.025);x.strokeStyle='rgba(255,246,170,.8)';x.stroke();
  const img=side=='sys'?IM.sys:IM.ai;
  if(img.tagName=='CANVAS'||(img.complete&&img.naturalWidth)){const hs=Math.round(s*.62),o=Math.max(1,s*.022),p=(s-hs)/2;
    x.drawImage(sil(img,'rgba(90,52,0,.75)',hs),p+o,p+o);x.drawImage(sil(img,'rgba(255,250,200,.9)',hs),p-o,p-o);
    x.drawImage(sil(img,'#d89a0a',hs),p,p);x.save();x.globalCompositeOperation='multiply';x.globalAlpha=.5;x.drawImage(img,p,p,hs,hs);x.restore()}}
function coinEl(size,side){const c=document.createElement('canvas');c.width=c.height=Math.round(size*(devicePixelRatio>1?2:1));c.style.cssText='width:'+size+'px;height:'+size+'px;vertical-align:middle;flex:none';
  c.dataset.side=side||'ai';drawCoin(c,side);[IM.ai].forEach(i=>{if(!i.complete)i.addEventListener('load',()=>drawCoin(c,c.dataset.side),{once:true})});return c}
const tokenEl=sz=>coinEl(sz,'ai');

/* ---------- API dla gier i strony ---------- */
const CHK={
  get coins(){return S.c},get tokens(){return S.t},count:id=>+S.own[id]||0,
  /* start rozgrywki: zuzywa po 1 sztuce kazdego posiadanego dodatku tej gry i zwraca, ktore dzialaja */
  use(game){const on={},names=[];for(const it of ITEMS)if(it.g==game&&+S.own[it.id]>0){S.own[it.id]=+S.own[it.id]-1;on[it.id]=true;names.push(it.n)}
    if(names.length){save();toast('Dodatek w grze',names.join(', '))}return on},tampered:()=>tampered,REWARD,TIERN,ITEMS,
  coinEl,tokenEl,
  /* nagroda za wygrana: tier 0..3, zabezpieczenie przed spamem (min. 20 s miedzy nagrodami w tej samej grze) */
  /* from = prog juz wyplacony w tej rozgrywce (-1 lub brak = nic): wtedy doplaca tylko roznice */
  win(game,tier,label,from){tier=Math.max(0,Math.min(3,tier|0));const up=from>=0,now=Date.now();S.w=S.w||{};if(!up&&S.w[game]&&now-S.w[game]<20000)return 0;S.w[game]=now;
    const v=REWARD[tier]-(up?REWARD[from]:0);S.c+=v;save();toast('+'+v+' monetek',(label||'Wygrana')+' · '+TIERN[tier]);return v},
  /* koszt wiadomosci: znaki sie sumuja, co pelne 100 schodzi 1 token */
  cost(len){return Math.floor(((S.ch||0)+len)/PER_TOKEN)},
  pay(len){const n=CHK.cost(len);if(S.t<n)return false;S.ch=((S.ch||0)+len)%PER_TOKEN;S.t-=n;save();return true},
  addTokens(n){S.t+=n;save()},
  buy(id){const it=ITEMS.find(i=>i.id==id);if(!it||S.c<it.p)return false;S.c-=it.p;S.own[id]=(+S.own[id]||0)+1;save();toast('Kupiono: '+it.n,'−'+it.p+' monetek');return true},
  buyTokens(tokens,coins){if(S.c<coins)return false;S.c-=coins;S.t+=tokens;save();toast('+'+tokens+' tokenów','−'+coins+' monetek');return true},
  /* pierwsze pobranie programu = 100 tokenow */
  download(name){S.dl=S.dl||{};if(S.dl[name])return 0;S.dl[name]=1;S.t+=100;save();toast('+100 tokenów','Pierwsze pobranie: '+name);return 100},
  onChange:f=>ls.push(f)
};
window.CHK=CHK;

/* ---------- ui: pigulka w naglowku i toasty ---------- */
const css=document.createElement('style');css.textContent=`
body:has(#lk:not([hidden])) #ckp{margin-right:72px}
#ckp{margin-left:auto;display:flex;gap:6px;align-items:center;text-decoration:none}
#ckp span{display:inline-flex;align-items:center;gap:6px;background:var(--card);border:1px solid var(--ln);border-radius:22px;padding:4px 12px 4px 5px;font:900 15px var(--F);color:var(--tx)}
#ckp span.t{border-color:#f6c21a}
#cktoast{position:fixed;right:16px;bottom:16px;z-index:90;display:flex;flex-direction:column;gap:8px;pointer-events:none}
#cktoast div{background:#2b2118;color:#fff;border-radius:14px;padding:8px 16px 8px 10px;display:flex;gap:10px;align-items:center;font:800 15px var(--F);box-shadow:0 8px 24px #0006;animation:ckin .3s}
#cktoast small{display:block;font-weight:600;color:#ffe9a8;font-size:12px}
@keyframes ckin{from{transform:translateY(20px);opacity:0}}
.ckw{max-width:980px;margin:0 auto;padding:8px 0 80px}
.ckh{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:6px 0 18px}.ckh h1{margin:0;font-size:30px}
.ckbal{display:flex;gap:10px;flex-wrap:wrap}.ckbal span{display:inline-flex;align-items:center;gap:8px;background:var(--card);border:2px solid #f6c21a;border-radius:26px;padding:6px 16px 6px 8px;font:900 20px var(--F)}
.ckg{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}
.ckc{background:var(--card);border:1px solid var(--ln);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:6px}
.ckc b{font-size:16px}.ckc p{margin:0;color:var(--mu);font-size:14px;flex:1}.ckc .pr{display:flex;align-items:center;gap:6px;justify-content:space-between;margin-top:6px}
.ckc .bt[disabled]{opacity:.45;cursor:default;filter:none}.ckc.on{border-color:#1f9d55}
.cks{margin:22px 0 8px;font-size:18px;display:flex;align-items:center;gap:8px}
.cknote{color:var(--mu);font-size:13px;margin-top:20px}
.ckchat{display:flex;flex-direction:column;height:calc(100vh - 230px);min-height:380px;background:var(--card);border:1px solid var(--ln);border-radius:16px;overflow:hidden}
.ckmsgs{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px}
.ckm{max-width:85%;padding:10px 14px;border-radius:16px;line-height:1.45;word-wrap:break-word;white-space:normal}
.ckm.u{align-self:flex-end;background:var(--acc);color:#fff;border-bottom-right-radius:4px}
.ckm.a{align-self:flex-start;background:var(--hov);border-bottom-left-radius:4px}
.ckm pre{background:#14151F;color:#e8e8f4;padding:10px;border-radius:10px;overflow-x:auto;font-size:13px;white-space:pre}.ckm code{font-family:Consolas,monospace;font-size:.92em}
.ckin{display:flex;gap:8px;padding:10px;border-top:1px solid var(--ln)}.ckin textarea{resize:none;height:46px}
.ckset{padding:14px;border:1px dashed var(--acc);border-radius:12px;margin:10px 0;display:flex;flex-direction:column;gap:8px}
.ckthink{display:flex;align-items:center;gap:6px}.ckthink img{width:40px;height:40px;object-fit:contain;transform-origin:50% 90%;animation:ckhmm 1.8s ease-in-out infinite;margin-right:4px}
.ckthink i{width:7px;height:7px;border-radius:50%;background:var(--acc);animation:ckdot 1.2s ease-in-out infinite}.ckthink i:nth-of-type(2){animation-delay:.15s}.ckthink i:nth-of-type(3){animation-delay:.3s}
@keyframes ckhmm{0%,100%{transform:rotate(-12deg)}50%{transform:rotate(12deg)}}
@keyframes ckdot{0%,80%,100%{transform:translateY(0);opacity:.4}40%{transform:translateY(-6px);opacity:1}}
.ckbar{height:8px;border-radius:6px;background:#0001;overflow:hidden}.ckbar>div{height:100%;width:0;background:var(--acc);transition:width .3s}
.cksl{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:18px;margin:10px auto;max-width:360px;border-radius:16px;background:#7b5cf014;color:var(--mu)}
.cksl b{color:var(--tx,inherit);font-size:17px}.cksl .cktm{font-style:normal;font-weight:800;font-variant-numeric:tabular-nums}
.ckpet{position:relative;width:96px;height:96px}.ckpet img{width:96px;height:96px;object-fit:contain;filter:grayscale(.35) brightness(.9);transform-origin:50% 90%;transform:rotate(-14deg) translateY(6px);animation:cksnore 3s ease-in-out infinite}
.ckpet .z{position:absolute;right:-6px;top:6px;font-weight:800;color:#7b5cf0;opacity:0;animation:ckz 3s linear infinite}.ckpet .z.b{animation-delay:1s;font-size:20px}.ckpet .z.c{animation-delay:2s;font-size:14px}
.cksl.wake .ckpet img{filter:none;animation:ckwake .9s ease-out forwards}.cksl.wake .z{display:none}.cksl.wake{background:#f5c51822}
@keyframes cksnore{0%,100%{transform:rotate(-14deg) translateY(6px) scale(1)}50%{transform:rotate(-14deg) translateY(6px) scale(1.05,.96)}}
@keyframes ckz{0%{opacity:0;transform:translate(0,0) scale(.6)}20%{opacity:1}100%{opacity:0;transform:translate(14px,-40px) scale(1.2)}}
@keyframes ckwake{0%{transform:rotate(-14deg) translateY(6px)}40%{transform:rotate(4deg) translateY(-18px) scale(1.12)}70%{transform:rotate(-3deg) translateY(0)}100%{transform:none}}
.cksl .ckpet{width:160px;height:110px}.cksl .ckpet i{position:absolute;display:block}
.cksl .ckpet .bd{left:0;right:0;bottom:8px;height:30px;background:#9a6a3a;border-radius:8px}
.cksl .ckpet .hb{left:-5px;bottom:8px;width:14px;height:78px;background:#6b4220;border-radius:9px 9px 4px 4px}
.cksl .ckpet .ft{right:-3px;bottom:8px;width:10px;height:48px;background:#6b4220;border-radius:6px 6px 3px 3px}
.cksl .ckpet .pl{left:12px;bottom:36px;width:52px;height:18px;background:#fff;border-radius:10px;box-shadow:0 1px 3px #0003}
.cksl .ckpet img{left:16px;bottom:38px;top:auto;width:58px;height:58px;filter:none;transform:rotate(-12deg);transform-origin:50% 100%;animation:ckbed 3s ease-in-out infinite;z-index:1}
.cksl .ckpet .bk{left:48px;right:6px;bottom:32px;height:34px;border-radius:14px 10px 4px 4px;background:repeating-linear-gradient(90deg,#7b5cf0 0 14px,#9b82f5 14px 28px);box-shadow:0 2px 4px #0003;z-index:2;transition:transform .7s ease-in;animation:ckbrt 3s ease-in-out infinite}
.cksl .ckpet .z{left:74px;right:auto;top:4px}
.cksl.wake .ckpet img{animation:ckup .9s ease-out forwards}.cksl.wake .ckpet .bk{animation:none;transform:translateX(36px) rotate(12deg);opacity:.0;transition:transform .7s ease-in,opacity .7s}
@keyframes ckbed{0%,100%{transform:rotate(-12deg) scale(1)}50%{transform:rotate(-12deg) scale(1.04,.97)}}
@keyframes ckbrt{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.05)}}
@keyframes ckup{0%{transform:rotate(-12deg)}45%{transform:translateY(-26px) rotate(6deg) scale(1.1)}70%{transform:translateY(-8px) rotate(-3deg)}100%{transform:translateY(0) rotate(0)}}
.cksl .ckpet{width:192px;height:128px}.ckspr{width:192px;height:128px;background:url(img/ck/sleep.webp) 0 0/768px 512px no-repeat;mix-blend-mode:multiply}
.ckint{max-width:720px;text-align:center}.ckslide{display:flex;flex-direction:column;align-items:center;gap:12px;background:var(--card);border:2px solid #f6c21a;border-radius:20px;padding:34px 20px;min-height:340px;justify-content:center}
.ckslide h1{margin:0;font-size:30px}.ckslide p{margin:0;color:var(--mu);font-size:17px}.ckhero{height:150px}.ckslide .ckbal{justify-content:center}
.ckplans{width:100%;text-align:left}.ckplans ul{margin:0;padding-left:18px;color:var(--mu);font-size:14px;line-height:1.7;flex:1}
.cknav{display:flex;gap:10px;justify-content:center;align-items:center;margin-top:16px}.cknav i{width:9px;height:9px;border-radius:50%;background:var(--ln)}.cknav i.on{background:var(--acc)}
.ckarr{width:54px;height:54px;border-radius:50%;border:0;background:var(--acc);color:#fff;font-size:26px;cursor:pointer}
.ckov{position:fixed;inset:0;z-index:80;background:#0008;display:flex;align-items:center;justify-content:center;padding:16px}.ckov[hidden]{display:none}.ckov .ckset{background:var(--card);max-width:380px;width:100%;text-align:center;border-style:solid}
.ckplans{max-width:340px;margin:0 auto}
`;document.head.appendChild(css);
let pl,tt;
function pill(){if(!pl)return;pl.innerHTML='';const a=document.createElement('span');a.title='Monetki';a.append(coinEl(26,'sys'),String(S.c));
  const b=document.createElement('span');b.className='t';b.title='Chicken tokeny';b.append(tokenEl(26),String(S.t));pl.append(a,b)}
function mount(){const hd=document.querySelector('header');if(!hd||pl)return;pl=document.createElement('a');pl.id='ckp';pl.href='#sklep';hd.append(pl);pill();
  tt=document.createElement('div');tt.id='cktoast';document.body.append(tt);if(tampered){tampered=false;setTimeout(()=>toast('Wykryto zmianę salda','Konto monetek zostało zresetowane'),600)}}
function toast(a,b){if(!tt)return;
  /* w grze na pelnym ekranie widac tylko element pelnoekranowy, wiec komunikat musi byc w nim */
  const host=document.fullscreenElement||document.body;if(tt.parentNode!==host)host.append(tt);const d=document.createElement('div');d.append(coinEl(30));const w=document.createElement('div');w.style.cssText='background:none;padding:0;box-shadow:none;animation:none;display:block';w.innerHTML=a.replace(/</g,'&lt;')+(b?'<small>'+b.replace(/</g,'&lt;')+'</small>':'');d.append(w);tt.append(d);setTimeout(()=>d.remove(),3800)}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
if(document.readyState=='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
/* pierwsze pobranie programu: kazdy link do pliku z folderu pliki/ albo z atrybutem download */
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;const h=a.getAttribute('href')||'';
  if(a.hasAttribute('download')||/(^|\/)pliki\//.test(h)||/\.(zip|exe|jar|msi)(\?|$)/i.test(h)){const n=decodeURIComponent(h.split('?')[0].split('/').pop()||h);CHK.download(n)}},true);

/* ---------- strona: Chicken Shop ---------- */
CHK.pageShop=function(m){m.innerHTML='';const w=document.createElement('div');w.className='ckw';m.append(w);
  function draw(){w.innerHTML='';const hd=document.createElement('div');hd.className='ckh';hd.innerHTML='<h1>Chicken Shop</h1>';const bal=document.createElement('div');bal.className='ckbal';
    const a=document.createElement('span');a.append(coinEl(34,'sys'),S.c+' monetek');const b=document.createElement('span');b.append(tokenEl(34),S.t+' tokenów');bal.append(a,b);hd.append(bal);w.append(hd);
    const p=document.createElement('p');p.style.color='var(--mu)';p.textContent='Monetki zdobywasz za wygrane w grach: Łatwy 50, Normalny 100, Trudny 150, HIPER 200. Pierwsze pobranie każdego programu daje 100 tokenów. 100 monetek = 1 token, a 1 token to 100 napisanych znaków.';w.append(p);
    const h1=document.createElement('h2');h1.className='cks';h1.append(tokenEl(26),' Chicken tokeny');w.append(h1);const g1=document.createElement('div');g1.className='ckg';
    PACKS.forEach(([t,c])=>{const d=document.createElement('div');d.className='ckc';d.innerHTML='<b>Tokeny: '+t+'</b><p>'+t*PER_TOKEN+' znaków do Chicken AI.</p>';const r=document.createElement('div');r.className='pr';
      const bt=document.createElement('button');bt.className='bt';bt.append(coinEl(20,'sys'),' '+c);bt.style.gap='6px';bt.disabled=S.c<c;bt.onclick=()=>{CHK.buyTokens(t,c)};r.append(bt);d.append(r);g1.append(d)});w.append(g1);
    for(const[gid,gn]of GAMES){const h=document.createElement('h2');h.className='cks';h.textContent=gn;w.append(h);const g=document.createElement('div');g.className='ckg';
      ITEMS.filter(i=>i.g==gid).forEach(it=>{const own=+S.own[it.id]||0,d=document.createElement('div');d.className='ckc'+(own?' on':'');d.innerHTML='<b>'+it.i+' '+esc(it.n)+'</b><p>'+esc(it.d)+'</p>';const r=document.createElement('div');r.className='pr';
        const q=document.createElement('span');q.style.cssText='font-size:13px;color:var(--mu)';q.textContent=own?'Masz: '+own+' szt.':'na 1 grę';
        const bt=document.createElement('button');bt.className='bt';bt.append(coinEl(20,'sys'),' '+it.p);bt.style.gap='6px';bt.disabled=S.c<it.p;bt.onclick=()=>CHK.buy(it.id);r.append(q,bt);d.append(r);g.append(d)});w.append(g)}
    const n=document.createElement('p');n.className='cknote';n.textContent='Dodatki są jednorazowe: po 1 sztuce każdego posiadanego dodatku zużywa się sama na start gry. Saldo jest zapisane w tej przeglądarce i podpisane sumą kontrolną. Zmiana wartości ręcznie resetuje konto.';w.append(n)}
  draw();const f=()=>{if(document.body.contains(w))draw()};ls.push(f)};

/* ---------- strona: Chicken AI (czat) ---------- */
const SYS='Jesteś Chicken AI: wesołym, pomocnym chatbotem z serwisu Chicken Studio (kurczak jest Twoim symbolem). Rozmawiasz po polsku, chyba że użytkownik pisze w innym języku. Odpowiadasz krótko i konkretnie. Możesz pomagać w pisaniu, nauce, pomysłach i programowaniu. NIE generujesz obrazów, zdjęć ani filmów: jesteś tylko chatbotem tekstowym. Jeśli ktoś o to prosi, powiedz, że do tego służy aplikacja Chicken AI (zakładka Gry na stronie), a obrazy generuje ona lokalnie na karcie graficznej NVIDIA z co najmniej 6 GB pamięci.';
const IMGRE=/(wygeneruj|generuj|narysuj|stw[óo]rz|zr[óo]b|wyrenderuj|poka[żz]|generate|draw|create|make|render)[^.?!]{0,50}(obraz|obrazek|obrazy|zdj[ęe]ci|zdj[ęe]cie|film|wideo|video|animacj|grafik|rysun|ilustracj|logo|plakat|image|picture|photo|illustration|poster)|(obraz|obrazek|zdj[ęe]cie|film|wideo|video|image|picture)[^.?!]{0,30}(wygeneruj|narysuj|stw[óo]rz|generate|draw)/i;
function aiLink(){let id=null;try{const a=(typeof D!='undefined'&&D.c&&D.c.gry)||[];const o=a.find(x=>/chicken ai/i.test(x.name||''));if(o)id=o.id}catch(e){}return id?'#gry/'+id:'#gry'}
function md(s){let h=esc(s);h=h.replace(/```[a-z0-9+#-]*\n?([\s\S]*?)```/gi,(_,c)=>'<pre><code>'+c.replace(/\n$/,'')+'</code></pre>');
  h=h.replace(/`([^`\n]+)`/g,'<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g,'<b>$1</b>').replace(/(<\/pre>)\n/g,'$1');return h.replace(/\n/g,'<br>').replace(/<pre><code>([\s\S]*?)<\/code><\/pre>/g,(m)=>m.replace(/<br>/g,'\n'))}
const codeLines=t=>{let n=0;t.replace(/```[^\n]*\n([\s\S]*?)```/g,(_,c)=>{n+=c.split('\n').filter(l=>l.trim()).length});return n};
let hist=[];try{hist=JSON.parse(sessionStorage.getItem('ck_chat'))||[]}catch(e){}
/* ---------- limit Gemini (kurczak idzie spac) i tryb offline (WebLLM) ---------- */
const OFFMODEL='Qwen2.5-1.5B-Instruct-q4f16_1-MLC',OFFLIB='https://esm.run/@mlc-ai/web-llm';
const lim=()=>{const e=new Error('LIMIT');e.wait=90;return e};
let OFF=null;const offReady=()=>localStorage.getItem('ck_off')==OFFMODEL;
async function offEngine(onp){if(OFF)return OFF;if(!navigator.gpu)throw new Error('NOGPU');const wl=await import(OFFLIB);
  OFF=await wl.CreateMLCEngine(OFFMODEL,{initProgressCallback:p=>onp&&onp(p)});localStorage.setItem('ck_off',OFFMODEL);return OFF}
async function askOffline(msgs,onp){const e=await offEngine(onp);
  const r=await e.chat.completions.create({messages:[{role:'system',content:SYS},...msgs.map(x=>({role:x.role=='user'?'user':'assistant',content:x.text}))],temperature:.7,max_tokens:700});
  return r.choices[0].message.content||''}
/* klucz Gemini wklejany raz w trybie edycji; zostaje tylko w tej przegladarce */
const gkey=()=>{try{return JSON.parse(localStorage.getItem('ck_ai')).key||''}catch(e){return''}};
async function askOnline(msgs){
  if(PROXY){const r=await fetch(PROXY,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({system:SYS,messages:msgs})});
    if(r.status==429)throw lim();if(!r.ok)throw new Error('Serwer odpowiedział błędem '+r.status);const j=await r.json();return j.text||j.reply||''}
  const body={systemInstruction:{parts:[{text:SYS}]},contents:msgs.map(x=>({role:x.role=='user'?'user':'model',parts:[{text:x.text}]}))};
  const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':gkey()},body:JSON.stringify(body)});
  const j=await r.json();if(r.status==429||(j.error&&j.error.status=='RESOURCE_EXHAUSTED'))throw lim();
  if(!r.ok)throw new Error((j.error&&j.error.message)||'Błąd '+r.status);
  const t=(((j.candidates||[])[0]||{}).content||{}).parts;return t?t.map(p=>p.text||'').join(''):'(brak odpowiedzi)'}
const usesGemini=()=>!!(PROXY||gkey());
/* z kluczem (albo proxy): Gemini; bez niego (i bez internetu albo przy awarii): lokalny model WebLLM */
async function ask(msgs,onp){
  if(usesGemini()&&navigator.onLine!==false){
    try{return{text:await askOnline(msgs)}}
    catch(e){if(e.message=='LIMIT'||!offReady()){if(e instanceof TypeError)throw new Error('NONET');throw e}}}
  if(!offReady())throw new Error('OFFNOMODEL')
  return{text:await askOffline(msgs,onp),offline:true}}
function intro(m,done){let k=0;const w=document.createElement('div');w.className='ckw ckint';m.append(w)
  const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html)e.innerHTML=html;return e}
  function draw(){w.innerHTML='';const c=el('div','ckslide');w.append(c)
    if(k==0){c.append(el('img','ckhero'),el('h1','','Chatuj z Chicken AI na stronie!'),el('p','','Pobierz WEBLLM w minutę i ciesz się Chicken AI.'));c.querySelector('img').src='img/ck/chicken-ai.png'}
    if(k==1){c.append(tokenEl(110),el('h1','','Chicken AI używa tokenów'),el('p','','Tokeny kupujesz w Chicken Shop za monetki wygrane w grach.<br>1 token = 100 napisanych znaków.'))
      const b=el('div','ckbal'),t=el('span'),mo=el('span');t.append(tokenEl(30),START_T+' tokenów');mo.append(coinEl(30,'sys'),START_C+' monetek');b.append(t,mo);c.append(el('p','','Na start masz:'),b)}
    if(k==2){c.append(el('h1','','Zacznij teraz'));const g=el('div','ckplans');c.append(g)
      const plan=(name,list,label,on)=>{const d=el('div','ckc','<b>'+name+'</b><ul>'+list.map(x=>'<li>'+x+'</li>').join('')+'</ul>'),bt=el('button','bt');bt.textContent=label;bt.disabled=!on;if(on)bt.onclick=on;d.append(bt);g.append(d)}
      const go=p=>{localStorage.setItem('ck_plan',p);localStorage.setItem('ck_intro','1');w.remove();done()}
      plan('Plan Free',['działa na Twoim komputerze (WEBLLM)','trochę wolniejszy','brak codziennych tokenów','gorszy w tworzeniu programów','pobranie: ok. 1,6 GB'],'Wybierz Free',()=>go('free'))}
    const nav=el('div','cknav');if(k>0){const b=el('button','ckarr','←');b.title='Wstecz';b.onclick=()=>{k--;draw()};nav.append(b)}
    for(let i=0;i<3;i++)nav.append(el('i',i==k?'on':''))
    if(k<2){const b=el('button','ckarr','→');b.title='Dalej';b.onclick=()=>{k++;draw()};nav.append(b)}w.append(nav)}
  draw()}
CHK.pageAI=function(m){m.innerHTML='';
  if(!localStorage.getItem('ck_intro')){intro(m,()=>CHK.pageAI(m));return}
  const w=document.createElement('div');w.className='ckw';m.append(w);
  const hd=document.createElement('div');hd.className='ckh';const im=document.createElement('img');im.src='img/ck/chicken-ai.png';im.style.cssText='height:54px';hd.append(im);const h1=document.createElement('h1');h1.textContent='Chicken AI';hd.append(h1);
  const bal=document.createElement('div');bal.className='ckbal';bal.style.marginLeft='auto';hd.append(bal);w.append(hd);
  /* pole na klucz Gemini: tylko w trybie edycji */
  const keyBox=document.createElement('div');w.append(keyBox);
  function keyUI(){keyBox.innerHTML='';if(!/[?&]edit(=|&|$)/.test(location.search))return;const d=document.createElement('div');d.className='ckset';
    if(gkey()){d.innerHTML='<b>Klucz Gemini zapisany ✓</b>';const x=document.createElement('button');x.className='bt w';x.textContent='Usuń klucz';x.onclick=()=>{localStorage.removeItem('ck_ai');keyUI();offUI()};d.append(x)}
    else{d.innerHTML='<b>Klucz API Gemini</b>';const i=document.createElement('input');i.type='password';i.placeholder='Wklej tutaj klucz';const b=document.createElement('button');b.className='bt';b.textContent='Zapisz';
      b.onclick=()=>{if(i.value.trim()){localStorage.setItem('ck_ai',JSON.stringify({key:i.value.trim()}));keyUI();offUI()}};d.append(i,b)}
    keyBox.append(d)}
  const offBox=document.createElement('div');w.append(offBox);
  const chat=document.createElement('div');chat.className='ckchat';const box=document.createElement('div');box.className='ckmsgs';
  const form=document.createElement('div');form.className='ckin';const ta=document.createElement('textarea');ta.placeholder='Napisz wiadomość… (Enter wysyła, Shift+Enter nowa linia)';const go=document.createElement('button');go.className='bt';go.textContent='Wyślij';form.append(ta,go);chat.append(box,form);w.append(chat);
  const note=document.createElement('p');note.className='cknote';note.textContent='1 token = 100 napisanych znaków, także offline. Chicken AI nie tworzy obrazów ani filmów. Tokeny kupisz w Chicken Shop za monetki wygrane w grach. ';w.append(note);
  const again=document.createElement('a');again.href='#ai';again.textContent='Pokaż wstęp';again.onclick=e=>{e.preventDefault();localStorage.removeItem('ck_intro');CHK.pageAI(m)};note.append(again);
  function bl(){bal.innerHTML='';const b=document.createElement('span');b.append(tokenEl(30),S.t+' tokenów');bal.append(b)}
  function add(role,text){const d=document.createElement('div');d.className='ckm '+(role=='user'?'u':'a');d.innerHTML=role=='user'?esc(text).replace(/\n/g,'<br>'):md(text);box.append(d);box.scrollTop=box.scrollHeight;return d}
  /* tryb offline: pobranie modelu raz (przy internecie), potem dziala bez sieci */
  function offUI(){offBox.innerHTML='';const d=document.createElement('div');d.className='ckset';
    if(!navigator.gpu){d.innerHTML='<b>Tryb offline niedostępny</b><span style="color:var(--mu);font-size:14px">Rozmowa bez internetu wymaga przeglądarki z WebGPU (np. aktualny Chrome lub Edge).</span>';offBox.append(d);return}
    if(offReady()||usesGemini())return;  /* model juz pobrany: nic nie pokazujemy */
    d.innerHTML='<b style="font-size:20px">Pobierz ten model</b><span style="color:var(--mu);font-size:14px">Pobierasz go tylko 1 raz (ok. 1,6 GB). Czas zależy od internetu. Potem Chicken AI działa nawet w trybie samolotowym.</span>';
    const bt=document.createElement('button');bt.className='bt ckdl';bt.textContent='Pobierz';const bar=document.createElement('div');bar.className='ckbar';bar.hidden=true;const bi=document.createElement('div');bar.append(bi);const tx=document.createElement('span');tx.style.cssText='font-size:13px;color:var(--mu)';
    bt.onclick=async()=>{bt.disabled=true;bar.hidden=false;try{await offEngine(p=>{bi.style.width=Math.round((p.progress||0)*100)+'%';tx.textContent=p.text||''});offUI()}catch(e){bt.disabled=false;tx.textContent=e.message=='NOGPU'?'Brak WebGPU w tej przeglądarce.':'Nie udało się pobrać: '+e.message}};
    /* okienko na srodku; po pobraniu znika, a po 'Pozniej' zostaje maly przycisk */
    const ov=document.createElement('div');ov.className='ckov';const later=document.createElement('button');later.className='bt w';later.textContent='Później';
    const open=document.createElement('button');open.className='bt';open.textContent='Pobierz model';open.style.marginBottom='10px';open.hidden=true;open.onclick=()=>{ov.hidden=false;open.hidden=true};
    later.onclick=()=>{ov.hidden=true;open.hidden=false};d.append(bt,later,bar,tx);ov.append(d);offBox.append(open,ov)}
  /* limit Gemini: kurczak idzie spac (jak uspieni kurczak w Kurzej Lidze), odlicza, a potem budzi sie z animacja */
  let busy=false,sl=null;
  function showSleep(until){if(sl)return;busy=true;go.disabled=true;ta.disabled=true;const el=document.createElement('div');el.className='cksl';
    el.innerHTML='<div class="ckpet"><div class="ckspr"></div></div><b>Kurczak musi odpocząć</b><span>Zadaliśmy mu za dużo pytań. Obudzi się za <i class="cktm"></i>.</span>';
    box.append(el);box.scrollTop=box.scrollHeight;const tm=el.querySelector('.cktm');
    const sp={k:0,mode:'in'},spd=el.querySelector('.ckspr'),setK=k=>{spd.style.backgroundPosition=(-(k%4)*192)+'px '+(-Math.floor(k/4)*128)+'px'};setK(0);
    sp.t=setInterval(()=>{if(!document.body.contains(spd)){clearInterval(sp.t);return}if(sp.mode=='in'){sp.k++;if(sp.k>=4)sp.mode='loop'}else if(sp.mode=='loop'){sp.k++;if(sp.k>15)sp.k=4}else{sp.k--;if(sp.k<=0){sp.k=0;clearInterval(sp.t)}}setK(sp.k)},sp.mode=='in'?260:260);
    const tick=()=>{if(!sl)return;if(!document.body.contains(w)){clearInterval(sl.iv);sl=null;return}const r=Math.max(0,Math.ceil((until-Date.now())/1000));tm.textContent=Math.floor(r/60)+':'+String(r%60).padStart(2,'0');if(r<=0)wake()};
    sl={el,sp,iv:setInterval(tick,250)};tick()}
  function wake(){clearInterval(sl.iv);localStorage.removeItem('ck_sleep');const el=sl.el;sl.sp.mode='out';sl.sp.k=Math.min(sl.sp.k,3);el.classList.add('wake');el.querySelector('b').textContent='Kurczak się obudził! 🐣';el.querySelector('span:last-child').textContent='Wyspany i gotowy do rozmowy. Możesz pisać dalej.';
    setTimeout(()=>{el.remove();sl=null;busy=false;go.disabled=false;ta.disabled=false;ta.focus()},2600)}
  hist.forEach(x=>add(x.role,x.text));if(!hist.length)add('model','Cześć! Jestem Chicken AI 🐔 Pogadajmy, zapytaj o cokolwiek. Nie generuję obrazów ani filmów, ale chętnie pomogę z tekstem i kodem.');
  bl();keyUI();offUI();const f=()=>{if(document.body.contains(w))bl()};ls.push(f);
  {const u=+localStorage.getItem('ck_sleep')||0;if(u>Date.now())showSleep(u);else localStorage.removeItem('ck_sleep')}
  async function send(){const text=ta.value.trim();if(!text||busy)return;ta.value='';const ub=add('user',text);
    if(IMGRE.test(text)){const d=add('model','');d.innerHTML='Ja jestem tylko chatbotem i nie wygeneruję obrazów, zdjęć ani filmów 🐔<br>Do tego służy <a href="'+aiLink()+'"><b>aplikacja Chicken AI</b></a>: jeśli masz kartę graficzną NVIDIA z co najmniej 6 GB pamięci, wygeneruje je lokalnie na Twoim komputerze. Tutaj nic za to nie płacisz.';hist.push({role:'user',text},{role:'model',text:'(odesłano do aplikacji Chicken AI)'});sessionStorage.setItem('ck_chat',JSON.stringify(hist.slice(-30)));return}
    const len=text.length;if(S.t<Math.max(1,CHK.cost(len))){ub.remove();ta.value=text;add('model','').innerHTML='Masz za mało tokenów 😢 Zagraj w gry, żeby zdobyć monetki, i wymień je na tokeny w <a href="#sklep"><b>Chicken Shop</b></a>.';return}
    busy=true;go.disabled=true;const wait=add('model','');wait.innerHTML='<div class="ckthink"><img src="img/ck/chicken-ai.png" alt=""><span class="l">Chicken AI myśli</span><i></i><i></i><i></i></div>';box.scrollTop=box.scrollHeight;
    try{const msgs=[...hist.slice(-12),{role:'user',text}];const r=await ask(msgs,p=>{const v=p.progress||0;(wait.querySelector('.l')||wait).textContent=v<1?'Budzę kurczaka… '+Math.round(v*100)+'%':'Chicken AI myśli'});const out=r.text;
      CHK.pay(len);
      wait.innerHTML=md(out)+(r.offline?'<div style="font-size:12px;opacity:.6;margin-top:6px">WEBLLM · na Twoim komputerze</div>':'');hist.push({role:'user',text},{role:'model',text:out});sessionStorage.setItem('ck_chat',JSON.stringify(hist.slice(-30)))}
    catch(e){if(e.message=='LIMIT'){wait.remove();ub.remove();ta.value=text;const u=Date.now()+e.wait*1000;localStorage.setItem('ck_sleep',u);busy=false;showSleep(u);box.scrollTop=box.scrollHeight;return}
      wait.innerHTML=e.message=='OFFNOMODEL'?'Najpierw kliknij „Pobierz model” u góry.':e.message=='NONET'?'Brak połączenia z internetem. Pobierz model (u góry), żeby rozmawiać bez sieci.':e.message=='NOGPU'?'Ta przeglądarka nie obsługuje WEBLLM (brak WebGPU).':'Nie udało się: '+esc(e.message)+' (token nie został pobrany).'}
    busy=false;go.disabled=false;box.scrollTop=box.scrollHeight;ta.focus()}
  go.onclick=send;ta.onkeydown=e=>{if(e.key=='Enter'&&!e.shiftKey){e.preventDefault();send()}}};
})();
