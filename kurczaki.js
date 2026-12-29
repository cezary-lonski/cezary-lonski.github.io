/* Chicken Studio: monetki, Chicken tokeny, Chicken Shop i chatbot Chicken AI.
   Monetki zdobywa sie w grach, w sklepie wymienia sie je na tokeny (5 monetek = 1 token) i jednorazowe dodatki do gier.
   Tokeny wydaje sie na rozmowe z Chicken AI: 1 token za kazde 10 slow napisanych przez uzytkownika (tez offline).
   Stan jest zapisany w przegladarce i podpisany sumą kontrolną: reczna edycja salda w DevTools sciaga kurza policje (policja.js): dodane monety znikaja i jest mandat.
   (Bez serwera nie da sie zabezpieczyc tego w 100%, to ochrona przed przypadkowym i prostym oszukiwaniem.) */
(function(){
'use strict';
/* wlasna strona kurczaka (ramka z ?kurczak=1): czysta jak u nowego goscia, pamiec tylko w tej ramce, nic nie rusza kont uzytkownika */
const BOTPAGE=window.parent!==window&&/[?&]kurczak=1(&|$)/.test(location.search);
if(BOTPAGE)for(const n of ['localStorage','sessionStorage']){const m=new Map();Object.defineProperty(window,n,{configurable:true,value:{getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear()}})}
const SALT='kurczak-2026-złote-jajko',KEY='cpck',REWARD=[50,100,150,200],TIERN=['Łatwy','Normalny','Trudny','HIPER'];
/* Adres wlasnego proxy Gemini (np. Cloudflare Worker z ukrytym kluczem) dla planu Chicken. Gdy pusty, Gemini dziala tylko z kluczem wklejonym w trybie edycji (?edit). Plan Pro (WebLLM) kupuje sie za monetki: 5 000 na miesiac albo 50 000 na rok. */
const PROXY='';
const h53=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}
  a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);
  return(4294967296*(2097151&b)+(a>>>0)).toString(36)};
const b64=s=>btoa(unescape(encodeURIComponent(s))),unb64=s=>decodeURIComponent(escape(atob(s)));
const START_T=50,START_C=100,TOKEN_COINS=5,PER_TOKEN=10;  /* cena tokenu w monetkach; slowa za 1 token */
const words=s=>(String(s).match(/\S+/g)||[]).length;
/* monetki wygrane przez kurczaka (bota) kosztuja: 1 token za kazde 10 monetek, zeby nie dalo sie ich nabic przez noc */
const BOT_COINS=5;
let poor=0;
const NEW=()=>({c:START_C,t:START_T,own:{},dl:{},w:{},n:0,ch:0,v:2});
let S=NEW();
/* lustro: kopia ostatniego zapisu zrobionego przez gre. Saldo inne niz w lustrze = ktos zmienil je recznie (komenda) */
const MIRROR='ck_lustro',FINE=500;
const seal=raw=>raw+'~'+h53(SALT+raw+SALT);
const parse=raw=>{const i=raw.lastIndexOf('.'),body=raw.slice(0,i);if(h53(body+SALT)!==raw.slice(i+1))throw 0;return JSON.parse(unb64(body))};
const lget=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
function mirrored(){const m=lget(MIRROR);if(!m)return null;const raw=m.slice(0,m.lastIndexOf('~'));return seal(raw)===m?raw:null}
function write(){S.n++;const body=b64(JSON.stringify(S)),raw=body+'.'+h53(body+SALT);try{localStorage.setItem(MIRROR,seal(raw));localStorage.setItem(KEY,raw)}catch(e){}}
const read=o=>{const s={...NEW(),...o};if(s.fine>FINE)s.fine=FINE;/* konta sprzed zmiany dostaja jednorazowo co najmniej stan startowy */
  if(!o.v){s.c=Math.max(s.c,START_C);s.t=Math.max(s.t,START_T)}return s};
function load(){const raw=lget(KEY),good=mirrored();
  if(good){S=read(parse(good));if(raw===good)return;if(raw===null){write();return}caught(raw);return}
  if(!raw){S=NEW();S.m=1;write();return}
  try{const o=parse(raw);S=read(o);if(o.m)caught(raw);else{S.m=1;write()}}catch(e){S=NEW();caught(raw)}}
/* zlapany: wraca ostatni uczciwy stan, a sprawa zostaje zapisana do konca przesluchania (odswiezenie nic nie da) */
function caught(raw,how){let fake=null;try{fake=parse(raw)}catch(e){try{fake=JSON.parse(unb64(raw.slice(0,raw.lastIndexOf('.'))))}catch(x){}}
  const n=v=>Math.max(0,Number(v)||0),dc=fake?Math.max(0,n(fake.c)-S.c):0,dt=fake?Math.max(0,n(fake.t)-S.t):0;
  S.m=1;S.k=(S.k||0)+1;S.arr={c:dc,t:dt,how:how||'komenda w konsoli przeglądarki'};write();setTimeout(police,0)}
/* strazniki: co sekunde porownanie zapisu z lustrem */
let odd=null;
function guard(){const raw=lget(KEY),good=mirrored();if(good&&raw===good||!good&&!raw){odd=null;return}
  if(odd!==raw){odd=raw;setTimeout(guard,400);return}odd=null;load();pill();ls.forEach(f=>f())}
/* mandat tyle, ile dopisano (token liczy sie jak 5 monetek): od 5 do 500; gdy kwoty nie da sie odczytac, 50 */
const fineFor=a=>{const n=(a.c||0)+(a.t||0)*TOKEN_COINS;return n?Math.min(FINE,Math.max(5,n)):50};
function police(){if(!S.arr||!window.POLICJA||window.top!==window)return;
  if(document.readyState=='loading'){document.addEventListener('DOMContentLoaded',police,{once:true});return}
  POLICJA.arrest({...S.arr,fine:fineFor(S.arr),llm:offReady()&&navigator.gpu?judge:null},fine=>{delete S.arr;if(fine)S.fine=Math.min(FINE,(S.fine||0)+fine);else{S.fine=0;S.k=0}save()})}
async function judge(msgs,system){const e=await offEngine();const r=await e.chat.completions.create({messages:[{role:'system',content:system},...msgs],temperature:.6,max_tokens:140});return((r.choices[0]||{}).message||{}).content||''}
function save(){write();pill();ls.forEach(f=>f())}
const ls=[];load();
addEventListener('storage',e=>{if(e.key==KEY){guard();const good=mirrored();if(good&&lget(KEY)===good){S=read(parse(good));pill();ls.forEach(f=>f());police()}}});
setInterval(guard,1000);
/* zimowy styl: tylko w sezonie, dolaczany tak samo jak policja */
if(!window.ZIMA){const z=document.createElement('script');z.src=(document.currentScript.src||'kurczaki.js').replace(/kurczaki\.js.*$/,'zima.js');document.head.appendChild(z)}
/* policje dolacza ten plik, nie index.html: zapis z edytora strony (?edit) nie moze jej zgubic */
if(!window.POLICJA){const p=document.createElement('script');p.src=(document.currentScript.src||'kurczaki.js').replace(/kurczaki\.js.*$/,'policja.js');p.onload=()=>{pill();police()};document.head.append(p)}

/* ---------- sklep: dodatki do gier ---------- */
const GAMES=[['lis','Walnij lisa'],['proca','Kurczak strzelec'],['ucieczka','Ucieczka przed lisem'],['liga','Kurza Liga'],['waz','Ziarenko po ziarenku'],['kurnik','Obrona kurnika'],['football','Chicken Football'],['pingpong','Chicken Ping Pong'],['spada','Spadający Kurczak'],['kosmos','Kosmiczny Kurnik']];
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
 {id:'pingpong_s',g:'pingpong',n:'Wolne jajko',d:'Jajko przyspiesza o połowę wolniej.',p:250,i:'🐌'},
 {id:'spada_h',g:'spada',n:'Poduszka z piór',d:'+1 życie na start.',p:200,i:'🪶'},
 {id:'spada_m',g:'spada',n:'Magnes na ziarno',d:'Łapiesz ziarno z większej odległości.',p:150,i:'🧲'},
 {id:'kosmos_h',g:'kosmos',n:'Tarcza ze skorupki',d:'+1 życie na start.',p:250,i:'🥚'},
 {id:'kosmos_s',g:'kosmos',n:'Podwójne ziarno',d:'Strzelasz dwoma ziarnami naraz.',p:300,i:'🌽'}];
const PRO={m:{price:5000,days:30,n:'miesiąc'},y:{price:50000,days:365,n:'rok'}},DAILY=50;
const PACKS=[[1,5],[5,25],[10,50]];  /* [tokeny, monetki]: 5 monetek = 1 token */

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

/* ---------- swieta: prezenty i darmowe Pro (wyglad w zima.js) ---------- */
const GIFTS=[[50,5],[60,10],[80,5],[100,10],[150,20]],XDAYS=3;  /* [monetki, tokeny] */
/* sezon: od 1 grudnia do 6 stycznia; zwraca rok grudnia albo 0 poza sezonem */
const xmas=()=>{const d=new Date(),m=d.getMonth();return m==11?d.getFullYear():m==0&&d.getDate()<=6?d.getFullYear()-1:0};

/* ---------- przelewy i alarm ----------
   Kazda wplata ma ID zrodla (gra, prezent, pobranie...). Alarm: wywolanie z konsoli albo wiecej niz MAXWIN monetek naraz
   (najwyzsza uczciwa nagroda: 200 za HIPER). */
const MAXWIN=200;
const SRCN={operator:'Operator',prezent:'Prezent',pobranie:'Pierwsze pobranie',pro:'Codzienne tokeny Pro',sklep:'Zakup tokenów'};
const srcName=id=>SRCN[id]||(GAMES.find(g=>g[0]===id)||[])[1]||id;
/* ramki stosu: ta funkcja, metoda CHK, wywolujacy. Skrypt strony ma adres strony, kod z konsoli go nie ma */
function fromConsole(){const f=String(new Error().stack||'').split('\n').filter(l=>/:\d+:\d+/.test(l));if(!String(new Error().stack||''))return false;
  const home=location.protocol=='file:'?'file:':location.origin;return!(f[2]||'').includes(home)}
function alarm(how,c,t){caught(lget(KEY)||'',how);S.arr={c,t,how};write()}
/* false = przelew zablokowany */
function transfer(id,c,t){if(c>MAXWIN){alarm('przelew '+c+' monetek (ID: '+id+'), a najwięcej wolno '+MAXWIN,c,t);return false}
  S.log=[{id,c,t,at:Date.now()},...(S.log||[])].slice(0,20);return true}

/* ---------- API dla gier i strony ---------- */
const CHK={
  get coins(){return S.c},get tokens(){return S.t},count:id=>+S.own[id]||0,
  /* start rozgrywki: zuzywa po 1 sztuce kazdego posiadanego dodatku tej gry i zwraca, ktore dzialaja */
  use(game){const on={},names=[];for(const it of ITEMS)if(it.g==game&&+S.own[it.id]>0){S.own[it.id]=+S.own[it.id]-1;on[it.id]=true;names.push(it.n)}
    if(names.length){save();toast('Dodatek w grze',names.join(', '))}return on},REWARD,TIERN,ITEMS,
  coinEl,tokenEl,
  /* nagroda za wygrana: tier 0..3, zabezpieczenie przed spamem (min. 20 s miedzy nagrodami w tej samej grze) */
  /* from = prog juz wyplacony w tej rozgrywce (-1 lub brak = nic): wtedy doplaca tylko roznice */
  win(game,tier,label,from){if(fromConsole()){alarm('przelew z konsoli (ID: console)',REWARD[Math.max(0,Math.min(3,tier|0))],0);return 0}
    tier=Math.max(0,Math.min(3,tier|0));const up=from>=0,now=Date.now();S.w=S.w||{};
    const bot=!!(window.CKCTL&&window.CKCTL.bot),cost=bot?Math.ceil((REWARD[tier]-(up?REWARD[from]:0))/BOT_COINS):0;
    if(cost>S.t){if(now-poor>8000){poor=now;toast('Za mało tokenów','Kurczak potrzebuje '+cost+', żeby zarobić te monetki')}return 0}if(!up&&S.w[game]&&now-S.w[game]<20000)return 0;S.w[game]=now;
    const v=REWARD[tier]-(up?REWARD[from]:0);
    if(!GAMES.some(g=>g[0]===game)){alarm('przelew z nieznanym ID: '+game,v,0);return 0}
    if(!transfer(game,v,0))return 0;
    const pay=Math.min(v,S.fine||0);if(pay)S.fine-=pay;S.c+=v-pay;S.t-=cost;save();if(cost)toast('−'+cost+' tokenów','Praca kurczaka');
    if(pay&&window.POLICJA){POLICJA.pay(pay);toast('−'+pay+' monetek na mandat',S.fine?'Zostało '+S.fine:'Mandat spłacony!')}
    if(v>pay)toast('+'+(v-pay)+' monetek',(label||'Wygrana')+' · '+TIERN[tier]);return v},
  get fine(){return S.fine||0},
  /* koszt wiadomosci: slowa sie sumuja, co pelne 10 schodzi 1 token */
  cost(text){return Math.floor(((S.wd||0)+words(text))/PER_TOKEN)},
  pay(text){const n=CHK.cost(text);if(S.t<n)return false;S.wd=((S.wd||0)+words(text))%PER_TOKEN;S.t-=n;save();return true},
  buy(id){const it=ITEMS.find(i=>i.id==id);if(!it||S.c<it.p)return false;S.c-=it.p;S.own[id]=(+S.own[id]||0)+1;save();toast('Kupiono: '+it.n,'−'+it.p+' monetek');return true},
  buyTokens(tokens,coins){const pk=PACKS.find(x=>x[0]===tokens&&x[1]===coins);if(!pk){alarm('zakup tokenów poza cennikiem (ID: console)',0,Number(tokens)||0);return false}if(S.c<coins||!transfer('sklep',-coins,tokens))return false;S.c-=coins;S.t+=tokens;save();toast('+'+tokens+' tokenów','−'+coins+' monetek');return true},
  /* pierwsze pobranie programu = 100 tokenow */
  download(name){if(fromConsole()){alarm('tokeny za pobranie z konsoli (ID: console)',0,100);return 0}S.dl=S.dl||{};if(S.dl[name]||!transfer('pobranie',0,100))return 0;S.dl[name]=1;S.t+=100;save();toast('+100 tokenów','Pierwsze pobranie: '+name);return 100},
  onChange:f=>ls.push(f),
  /* operator (?Add): token jest sprawdzany przy kazdym dodaniu, wiec limit 200 i blokada konsoli go nie dotycza */
  async operatorAdd(token,c,t){const n=v=>Math.max(0,Math.min(1000000,Math.floor(+v)||0));c=n(c);t=n(t);
    if(!window.POLICJA||!await POLICJA.isOperator(String(token)))return false;
    S.c+=c;S.t+=t;S.log=[{id:'operator',c,t,at:Date.now()},...(S.log||[])].slice(0,20);save();if(c||t)toast('+'+c+' monetek, +'+t+' tokenów','Operator');return true},
  xmas,GIFTS:GIFTS.length,
  giftOpened:i=>!!(S.gift||{})[xmas()+'_'+i],
  /* kazdy prezent raz na sezon */
  openGift(i){const y=xmas(),g=GIFTS[i];if(fromConsole()){alarm('prezent otwarty z konsoli (ID: console)',g?g[0]:0,g?g[1]:0);return null}if(!y||!g||CHK.giftOpened(i)||!transfer('prezent',g[0],g[1]))return null;S.gift={...S.gift,[y+'_'+i]:1};S.c+=g[0];S.t+=g[1];save();return{coins:g[0],tokens:g[1]}},
  /* darmowe Pro: raz na sezon, do odbioru do konca 1 stycznia */
  freePro(){const y=xmas();return y&&new Date()<new Date(y+1,0,2)?{days:XDAYS,taken:S.xpro===y}:null},
  takeFreePro(){if(fromConsole()){alarm('darmowe Pro wzięte z konsoli (ID: console)',0,0);return false}const f=CHK.freePro();if(!f||f.taken)return false;S.xpro=xmas();S.pro=Math.max(Date.now(),S.pro||0)+XDAYS*864e5;save();toast('Plan Pro na '+XDAYS+' dni 🎄','Wesołych Świąt!');CHK.daily();return true},
  isPro:()=>(S.pro||0)>Date.now(),proUntil:()=>S.pro||0,
  buyPro(k){const P=PRO[k];if(!P||S.c<P.price)return false;S.c-=P.price;S.pro=Math.max(Date.now(),S.pro||0)+P.days*864e5;save();toast('Plan Pro aktywny','−'+P.price+' monetek');CHK.daily();return true},
  /* Pro: codzienne tokeny, raz na dzien kalendarzowy */
  daily(){if(!CHK.isPro())return 0;const d=new Date().toLocaleDateString('sv');if(S.day&&d<=S.day)return 0;S.day=d;transfer('pro',0,DAILY);S.t+=DAILY;save();toast('+'+DAILY+' tokenów','Codzienne tokeny Pro');return DAILY}
};
Object.defineProperty(window,'CHK',{value:CHK});

/* ---------- chmura: Chicken Account (Supabase) ----------
   Zalogowany ma monetki, tokeny, dodatki, Pro, mandat i rekordy na koncie. Zapis w przegladarce zostaje (gry dzialaja bez sieci). */
const SB_URL='https://ieaxhrpooakjmepexsoh.supabase.co',SB_KEY='sb_publishable_rZYwXV-AIpYTqbZsT-w4nw_fEM-2zmJ',SB_SESSION='sb-ieaxhrpooakjmepexsoh-auth-token';
const CLOUD=window.top===window&&!BOTPAGE,META='ck_chmura',DOMAIN='@konta.kurczak.lonski.pl';
let sbp=null,cloudName='',cloudErr='';
const sb=()=>sbp||(sbp=import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm').then(m=>m.createClient(SB_URL,SB_KEY)).catch(e=>{sbp=null;throw e}));
const meta=()=>{try{return JSON.parse(lget(META))}catch(e){return null}};
const snapshot=()=>{const o={...S,rec:lget('cpgry')||'{}'};delete o.n;return o};
function changed(){pill();ls.forEach(f=>f())}
/* czysta przegladarka, jak u goscia */
function wipe(){S=NEW();S.m=1;write();try{localStorage.removeItem('cpgry');localStorage.removeItem(META)}catch(e){}}
async function syncNow(){const db=await sb(),{data:{session}}=await db.auth.getSession();
  if(!session){cloudName='';return false}
  cloudName=session.user.email.split('@')[0];
  const good=mirrored();if(good&&lget(KEY)===good)S=read(parse(good));
  let m=meta();if(m&&m.uid!==session.user.id){wipe();m=null}
  const snap=snapshot(),sum=h53(JSON.stringify(snap)),sent=S.c;
  const{data,error}=await db.rpc('sync_state',{p_state:m&&m.sum===sum?null:snap,p_base:m?m.base:null,p_rev:m?m.rev:null});
  if(error)throw error;
  let now;
  if(data.state){/* konto ma nowszy stan (inne urzadzenie): bierzemy go */
    if(!m)try{localStorage.setItem('ck_przed_chmura',lget(KEY))}catch(e){}
    const{rec,...o}=data.state;S={...read(o),n:S.n,c:data.coins};write();try{localStorage.setItem('cpgry',rec||'{}')}catch(e){}
    now=snapshot();changed();setTimeout(police,0)}
  else{const d=data.coins-sent;if(d){S.c=Math.max(0,S.c+d);write();changed()}now={...snap,c:data.coins}}
  localStorage.setItem(META,JSON.stringify({uid:session.user.id,rev:data.rev,base:data.coins,sum:h53(JSON.stringify(now))}));
  return true}
/* jedna synchronizacja naraz, takze miedzy kartami (inaczej monety doliczylyby sie dwa razy) */
let chain=Promise.resolve();
function sync(){const job=()=>navigator.locks?navigator.locks.request(META,syncNow):syncNow();
  const p=chain.then(job).then(ok=>{cloudErr='';return ok},e=>{cloudErr='Brak połączenia z chmurą, spróbuję ponownie.';throw e});chain=p.catch(()=>{});return p}
let due=0;
function later(){if(!CLOUD||!lget(SB_SESSION))return;clearTimeout(due);due=setTimeout(()=>sync().catch(()=>{}),3000)}
if(CLOUD){ls.push(later);const tick=()=>{if(lget(SB_SESSION))sync().catch(()=>{})};
  setTimeout(tick,0);setInterval(tick,30000);document.addEventListener('visibilitychange',tick)}
/* okienko konta w Chicken Shop: powstaje raz, zeby odswiezanie sklepu nie kasowalo wpisanego hasla */
function cloudBox(){const box=document.createElement('div');box.className='ckc ckkonto';
  const el=(t,p)=>Object.assign(document.createElement(t),p);
  function draw(){box.innerHTML='';box.append(el('b',{textContent:'☁️ Konto w chmurze'}));
    const msg=el('p',{textContent:cloudErr});msg.setAttribute('role','status');
    if(lget(SB_SESSION)){const who=el('p',{textContent:cloudName?'Zalogowano: '+cloudName+'. Monetki i rekordy są zapisane na koncie.':'Łączę z kontem…'});
      const out=el('button',{className:'bt w',textContent:'Wyloguj'});
      out.onclick=async()=>{out.disabled=true;msg.textContent='Zapisuję…';try{await sync();const db=await sb();await db.auth.signOut({scope:'local'});wipe();location.reload()}
        catch(e){out.disabled=false;msg.textContent='Nie udało się zapisać stanu, więc nie wylogowuję. Spróbuj za chwilę.'}};
      /* przelew do aplikacji od razu w oknie profilu */
      const pay=el('iframe',{src:'przelew/',title:'Przelew do aplikacji'});pay.style.cssText='width:100%;height:520px;border:0;border-radius:12px;margin:8px 0';
      box.append(who,pay,out,msg);return}
    const login=el('input',{placeholder:'login (a-z, 0-9, _)',autocomplete:'username'}),pass=el('input',{type:'password',placeholder:'hasło (min. 8 znaków)',autocomplete:'current-password'});
    login.setAttribute('aria-label','Login');pass.setAttribute('aria-label','Hasło');
    const go=up=>async()=>{const name=login.value.trim().toLowerCase();if(!/^[a-z0-9_]{3,20}$/.test(name)||pass.value.length<8){msg.textContent='Login: 3–20 znaków (a-z, 0-9, _), hasło: min. 8 znaków.';return}
      msg.textContent='Chwila…';try{const db=await sb(),creds={email:name+DOMAIN,password:pass.value};
        const{data,error}=await(up?db.auth.signUp(creds):db.auth.signInWithPassword(creds));
        if(error||!data.session){msg.textContent=up?'Nie udało się założyć konta (login może być zajęty albo rejestracja jest jeszcze wyłączona).':'Zły login lub hasło.';return}
        await sync();location.reload()}
      catch(e){msg.textContent='Brak połączenia z chmurą.'}};
    const row=el('div',{className:'pr'});row.append(el('button',{className:'bt',textContent:'Zaloguj',onclick:go(false)}),el('button',{className:'bt w',textContent:'Załóż konto',onclick:go(true)}));
    box.append(el('p',{textContent:'Załóż konto, a monetki, tokeny, dodatki i rekordy przeniosą się do chmury. Hasła nie da się odzyskać, zapisz je.'}),login,pass,row,msg)}
  draw();if(CLOUD&&lget(SB_SESSION))sync().then(draw,draw);return box}
/* profil w lewym gornym rogu i pytanie o konto przy pierwszym wejsciu; GUEST = wybral gre bez konta */
const GUEST='ck_gosc';
const userName=()=>{try{return JSON.parse(lget(SB_SESSION)).user.email.split('@')[0]}catch(e){return''}};
function accountWindow(){document.getElementById('ckprofw')?.remove();const inAcc=!!lget(SB_SESSION);
  const ov=document.createElement('div');ov.id='ckprofw';ov.className='ckov';const col=document.createElement('div');col.className='ckprofc';
  const close=()=>{if(!lget(SB_SESSION))try{localStorage.setItem(GUEST,'1')}catch(e){}ov.remove()};
  const b=document.createElement('button');b.className='bt w';b.textContent=inAcc?'Zamknij':'Graj jako gość';b.onclick=close;
  col.append(cloudBox(),b);ov.append(col);ov.onclick=e=>{if(e.target==ov)close()};document.body.append(ov)}
function profileUI(){const mb=document.getElementById('mb');if(!mb||!CLOUD)return;
  document.getElementById('ckprof')?.remove();document.getElementById('ckprofw')?.remove();
  const b=document.createElement('button');b.id='ckprof';b.className='bt w';const name=userName();
  b.textContent='👤 '+(name||'Gość');b.setAttribute('aria-label',name?'Profil: '+name:'Profil: zaloguj się');b.onclick=accountWindow;mb.after(b);
  /* pierwsze wejscie (nie przy przesluchaniu, edycji ani stronie operatora) */
  if(!name&&!lget(GUEST)&&!S.arr&&!/[?&](add|edit)(=|&|$)/i.test(location.search))accountWindow()}
if(document.readyState=='loading')document.addEventListener('DOMContentLoaded',profileUI,{once:true});else setTimeout(profileUI,0);

/* ---------- ui: pigulka w naglowku i toasty ---------- */
/* zapis z edytora strony kopiuje tez wstawione style: stara kopie usuwamy, zeby nie nadpisywala nowych */
document.getElementById('ckcss')?.remove();
const css=document.createElement('style');css.id='ckcss';css.textContent=`
body:has(#lk:not([hidden])) #ckp{margin-right:72px}
#ckp{margin-left:auto;display:flex;gap:6px;align-items:center;text-decoration:none}
#ckp span{display:inline-flex;align-items:center;gap:6px;background:var(--card);border:1px solid var(--ln);border-radius:22px;padding:4px 12px 4px 5px;font:900 15px var(--F);color:var(--tx)}
#ckp span.t{border-color:#f6c21a}
#cktoast{position:fixed;right:16px;bottom:16px;z-index:1100;display:flex;flex-direction:column;gap:8px;pointer-events:none}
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
.ckplans{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px}.ckplans .bt{margin-top:6px}.ckplans .bt[disabled]{opacity:.45;cursor:default}.ckinfo{font-size:12px;color:var(--mu)}
.ckbarrow{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px}.ckbarrow select{width:auto;max-width:100%}.ckbarrow .bt{padding-top:6px;padding-bottom:6px}.ckbarrow .bt[disabled]{opacity:.45}
.ckword{animation:ckword .5s ease-out both}@keyframes ckword{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:reduce){.ckword{animation:none}}
.ckcur{display:inline-block;width:8px;height:1.05em;margin-left:3px;border-radius:3px;background:var(--acc);vertical-align:text-bottom;animation:ckcur .9s ease-in-out infinite}@keyframes ckcur{50%{opacity:.15}}
.ckplay{border:2px solid #f6c21a;border-radius:14px;background:var(--card);padding:8px;margin-bottom:10px}
.ckplay .ckbarrow{margin:0 0 8px}.ckplay .stage{position:relative;max-width:560px;margin:0 auto}.ckplay .lock{position:absolute;inset:0;z-index:2}.ckplay .lock[hidden]{display:none}
.ckplay.big{position:fixed;inset:0;z-index:1000;margin:0;border-radius:0;display:flex;flex-direction:column;justify-content:center;overflow-x:hidden;overflow-y:auto;background:var(--bg,#14151F)}
.ckplay.big .ckbarrow{justify-content:center;flex:none}.ckplay.big .stage{width:min(96vw,calc((100vh - 130px)*1.777));max-width:none;flex:none}
.cktalk{display:flex;gap:8px;width:100%;max-width:760px;margin:8px auto 0;flex:none}.cktalk input{flex:1;min-width:0}
.cklist{z-index:1050}.ckrows{display:flex;flex-direction:column;gap:6px;max-height:50vh;overflow-y:auto}.ckrows button{flex:none;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;text-align:left}
.ckkonto{max-width:420px;margin:10px 0}#ckprof{white-space:nowrap;max-width:40vw;overflow:hidden;text-overflow:ellipsis}#ckprofw{z-index:1050}.ckprofc{width:100%;max-width:360px;max-height:100%;overflow-y:auto;display:flex;flex-direction:column;gap:8px}.ckprofc .ckkonto{margin:0;background:var(--card)}.ckkonto input{box-sizing:border-box;width:100%;margin:4px 0;padding:10px 12px;border:1px solid var(--ln);border-radius:10px;background:var(--card);color:var(--tx);font:600 15px var(--F)}
.ckchips{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 8px;margin-bottom:4px;scrollbar-width:thin}
.ckchip{flex:none;display:inline-flex;align-items:center;background:var(--card);border:1.5px solid var(--ln);border-radius:999px;color:var(--tx);font:700 14px var(--F);transition:border-color .15s,background .15s}
.ckchip:hover{border-color:var(--acc)}.ckchip button{border:0;background:none;color:inherit;font:inherit;cursor:pointer}.ckchip .t{padding:8px 14px;max-width:180px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.ckchip.on{background:var(--acc);border-color:var(--acc);color:#fff}.ckchip .x{margin-right:5px;width:24px;height:24px;border-radius:50%;background:#fff3;font-size:11px;padding:0}.ckchip .x:hover{background:#fff6}
.ckchip.new{border-style:dashed;border-color:var(--acc);color:var(--acc);padding:8px 14px;cursor:pointer}.ckchips [disabled],.ckbarrow .ckpill[disabled],.ckseg button[disabled]{opacity:.45;cursor:default}
.ckseg{display:inline-flex;flex-wrap:wrap;justify-content:center;max-width:100%;gap:3px;padding:3px;background:var(--card);border:1.5px solid var(--ln);border-radius:999px}.ckseg button{border:0;background:none;color:var(--tx);font:700 13px var(--F);padding:6px 12px;border-radius:999px;cursor:pointer}.ckseg button.on{background:var(--acc);color:#fff}
.ckpill{border:1.5px solid var(--ln);background:var(--card);color:var(--tx);border-radius:999px;font:700 13px var(--F);padding:9px 14px;cursor:pointer}.ckpill.on{background:var(--acc);border-color:var(--acc);color:#fff}.ckpill.gold{border-color:#f6c21a;background:#f6c21a22}
body.ckbig main{z-index:1000}.ckplay .stage.web{max-width:760px;overflow:hidden;border:3px solid #2b2118;border-radius:12px;background:#fff}.stage.web iframe{width:1100px;height:690px;border:0;transform-origin:0 0;display:block}
.ckplay.big .stage.web{width:min(96vw,calc((100vh - 220px)*1.594))}.cklog{max-width:760px;width:100%;margin:8px auto 0;max-height:110px;overflow-y:auto;font:12px/1.6 Consolas,monospace;color:var(--mu);white-space:pre-wrap;flex:none}
body.ckfs #pg{height:calc(100vh / var(--z,1));height:calc(100dvh / var(--z,1));min-height:0;display:flex;flex-direction:column;overflow:clip}
body.ckfs header{flex:none;height:56px}body.ckfs #wsp,body.ckfs #deco{display:none}
html body.ckfs main{flex:1;min-height:0;width:100%;max-width:none;padding-top:8px;padding-bottom:8px!important;padding-left:12px;display:flex;flex-direction:column}
html body.ckfs:not(.ed) main{padding-right:12px}
body.ckfs .ckw{padding:0;margin:0;max-width:none;flex:1;min-height:0;display:flex;flex-direction:column}body.ckfs .ckw>*{flex:none}
body.ckfs .ckh{margin:0 0 6px;flex-wrap:wrap;row-gap:4px}body.ckfs .ckoff>.ckset{margin:0;padding:0;border:0;background:none}body.ckfs .ckoff .bt{min-height:34px;padding:5px 12px;font-size:13px}body.ckfs .ckh img{height:34px!important}body.ckfs .ckh h1{font-size:20px;margin:0}body.ckfs .ckh .ckbal{display:none}
body.ckfs .ckw .ckbarrow{margin-bottom:6px}body.ckfs .ckchips{margin-bottom:0}body.ckfs .cknote{margin:4px 0 0;font-size:11px;line-height:1.3}
body.ckfs .ckw>.ckarea{flex:1;min-height:0;display:flex;gap:10px}
.ckside:empty{display:none}body.ckfs .cktools{display:flex;flex-wrap:wrap;column-gap:14px;align-items:center}body.ckfs .cktools .ckchips{max-width:100%;min-width:0}body.ckfs .ckside{flex:1.5;min-width:0;min-height:0;overflow-y:auto}body.ckfs .ckside .ckplay{margin:0}
body.ckfs .ckarea>.ckchat{flex:1;min-width:0;min-height:0;height:auto}
@media(max-width:899px){body.ckfs .ckw>.ckarea{flex-direction:column}body.ckfs .ckside{flex:0 1 auto;max-height:62%}body.ckfs .ckarea>.ckchat{min-height:120px}body.ckfs .cklog{max-height:52px}
body.ckfs .cknote{display:none}body.ckfs .ckw:has(.ckside>*) :is(.ckh,.cktools){display:none}
body.ckfs .ckplay{padding:5px}body.ckfs .ckplay .ckbarrow{gap:5px;margin-bottom:5px}body.ckfs .ckplay .ckbarrow b{width:100%;font-size:14px}body.ckfs .ckplay .bt{min-height:32px;padding:4px 10px;font-size:13px}}
`;document.head.appendChild(css);
let pl,tt;
function pill(){if(!pl)return;pl.innerHTML='';const a=document.createElement('span');a.title='Monetki';a.append(coinEl(26,'sys'),String(S.c));
  const b=document.createElement('span');b.className='t';b.title='Chicken tokeny';b.append(tokenEl(26),String(S.t));pl.append(a,b);if(window.POLICJA&&window.top===window)POLICJA.badge(S.fine||0)}
function mount(){const hd=document.querySelector('header');if(!hd||pl)return;pl=document.createElement('a');pl.id='ckp';pl.href='#sklep';hd.append(pl);pill();
  tt=document.createElement('div');tt.id='cktoast';document.body.append(tt);setTimeout(police,0)}
function toast(a,b){if(!tt)return;
  /* w grze na pelnym ekranie widac tylko element pelnoekranowy, wiec komunikat musi byc w nim */
  const host=document.fullscreenElement||document.body;if(tt.parentNode!==host)host.append(tt);const d=document.createElement('div');d.append(coinEl(30));const w=document.createElement('div');w.style.cssText='background:none;padding:0;box-shadow:none;animation:none;display:block';w.innerHTML=a.replace(/</g,'&lt;')+(b?'<small>'+b.replace(/</g,'&lt;')+'</small>':'');d.append(w);tt.append(d);setTimeout(()=>d.remove(),3800)}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
if(document.readyState=='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
/* pierwsze pobranie programu: kazdy link do pliku z folderu pliki/ albo z atrybutem download */
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;const h=a.getAttribute('href')||'';
  if(a.hasAttribute('download')||/(^|\/)pliki\//.test(h)||/\.(zip|exe|jar|msi)(\?|$)/i.test(h)){const n=decodeURIComponent(h.split('?')[0].split('/').pop()||h);CHK.download(n)}},true);

/* ---------- operator: adres strony z ?Add ---------- */
function operatorBox(){if(!/[?&]add(=|&|$)/i.test(location.search)||window.top!==window)return;
  const ov=document.createElement('div');ov.id='ckop';ov.style.cssText='position:fixed;inset:0;z-index:100;background:#000a;display:flex;align-items:center;justify-content:center;padding:16px';
  const box=document.createElement('form');box.style.cssText='background:var(--pan);border:1px solid var(--ln);border-radius:16px;padding:22px;width:100%;max-width:420px;display:flex;flex-direction:column;gap:10px';ov.append(box);document.body.append(ov);
  const add=(tag,props)=>{const e=Object.assign(document.createElement(tag),props);box.append(e);return e};
  add('h2',{textContent:'Operator'}).style.margin='0';
  const tok=add('input',{type:'password',placeholder:'Wpisz token operatora',autocomplete:'off'});tok.setAttribute('aria-label','Token operatora');
  const msg=add('p',{});msg.style.margin='0';const ok=add('button',{className:'bt',type:'submit',textContent:'Wejdź'});
  const no=add('button',{className:'bt w',type:'button',textContent:'Zamknij'});no.onclick=()=>ov.remove();tok.focus();
  let inside=false,c,t;
  box.onsubmit=async e=>{e.preventDefault();
    if(!inside){if(!await CHK.operatorAdd(tok.value,0,0)){msg.textContent='Zły token.';return}
      inside=true;tok.hidden=true;msg.textContent='Ile dodać?';
      const field=label=>{const i=document.createElement('input');i.type='number';i.min=0;i.placeholder=label;i.setAttribute('aria-label',label);box.insertBefore(i,ok);return i};
      c=field('Monetki');t=field('Tokeny');ok.textContent='Dodaj';c.focus();return}
    if(await CHK.operatorAdd(tok.value,c.value,t.value)){msg.textContent='Dodano ✓ Masz '+S.c+' monetek i '+S.t+' tokenów.';c.value=t.value=''}}}
if(document.readyState=='complete')operatorBox();else addEventListener('load',operatorBox);

/* ---------- strona: Chicken Shop ---------- */
CHK.pageShop=function(m){m.innerHTML='';const w=document.createElement('div');w.className='ckw';m.append(w);const konto=cloudBox();
  function draw(){w.innerHTML='';const hd=document.createElement('div');hd.className='ckh';hd.innerHTML='<h1>Chicken Shop</h1>';const bal=document.createElement('div');bal.className='ckbal';
    const a=document.createElement('span');a.append(coinEl(34,'sys'),S.c+' monetek');const b=document.createElement('span');b.append(tokenEl(34),S.t+' tokenów');bal.append(a,b);hd.append(bal);w.append(hd,konto);
    const p=document.createElement('p');p.style.color='var(--mu)';p.textContent='Monetki zdobywasz za wygrane w grach: Łatwy 50, Normalny 100, Trudny 150, HIPER 200. Pierwsze pobranie każdego programu daje 100 tokenów. 5 monetek = 1 token, a 1 token to 10 napisanych słów.';w.append(p);
    const h1=document.createElement('h2');h1.className='cks';h1.append(tokenEl(26),' Chicken tokeny');w.append(h1);const g1=document.createElement('div');g1.className='ckg';
    PACKS.forEach(([t,c])=>{const d=document.createElement('div');d.className='ckc';d.innerHTML='<b>Tokeny: '+t+'</b><p>'+t*PER_TOKEN+' słów do Chicken AI.</p>';const r=document.createElement('div');r.className='pr';
      const bt=document.createElement('button');bt.className='bt';bt.append(coinEl(20,'sys'),' '+c);bt.style.gap='6px';bt.disabled=S.c<c;bt.onclick=()=>{CHK.buyTokens(t,c)};r.append(bt);d.append(r);g1.append(d)});w.append(g1);
    for(const[gid,gn]of GAMES){const h=document.createElement('h2');h.className='cks';h.textContent=gn;w.append(h);const g=document.createElement('div');g.className='ckg';
      ITEMS.filter(i=>i.g==gid).forEach(it=>{const own=+S.own[it.id]||0,d=document.createElement('div');d.className='ckc'+(own?' on':'');d.innerHTML='<b>'+it.i+' '+esc(it.n)+'</b><p>'+esc(it.d)+'</p>';const r=document.createElement('div');r.className='pr';
        const q=document.createElement('span');q.style.cssText='font-size:13px;color:var(--mu)';q.textContent=own?'Masz: '+own+' szt.':'na 1 grę';
        const bt=document.createElement('button');bt.className='bt';bt.append(coinEl(20,'sys'),' '+it.p);bt.style.gap='6px';bt.disabled=S.c<it.p;bt.onclick=()=>CHK.buy(it.id);r.append(q,bt);d.append(r);g.append(d)});w.append(g)}
    const n=document.createElement('p');n.className='cknote';n.textContent='Dodatki są jednorazowe: po 1 sztuce każdego posiadanego dodatku zużywa się sama na start gry. Saldo jest zapisane w tej przeglądarce i podpisane sumą kontrolną. Zmiana wartości ręcznie kończy się wizytą kurzej policji i mandatem.';w.append(n);
    /* historia przelewow: ID zrodla, kwota, godzina */
    if((S.log||[]).length){const h=document.createElement('h2');h.className='cks';h.textContent='Ostatnie przelewy';const u=document.createElement('ul');u.className='cknote';
      S.log.forEach(x=>{const li=document.createElement('li');li.textContent=new Date(x.at).toLocaleString('pl-PL')+' · ID: '+x.id+' ('+srcName(x.id)+')'+(x.c?' · '+(x.c>0?'+':'')+x.c+' monetek':'')+(x.t?' · +'+x.t+' tokenów':'');u.append(li)});w.append(h,u)}}
  draw();const f=()=>{if(document.body.contains(w))draw()};ls.push(f)};

/* ---------- strona: Chicken AI (czat) ---------- */
const SYS='Jesteś Chicken AI: wesołym, pomocnym chatbotem z serwisu Chicken Studio (kurczak jest Twoim symbolem). Rozmawiasz po polsku, chyba że użytkownik pisze w innym języku. Odpowiadasz krótko i konkretnie. Możesz pomagać w pisaniu, nauce, pomysłach i programowaniu. NIE generujesz obrazów, zdjęć ani filmów: jesteś tylko chatbotem tekstowym. Jeśli ktoś o to prosi, powiedz, że do tego służy aplikacja Chicken AI (zakładka Gry na stronie), a obrazy generuje ona lokalnie na karcie graficznej NVIDIA z co najmniej 6 GB pamięci.';
const IMGRE=/(wygeneruj|generuj|narysuj|stw[óo]rz|zr[óo]b|wyrenderuj|poka[żz]|generate|draw|create|make|render)[^.?!]{0,50}(obraz|obrazek|obrazy|zdj[ęe]ci|zdj[ęe]cie|film|wideo|video|animacj|grafik|rysun|ilustracj|logo|plakat|image|picture|photo|illustration|poster)|(obraz|obrazek|zdj[ęe]cie|film|wideo|video|image|picture)[^.?!]{0,30}(wygeneruj|narysuj|stw[óo]rz|generate|draw)/i;
function aiLink(){let id=null;try{const a=(typeof D!='undefined'&&D.c&&D.c.gry)||[];const o=a.find(x=>/chicken ai/i.test(x.name||''));if(o)id=o.id}catch(e){}return id?'#gry/'+id:'#gry'}
function md(s){let h=esc(s);h=h.replace(/```[a-z0-9+#-]*\n?([\s\S]*?)```/gi,(_,c)=>'<pre><code>'+c.replace(/\n$/,'')+'</code></pre>');
  h=h.replace(/`([^`\n]+)`/g,'<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g,'<b>$1</b>').replace(/(<\/pre>)\n/g,'$1');return h.replace(/\n/g,'<br>').replace(/<pre><code>([\s\S]*?)<\/code><\/pre>/g,(m)=>m.replace(/<br>/g,'\n'))}
const codeLines=t=>{let n=0;t.replace(/```[^\n]*\n([\s\S]*?)```/g,(_,c)=>{n+=c.split('\n').filter(l=>l.trim()).length});return n};
/* zapisane czaty (Free i Pro), w tej przegladarce */
let chats=[],curId='';try{chats=JSON.parse(localStorage.getItem('ck_chats'))||[]}catch(e){}curId=localStorage.getItem('ck_cur')||'';
try{const old=JSON.parse(sessionStorage.getItem('ck_chat'));if(old&&old.length&&!chats.length)chats=[{id:'c1',title:old[0].text.slice(0,30),msgs:old}];sessionStorage.removeItem('ck_chat')}catch(e){}
function current(){let c=chats.find(x=>x.id==curId);if(!c){c=chats[0]||newChat();curId=c.id}return c}
function newChat(){const empty=chats.find(x=>!x.msgs.length);if(empty){curId=empty.id;return empty}const c={id:'c'+Date.now(),title:'Nowy czat',msgs:[]};chats.unshift(c);chats=chats.slice(0,20);curId=c.id;return c}
function saveChats(){try{localStorage.setItem('ck_chats',JSON.stringify(chats));localStorage.setItem('ck_cur',curId)}catch(e){}}
function record(c,u,a){if(!c.msgs.length)c.title=u.slice(0,30);c.msgs.push({role:'user',text:u},{role:'model',text:a});c.msgs=c.msgs.slice(-60);saveChats()}
/* ---------- limit Gemini (kurczak idzie spac) i tryb offline (WebLLM) ---------- */
const OFFMODEL='Qwen2.5-1.5B-Instruct-q4f16_1-MLC',OFFLIB='https://esm.run/@mlc-ai/web-llm';
const lim=()=>{const e=new Error('LIMIT');e.wait=90;return e};
/* modele: Free ma tylko zwykly; Pro wybiera szybki / zwykly / madry albo tryb kodu. gb = potrzebna pamiec karty */
const MODELS={fast:{id:'Qwen2.5-0.5B-Instruct-q4f16_1-MLC',n:'Szybki (słabszy)',gb:'0,9'},normal:{id:OFFMODEL,n:'Zwykły',gb:'1,6'},
  smart:{id:'Qwen2.5-3B-Instruct-q4f16_1-MLC',n:'Mądry (wolniejszy)',gb:'2,5'},code:{id:'Qwen2.5-Coder-3B-Instruct-q4f16_1-MLC',n:'Kod',gb:'2,5'}};
/* Mobilny: maly model na procesorze (wllama), dziala bez karty graficznej. Wersje biblioteki sa przypiete. */
const WLLAMA='https://cdn.jsdelivr.net/npm/@wllama/wllama@4.1.0/esm/';
MODELS.mobile={id:'mobile-qwen2.5-0.5b',n:'Mobilny',mb:400,url:'https://huggingface.co/bartowski/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/Qwen2.5-0.5B-Instruct-Q4_K_M.gguf'};
/* NOCARD: urzadzenie bez zgodnej karty; ustawia gpuOk() */
let NOCARD=!navigator.gpu;
const codeOn=()=>CHK.isPro()&&localStorage.getItem('ck_code')=='1'&&!NOCARD;
const pick=()=>NOCARD?MODELS.mobile:!CHK.isPro()?MODELS.normal:codeOn()?MODELS.code:MODELS[localStorage.getItem('ck_model')]||MODELS.normal;
const isMob=()=>pick()===MODELS.mobile;
/* krotka wiedza dla Mobilnego: dlugi opis strony procesor telefonu czytalby minutami */
const SYSMOB='Nazywasz się Chicken AI. Jesteś wesołym kurczakiem-pomocnikiem na stronie Chicken Studio. Zawsze odpowiadasz po polsku, jednym lub dwoma krótkimi zdaniami.\nO stronie: w dziale Graj są minigry: Walnij lisa, Kurczak strzelec, Ucieczka przed lisem, Kurza Liga, Ziarenko po ziarenku, Obrona kurnika, Chicken Football i Ping Pong. W dziale Gry są programy do pobrania. Są też Minecraft, nauka pisania i Chicken Shop.';
/* ctx = okno modelu, hist = ile wpisow, chars = limit znakow historii (zeby zmiescila sie w oknie), max = dlugosc odpowiedzi */
const conf=()=>isMob()?{ctx:2048,hist:6,chars:1500,max:CHK.isPro()?300:200}:CHK.isPro()?{ctx:8192,hist:30,chars:13000,max:1400}:{ctx:4096,hist:12,chars:4000,max:700};
const SYSCODE=' Tryb kodu: jesteś teraz asystentem programisty. Podawaj działający kod w blokach ``` z nazwą języka, a wyjaśnienia krótko.';
/* wiedza o stronie, budowana z tych samych stalych co sklep, zeby liczby sie nie rozjechaly */
function siteInfo(){let dl='';try{dl=D.c.gry.map(g=>g.name).filter(Boolean).slice(0,12).join(', ')}catch(e){}
  return '\n\nWIEDZA O STRONIE Chicken Studio (odpowiadaj na jej podstawie; czego tu nie ma, nie zmyślaj):\n'+
  '- Działy w menu: gry do pobrania'+(dl?' ('+dl+')':'')+', Graj (minigry w przeglądarce), Minecraft (mody i mapy), Pisanie (nauka pisania), Chicken Shop, Chicken AI.\n'+
  '- Minigry (grają w przeglądarce): '+((window.GRY||[]).map(g=>g.name+' - '+String(g.desc||'').split(/(?<=[.!?])\s/)[0].slice(0,110)).join(' | ')||GAMES.map(g=>g[1]).join(', '))+'\n'+
  '- Monetki: za wygrane w minigrach, Łatwy '+REWARD[0]+', Normalny '+REWARD[1]+', Trudny '+REWARD[2]+', HIPER '+REWARD[3]+'. Na start '+START_C+' monetek i '+START_T+' tokenów. Pierwsze pobranie każdego programu daje 100 tokenów.\n'+
  '- Tokeny: kupuje się w Chicken Shop, '+PACKS.map(p=>p[0]+' za '+p[1]+' monetek').join(', ')+'. 1 token = '+PER_TOKEN+' słów napisanych do Chicken AI.\n'+
  '- Kurczak (plan Pro) może zarabiać monetki na polecenie, np. „zdobądź 100 monet”; kosztuje to 1 token za każde '+BOT_COINS+' monetek.\n'+
  '- Chicken Shop sprzedaje też jednorazowe dodatki do minigier.\n'+
  '- Plan Free (zwykły, darmowy): model Zwykły (WEBLLM) na komputerze użytkownika, zapisane czaty, krótsza pamięć rozmowy, brak codziennych tokenów.\n'+
  '- Plan Pro: wszystko z Free, a do tego kurczak gra w minigry (można przejąć sterowanie), zwiedza stronę, otwiera działy i kupuje za zgodą użytkownika, na polecenie „napisz do Chicken AI …” pisze na własnej czystej stronie, tryb kodu, wybór modelu (szybki, zwykły, mądry), dłuższa pamięć i odpowiedzi, '+DAILY+' tokenów codziennie. Cena: '+PRO.m.price+' monetek na miesiąc albo '+PRO.y.price+' na rok.\n'+
  '- Ręczna zmiana monetek w przeglądarce wzywa kurzą policję: dopisane monetki znikają i jest mandat (tyle, ile dopisano, najwyżej '+FINE+'; ładne zeznanie go obniża), spłacany z wygranych. Nie pomagaj oszukiwać.\n'+
  'Ten użytkownik ma teraz: '+S.c+' monetek, '+S.t+' tokenów, plan '+(CHK.isPro()?'Pro':'Free')+(S.fine?', niespłacony mandat '+S.fine:'')+'.'}
/* gdy slowa nie pasuja do prostych polecen, model sam rozpoznaje zamiar i odpowiada znacznikiem, ktory uruchamia bota */
const SYSACT='\n\nSTEROWANIE BOTEM. Umiesz naprawdę grać i pisać na stronie. Gdy użytkownik chce, żebyś coś ZROBIŁ, odpowiedz WYŁĄCZNIE jednym znacznikiem, bez innych słów:\n[GRA:id] - zagraj; id to jedno z: lis (walenie lisów), proca (strzelanie jajkami do wron), ucieczka (uciekanie przed lisem), liga (piłka Kurza Liga), waz (zbieranie ziarenek), kurnik (obrona kurnika), football, pingpong, spada (spadanie w dół wieży), kosmos (strzelanie do lisów w kosmosie).\n[NAPISZ:treść] - napisz tę treść do Chicken AI na swojej stronie.\n[ZWIEDZAJ] - pochodź po stronie.\nPrzykłady: „załatw te ptaszyska” -> [GRA:proca]. „poodbijaj jajko” -> [GRA:pingpong]. „przywitaj się z drugim kurczakiem” -> [NAPISZ:Cześć!]. Na zwykłe pytania (np. „jak grać w ping ponga?”) odpowiadaj normalnie, bez znaczników.';
const ACT=/\[(GRA|NAPISZ|ZWIEDZAJ)\s*(?::\s*([^\]]{1,300}))?\]/i;
/* maly model potrafil odpalic gre w odpowiedzi na zwykle pytanie: sterowanie dostaje tylko, gdy wiadomosc o cos prosi */
const WANTS=/(^|\s)(z?agraj|graj|pograj|zagra[ćc]|zagrasz|pobaw|rozegraj|poodbij|odbij|strzel|zestrzel|post?rzelaj|za[łl]atw|pokonaj|wygraj|walnij|obro[ńn]|uciekaj|uciekaj|pozbieraj|zbieraj|napisz do|przywitaj|wy[śs]lij|zwied[źz]|zwiedzaj|myszkuj|rozejrzyj|pochod[źz])/i;
const sysNow=act=>SYS+siteInfo()+(act&&CHK.isPro()&&!BOTPAGE?SYSACT:'')+(codeOn()?SYSCODE:'');
function recent(all){const c=conf(),out=[];let n=0;for(let i=all.length-1;i>=0&&out.length<c.hist;i--){n+=all[i].text.length;if(out.length&&n>c.chars)break;out.unshift(all[i])}
  while(out.length>1&&out[0].role!='user')out.shift();return out}
const have=()=>{let a=[];try{a=JSON.parse(localStorage.getItem('ck_models'))||[]}catch(e){}const o=localStorage.getItem('ck_off');if(o)a.push(o);return a};
/* na wielu telefonach navigator.gpu istnieje, ale nie ma zgodnej karty: dopiero adapter mowi prawde */
const gpuOk=async()=>{let ok=false;try{const a=navigator.gpu&&await navigator.gpu.requestAdapter();ok=!!a&&a.features.has('shader-f16')}catch(e){}NOCARD=!ok;return ok};
let OFF=null,OFFKEY='';const offReady=()=>have().includes(pick().id);
/* jedno wczytywanie naraz: budzenie w tle i wyslana wiadomosc czekaja na to samo */
let LOAD=null;const waking=new Set();
/* silnik Mobilnego z takim samym interfejsem jak WebLLM */
async function mobileEngine(m,ctx,onp){const{Wllama}=await import(WLLAMA+'index.js'),w=new Wllama({default:WLLAMA+'wasm/wllama.wasm'});
  try{await w.loadModelFromUrl(m.url,{n_ctx:ctx,n_gpu_layers:0,useCache:true,progressCallback:({loaded,total})=>onp({progress:total?loaded/total:0,text:'Pobrano '+Math.round(loaded/1048576)+' MB'})})}
  catch(e){try{await w.exit()}catch(x){}throw e}
  return{chat:{completions:{create:o=>w.createChatCompletion(o)}},unload:()=>w.exit()}}
async function offEngine(onp){await gpuOk();const m=pick(),c=conf(),key=m.id+'|'+c.ctx;if(OFF&&OFFKEY==key)return OFF;
  if(onp)waking.add(onp);
  try{if(LOAD&&LOAD.key!=key){try{await LOAD.p}catch(e){}return await offEngine(onp)}
    if(!LOAD){const job={key};LOAD=job;job.p=(async()=>{const report=p=>waking.forEach(f=>f(p));
        if(OFF){try{await OFF.unload()}catch(e){}OFF=null}
        OFF=m.url?await mobileEngine(m,c.ctx,report):await(await import(OFFLIB)).CreateMLCEngine(m.id,{initProgressCallback:report},{context_window_size:c.ctx});OFFKEY=key;
        const a=have();if(!a.includes(m.id))a.push(m.id);localStorage.setItem('ck_models',JSON.stringify([...new Set(a)]));return OFF})().finally(()=>{if(LOAD===job)LOAD=null})}
    return await LOAD.p}
  finally{if(onp)waking.delete(onp)}}
async function askOffline(msgs,onp,ont,sys){const e=await offEngine(onp);if(onp)onp({progress:1});
  const r=await e.chat.completions.create({messages:[{role:'system',content:isMob()?SYSMOB:sys||sysNow()},...msgs.map(x=>({role:x.role=='user'?'user':'assistant',content:x.text}))],temperature:isMob()?.2:codeOn()?.3:.7,max_tokens:conf().max,stream:true});
  let t='';for await(const c of r){t+=((c.choices[0]||{}).delta||{}).content||'';if(ont)ont(t)}
  return t}
/* plynne pisanie: cale slowa wylaniaja sie jedno po drugim; kod pojawia sie bez animacji */
const FADE=500;
function typer(el,box){let target='',n=0,raf=0,end=null,done=false,last=0;const born=[];
  /* po kazdym przerysowaniu slowa dostaja ujemne opoznienie = swoj wiek, wiec animacja trwa dalej, a nie od nowa */
  const fade=now=>{const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),nodes=[];while(w.nextNode())if(!w.currentNode.parentElement.closest('pre'))nodes.push(w.currentNode);let i=0;
    for(const node of nodes){const f=document.createDocumentFragment();for(const part of node.data.split(/(\s+)/)){if(!part.trim()){f.append(part);continue}
        const age=now-(born[i]!==undefined?born[i]:(born[i]=now));i++;if(age>=FADE){f.append(part);continue}
        const s=document.createElement('span');s.className='ckword';s.textContent=part;s.style.animationDelay=-Math.round(age)+'ms';f.append(s)}
      node.replaceWith(f)}};
  const draw=()=>{const near=box.scrollHeight-box.scrollTop-box.clientHeight<80;let t=target.slice(0,n);if((t.match(/```/g)||[]).length%2)t+='\n```';
    el.innerHTML=md(t)+'<span class="ckcur"></span>';fade(performance.now());if(near)box.scrollTop=box.scrollHeight};
  /* nastepne cale slowo; w trakcie strumienia urwane slowo czeka na reszte */
  const next=()=>{const m=/^\s*\S+\s*/.exec(target.slice(n));if(!m)return target.length;const to=n+m[0].length;return !done&&to>=target.length&&!/\s$/.test(m[0])?n:to};
  const tick=now=>{raf=0;if(!el.isConnected||document.hidden)n=target.length;else if(now-last>=Math.max(16,80-(target.length-n)/8)){const to=next();if(to>n){n=to;last=now;draw()}}
    if(n<target.length)raf=requestAnimationFrame(tick);else if(end)setTimeout(end,el.isConnected&&!document.hidden?FADE:0)};
  const kick=()=>{if(!raf)raf=requestAnimationFrame(tick)};
  return{push(t){if(!t)return;target=t;if(document.hidden){n=t.length;draw()}else kick()},
    finish(t){target=t;done=true;return new Promise(res=>{end=res;if(document.hidden||!el.isConnected){n=t.length;res()}else kick()})},
    stop(){cancelAnimationFrame(raf);raf=0}}}
/* klucz Gemini wklejany raz w trybie edycji; zostaje tylko w tej przegladarce */
const gkey=()=>{try{return JSON.parse(localStorage.getItem('ck_ai')).key||''}catch(e){return''}};
async function askOnline(msgs,sys){
  if(PROXY){const r=await fetch(PROXY,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({system:sys||sysNow(),messages:msgs})});
    if(r.status==429)throw lim();if(!r.ok)throw new Error('Serwer odpowiedział błędem '+r.status);const j=await r.json();return j.text||j.reply||''}
  const body={systemInstruction:{parts:[{text:sys||sysNow()}]},contents:msgs.map(x=>({role:x.role=='user'?'user':'model',parts:[{text:x.text}]}))};
  const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':gkey()},body:JSON.stringify(body)});
  const j=await r.json();if(r.status==429||(j.error&&j.error.status=='RESOURCE_EXHAUSTED'))throw lim();
  if(!r.ok)throw new Error((j.error&&j.error.message)||'Błąd '+r.status);
  const t=(((j.candidates||[])[0]||{}).content||{}).parts;return t?t.map(p=>p.text||'').join(''):'(brak odpowiedzi)'}
const usesGemini=()=>!!(PROXY||gkey());
/* z kluczem (albo proxy): Gemini; bez niego (i bez internetu albo przy awarii): lokalny model WebLLM */
async function ask(msgs,onp,ont,sys){
  /* na stronie kurczaka odpowiada ten sam model, ktory jest juz wczytany na stronie uzytkownika */
  if(BOTPAGE&&window.parent.kurczakAsk)return window.parent.kurczakAsk(msgs,onp,ont,sys||sysNow());
  if(usesGemini()&&navigator.onLine!==false){
    try{return{text:await askOnline(msgs,sys)}}
    catch(e){if(e.message=='LIMIT'||!offReady()){if(e instanceof TypeError)throw new Error('NONET');throw e}}}
  await gpuOk();if(!offReady())throw new Error('OFFNOMODEL');
  return{text:await askOffline(msgs,onp,ont,sys),offline:true}}
if(!BOTPAGE)window.kurczakAsk=ask;
function intro(m,done,first){document.body.classList.remove('ckfs');let k=first||0;const w=document.createElement('div');w.className='ckw ckint';m.append(w)
  const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html)e.innerHTML=html;return e}
  function draw(){w.innerHTML='';const c=el('div','ckslide');w.append(c)
    if(k==0){c.append(el('img','ckhero'),el('h1','','Chatuj z Chicken AI na stronie!'),el('p','','Pobierz WEBLLM w minutę i ciesz się Chicken AI.'));c.querySelector('img').src='img/ck/chicken-ai.png'}
    if(k==1){c.append(tokenEl(110),el('h1','','Chicken AI używa tokenów'),el('p','','Tokeny kupujesz w Chicken Shop za monetki wygrane w grach.<br>1 token = 10 napisanych słów.'))
      const b=el('div','ckbal'),t=el('span'),mo=el('span');t.append(tokenEl(30),START_T+' tokenów');mo.append(coinEl(30,'sys'),START_C+' monetek');b.append(t,mo);c.append(el('p','','Na start masz:'),b)}
    if(k==2){c.append(el('h1','','Zacznij teraz'));const g=el('div','ckplans');c.append(g)
      const plan=(name,list,label,on)=>{const d=el('div','ckc','<b>'+name+'</b><ul>'+list.map(x=>'<li>'+x+'</li>').join('')+'</ul>'),bt=el('button','bt');bt.textContent=label;bt.disabled=!on;if(on)bt.onclick=on;d.append(bt);g.append(d)}
      const go=p=>{localStorage.setItem('ck_plan',p);localStorage.setItem('ck_intro','1');w.remove();done()};
      const card=(name,list,btns,info)=>{const d=el('div','ckc','<b>'+name+'</b><ul>'+list.map(x=>'<li>'+x+'</li>').join('')+'</ul>'+(info?'<span class="ckinfo">'+info+'</span>':''));
        btns.forEach(([label,on])=>{const bt=el('button','bt');bt.textContent=label;bt.disabled=!on;if(on)bt.onclick=on;d.append(bt)});g.append(d)};
      card('Plan Free',['model Zwykły na Twoim komputerze (WEBLLM)','zapisane czaty','krótsza pamięć rozmowy','brak codziennych tokenów','model potrzebuje ok. 1,6 GB pamięci'],[[CHK.isPro()?'Zostań przy czacie':'Wybierz Free',()=>go(CHK.isPro()?'pro':'free')]]);
      const buy=k=>[PRO[k].price.toLocaleString('pl-PL')+' monetek / '+PRO[k].n,S.c>=PRO[k].price?()=>{if(CHK.buyPro(k))go('pro')}:null];
      card('Plan Pro 🐔',['wszystko z Free','kurczak gra w gry (możesz przejąć sterowanie)','kurczak myszkuje po stronie z podglądem i dziennikiem','pomaga na stronie: otwiera, liczy monety, kupuje za Twoją zgodą','tryb kodu','model do wyboru: szybszy albo mądrzejszy','dłuższa pamięć i dłuższe odpowiedzi',DAILY+' tokenów codziennie'],[buy('m'),buy('y')],
        CHK.isPro()?'Masz Pro do '+new Date(S.pro).toLocaleDateString('pl-PL'):'Masz '+S.c+' monetek. Bez mocnej karty graficznej działa model Mobilny.')}
    const nav=el('div','cknav');if(k>0){const b=el('button','ckarr','←');b.title='Wstecz';b.onclick=()=>{k--;draw()};nav.append(b)}
    for(let i=0;i<3;i++)nav.append(el('i',i==k?'on':''))
    if(k<2){const b=el('button','ckarr','→');b.title='Dalej';b.onclick=()=>{k++;draw()};nav.append(b)}w.append(nav)}
  draw()}
CHK.pageAI=function(m){m.innerHTML='';
  if(!localStorage.getItem('ck_intro')){intro(m,()=>CHK.pageAI(m));return}
  document.body.classList.add('ckfs');scrollTo(0,0);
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
  const offBox=document.createElement('div');offBox.className='ckoff';hd.insertBefore(offBox,bal);
  /* budzenie w tle: pobrany juz model wczytuje sie od razu po wejsciu, mozna w tym czasie pisac */
  const wk=document.createElement('span');wk.className='ckwk';wk.style.cssText='font-size:13px;color:var(--mu)';hd.insertBefore(wk,bal);
  function wakeUp(){if(!offReady()||(usesGemini()&&navigator.onLine!==false)){wk.textContent='';return}
    if(OFF&&OFFKEY==pick().id+'|'+conf().ctx){wk.textContent='';return}
    wk.textContent='Kurczak się budzi…';offEngine(p=>{wk.textContent='Kurczak się budzi… '+Math.round((p.progress||0)*100)+'%'})
      .then(()=>{wk.textContent='Kurczak nie śpi 🐣';setTimeout(()=>{wk.textContent=''},2500)},()=>{wk.textContent=''})}
  const tools=document.createElement('div');tools.className='cktools';w.append(tools);const bar1=document.createElement('div');bar1.className='ckbarrow';const bar2=document.createElement('div');bar2.className='ckbarrow';tools.append(bar1,bar2);
  const area=document.createElement('div');area.className='ckarea';const playBox=document.createElement('div');playBox.className='ckside';area.append(playBox);w.append(area);
  /* podglad: ta sama gra co na stronie, sterowana przez kurczaka; mozna przejac i oddac sterowanie */
  function play(id,color){const gm=(window.GRY||[]).find(x=>x.id==id);if(!gm)return false;closePlay();playBox.innerHTML='';
    const d=document.createElement('div');d.className='ckplay';d.id='ckplay';const bar=document.createElement('div');bar.className='ckbarrow';const name=document.createElement('b');
    const ctl=window.CKCTL={bot:true,color},stage=document.createElement('div');stage.className='stage';const gbox=document.createElement('div'),shield=document.createElement('div');shield.className='lock';stage.append(gbox,shield);
    const label=()=>{name.textContent=gm.name+' · '+(ctl.bot?'gra kurczak 🐔':'grasz Ty');take.textContent=ctl.bot?'Przejmij kontrolę':'Oddaj kontrolę';shield.hidden=!ctl.bot};
    const mkb=(t,cls,on)=>{const b=document.createElement('button');b.className=cls;b.textContent=t;b.onclick=on;return b};
    const take=mkb('','bt',()=>{ctl.bot=!ctl.bot;take.blur();label();const cv=gbox.querySelector('canvas');if(!ctl.bot&&cv)cv.focus({preventScroll:true})});
    const big=mkb('Powiększ','bt w',()=>{const on=d.classList.toggle('big');document.body.classList.toggle('ckbig',on);if(d.fit)d.fit();
      big.textContent=on?'Pomniejsz':'Powiększ';big.blur()});
    bar.append(name,take,big,mkb('Zamknij','bt w',closePlay));d.append(bar,stage);playBox.append(d);label();gm.run(gbox,ctl);d.scrollIntoView({block:'nearest'});return true}
  /* zarabianie: licza sie monetki na koncie i te, ktore poszly na mandat */
  function earn(goal,id){if(!play(id))return false;let box0=document.getElementById('ckplay'),c=CHK.coins,f=CHK.fine,got=0,last=Date.now();
    const iv=setInterval(()=>{const up=CHK.coins-c,paid=f-CHK.fine,add1=Math.max(0,up)+Math.max(0,paid);c=CHK.coins;f=CHK.fine;got+=add1;if(add1)last=Date.now();
      if(!box0.isConnected){clearInterval(iv);return}
      if(got>=goal||S.t<REWARD[0]/BOT_COINS){clearInterval(iv);add('model',(got>=goal?'':'Skończyły się tokeny. ')+'Zdobyłem '+got+' monetek 🐔'+(CHK.fine?' Do spłaty mandatu zostało '+CHK.fine+'.':''));closePlay();return}
      /* gra mogla sie skonczyc (np. brak jajek): po dluzszym czasie bez nagrody kurczak zaczyna od nowa */
      if(Date.now()-last>75000&&window.CKCTL&&window.CKCTL.bot){last=Date.now();if(play(id))box0=document.getElementById('ckplay')}},500);
    return true}
  /* myszkowanie: ta strona w ramce, kurczak rusza kursorem, klika tylko linki wewnetrzne (nic nie kupuje i nie pobiera) */
  function browse(first){closePlay();playBox.innerHTML='';
    const d=document.createElement('div');d.className='ckplay';d.id='ckplay';const bar=document.createElement('div');bar.className='ckbarrow';const name=document.createElement('b');
    const stage=document.createElement('div');stage.className='stage web';const fr=document.createElement('iframe');fr.title='Podgląd strony';fr.src=location.pathname+'#home';const shield=document.createElement('div');shield.className='lock';stage.append(fr,shield);
    const log=document.createElement('div');log.className='cklog';let bot=true,done=false;
    const note=t=>{const e=document.createElement('div');e.textContent=new Date().toLocaleTimeString('pl-PL')+'  '+t;log.append(e);log.scrollTop=log.scrollHeight};
    const label=()=>{name.textContent=done?'Zwiedzanie skończone 🐔':bot?'Kurczak myszkuje 🐔':'Sterujesz Ty';take.textContent=bot?'Przejmij kontrolę':'Oddaj kontrolę';shield.hidden=!bot||done};
    const mkb=(t,cls,on)=>{const b=document.createElement('button');b.className=cls;b.textContent=t;b.onclick=on;return b};
    const take=mkb('','bt',()=>{bot=!bot;note(bot?'Kurczak wraca do myszkowania':'Przejęto kontrolę');label();take.blur()});
    const big=mkb('Powiększ','bt w',()=>{const on=d.classList.toggle('big');document.body.classList.toggle('ckbig',on);big.textContent=on?'Pomniejsz':'Powiększ';d.fit();big.blur()});
    d.fit=()=>{const W=stage.clientWidth;if(W){fr.style.transform='scale('+W/1100+')';stage.style.height=Math.round(690*W/1100)+'px'}};
    bar.append(name,take,big,mkb('Zamknij','bt w',closePlay));d.append(bar,stage,log);playBox.append(d);label();d.fit();if(window.ResizeObserver)new ResizeObserver(d.fit).observe(stage);
    const wait=ms=>new Promise(r=>setTimeout(r,ms));
    /* czeka, az kurczak znow ma kontrole; false = podglad zamkniety albo czat dal inne zadanie */
    let stop=false,ctl=null;
    const go2=async ms=>{await wait(ms);while(d.isConnected&&!bot&&!stop)await wait(300);return d.isConnected&&!stop};
    /* czat w podgladzie: polecenia wykonuja sie w tej samej ramce */
    const talk=document.createElement('form');talk.className='cktalk';const say=document.createElement('input');say.placeholder='Napisz do kurczaka, np. „wejdź w Obronę kurnika i zagraj”';say.maxLength=200;const sendB=mkb('Wyślij','bt',null);talk.append(say,sendB);d.append(talk);
    const halt=()=>{stop=true;done=true;bot=true;label();name.textContent='Kurczak czeka na polecenia 🐔';shield.hidden=true;const c=fr.contentDocument.querySelector('img[src$="chicken-ai.png"][style*="fixed"]');if(c)c.remove()};
    const playHere=id=>{const win=fr.contentWindow,gm=(win.GRY||[]).find(x=>x.id==id);if(!gm)return false;halt();const m=fr.contentDocument.querySelector('main');m.innerHTML='';const g=fr.contentDocument.createElement('div');g.style.cssText='max-width:720px;margin:0 auto';m.append(g);
      ctl=win.CKCTL={bot:true};gm.run(g,ctl);win.scrollTo(0,0);name.textContent=gm.name+' · gra kurczak 🐔';shield.hidden=false;take.textContent='Przejmij kontrolę';done=false;return true};
    take.onclick=()=>{if(ctl){ctl.bot=!ctl.bot;shield.hidden=!ctl.bot;take.textContent=ctl.bot?'Przejmij kontrolę':'Oddaj kontrolę';name.textContent=ctl.bot?'Gra kurczak 🐔':'Grasz Ty';note(ctl.bot?'Kurczak przejmuje grę':'Przejęto kontrolę')}else{bot=!bot;note(bot?'Kurczak wraca do myszkowania':'Przejęto kontrolę');label()}take.blur()};
    /* gra, ktora akurat jest na ekranie ramki albo o ktorej byla mowa */
    let seen='';const here=()=>{const h=fr.contentWindow.location.hash.match(/^#graj\/(\w+)/);return h?h[1]:seen};
    const obey=async text=>{const t=text.toLowerCase().replace(/[.!?]+$/,''),pg=PAGES.find(x=>x[0].test(t));
      const id=pg&&pg[1].startsWith('#graj/')?pg[1].slice(6):/(t[ęea] gr|w ni[ąa]|w to\b|^z?agraj$)/.test(t)?here():'';
      if(/^(stop|st[óo]j|przesta[ńn]|zatrzymaj)/.test(t)){halt();return'Stoję. Czekam na polecenia.'}
      if(/(myszkuj|zwiedzaj|rozejrzyj)/.test(t)){setTimeout(()=>browse(''),600);return'Idę dalej myszkować.'}
      if(id&&/(z?agra|graj|p?okona|strzel|wygraj|bro[ńn]|walnij|uciek|pobij|zabij)/.test(t)){seen=id;return playHere(id)?'Gram!':'Nie mogę teraz uruchomić tej gry.'}
      if(pg&&/^(wejd[źz]|otw[óo]rz|przejd[źz]|id[źz]|poka[żz]|w[łl][ąa]cz)/.test(t)){halt();ctl=null;if(pg[1].startsWith('#graj/'))seen=pg[1].slice(6);fr.contentWindow.location.hash=pg[1];return'Otwieram: '+pg[2]}
      if(/(z?agra|graj)/.test(t))return'W którą grę? Mam: '+GAMES.map(g=>g[1]).join(', ')+'.';
      if(S.t<Math.max(1,CHK.cost(text)))return'Nie masz tylu tokenów.';
      try{const r=await ask([{role:'user',text}],null,null,sysNow(WANTS.test(text)));CHK.pay(text);const act=WANTS.test(text)&&ACT.exec(r.text||'');
        if(!act)return r.text||'(brak odpowiedzi)';const kind=act[1].toUpperCase(),arg=(act[2]||'').trim();
        if(kind=='GRA')return playHere(arg.toLowerCase())?'Gram!':'Nie wiem, w którą grę mam zagrać.';
        if(kind=='ZWIEDZAJ'){setTimeout(()=>browse(''),600);return'Idę myszkować.'}
        setTimeout(()=>visit(arg),600);return'Piszę na swojej stronie: „'+arg+'”'}
      catch(e){return e.message=='OFFNOMODEL'?'Na to potrzebuję modelu: kliknij „Pobierz model” u góry.':'Nie udało mi się odpowiedzieć.'}};
    talk.onsubmit=async e=>{e.preventDefault();const text=say.value.trim();if(!text||sendB.disabled||!fr.contentDocument)return;say.value='';sendB.disabled=true;note('Ty: '+text);note('Kurczak: '+await obey(text));sendB.disabled=false;say.focus()};
    fr.onload=async()=>{fr.onload=null;const doc=fr.contentDocument,win=fr.contentWindow;if(!doc)return;
      const cur=doc.createElement('img');cur.src='img/ck/chicken-ai.png';cur.alt='';cur.style.cssText='position:fixed;left:520px;top:320px;width:56px;height:56px;object-fit:contain;z-index:99999;pointer-events:none;transition:left .7s,top .7s,transform .15s;filter:drop-shadow(0 4px 6px #0008)';doc.body.append(cur);
      const point=async el=>{el.scrollIntoView({block:'nearest'});const r=el.getBoundingClientRect();cur.style.left=r.left+r.width*.6+'px';cur.style.top=r.top+r.height*.4+'px';if(!await go2(850))return false;el.style.outline='3px solid #f6c21a';cur.style.transform='scale(.8)';await wait(180);cur.style.transform='';setTimeout(()=>el.style.outline='',600);return d.isConnected};
      const head=()=>{const h=doc.querySelector('main h1, main h2');return h?h.textContent.trim().slice(0,60):''};
      let pages=['gry','graj','minecraft','pisanie','sklep','info','home'];if(first){const f=first.split('/')[0];pages=[f,...pages.filter(x=>x!=f)]}
      note('Start: strona główna');
      for(const pg of pages){const nav=doc.querySelector('#nav'),link=[...doc.querySelectorAll('#nav a')].find(a=>a.getAttribute('href').slice(1).split('/')[0]==pg);if(!link)continue;
        nav.classList.add('o');if(!await go2(350))return;if(!await point(link))return;win.location.hash=link.getAttribute('href');nav.classList.remove('o');if(!await go2(800))return;
        note('Otwieram: '+link.textContent+(head()?' · '+head():''));
        for(let y=1;y<=3;y++){win.scrollTo({top:y*230,behavior:'smooth'});cur.style.left=200+Math.random()*700+'px';cur.style.top=150+Math.random()*380+'px';if(!await go2(900))return}
        win.scrollTo({top:0,behavior:'smooth'});if(!await go2(700))return;
        const items=[...doc.querySelectorAll('main a[href^="#gry/"], main a[href^="#graj/"], main a[href^="#minecraft/"]')].filter(a=>a.offsetParent);
        if(items.length){const it=items[Math.random()*items.length|0];const href=it.getAttribute('href');if(!await point(it))return;win.location.hash=href;if(!await go2(900))return;note('Zaglądam do: '+(head()||href));
          win.scrollTo({top:300,behavior:'smooth'});if(!await go2(1500))return}}
      if(stop)return;done=true;note('Koniec zwiedzania. Niczego nie kupiłem ani nie pobrałem.');label()};
    d.scrollIntoView({block:'nearest'})}
  /* swoja strona: kurczak przechodzi wstep jak nowy uzytkownik i wpisuje wiadomosc na czacie */
  function visit(text){closePlay();playBox.innerHTML='';
    const d=document.createElement('div');d.className='ckplay';d.id='ckplay';const bar=document.createElement('div');bar.className='ckbarrow';const name=document.createElement('b');name.textContent='Strona kurczaka (nowy użytkownik) 🐔';
    const stage=document.createElement('div');stage.className='stage web';const fr=document.createElement('iframe');fr.title='Strona kurczaka';fr.src=location.pathname+'?kurczak=1#ai';const shield=document.createElement('div');shield.className='lock';stage.append(fr,shield);
    const log=document.createElement('div');log.className='cklog';
    const note=t=>{const e=document.createElement('div');e.textContent=new Date().toLocaleTimeString('pl-PL')+'  '+t;log.append(e);log.scrollTop=log.scrollHeight};
    const mkb=(t,cls,on)=>{const b=document.createElement('button');b.className=cls;b.textContent=t;b.onclick=on;return b};
    const big=mkb('Powiększ','bt w',()=>{const on=d.classList.toggle('big');document.body.classList.toggle('ckbig',on);big.textContent=on?'Pomniejsz':'Powiększ';d.fit();big.blur()});
    let bot=true;const free2=async()=>{while(!bot&&d.isConnected)await wait(300)};
    const take=mkb('Przejmij kontrolę','bt',()=>{bot=!bot;shield.hidden=!bot;take.textContent=bot?'Przejmij kontrolę':'Oddaj kontrolę';note(bot?'Kurczak wraca do pisania':'Przejęto kontrolę');take.blur()});
    d.fit=()=>{const W=stage.clientWidth;if(W){fr.style.transform='scale('+W/1100+')';stage.style.height=Math.round(690*W/1100)+'px'}};
    bar.append(name,take,big,mkb('Zamknij','bt w',closePlay));d.append(bar,stage,log);playBox.append(d);d.fit();if(window.ResizeObserver)new ResizeObserver(d.fit).observe(stage);
    const wait=ms=>new Promise(r=>setTimeout(r,ms));
    fr.onload=async()=>{fr.onload=null;const doc=fr.contentDocument;if(!doc)return;
      const find=async sel=>{for(let i=0;i<40&&d.isConnected;i++){const e=sel();if(e)return e;await wait(250)}return null};
      const cur=doc.createElement('img');cur.src='img/ck/chicken-ai.png';cur.alt='';cur.style.cssText='position:fixed;left:520px;top:320px;width:56px;height:56px;object-fit:contain;z-index:99999;pointer-events:none;transition:left .7s,top .7s;filter:drop-shadow(0 4px 6px #0008)';doc.body.append(cur);
      const click=async e=>{await free2();e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();cur.style.left=r.left+r.width*.6+'px';cur.style.top=r.top+r.height*.4+'px';await wait(850);if(d.isConnected&&bot)e.click();await wait(500)};
      note('Otwieram swoją stronę');
      /* przez wstep: klika to, co akurat widac, az pojawi sie czat; nieudane klikniecie po prostu ponawia */
      for(let i=0;i<12&&d.isConnected&&!doc.querySelector('.ckin textarea');i++){
        const e=await find(()=>[...doc.querySelectorAll('.ckplans button')].find(b=>b.textContent=='Wybierz Free')||doc.querySelector('.ckarr[title="Dalej"]')||doc.querySelector('.ckin textarea'));
        if(!e)break;if(e.matches('textarea'))break;if(e.textContent=='Wybierz Free')note('Wybieram Plan Free');await click(e)}
      if(d.isConnected&&!doc.querySelector('.ckin textarea'))note('Utknąłem na wstępie. Zamknij podgląd i poproś jeszcze raz.');
      const ta=await find(()=>doc.querySelector('.ckin textarea'));if(!ta)return;await click(ta);note('Piszę: '+text);
      for(const ch of text){await free2();if(!d.isConnected)return;ta.value+=ch;await wait(45)}
      await click(doc.querySelector('.ckin button'));note('Wysłane')};
    d.scrollIntoView({block:'nearest'})}
  const chat=document.createElement('div');chat.className='ckchat';const box=document.createElement('div');box.className='ckmsgs';
  const form=document.createElement('div');form.className='ckin';const ta=document.createElement('textarea');ta.placeholder=innerWidth<900?'Napisz wiadomość…':'Napisz wiadomość… (Enter wysyła, Shift+Enter nowa linia)';const go=document.createElement('button');go.className='bt';go.textContent='Wyślij';form.append(ta,go);chat.append(box,form);area.append(chat);
  const note=document.createElement('p');note.className='cknote';note.textContent='1 token = 10 napisanych słów, także offline. Chicken AI nie tworzy obrazów ani filmów. Tokeny kupisz w Chicken Shop za monetki wygrane w grach. ';w.append(note);
  const again=document.createElement('a');again.href='#ai';again.textContent='Pokaż wstęp';again.onclick=e=>{e.preventDefault();localStorage.removeItem('ck_intro');CHK.pageAI(m)};note.append(again);
  function bl(){bal.innerHTML='';const b=document.createElement('span');b.append(tokenEl(30),S.t+' tokenów');bal.append(b)}
  function add(role,text){const d=document.createElement('div');d.className='ckm '+(role=='user'?'u':'a');d.innerHTML=role=='user'?esc(text).replace(/\n/g,'<br>'):md(text);box.append(d);box.scrollTop=box.scrollHeight;return d}
  /* tryb offline: pobranie modelu raz (przy internecie), potem dziala bez sieci */
  function offUI(){wakeUp();offBox.innerHTML='';if(BOTPAGE)return;const d=document.createElement('div');d.className='ckset';
    if(usesGemini())return;  /* czat online nic nie pobiera */
    /* najpierw sprawdzamy karte: od tego zalezy, ktory model proponujemy */
    gpuOk().then(()=>{if(offBox.isConnected&&!offBox.childNodes.length){toolsUI();draw()}});
    function draw(){
    if(offReady())return;  /* model juz pobrany: nic nie pokazujemy */
    const need=isMob()?'zajmuje ok. '+pick().mb+' MB (najlepiej pobierać przez Wi-Fi) i działa na procesorze, więc odpowiada wolniej':'potrzebuje ok. '+pick().gb+' GB pamięci karty graficznej';
    d.innerHTML='<b style="font-size:20px">Pobierz ten model</b><span style="color:var(--mu);font-size:14px">Model: '+pick().n+'. Pobierasz go tylko 1 raz; '+need+'. Czas zależy od internetu. Potem Chicken AI działa nawet w trybie samolotowym.</span>';
    const bt=document.createElement('button');bt.className='bt ckdl';bt.textContent='Pobierz';const bar=document.createElement('div');bar.className='ckbar';bar.hidden=true;const bi=document.createElement('div');bar.append(bi);const tx=document.createElement('span');tx.style.cssText='font-size:13px;color:var(--mu)';
    bt.onclick=async()=>{bt.disabled=true;bar.hidden=false;try{await offEngine(p=>{bi.style.width=Math.round((p.progress||0)*100)+'%';tx.textContent=p.text||''});offUI()}catch(e){bt.disabled=false;tx.textContent='Nie udało się pobrać: '+e.message}};
    /* okienko na srodku; po pobraniu znika, a po 'Pozniej' zostaje maly przycisk */
    const ov=document.createElement('div');ov.className='ckov';const later=document.createElement('button');later.className='bt w';later.textContent='Później';
    const open=document.createElement('button');open.className='bt';open.textContent='Pobierz model';open.style.marginBottom='10px';open.hidden=true;open.onclick=()=>{ov.hidden=false;open.hidden=true};
    later.onclick=()=>{ov.hidden=true;open.hidden=false};d.append(bt,later,bar,tx);ov.append(d);offBox.append(open,ov)}}
  /* wykonanie znacznika od modelu; zwraca tekst do pokazania w czacie */
  function run(kind,arg,asked){
    if(kind=='ZWIEDZAJ'){browse('');return'Idę myszkować po stronie 🐔 Podgląd i dziennik są przy czacie.'}
    if(kind=='NAPISZ'&&arg){visit(arg);return'Otwieram swoją stronę i piszę tam: „'+arg+'” 🐔'}
    const pg=PAGES.find(x=>x[1]=='#graj/'+arg.toLowerCase()),col=COLORS.find(x=>x[0].test(asked.toLowerCase()));
    return pg&&play(arg.toLowerCase(),col&&col[1])?'Gram w: '+pg[2]+' 🐔 Podgląd jest przy czacie.':'Nie wiem, w którą grę mam zagrać. Napisz np. „zagraj w ping ponga”.'}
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
  const btn=(text,cls,on)=>{const b=document.createElement('button');b.className=cls;b.textContent=text;b.onclick=on;return b};
  function showChat(){box.innerHTML='';const c=current();c.msgs.forEach(x=>add(x.role,x.text));if(!c.msgs.length)add('model','Cześć! Jestem Chicken AI 🐔 Pogadajmy, zapytaj o cokolwiek. Nie generuję obrazów ani filmów, ale chętnie pomogę z tekstem i kodem.');if(sl)box.append(sl.el)}
  /* lista czatow w okienku na srodku; klikniecie obok zamyka */
  function chatList(open){const ov=document.createElement('div');ov.className='ckov cklist';const card=document.createElement('div');card.className='ckset';const h=document.createElement('b');h.textContent='Twoje czaty';card.append(h);
    const rows=document.createElement('div');rows.className='ckrows';card.append(rows);
    chats.forEach(x=>rows.append(btn((x.id==curId?'✓ ':'')+x.title,'bt'+(x.id==curId?'':' w'),()=>{ov.remove();if(!busy)open(x.id)})));
    card.append(btn('＋ Nowy czat','bt w',()=>{ov.remove();if(busy)return;newChat();saveChats();showChat();toolsUI()}),btn('Zamknij','bt w',()=>ov.remove()));
    ov.onclick=e=>{if(e.target==ov)ov.remove()};ov.append(card);w.append(ov)}
  function toolsUI(){bar1.innerHTML='';bar2.innerHTML='';const c=current();bar1.className='ckchips';
    const open=id=>{curId=id;saveChats();showChat();toolsUI()};
    bar1.append(btn('🗂 Zmień czat ('+chats.length+')','ckchip new',()=>chatList(open)));
    bar1.append(btn('＋ Nowy','ckchip new',()=>{newChat();saveChats();showChat();toolsUI()}));
    chats.forEach(x=>{const chip=document.createElement('span');chip.className='ckchip'+(x.id==c.id?' on':'');const t=btn(x.title,'t',()=>open(x.id));t.title=x.title;chip.append(t);
      if(x.id==c.id&&x.msgs.length){const del=btn('✕','x',()=>{if(!confirm('Usunąć ten czat?'))return;chats=chats.filter(y=>y.id!=x.id);curId='';current();saveChats();showChat();toolsUI()});del.title='Usuń czat';del.setAttribute('aria-label','Usuń czat');chip.append(del)}
      bar1.append(chip)});
    const plans=()=>{closePlay();m.innerHTML='';intro(m,()=>CHK.pageAI(m),2)};
    if(CHK.isPro()){const seg=document.createElement('span');seg.className='ckseg';[['fast','⚡ Szybki'],['normal','🐣 Zwykły'],['smart','🧠 Mądry'],['mobile','📱 Mobilny']].forEach(([k,n])=>{const b=btn(n,(NOCARD?'mobile':localStorage.getItem('ck_model')||'normal')==k?'on':'',()=>{localStorage.setItem('ck_model',k);toolsUI();offUI()});b.disabled=codeOn()||NOCARD&&k!='mobile';b.title=MODELS[k].n;seg.append(b)});
      bar2.append(seg,btn('</> Tryb kodu','ckpill'+(codeOn()?' on':''),()=>{localStorage.setItem('ck_code',codeOn()?'0':'1');toolsUI();offUI()}),btn('👑 Pro do '+new Date(S.pro).toLocaleDateString('pl-PL'),'ckpill gold',plans))}
    else bar2.append(btn('Plan Free · zobacz Pro 🐔','ckpill gold',plans));
    if(busy)lock(true)}
  function lock(v){tools.querySelectorAll('select,button').forEach(e=>e.disabled=v)}
  CHK.daily();toolsUI();showChat();
  bl();keyUI();offUI();const f=()=>{if(document.body.contains(w))bl()};ls.push(f);
  {const u=+localStorage.getItem('ck_sleep')||0;if(u>Date.now())showSleep(u);else localStorage.removeItem('ck_sleep')}
  async function send(){const text=ta.value.trim();if(!text||busy)return;ta.value='';const ub=add('user',text);
    const cmd=command(text);
    if(cmd){const d=add('model','');
      if(!CHK.isPro()){d.textContent='Granie i pomaganie na stronie to funkcja Planu Pro 🐔';return}
      if(cmd.earn){const need=Math.ceil(cmd.earn/BOT_COINS);if(S.t<Math.max(need,REWARD[0]/BOT_COINS)){d.textContent='Na '+cmd.earn+' monetek potrzebuję '+Math.max(need,REWARD[0]/BOT_COINS)+' tokenów, a masz '+S.t+'.';return}
        d.textContent=earn(cmd.earn,cmd.id)?'Idę zarabiać '+cmd.earn+' monetek w: '+cmd.name+' 🐔 Koszt: 1 token za '+BOT_COINS+' monetek. Wygrane trafiają na Twoje konto'+(CHK.fine?' (najpierw na mandat)':'')+'.':'Nie mogę teraz uruchomić tej gry.'}
      else if(cmd.write){visit(cmd.write);d.textContent='Otwieram swoją stronę i piszę tam: „'+cmd.write+'” 🐔'}
      else if(cmd.browse!=null){browse(cmd.browse);d.textContent='Idę myszkować po stronie 🐔 Podgląd i dziennik są przy czacie.'}
      else if(cmd.play){d.textContent=play(cmd.play,cmd.color)?'Gram w: '+cmd.name+' 🐔 Podgląd jest przy czacie.':'Nie mogę teraz uruchomić tej gry.';if(!/Kurza Liga/.test(cmd.name)&&cmd.color)d.textContent+=' (kolor wybiera się tylko w Kurzej Lidze)'}
      else{d.textContent=cmd.text;if(cmd.ok){const y=document.createElement('button');y.className='bt';y.textContent='Tak, kup';y.style.marginTop='6px';y.onclick=()=>{y.remove();add('model',cmd.ok()?'Kupione ✓':'Nie udało się kupić.')};d.append(document.createElement('br'),y)}if(cmd.go)location.hash=cmd.go}
      return}
    if(IMGRE.test(text)){const d=add('model','');d.innerHTML='Ja jestem tylko chatbotem i nie wygeneruję obrazów, zdjęć ani filmów 🐔<br>Do tego służy <a href="'+aiLink()+'"><b>aplikacja Chicken AI</b></a>: jeśli masz kartę graficzną NVIDIA z co najmniej 6 GB pamięci, wygeneruje je lokalnie na Twoim komputerze. Tutaj nic za to nie płacisz.';record(current(),text,'(odesłano do aplikacji Chicken AI)');toolsUI();return}
    if(S.t<Math.max(1,CHK.cost(text))){ub.remove();ta.value=text;add('model','').innerHTML='Masz za mało tokenów 😢 Zagraj w gry, żeby zdobyć monetki, i wymień je na tokeny w <a href="#sklep"><b>Chicken Shop</b></a>.';return}
    busy=true;go.disabled=true;lock(true);const cur=current(),wait=add('model','');wait.innerHTML='<div class="ckthink"><img src="img/ck/chicken-ai.png" alt=""><span class="l">Chicken AI myśli</span><i></i><i></i><i></i></div>';box.scrollTop=box.scrollHeight;
    const ty=typer(wait,box);
    try{const msgs=recent([...cur.msgs,{role:'user',text}]);const r=await ask(msgs,p=>{const v=p.progress||0;(wait.querySelector('.l')||wait).textContent=v<1?'Budzę kurczaka… '+Math.round(v*100)+'%':'Chicken AI myśli'},t=>{if(!/^\s*\[/.test(t))ty.push(t)},sysNow(WANTS.test(text)));let out=r.text||'(brak odpowiedzi)';
      const act=CHK.isPro()&&!BOTPAGE&&WANTS.test(text)&&ACT.exec(out);if(act){ty.stop();out=run(act[1].toUpperCase(),(act[2]||'').trim(),text)}
      else if(ACT.test(out))out=out.replace(ACT,'').trim()||'Nie zrozumiałem. Możesz zapytać inaczej?';
      CHK.pay(text);
      record(cur,text,out);
      await ty.finish(out);wait.innerHTML=md(out)+(r.offline?'<div style="font-size:12px;opacity:.6;margin-top:6px">'+(isMob()?'Mobilny':'WEBLLM')+' · na Twoim urządzeniu</div>':'')}
    catch(e){ty.stop();if(e.message=='LIMIT'){wait.remove();ub.remove();ta.value=text;const u=Date.now()+e.wait*1000;localStorage.setItem('ck_sleep',u);busy=false;lock(false);showSleep(u);box.scrollTop=box.scrollHeight;return}
      wait.innerHTML=e.message=='OFFNOMODEL'?'Najpierw kliknij „Pobierz model” u góry.':e.message=='NONET'?'Brak połączenia z internetem. Pobierz model (u góry), żeby rozmawiać bez sieci.':'Nie udało się: '+esc(e.message)+' (token nie został pobrany).'}
    busy=false;go.disabled=false;toolsUI();box.scrollTop=box.scrollHeight;ta.focus()}
  go.onclick=send;ta.onkeydown=e=>{if(e.key=='Enter'&&!e.shiftKey){e.preventDefault();send()}}};
/* ---------- Pro: kurczak-agent na czacie ---------- */
const closePlay=()=>{window.CKCTL=null;const d=document.getElementById('ckplay');if(d)d.remove();document.body.classList.remove('ckbig')};
addEventListener('hashchange',closePlay);
addEventListener('hashchange',()=>{if(location.hash.slice(1).split('/')[0]!='ai')document.body.classList.remove('ckfs')});
/* proste polecenia rozpoznawane bez modelu: otwieranie stron, saldo, zakupy (zawsze z potwierdzeniem) */
const PAGES=[[/spada|wie[żz][ay]/,'#graj/spada','Spadający Kurczak'],[/kosm|ufo|spodk/,'#graj/kosmos','Kosmiczny Kurnik'],[/walnij|m[łl]ot(ek|kiem)/,'#graj/lis','Walnij lisa'],[/strzel|proc[ęey]|wron/,'#graj/proca','Kurczak strzelec'],[/uciecz/,'#graj/ucieczka','Ucieczka przed lisem'],[/lig[aęią]|kurz[aąe]j? lig/,'#graj/liga','Kurza Liga'],
  [/ziaren|w[ęe][żz]/,'#graj/waz','Ziarenko po ziarenku'],[/kurnik|obron/,'#graj/kurnik','Obrona kurnika'],[/football|futbol|pi[łl]k[ęea]/,'#graj/football','Chicken Football'],[/ping/,'#graj/pingpong','Chicken Ping Pong'],
  [/sklep|shop/,'#sklep','Chicken Shop'],[/czat|chicken ai/,'#ai','Chicken AI'],[/minecraft|\bmody?\b/,'#minecraft','Minecraft'],[/pisani/,'#pisanie','Pisanie'],[/g[łl][óo]wn/,'#home','stronę główną'],[/\bgry\b/,'#graj','gry']];
const COLORS=[[/zielon/,'#6BBF59'],[/niebiesk/,'#4FA3E0'],[/czerwon/,'#E5534B'],[/[żz][óo][łl]t/,'#F5C518'],[/fiolet/,'#8C6BFF'],[/r[óo][żz]ow/,'#ff8fb1'],[/pomara/,'#ff9f1c'],[/turkus/,'#2ec4b6'],[/bia[łl]/,'#ffffff'],[/czarn/,'#555555'],[/br[ąa]zow/,'#a0522d'],[/srebrn/,'#c0c0c0'],[/z[łl]ot(ymi|e|y)\b/,'#ffd700']];
function command(text){const t=text.toLowerCase().replace(/[.!?]+$/,'').replace(/^(prosz[ęe],? |hej,? )+/,'');
  /* 'zdobadz 100 monet': kurczak gra i zarabia na konto uzytkownika */
  const ea=/^(zdob[ąa]d[źz]|zar[óo]b|nazbieraj|uzbieraj|zbierz|wygraj)\s+(?:mi\s+|dla mnie\s+)?(\d{1,6})?\s*mone/.exec(t);
  if(ea){const pg=PAGES.find(x=>x[1].startsWith('#graj/')&&x[0].test(t));return{earn:+ea[2]||50,id:pg?pg[1].slice(6):'proca',name:pg?pg[2]:'Kurczak strzelec'}}
  const wr=/^\s*(?:(?:prosz[ęe]|hej),?\s+)?(?:(?:daj|poka[żz]|otw[óo]rz)\s+podgl[ąa]d\s+i\s+)?(?:napisz|wy[śs]lij)\s+(?:wiadomo[śs][ćc]\s+)?(?:do\s+)?(?:ch\w*ken\s*ai|kurczaka(?:\s+ai)?)\s*[:,]?\s+([\s\S]{1,300})$/i.exec(text);if(wr)return{write:wr[1].trim()};
  if(t.length>60)return null;
  if(/^(po)?(myszkuj|zwiedzaj|zwied[źz]|rozejrzyj si[ęe]|przejrzyj stron|obejrzyj stron)/.test(t)){const pg=PAGES.find(x=>x[0].test(t)&&!x[1].startsWith('#graj/')&&x[1]!='#ai');return{browse:pg?pg[1].slice(1):''}}
  /* takze bez slowa 'zagraj' i z zgubiona pierwsza litera: 'okonaj wrony w kurzym strzelcu' */
  if(/^(z?agraj(my)?|z?agra[ćc]|graj|pograj|p?okonaj|z?estrzel|w?ygraj|p?obij|z?abij|w?alnij|o?bro[ńn]|u?ciekaj|p?rzejd[źz](?! do)|u?ko[ńn]cz)(\s|$)/.test(t)){const pg=PAGES.find(x=>x[1].startsWith('#graj/')&&x[0].test(t));if(pg){const col=COLORS.find(x=>x[0].test(t));return{play:pg[1].slice(6),name:pg[2],color:col&&col[1]}}}
  /* prosba o granie w dowolnej formie: 'obron kurnik', 'czy mozesz obronic kurnik?', sama nazwa gry. Pytania (jak, co, ile...) ida do modelu */
  if(CHK.isPro()&&!/^(jak|co|czym|dlaczego|czemu|ile|kiedy|gdzie|kto|opisz|wyja[śs]nij|opowiedz|napisz|kup|plan)(\s|$)/.test(t)){const pg=PAGES.find(x=>x[1].startsWith('#graj/')&&x[0].test(t));
    if(pg&&(/(^|\s)(z?agra|graj|pograj|p?okona|z?estrzel|post?rzela|w?ygra|p?obij|z?abij|w?alni|o?bro[ńnm]|u?ciek|p?rzejd|u?ko[ńn]cz|w[łl][ąa]cz|uruchom|odpal)/.test(t)||t.split(' ').length<=3&&!/[,?]/.test(t))){
      const col=COLORS.find(x=>x[0].test(t));return{play:pg[1].slice(6),name:pg[2],color:col&&col[1]}}}
  if(/^(ile (mam )?(monet|token)|(poka[żz] )?saldo)/.test(t))return{text:'Masz '+S.c+' monetek i '+S.t+' tokenów.'};
  if(/^(kup|chc[ęe] kupi[ćc])\b/.test(t)){
    if(/token/.test(t)){const n=+((/\d+/.exec(t)||[1])[0]),pk=PACKS.find(x=>x[0]==n);if(!pk)return{text:'Tokeny są w paczkach po '+PACKS.map(x=>x[0]).join(', ')+'.'};
      return S.c<pk[1]?{text:'Potrzeba '+pk[1]+' monetek, a masz '+S.c+'.'}:{text:'Kupić tokeny: '+n+' za '+pk[1]+' monetek?',ok:()=>CHK.buyTokens(pk[0],pk[1])}}
    const it=ITEMS.find(i=>t.includes(i.n.toLowerCase().replace(/ ★2/,'')));
    if(!it)return{text:'Nie wiem, co kupić. Napisz np. „kup 5 tokenów” albo „kup złoty młotek”.'};
    return S.c<it.p?{text:'Potrzeba '+it.p+' monetek, a masz '+S.c+'.'}:{text:'Kupić „'+it.n+'” za '+it.p+' monetek?',ok:()=>CHK.buy(it.id)}}
  if(/^(otw[óo]rz|w[łl][ąa]cz|uruchom|przejd[źz]|id[źz]|poka[żz]|chc[ęe] (za)?gra[ćc])(\s|$)/.test(t)){const pg=PAGES.find(x=>x[0].test(t));if(pg)return{text:'Otwieram: '+pg[2]+' 🐔',go:pg[1]}}
  return null}
Object.freeze(CHK); /* dopiero teraz: wyzej CHK dostaje jeszcze pageShop i pageAI */
})();
